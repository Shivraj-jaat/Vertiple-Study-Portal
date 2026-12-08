import { promises as fs } from "node:fs";
import path from "node:path";
import { connection } from "next/server";
import {
  careerPathsData,
  initialCourses,
  mentorsData,
  packageCategories as defaultPackageCategories,
  studentTestimonials,
} from "@/data/siteData";
import {
  cloneData,
  flattenCategoriesToPackageDocs,
  getDefaultCmsSnapshot,
  groupPackagesIntoCategories,
  sanitizeCoursesForPersistence,
} from "@/lib/cmsHelpers";
import {
  adminDb,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from "@/lib/firebaseAdmin";
import { deleteCloudinaryVideos } from "@/lib/cloudinary";
import { hasAdminPermission } from "@/lib/rbac";
import {
  noStoreJson,
  PUBLIC_EDGE_CACHE_CONTROL,
} from "@/lib/cacheControl";

function extractCourseCloudinaryPublicIds(courses) {
  const ids = new Set();
  for (const course of courses || []) {
    for (const mod of course.modules || []) {
      for (const lesson of mod.lessons || []) {
        const publicId = String(lesson?.cloudinaryPublicId || "").trim();
        if (publicId) ids.add(publicId);
      }
    }
  }
  return ids;
}

function getRemovedCloudinaryPublicIds(previousCourses, nextCourses) {
  const previousIds = extractCourseCloudinaryPublicIds(previousCourses);
  const nextIds = extractCourseCloudinaryPublicIds(nextCourses);
  return Array.from(previousIds).filter((id) => !nextIds.has(id));
}

const DB_PATH = path.join(process.cwd(), "data", "cms-db.json");

function getInitialPasscode() {
  return process.env.ADMIN_PASSCODE || "vertiple2026";
}

async function readAdminCollection(collectionName, sortByOrder = true) {
  const snap = await adminDb.collection(collectionName).get();
  const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return sortByOrder
    ? docs.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    : docs;
}

async function readFirestoreSnapshotViaAdmin() {
  const [pkgDocs, courseDocs, careerDocs, mentorDocs, testimonialDocs] =
    await Promise.all([
      readAdminCollection("packages", false),
      readAdminCollection("courses", true),
      readAdminCollection("careerPaths", true),
      readAdminCollection("mentors", true),
      readAdminCollection("testimonials", true),
    ]);

  const firestoreHasPackages = pkgDocs.length > 0;
  const firestoreHasCourses = courseDocs.length > 0;
  const firestoreHasCareerPaths = careerDocs.length > 0;
  const firestoreHasMentors = mentorDocs.length > 0;
  const firestoreHasTestimonials = testimonialDocs.length > 0;

  return {
    packageCategories: firestoreHasPackages
      ? groupPackagesIntoCategories(pkgDocs)
      : cloneData(defaultPackageCategories),
    courses: firestoreHasCourses
      ? sanitizeCoursesForPersistence(courseDocs)
      : cloneData(initialCourses),
    careerPaths: firestoreHasCareerPaths
      ? careerDocs
      : cloneData(careerPathsData),
    mentors: firestoreHasMentors ? mentorDocs : cloneData(mentorsData),
    testimonials: firestoreHasTestimonials
      ? testimonialDocs
      : cloneData(studentTestimonials),
    firestoreHasPackages,
    firestoreHasCourses,
    firestoreHasCareerPaths,
    firestoreHasMentors,
    firestoreHasTestimonials,
    usingFallback: !firestoreHasPackages || !firestoreHasCourses,
  };
}

async function syncAdminCollectionDocs(collectionName, nextItems) {
  const snap = await adminDb.collection(collectionName).get();
  const existingIds = new Set(snap.docs.map((d) => d.id));
  const nextIds = new Set(nextItems.map((item) => item.id));

  const batch = adminDb.batch();
  const today = new Date().toISOString().slice(0, 10);

  nextItems.forEach((item, idx) => {
    batch.set(adminDb.collection(collectionName).doc(item.id), {
      ...item,
      order: item.order ?? idx,
      updatedAt: item.updatedAt || today,
    });
  });

  for (const existingId of existingIds) {
    if (!nextIds.has(existingId)) {
      batch.delete(adminDb.collection(collectionName).doc(existingId));
    }
  }

  await batch.commit();
}

async function readCmsDb() {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      ...getDefaultCmsSnapshot(),
      ...parsed,
    };
  } catch {
    const seeded = {
      ...getDefaultCmsSnapshot(),
      adminPasscode: getInitialPasscode(),
    };
    try {
      await fs.writeFile(DB_PATH, JSON.stringify(seeded, null, 2), "utf8");
    } catch {
      // Ignore write error in read-only environments
    }
    return seeded;
  }
}

