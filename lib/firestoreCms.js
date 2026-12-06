import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  writeBatch,
} from "firebase/firestore";
import {
  careerPathsData,
  initialCourses,
  mentorsData,
  packageCategories as defaultPackageCategories,
  studentTestimonials,
} from "@/data/siteData";
import { cloneData } from "@/lib/cmsHelpers";
import { db, isFirebaseConfigured } from "@/lib/firebase";

const CATEGORY_META = {
  "digital-income": {
    id: "digital-income",
    label: "Digital Income Packages",
    shortDesc:
      "Skill-first bundles built for freelancers, creators & side-income builders.",
  },
  "business-builder": {
    id: "business-builder",
    label: "Business Builder Packages",
    shortDesc:
      "End-to-end systems for agency founders, consultants & digital entrepreneurs.",
  },
};

export function groupPackagesIntoCategories(pkgDocs) {
  const grouped = new Map();

  for (const cat of defaultPackageCategories) {
    grouped.set(cat.id, {
      id: cat.id,
      label: cat.label,
      shortDesc: cat.shortDesc,
      packages: [],
    });
  }

  const sorted = [...pkgDocs].sort(
    (a, b) => (a.order ?? 999) - (b.order ?? 999)
  );

  for (const pkg of sorted) {
    const catId = pkg.categoryId || "digital-income";
    if (!grouped.has(catId)) {
      grouped.set(catId, {
        id: catId,
        label: pkg.categoryLabel || CATEGORY_META[catId]?.label || catId,
        shortDesc:
          pkg.categoryShortDesc || CATEGORY_META[catId]?.shortDesc || "",
        packages: [],
      });
    }
    grouped.get(catId).packages.push(pkg);
  }

  return Array.from(grouped.values()).filter(
    (cat) => cat.packages.length > 0 || CATEGORY_META[cat.id]
  );
}

export function flattenCategoriesToPackageDocs(categories) {
  const docs = [];
  let order = 0;
  for (const cat of categories || []) {
    for (const pkg of cat.packages || []) {
      docs.push({
        ...pkg,
        categoryId: cat.id,
        categoryLabel: cat.label,
        categoryShortDesc: cat.shortDesc || "",
        order,
        updatedAt: new Date().toISOString(),
      });
      order += 1;
    }
  }
  return docs;
}

async function safeGetCollectionDocs(collectionName, sortByOrder = true) {
  try {
    const snap = await getDocs(collection(db, collectionName));
    const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return sortByOrder
      ? docs.sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      : docs;
  } catch {
    return [];
  }
}

