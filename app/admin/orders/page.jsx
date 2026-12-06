"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  IndianRupee,
  PackageCheck,
  Receipt,
  Search,
  TrendingUp,
} from "lucide-react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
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

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      return undefined;
    }

    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err?.message || "Could not load orders from Firestore.");
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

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
      accent: "bg-emerald-50 text-emerald-600 ring-emerald-200",
    },
    {
      label: "Packages Sold",
      value: paidOrders.length,
      sub: `${orders.length} total order records`,
      icon: PackageCheck,
      accent: "bg-indigo-50 text-indigo-600 ring-indigo-200",
    },
    {
      label: "18% GST Component",
      value: formatInrValue(totalGst),
      sub: "Tracked for tax accounting",
      icon: Receipt,
      accent: "bg-amber-50 text-amber-600 ring-amber-200",
    },
    {
      label: "Average Order Value",
      value: formatInrValue(avgOrder),
      sub: "Per paid enrollment",
      icon: TrendingUp,
      accent: "bg-purple-50 text-purple-600 ring-purple-200",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Orders &amp; Revenue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track verified Razorpay enrollments, GST-inclusive accounting, and
            student receipts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredOrders.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-40"
        >
          <Download className="h-4 w-4 text-indigo-600" />
          <span>Export Orders CSV</span>
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${kpi.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {loading ? "—" : kpi.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, package, order ID, or payment ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading orders from Firestore...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <Receipt className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-base font-bold text-slate-900">
              No orders recorded yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Verified Razorpay purchases will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-bold">Student</th>
                  <th className="px-5 py-3.5 font-bold">Package</th>
                  <th className="px-5 py-3.5 font-bold">Order / Payment ID</th>
                  <th className="px-5 py-3.5 font-bold">Amount (GST Incl.)</th>
                  <th className="px-5 py-3.5 font-bold">Status</th>
                  <th className="px-5 py-3.5 font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-900">
                        {order.userName || "Student"}
                      </p>
                      <p className="text-slate-500">{order.userEmail}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-block rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700">
                        {order.packageTitle || order.packageId}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-[11px] text-slate-700">
                      <p>{order.orderId || order.id}</p>
                      <p className="text-slate-400">
                        {order.razorpayPaymentId}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-extrabold text-slate-900">
                        {formatInrValue(order.amount)}
                      </p>
                      {order.baseAmount != null && (
                        <p className="text-[11px] text-slate-500">
                          Base ₹{order.baseAmount} + GST ₹{order.gstAmount}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold capitalize text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        {order.status || "paid"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {formatOrderDate(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
