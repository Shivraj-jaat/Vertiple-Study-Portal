"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { siteConfig } from "@/data/siteData";
import { parseInrValue } from "@/lib/cmsHelpers";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutModal({ pkg, onClose }) {
  const router = useRouter();
  const { user, userProfile, refreshProfile } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && !processing) onClose?.();
    };
    if (pkg) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => document.removeEventListener("keydown", handleEsc);
  }, [pkg, processing, onClose]);

  if (!pkg || !user) return null;

  const totalAmount = parseInrValue(pkg.price);
  const baseAmount = Math.round((totalAmount / 1.18) * 100) / 100;
  const gstAmount = Math.round((totalAmount - baseAmount) * 100) / 100;

  const handlePayNow = async () => {
    setError("");
    setStatusMessage("");
    setProcessing(true);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error(
          "Could not load Razorpay Checkout SDK. Check your internet connection."
        );
      }

      const idToken = await user.getIdToken();

      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          packageId: pkg.id,
          userId: user.uid,
        }),
      });

      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) {
        throw new Error(
          orderData.error ||
            orderData.message ||
            "Failed to initiate payment order."
        );
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: siteConfig.brandName,
        description: `${orderData.packageTitle} (GST Inclusive)`,
        order_id: orderData.orderId,
        prefill: {
          name: userProfile?.name || user.displayName || "",
          email: userProfile?.email || user.email || "",
          contact: userProfile?.phone || "",
        },
        theme: {
          color: "#4F46E5",
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
        handler: async (response) => {
          try {
            setStatusMessage("Verifying payment & unlocking your courses...");
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${idToken}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                packageId: pkg.id,
                userName: userProfile?.name || user.displayName || "",
                userEmail: userProfile?.email || user.email || "",
              }),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) {
              throw new Error(
                verifyData.error ||
                  verifyData.message ||
                  "Payment verification failed."
              );
            }

            await refreshProfile();
            setStatusMessage(
              "Payment verified! Redirecting to your unlocked courses..."
            );
            onClose?.();
            router.push(
              `/dashboard/courses?enrolled=${encodeURIComponent(pkg.id)}`
            );
          } catch (verifyErr) {
            setError(
              verifyErr?.message ||
                "Payment received but verification failed. Contact support."
            );
            setProcessing(false);
          }
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on("payment.failed", (resp) => {
        setError(
          resp?.error?.description ||
            "Payment failed or was cancelled. Please try again."
        );
        setProcessing(false);
      });
      razorpayInstance.open();
    } catch (err) {
      setError(err?.message || "Could not launch checkout.");
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Checkout ${pkg.name}`}
      onClick={() => {
        if (!processing) onClose?.();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
              <Sparkles className="h-3 w-3 text-amber-500" />
              {siteConfig.brandName} Checkout
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-slate-900">
              {pkg.name}
            </h2>
            <p className="text-xs font-medium text-slate-500">
              {pkg.categoryLabel} • {pkg.coursesCount}
            </p>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={() => onClose?.()}
            aria-label="Close checkout"
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:text-slate-900 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Buyer & Price Breakdown */}
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <p className="font-semibold text-slate-500">Enrolling Account</p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {userProfile?.name || user.displayName || "Student"}
            </p>
            <p className="text-slate-600">{userProfile?.email || user.email}</p>
          </div>

          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Course Value (Excl. GST)</span>
              <span className="font-mono font-semibold">
                ₹{baseAmount.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>18% GST (Included)</span>
              <span className="font-mono font-semibold">
                ₹{gstAmount.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-t border-slate-200 pt-2.5 text-sm font-extrabold text-slate-900">
              <span>Total Payable (GST-Inclusive)</span>
              <span className="text-lg text-indigo-700">{pkg.price}</span>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {statusMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{statusMessage}</span>
            </div>
          )}

          <button
            type="button"
            disabled={processing}
            onClick={handlePayNow}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 hover:brightness-110 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            <span>
              {processing
                ? "Processing Checkout..."
                : `Pay ${pkg.price} via Razorpay`}
            </span>
          </button>

          <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3 w-3 text-emerald-600" />
              256-bit SSL
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-indigo-600" />
              UPI • Cards • Netbanking
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
