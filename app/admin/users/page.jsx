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
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import {
  ADMIN_PERMISSIONS,
  ALL_ADMIN_PERMISSION_KEYS,
  getAdminStatusMeta,
  isSuperAdmin,
} from "@/lib/rbac";

const STATUS_BADGE_STYLES = {
  super_admin: "cb-badge-primary",
  approved: "cb-badge-up",
  pending: "cb-badge-warn",
  rejected: "cb-badge-down",
  revoked: "cb-badge-down",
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
    <div className="cb-pane p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--cb-line)] pb-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-extrabold text-[var(--cb-text)]">
              {admin.name}
            </h2>
            <span className={`cb-badge text-[11px] ${badgeStyle}`}>
              {meta.status === "super_admin" ? (
                <ShieldCheck className="h-3 w-3" />
              ) : meta.status === "pending" ? (
                <Clock className="h-3 w-3" />
              ) : null}
              {meta.label}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-[var(--cb-muted)]">
            {admin.email}
            {admin.phone ? ` • ${admin.phone}` : ""}
          </p>
          {admin.adminNote && (
            <p className="cb-well mt-1.5 px-3 py-1.5 text-xs text-[var(--cb-muted)]">
              Note: {admin.adminNote}
            </p>
          )}
        </div>

        <div className="shrink-0 text-right text-[11px] text-[var(--cb-muted)]">
          <p className="font-mono">{admin.uid}</p>
          {admin.createdAt && (
            <p className="cb-tabular mt-0.5">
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
        <div className="cb-well mt-4 flex items-center gap-2 px-4 py-3 text-xs font-semibold text-[var(--cb-primary)]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            Primary Super Admin — unrestricted system access &amp; admin
            approval authority.
          </span>
        </div>
      ) : (
        <>
          <div className="mt-4">
            <p className="mb-2 text-xs font-bold text-[var(--cb-text)]">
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
                        ? "border-[var(--cb-primary)]/45 bg-[var(--cb-glass-3)]"
                        : "border-[var(--cb-line)] bg-[var(--cb-well)] hover:border-[var(--cb-primary)]/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePerm(perm.key)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[var(--cb-primary)]"
                    />
                    <span>
                      <strong className="block text-[var(--cb-text)]">
                        {perm.label}
                      </strong>
                      <span className="text-[11px] text-[var(--cb-muted)]">
                        {perm.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[var(--cb-line)] pt-4">
            {admin.status !== "approved" && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(admin.uid, "approve", selectedPerms)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-up)] px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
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
                className="cb-btn cb-btn-primary px-4 py-2 text-xs font-bold disabled:opacity-60"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{isBusy ? "Saving..." : "Save Permissions"}</span>
              </button>
            )}

            {admin.status === "pending" && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(admin.uid, "reject", [], admin.name || admin.email)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-2 text-xs font-bold text-[var(--cb-down)] hover:brightness-105 disabled:opacity-60"
              >
                <UserX className="h-3.5 w-3.5" />
                <span>Reject Request</span>
              </button>
            )}

            {admin.status === "approved" && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(admin.uid, "revoke", [], admin.name || admin.email)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-2 text-xs font-bold text-[var(--cb-down)] hover:brightness-105 disabled:opacity-60"
              >
                <UserX className="h-3.5 w-3.5" />
                <span>Revoke Access</span>
              </button>
            )}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmAdminAction)}
        title={
          confirmAdminAction?.action === "reject"
            ? "Reject Admin Request"
            : "Revoke Admin Access"
        }
        message={
          confirmAdminAction
            ? `Are you sure you want to ${confirmAdminAction.action} admin access for ${confirmAdminAction.label}?`
            : ""
        }
        confirmLabel={
          confirmAdminAction?.action === "reject"
            ? "Reject Request"
            : "Revoke Access"
        }
        busy={Boolean(busyUid)}
        onCancel={() => setConfirmAdminAction(null)}
        onConfirm={() => {
          const pending = confirmAdminAction;
          setConfirmAdminAction(null);
          if (pending) {
            executeAction(pending.targetUid, pending.action, pending.permissions);
          }
        }}
      />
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
      <div className="cb-pane p-10 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[var(--cb-down)]" />
        <h1 className="mt-3 text-xl font-extrabold text-[var(--cb-text)]">
          Super Admin Access Only
        </h1>
        <p className="mt-1.5 text-sm text-[var(--cb-muted)]">
          Only the primary Super Admin can view, approve, or revoke admin
          accounts.
        </p>
      </div>
    );
  }

  const [confirmAdminAction, setConfirmAdminAction] = useState(null);

  const executeAction = async (targetUid, action, permissions) => {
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

  const handleAction = (targetUid, action, permissions, label = "this admin") => {
    if (action === "reject" || action === "revoke") {
      setConfirmAdminAction({ targetUid, action, permissions, label });
      return;
    }
    executeAction(targetUid, action, permissions);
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
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Super Admin Governance</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-[var(--cb-text)]">
            Admin Requests &amp; Permissions
          </h1>
          <p className="mt-1 text-sm text-[var(--cb-muted)]">
            Approve pending admin registrations, revoke access, and assign
            granular CMS permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdmins}
          disabled={loading}
          className="cb-btn cb-btn-ghost px-4 py-2.5 text-xs font-bold"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="cb-pane p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--cb-warn)]">
            Pending Requests
          </p>
          <p className="cb-tabular mt-2 text-3xl font-extrabold text-[var(--cb-text)]">
            {pendingCount}
          </p>
        </div>
        <div className="cb-pane p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--cb-up)]">
            Approved Admins
          </p>
          <p className="cb-tabular mt-2 text-3xl font-extrabold text-[var(--cb-text)]">
            {approvedCount}
          </p>
        </div>
        <div className="cb-pane p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--cb-down)]">
            Rejected / Revoked
          </p>
          <p className="cb-tabular mt-2 text-3xl font-extrabold text-[var(--cb-text)]">
            {revokedCount}
          </p>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="cb-pane-float fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[var(--cb-up)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-3 text-sm font-medium text-[var(--cb-down)]">
          {error}
        </div>
      )}

      {/* Search & Status Tabs */}
      <div className="cb-pane flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search admins by name or email..."
            className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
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
              className={`cb-btn px-3.5 py-2 text-xs font-bold ${
                statusFilter === tab.id ? "cb-btn-ink" : "cb-btn-ghost"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="cb-pane p-12 text-center text-sm font-medium text-[var(--cb-muted)]">
          Loading admin accounts...
        </div>
      ) : filteredAdmins.length === 0 ? (
        <div className="cb-pane border-dashed p-12 text-center text-sm text-[var(--cb-muted)]">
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

      <ConfirmDialog
        open={Boolean(confirmAdminAction)}
        title={
          confirmAdminAction?.action === "reject"
            ? "Reject Admin Request"
            : "Revoke Admin Access"
        }
        message={
          confirmAdminAction
            ? `Are you sure you want to ${confirmAdminAction.action} admin access for ${confirmAdminAction.label}?`
            : ""
        }
        confirmLabel={
          confirmAdminAction?.action === "reject"
            ? "Reject Request"
            : "Revoke Access"
        }
        busy={Boolean(busyUid)}
        onCancel={() => setConfirmAdminAction(null)}
        onConfirm={() => {
          const pending = confirmAdminAction;
          setConfirmAdminAction(null);
          if (pending) {
            executeAction(pending.targetUid, pending.action, pending.permissions);
          }
        }}
      />
    </div>
  );
}