async function writeCmsDb(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

function sanitizePublicPayload(db) {
  const { adminPasscode: _omit, ...publicState } = db;
  return publicState;
}

export async function GET() {
  await connection();
  if (isFirebaseAdminConfigured && adminDb) {
    try {
      const snapshot = await readFirestoreSnapshotViaAdmin();
      return Response.json(snapshot, {
        headers: { "Cache-Control": PUBLIC_EDGE_CACHE_CONTROL },
      });
    } catch (error) {
      return noStoreJson(
        { ok: false, error: error?.message || "Failed to load Firestore data." },
        { status: 500 }
      );
    }
  }

  const db = await readCmsDb();
  return Response.json(sanitizePublicPayload(db), {
    headers: { "Cache-Control": PUBLIC_EDGE_CACHE_CONTROL },
  });
}

export async function PUT(request) {
  try {
    const body = await request.json();

    if (isFirebaseAdminConfigured && adminDb) {
      const authCheck = await verifyAdminRequest(request);
      if (!authCheck.ok) {
        return noStoreJson(
          { ok: false, error: authCheck.error },
          { status: authCheck.status }
        );
      }

      if (Array.isArray(body.packageCategories)) {
        if (!hasAdminPermission(authCheck.profile, "manage_packages")) {
          return noStoreJson(
            { ok: false, error: "Permission denied: manage_packages required." },
            { status: 403 }
          );
        }
        const pkgDocs = flattenCategoriesToPackageDocs(body.packageCategories);
        await syncAdminCollectionDocs("packages", pkgDocs);
      }
      if (Array.isArray(body.courses)) {
        if (!hasAdminPermission(authCheck.profile, "manage_courses")) {
          return noStoreJson(
            { ok: false, error: "Permission denied: manage_courses required." },
            { status: 403 }
          );
        }
        const existingCourses = await readAdminCollection("courses", false);
        const cleanCourses = sanitizeCoursesForPersistence(body.courses).map(
          (course, idx) => ({ ...course, order: idx })
        );
        const removedCloudinaryIds = getRemovedCloudinaryPublicIds(
          existingCourses,
          cleanCourses
        );
        await syncAdminCollectionDocs("courses", cleanCourses);
        if (removedCloudinaryIds.length > 0) {
          await deleteCloudinaryVideos(removedCloudinaryIds).catch(() => {});
        }
      }
      if (Array.isArray(body.careerPaths)) {
        if (!hasAdminPermission(authCheck.profile, "manage_career_paths")) {
          return noStoreJson(
            {
              ok: false,
              error: "Permission denied: manage_career_paths required.",
            },
            { status: 403 }
          );
        }
        await syncAdminCollectionDocs(
          "careerPaths",
          body.careerPaths.map((c, idx) => ({ ...c, order: idx }))
        );
      }
      if (Array.isArray(body.mentors)) {
        if (!hasAdminPermission(authCheck.profile, "manage_testimonials")) {
          return noStoreJson(
            {
              ok: false,
              error: "Permission denied: manage_testimonials required.",
            },
            { status: 403 }
          );
        }
        await syncAdminCollectionDocs(
          "mentors",
          body.mentors.map((m, idx) => ({ ...m, order: idx }))
        );
      }
      if (Array.isArray(body.testimonials)) {
        if (!hasAdminPermission(authCheck.profile, "manage_testimonials")) {
          return noStoreJson(
            {
              ok: false,
              error: "Permission denied: manage_testimonials required.",
            },
            { status: 403 }
          );
        }
        await syncAdminCollectionDocs(
          "testimonials",
          body.testimonials.map((t, idx) => ({ ...t, order: idx }))
        );
      }

      const freshSnapshot = await readFirestoreSnapshotViaAdmin();
      return noStoreJson({ ok: true, data: freshSnapshot });
    }

    const current = await readCmsDb();

    const nextDb = {
      ...current,
      packageCategories: Array.isArray(body.packageCategories)
        ? body.packageCategories
        : current.packageCategories,
      courses: Array.isArray(body.courses)
        ? sanitizeCoursesForPersistence(body.courses)
        : current.courses,
      careerPaths: Array.isArray(body.careerPaths)
        ? body.careerPaths
        : current.careerPaths,
      mentors: Array.isArray(body.mentors) ? body.mentors : current.mentors,
      testimonials: Array.isArray(body.testimonials)
        ? body.testimonials
        : current.testimonials,
      settings: body.settings
        ? { ...current.settings, ...body.settings }
        : current.settings,
      updatedAt: new Date().toISOString(),
    };

    await writeCmsDb(nextDb);
    if (Array.isArray(body.courses)) {
      const removedCloudinaryIds = getRemovedCloudinaryPublicIds(
        current.courses,
        nextDb.courses
      );
      if (removedCloudinaryIds.length > 0) {
        await deleteCloudinaryVideos(removedCloudinaryIds).catch(() => {});
      }
    }
    return noStoreJson({ ok: true, data: sanitizePublicPayload(nextDb) });
  } catch (error) {
    return noStoreJson(
      { ok: false, error: error?.message || "Failed to save CMS state." },
      { status: 400 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (body.action === "seed" && isFirebaseAdminConfigured && adminDb) {
      const authCheck = await verifyAdminRequest(request);
      if (!authCheck.ok) {
        return noStoreJson(
          { ok: false, error: authCheck.error },
          { status: authCheck.status }
        );
      }

      const pkgDocs = flattenCategoriesToPackageDocs(defaultPackageCategories);
      await Promise.all([
        syncAdminCollectionDocs("packages", pkgDocs),
        syncAdminCollectionDocs(
          "courses",
          initialCourses.map((c, idx) => ({ ...c, order: idx }))
        ),
        syncAdminCollectionDocs(
          "careerPaths",
          careerPathsData.map((c, idx) => ({ ...c, order: idx }))
        ),
        syncAdminCollectionDocs(
          "mentors",
          mentorsData.map((m, idx) => ({ ...m, order: idx }))
        ),
        syncAdminCollectionDocs(
          "testimonials",
          studentTestimonials.map((t, idx) => ({ ...t, order: idx }))
        ),
      ]);

      const freshSnapshot = await readFirestoreSnapshotViaAdmin();
      return noStoreJson({ ok: true, data: freshSnapshot });
    }

    const current = await readCmsDb();
    const activePasscode = current.adminPasscode || getInitialPasscode();

    if (body.action === "verify-passcode") {
      const valid = String(body.passcode || "") === activePasscode;
      return noStoreJson({ ok: valid }, { status: valid ? 200 : 401 });
    }

    if (body.action === "update-passcode") {
      if (String(body.currentPasscode || "") !== activePasscode) {
        return noStoreJson(
          { ok: false, error: "Current passcode is incorrect." },
          { status: 403 }
        );
      }
      const newPasscode = String(body.newPasscode || "").trim();
      if (newPasscode.length < 4) {
        return noStoreJson(
          { ok: false, error: "New passcode must be at least 4 characters." },
          { status: 400 }
        );
      }
      const nextDb = {
        ...current,
        adminPasscode: newPasscode,
        updatedAt: new Date().toISOString(),
      };
      await writeCmsDb(nextDb);
      return noStoreJson({ ok: true });
    }

    if (body.action === "reset") {
      const resetDb = {
        ...getDefaultCmsSnapshot(),
        adminPasscode: activePasscode,
        updatedAt: new Date().toISOString(),
      };
      await writeCmsDb(resetDb);
      return noStoreJson({ ok: true, data: sanitizePublicPayload(resetDb) });
    }

    return noStoreJson(
      { ok: false, error: "Unsupported action." },
      { status: 400 }
    );
  } catch (error) {
    return noStoreJson(
      { ok: false, error: error?.message || "Invalid request." },
      { status: 400 }
    );
  }
}