export async function fetchFirestoreCmsSnapshot() {
  if (!isFirebaseConfigured || !db) {
    return {
      packageCategories: cloneData(defaultPackageCategories),
      courses: cloneData(initialCourses),
      careerPaths: cloneData(careerPathsData),
      mentors: cloneData(mentorsData),
      testimonials: cloneData(studentTestimonials),
      firestoreHasPackages: false,
      firestoreHasCourses: false,
      firestoreHasCareerPaths: false,
      firestoreHasMentors: false,
      firestoreHasTestimonials: false,
      usingFallback: true,
    };
  }

  const [pkgDocs, courseDocs, careerDocs, mentorDocs, testimonialDocs] =
    await Promise.all([
      safeGetCollectionDocs("packages", false),
      safeGetCollectionDocs("courses", true),
      safeGetCollectionDocs("careerPaths", true),
      safeGetCollectionDocs("mentors", true),
      safeGetCollectionDocs("testimonials", true),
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
    courses: firestoreHasCourses ? courseDocs : cloneData(initialCourses),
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

export function subscribeFirestoreCms({ onData, onError }) {
  if (!isFirebaseConfigured || !db) {
    return () => {};
  }

  let pkgDocs = null;
  let courseDocs = null;
  let careerDocs = null;
  let mentorDocs = null;
  let testimonialDocs = null;

  const emitIfReady = () => {
    if (
      pkgDocs === null ||
      courseDocs === null ||
      careerDocs === null ||
      mentorDocs === null ||
      testimonialDocs === null
    ) {
      return;
    }
    const firestoreHasPackages = pkgDocs.length > 0;
    const firestoreHasCourses = courseDocs.length > 0;
    const firestoreHasCareerPaths = careerDocs.length > 0;
    const firestoreHasMentors = mentorDocs.length > 0;
    const firestoreHasTestimonials = testimonialDocs.length > 0;

    onData({
      packageCategories: firestoreHasPackages
        ? groupPackagesIntoCategories(pkgDocs)
        : cloneData(defaultPackageCategories),
      courses: firestoreHasCourses ? courseDocs : cloneData(initialCourses),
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
    });
  };

  const unsubPkg = onSnapshot(
    collection(db, "packages"),
    (snap) => {
      pkgDocs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      emitIfReady();
    },
    (err) => onError?.(err)
  );

  const unsubCourses = onSnapshot(
    collection(db, "courses"),
    (snap) => {
      courseDocs = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      emitIfReady();
    },
    (err) => onError?.(err)
  );

  const unsubCareers = onSnapshot(
    collection(db, "careerPaths"),
    (snap) => {
      careerDocs = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      emitIfReady();
    },
    (err) => {
      careerDocs = [];
      emitIfReady();
      onError?.(err);
    }
  );

  const unsubMentors = onSnapshot(
    collection(db, "mentors"),
    (snap) => {
      mentorDocs = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      emitIfReady();
    },
    (err) => {
      mentorDocs = [];
      emitIfReady();
      onError?.(err);
    }
  );

  const unsubTestimonials = onSnapshot(
    collection(db, "testimonials"),
    (snap) => {
      testimonialDocs = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      emitIfReady();
    },
    (err) => {
      testimonialDocs = [];
      emitIfReady();
      onError?.(err);
    }
  );

  return () => {
    unsubPkg();
    unsubCourses();
    unsubCareers();
    unsubMentors();
    unsubTestimonials();
  };
}

export async function syncPackagesToFirestore(nextCategories, previousCategories) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured.");
  }

  const nextDocs = flattenCategoriesToPackageDocs(nextCategories);
  const prevDocs = flattenCategoriesToPackageDocs(previousCategories);
  const nextIds = new Set(nextDocs.map((d) => d.id));

  const batch = writeBatch(db);
  for (const pkgDoc of nextDocs) {
    batch.set(doc(db, "packages", pkgDoc.id), pkgDoc);
  }
  for (const prevDoc of prevDocs) {
    if (!nextIds.has(prevDoc.id)) {
      batch.delete(doc(db, "packages", prevDoc.id));
    }
  }

  await batch.commit();
}

export async function syncCoursesToFirestore(nextCourses, previousCourses) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured.");
  }

  const nextIds = new Set(nextCourses.map((c) => c.id));
  const batch = writeBatch(db);

  nextCourses.forEach((course, idx) => {
    batch.set(doc(db, "courses", course.id), {
      ...course,
      order: idx,
      updatedAt: course.updatedAt || new Date().toISOString().slice(0, 10),
    });
  });

  for (const prevCourse of previousCourses || []) {
    if (!nextIds.has(prevCourse.id)) {
      batch.delete(doc(db, "courses", prevCourse.id));
    }
  }

  await batch.commit();
}

export async function deleteSingleCourseFromFirestore(courseId) {
  if (!isFirebaseConfigured || !db) return;
  await deleteDoc(doc(db, "courses", courseId));
}

async function syncCollectionDocs(collectionName, nextItems, previousItems) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured.");
  }

  const nextIds = new Set(nextItems.map((item) => item.id));
  const batch = writeBatch(db);

  nextItems.forEach((item, idx) => {
    batch.set(doc(db, collectionName, item.id), {
      ...item,
      order: idx,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  });

  for (const prevItem of previousItems || []) {
    if (!nextIds.has(prevItem.id)) {
      batch.delete(doc(db, collectionName, prevItem.id));
    }
  }

  await batch.commit();
}

export async function syncCareerPathsToFirestore(
  nextCareerPaths,
  previousCareerPaths
) {
  await syncCollectionDocs("careerPaths", nextCareerPaths, previousCareerPaths);
}

export async function syncMentorsToFirestore(nextMentors, previousMentors) {
  await syncCollectionDocs("mentors", nextMentors, previousMentors);
}

export async function syncTestimonialsToFirestore(
  nextTestimonials,
  previousTestimonials
) {
  await syncCollectionDocs("testimonials", nextTestimonials, previousTestimonials);
}

export async function seedStarterDataToFirestore() {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured.");
  }

  const batch = writeBatch(db);
  const pkgDocs = flattenCategoriesToPackageDocs(defaultPackageCategories);

  for (const pkgDoc of pkgDocs) {
    batch.set(doc(db, "packages", pkgDoc.id), pkgDoc);
  }

  initialCourses.forEach((course, idx) => {
    batch.set(doc(db, "courses", course.id), {
      ...course,
      order: idx,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  });

  careerPathsData.forEach((career, idx) => {
    batch.set(doc(db, "careerPaths", career.id), {
      ...career,
      order: idx,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  });

  mentorsData.forEach((mentor, idx) => {
    batch.set(doc(db, "mentors", mentor.id), {
      ...mentor,
      order: idx,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  });

  studentTestimonials.forEach((item, idx) => {
    batch.set(doc(db, "testimonials", item.id), {
      ...item,
      order: idx,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  });

  await batch.commit();
}

