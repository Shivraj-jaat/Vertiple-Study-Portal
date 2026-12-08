"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";
import {
  ADMIN_PERMISSIONS,
  ALL_ADMIN_PERMISSION_KEYS,
  getAdminStatusMeta,
  isSuperAdmin,
} from "@/lib/rbac";

const STATUS_BADGE_STYLES = {
  super_admin: "border-purple-200 bg-purple-50 text-purple-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-700",
  revoked: "border-rose-200 bg-rose-50 text-rose-700",
};

function AdminRecordCard({ admin, busyUid, onAction }) {
  const [selectedPerms, setSelectedPerms] = useState(() =>
    admin.permissions?.length > 0
      ? [...admin.permissions]
      : admin.status === "pending"
        ? [...ALL_ADMIN_PERMISSION_KEYS]
        : []
  );

  const meta = getAdminStatusMeta(admin);
  const badgeStyle =
    STATUS_BADGE_STYLES[meta.status] || STATUS_BADGE_STYLES.pending;
  const isBusy = busyUid === admin.uid;

  const togglePerm = (key) => {
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    );
  };

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-extrabold text-slate-900">
              {admin.name}
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}
            >
              {meta.status === "super_admin" ? (
                <ShieldCheck className="h-3 w-3" />
              ) : meta.status === "pending" ? (
                <Clock className="h-3 w-3" />
              ) : null}
              {meta.label}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-600">
            {admin.email}
            {admin.phone ? ` • ${admin.phone}` : ""}
          </p>
          {admin.adminNote && (
            <p className="mt-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600 ring-1 ring-slate-200/70">
              Note: {admin.adminNote}
            </p>
          )}
        </div>

        <div className="shrink-0 text-right text-[11px] text-slate-400">
          <p className="font-mono">{admin.uid}</p>
          {admin.createdAt && (
            <p className="mt-0.5">
              Requested:{" "}
              {new Date(admin.createdAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
          )}
        </div>
      </div>

      {admin.role === "super_admin" ? (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-purple-200 bg-purple-50/70 px-4 py-3 text-xs font-semibold text-purple-800">
          <ShieldCheck className="h-4 w-4 text-purple-600" />
          <span>
            Primary Super Admin — unrestricted system access &amp; admin
            approval authority.
          </span>
        </div>
      ) : (
        <>
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold text-slate-700">
              Granular Admin Permissions
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {ADMIN_PERMISSIONS.map((perm) => {
                const checked = selectedPerms.includes(perm.key);
                return (
                  <label
                    key={perm.key}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-colors ${
                      checked
                        ? "border-indigo-300 bg-indigo-50/60"
                        : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePerm(perm.key)}
                      className="mt-0.5 h-3.5 w-3.5 accent-indigo-600"
                    />
                    <span>
                      <strong className="block text-slate-900">
                        {perm.label}
                      </strong>
                      <span className="text-[11px] text-slate-500">
                        {perm.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 pt-4">
            {admin.status !== "approved" && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(admin.uid, "approve", selectedPerms)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>
                  {isBusy ? "Updating..." : "Approve Admin Access"}
                </span>
              </button>
            )}

            {admin.status === "approved" && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  onAction(admin.uid, "permissions", selectedPerms)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{isBusy ? "Saving..." : "Save Permissions"}</span>
              </button>
            )}

            {admin.status === "pending" && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(admin.uid, "reject", [])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
              >
                <UserX className="h-3.5 w-3.5" />
                <span>Reject Request</span>
              </button>
            )}

            {admin.status === "approved" && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(admin.uid, "revoke", [])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
              >
                <UserX className="h-3.5 w-3.5" />
                <span>Revoke Access</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function ManageAdminsPage() {
  const { userProfile } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyUid, setBusyUid] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchAdmins = useCallback(async () => {
    if (!auth?.currentUser) return;
    setLoading(true);
    setError("");
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${idToken}` },
        cache: "no-store",
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.ok) {
        throw new Error(
          result.error || result.message || "Failed to fetch admin accounts."
        );
      }
      setAdmins(result.admins || []);
    } catch (err) {
      setError(err?.message || "Could not load admin accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSuperAdmin(userProfile)) return undefined;
    let active = true;
    Promise.resolve().then(() => {
      if (active) fetchAdmins();
    });
    return () => {
      active = false;
    };
  }, [userProfile, fetchAdmins]);

  if (!isSuperAdmin(userProfile)) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-10 text-center shadow-xs">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-500" />
        <h1 className="mt-3 text-xl font-extrabold text-slate-900">
          Super Admin Access Only
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Only the primary Super Admin can view, approve, or revoke admin
          accounts.
        </p>
      </div>
    );
  }

  const handleAction = async (targetUid, action, permissions) => {
    if (!auth?.currentUser) return;
    setBusyUid(targetUid);
    setError("");
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ targetUid, action, permissions }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.ok) {
        throw new Error(
          result.error || result.message || "Failed to update admin status."
        );
      }
      await fetchAdmins();
      const verb =
        action === "approve"
          ? "approved"
          : action === "reject"
            ? "rejected"
            : action === "revoke"
              ? "revoked"
              : "updated permissions for";
      showToast(`Successfully ${verb} ${result.admin?.name || "admin"}.`);
    } catch (err) {
      setError(err?.message || "Action failed.");
    } finally {
      setBusyUid("");
    }
  };

  const pendingCount = admins.filter((a) => a.status === "pending").length;
  const approvedCount = admins.filter(
    (a) => a.role === "admin" && a.status === "approved"
  ).length;
  const revokedCount = admins.filter(
    (a) => a.status === "rejected" || a.status === "revoked"
  ).length;

  const filteredAdmins = admins.filter((a) => {
    const matchesSearch =
      !search.trim() ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "pending" && a.status === "pending") ||
      (statusFilter === "approved" &&
        (a.status === "approved" || a.role === "super_admin")) ||
      (statusFilter === "revoked" &&
        (a.status === "rejected" || a.status === "revoked"));
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-600">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Super Admin Governance</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Admin Requests &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Approve pending admin registrations, revoke access, and assign
            granular CMS permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdmins}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Pending Requests
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Approved Admins
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {approvedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
            Rejected / Revoked
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {revokedCount}
          </p>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Search & Status Tabs */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search admins by name or email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All" },
            { id: "pending", label: "Pending" },
            { id: "approved", label: "Approved" },
            { id: "revoked", label: "Rejected / Revoked" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                statusFilter === tab.id
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm font-medium text-slate-500">
          Loading admin accounts...
        </div>
      ) : filteredAdmins.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No matching admin accounts found.
        </div>
      ) : (
        <div className="space-y-5">
          {filteredAdmins.map((admin) => (
            <AdminRecordCard
              key={`${admin.uid}-${admin.status}-${(admin.permissions || []).join(",")}`}
              admin={admin}
              busyUid={busyUid}
              onAction={handleAction}
            />
          ))}
        </div>
      )}
    </div>
  );
}

