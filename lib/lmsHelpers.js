import { flattenAllPackages } from "@/lib/cmsHelpers";
import { isApprovedAdmin } from "@/lib/rbac";

export function isCourseUnlocked(course, userProfile) {
  if (!course || !userProfile) return false;
  if (isApprovedAdmin(userProfile)) return true;
  const owned = userProfile.purchasedPackages || [];
  const required = course.assignedPackages || [];
  return owned.some((pkgId) => required.includes(pkgId));
}

export function getCourseLessonsFlat(course) {
  const flat = [];
  let index = 0;
  for (const mod of course?.modules || []) {
    for (const lesson of mod.lessons || []) {
      index += 1;
      flat.push({
        ...lesson,
        moduleId: mod.id,
        moduleTitle: mod.title,
        lessonNumber: index,
      });
    }
  }
  return flat;
}

export function getCourseProgress(course, completedLessonsMap) {
  const allLessons = getCourseLessonsFlat(course);
  const totalLessons = allLessons.length;
  const completedIds = new Set(completedLessonsMap?.[course?.id] || []);
  const completedCount = allLessons.filter((l) =>
    completedIds.has(l.id)
  ).length;
  const percent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return {
    totalLessons,
    completedCount,
    percent,
    completedIds,
  };
}

export function getPurchasedPackageDetails(userProfile, packageCategories) {
  const allPackages = flattenAllPackages(packageCategories);
  const pkgMap = new Map(allPackages.map((p) => [p.id, p]));
  const ownedIds = userProfile?.purchasedPackages || [];
  return ownedIds.map(
    (id) =>
      pkgMap.get(id) || {
        id,
        name: id,
        categoryLabel: "Course Package",
        price: "Enrolled",
        access: "Lifetime Access",
      }
  );
}

