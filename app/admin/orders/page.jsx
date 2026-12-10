"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  IndianRupee,
  PackageCheck,
  Receipt,
  RefreshCw,
  Search,
  TrendingUp,
} from "lucide-react";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { formatInrValue } from "@/lib/cmsHelpers";

function formatOrderDate(createdAt) {
  if (!createdAt) return "—";
  try {
    const date =
      typeof createdAt.toDate === "function"
        ? createdAt.toDate()
        : new Date(createdAt);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(() => isFirebaseConfigured);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    if (!isFirebaseConfigured || !auth?.currentUser) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch("/api/admin/orders", {
        headers: { Authorization: `Bearer ${idToken}` },
        cache: "no-store",
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok || !result.ok) {
        throw new Error(
          result.error || result.message || "Could not load orders."
        );
      }
      setOrders(result.orders || []);
    } catch (err) {
      setError(err?.message || "Could not load orders from server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const paidOrders = orders.filter((o) => o.status === "paid");
  const totalRevenue = paidOrders.reduce(
    (sum, o) => sum + Number(o.amount || 0),
    0
  );
  const totalGst = paidOrders.reduce(
    (sum, o) => sum + Number(o.gstAmount || 0),
    0
  );
  const avgOrder =
    paidOrders.length > 0 ? Math.round(totalRevenue / paidOrders.length) : 0;

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      String(order.orderId || "").toLowerCase().includes(term) ||
      String(order.userName || "").toLowerCase().includes(term) ||
      String(order.userEmail || "").toLowerCase().includes(term) ||
      String(order.packageTitle || "").toLowerCase().includes(term) ||
      String(order.razorpayPaymentId || "").toLowerCase().includes(term);

    return matchesStatus && matchesSearch;
  });

  const handleExportCsv = () => {
    const headers = [
      "Order ID",
      "Payment ID",
      "Student Name",
      "Student Email",
      "Package",
      "Base Amount (INR)",
      "GST 18% (INR)",
      "Total Paid (INR)",
      "Status",
      "Date",
    ];

    const rows = filteredOrders.map((o) => [
      o.orderId || o.id,
      o.razorpayPaymentId || "",
      o.userName || "",
      o.userEmail || "",
      o.packageTitle || o.packageId || "",
      o.baseAmount ?? "",
      o.gstAmount ?? "",
      o.amount ?? "",
      o.status || "",
      formatOrderDate(o.createdAt),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vertiple-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    {
      label: "Total Revenue",
      value: formatInrValue(totalRevenue),
      sub: "GST-inclusive gross sales",
      icon: IndianRupee,
      accent: "bg-[var(--cb-up-soft)] text-[var(--cb-up)]",
    },
    {
      label: "Packages Sold",
      value: paidOrders.length,
      sub: `${orders.length} total order records`,
      icon: PackageCheck,
      accent: "bg-[var(--cb-well)] text-[var(--cb-primary)]",
    },
    {
      label: "18% GST Component",
      value: formatInrValue(totalGst),
      sub: "Tracked for tax accounting",
      icon: Receipt,
      accent: "bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]",
    },
    {
      label: "Average Order Value",
      value: formatInrValue(avgOrder),
      sub: "Per paid enrollment",
      icon: TrendingUp,
      accent: "bg-[var(--cb-well)] text-[var(--cb-accent-2)]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--cb-text)]">
            Orders &amp; Revenue
          </h1>
          <p className="mt-1 text-sm text-[var(--cb-muted)]">
            Track verified Razorpay enrollments, GST-inclusive accounting, and
            student receipts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="cb-btn cb-btn-ghost px-4 py-2.5 text-xs font-bold disabled:opacity-40"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredOrders.length === 0}
            className="cb-btn cb-btn-ghost px-4 py-2.5 text-xs font-bold disabled:opacity-40"
          >
            <Download className="h-4 w-4 text-[var(--cb-primary)]" />
            <span>Export Orders CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-3 text-sm font-medium text-[var(--cb-down)]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="cb-pane p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--cb-muted)]">
                  {kpi.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-[var(--cb-line)] ${kpi.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="cb-tabular mt-3 text-2xl font-extrabold text-[var(--cb-text)] sm:text-3xl">
                {loading ? "—" : kpi.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--cb-muted)]">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      <div className="cb-pane flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, package, order ID, or payment ID..."
            className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="cb-input px-4 py-2.5 text-sm font-medium"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="cb-pane overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--cb-muted)]">
            Loading orders from Firestore...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <Receipt className="mx-auto h-8 w-8 text-[var(--cb-muted)]" />
            <p className="mt-3 text-base font-bold text-[var(--cb-text)]">
              No orders recorded yet
            </p>
            <p className="mt-1 text-sm text-[var(--cb-muted)]">
              Verified Razorpay purchases will appear here automatically.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Order Cards */}
            <div className="divide-y divide-[var(--cb-line)] md:hidden">
              {filteredOrders.map((order) => (
                <div key={order.id} className="space-y-2 p-4 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[var(--cb-text)]">
                        {order.userName || "Student"}
                      </p>
                      <p className="truncate text-[var(--cb-muted)]">
                        {order.userEmail}
                      </p>
                    </div>
                    <span className="cb-tabular shrink-0 font-extrabold text-[var(--cb-text)]">
                      {formatInrValue(order.amount)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-[var(--cb-primary)]">
                      {order.packageTitle || order.packageId}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold capitalize text-[var(--cb-up)]">
                      <CheckCircle2 className="h-3 w-3" />
                      {order.status || "paid"}
                    </span>
                  </div>
                  <div className="cb-tabular flex items-center justify-between font-mono text-[10px] text-[var(--cb-muted)]">
                    <span className="truncate">{order.orderId || order.id}</span>
                    <span>{formatOrderDate(order.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Orders Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="border-b border-[var(--cb-line)] uppercase tracking-wider text-[var(--cb-muted)]">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Student</th>
                    <th className="px-5 py-3.5 font-bold">Package</th>
                    <th className="px-5 py-3.5 font-bold">Order / Payment ID</th>
                    <th className="px-5 py-3.5 font-bold">Amount (GST Incl.)</th>
                    <th className="px-5 py-3.5 font-bold">Status</th>
                    <th className="px-5 py-3.5 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cb-line)]">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-[var(--cb-glass-2)]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-[var(--cb-text)]">
                          {order.userName || "Student"}
                        </p>
                        <p className="text-[var(--cb-muted)]">{order.userEmail}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-semibold text-[var(--cb-primary)]">
                          {order.packageTitle || order.packageId}
                        </span>
                      </td>
                      <td className="cb-tabular px-5 py-4 font-mono text-[11px] text-[var(--cb-text)]">
                        <p>{order.orderId || order.id}</p>
                        <p className="text-[var(--cb-muted)]">
                          {order.razorpayPaymentId}
                        </p>
                      </td>
                      <td className="cb-tabular px-5 py-4">
                        <p className="font-extrabold text-[var(--cb-text)]">
                          {formatInrValue(order.amount)}
                        </p>
                        {order.baseAmount != null && (
                          <p className="text-[11px] text-[var(--cb-muted)]">
                            Base ₹{order.baseAmount} + GST ₹{order.gstAmount}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 font-bold capitalize text-[var(--cb-up)]">
                          <CheckCircle2 className="h-3 w-3" />
                          {order.status || "paid"}
                        </span>
                      </td>
                      <td className="cb-tabular px-5 py-4 text-[var(--cb-muted)]">
                        {formatOrderDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
