import {
  careerPathsData,
  defaultAdminSettings,
  initialCourses,
  mentorsData,
  packageCategories,
  studentTestimonials,
} from "@/data/siteData";

export function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function getDefaultCmsSnapshot() {
  return {
    packageCategories: cloneData(packageCategories),
    courses: cloneData(initialCourses),
    careerPaths: cloneData(careerPathsData),
    mentors: cloneData(mentorsData),
    testimonials: cloneData(studentTestimonials),
    settings: { ...defaultAdminSettings },
  };
}

export function getInitials(name, fallback = "VC") {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function compressImageFileToDataUrl(file, maxWidth = 960, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file selected."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Invalid image data."));
        return;
      }
      const img = new window.Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function parseInrValue(priceStr) {
  if (typeof priceStr === "number") return priceStr;
  const numeric = Number(String(priceStr || "").replace(/[^\d]/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
}

export function formatInrValue(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) return "₹0";
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export function computeDiscountPercent(priceNum, originalPriceNum) {
  if (!originalPriceNum || originalPriceNum <= priceNum) return "";
  const pct = Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100);
  return pct > 0 ? `${pct}% OFF` : "";
}

export function flattenAllPackages(categories) {
  return (categories || []).flatMap((cat) =>
    (cat.packages || []).map((pkg) => ({
      ...pkg,
      categoryId: cat.id,
      categoryLabel: cat.label,
    }))
  );
}

export function getCourseMetrics(courses) {
  const list = courses || [];
  let totalModules = 0;
  let totalLessons = 0;
  let freePreviews = 0;

  for (const course of list) {
    const mods = course.modules || [];
    totalModules += mods.length;
    for (const mod of mods) {
      const lessons = mod.lessons || [];
      totalLessons += lessons.length;
      for (const lesson of lessons) {
        if (lesson.isFreePreview) freePreviews += 1;
      }
    }
  }

  return {
    totalCourses: list.length,
    publishedCourses: list.filter((c) => c.published).length,
    draftCourses: list.filter((c) => !c.published).length,
    totalModules,
    totalLessons,
    freePreviews,
  };
}

export function createUniqueId(prefix = "item") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}`;
}

export function slugifyId(text, prefix = "item") {
  const slug = String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${prefix}-${slug || Date.now()}`;
}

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

  for (const cat of packageCategories) {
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

export function sanitizeCoursesForPersistence(courses) {
  return (courses || []).map((course) => ({
    ...course,
    thumbnail:
      typeof course.thumbnail === "string" &&
      !course.thumbnail.startsWith("blob:")
        ? course.thumbnail
        : "",
    modules: (course.modules || []).map((mod) => ({
      ...mod,
      lessons: (mod.lessons || []).map((lesson) => {
        const clean = {
          id: lesson.id,
          title: lesson.title || "",
          videoSourceType:
            lesson.videoSourceType === "cloudinary" || lesson.cloudinaryPublicId
              ? "cloudinary"
              : "url",
          cloudinaryPublicId: String(lesson.cloudinaryPublicId || "").trim(),
          videoUrl:
            typeof lesson.videoUrl === "string" &&
            !lesson.videoUrl.startsWith("blob:")
              ? lesson.videoUrl
              : "",
          duration: lesson.duration || "10:00",
          isFreePreview: Boolean(lesson.isFreePreview),
          resourceLabel: lesson.resourceLabel || "",
          resourceUrl: lesson.resourceUrl || "",
        };
        return clean;
      }),
    })),
  }));
}

