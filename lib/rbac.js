export const ADMIN_PERMISSIONS = [
  {
    key: "manage_packages",
    label: "Manage Packages",
    description: "Create, price, and reorder bundle tiers.",
  },
  {
    key: "manage_courses",
    label: "Manage Courses & Videos",
    description: "Add courses, modules, Cloudinary/video lessons & PDFs.",
  },
  {
    key: "manage_career_paths",
    label: "Career Path Covers",
    description: "Customize homepage career path cards & images.",
  },
  {
    key: "manage_testimonials",
    label: "Mentors & Testimonials",
    description: "Edit homepage mentors and student success stories.",
  },
  {
    key: "manage_orders",
    label: "Orders & Revenue",
    description: "View Razorpay transactions and GST revenue reports.",
  },
  {
    key: "manage_settings",
    label: "Settings & Cloudinary",
    description: "Access Cloudinary settings, seed & JSON export.",
  },
];

export const ALL_ADMIN_PERMISSION_KEYS = ADMIN_PERMISSIONS.map((p) => p.key);

export function isSuperAdmin(profile) {
  return profile?.role === "super_admin";
}

export function isPendingAdmin(profile) {
  if (!profile || profile.role !== "admin") return false;
  if (profile.status === "rejected" || profile.status === "revoked") {
    return false;
  }
  if (profile.status === "approved" || profile.isApproved === true) {
    return false;
  }
  return true;
}

export function isRevokedAdmin(profile) {
  return (
    profile?.role === "admin" &&
    (profile.status === "rejected" || profile.status === "revoked")
  );
}

export function isApprovedAdmin(profile) {
  if (!profile) return false;
  if (profile.role === "super_admin") return true;
  if (profile.role !== "admin") return false;
  if (profile.status === "rejected" || profile.status === "revoked") {
    return false;
  }
  return profile.status === "approved" || profile.isApproved === true;
}

export function isRegularUser(profile) {
  return profile?.role === "user" || profile?.role === "student";
}

export function hasAdminPermission(profile, permissionKey) {
  if (!isApprovedAdmin(profile)) return false;
  if (isSuperAdmin(profile)) return true;
  if (!permissionKey) return true;
  const perms = Array.isArray(profile.permissions) ? profile.permissions : [];
  return perms.includes(permissionKey);
}

export function getAdminStatusMeta(profile) {
  if (!profile) {
    return { label: "Unknown", status: "unknown" };
  }
  if (profile.role === "super_admin") {
    return { label: "Super Admin", status: "super_admin" };
  }
  if (profile.status === "rejected") {
    return { label: "Rejected", status: "rejected" };
  }
  if (profile.status === "revoked") {
    return { label: "Revoked", status: "revoked" };
  }
  if (isApprovedAdmin(profile)) {
    return { label: "Approved", status: "approved" };
  }
  return { label: "Pending", status: "pending" };
}

