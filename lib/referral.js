export const REFERRAL_STORAGE_KEY = "vertiple_referral_code";
const REFERRAL_EVENT = "vertiple-referral-change";

export function normalizeReferralCode(code) {
  return String(code || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

export function saveReferralCode(code) {
  const normalized = normalizeReferralCode(code);
  if (!normalized || typeof window === "undefined") return "";
  try {
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, normalized);
    window.dispatchEvent(new Event(REFERRAL_EVENT));
  } catch {
    // Ignore storage errors
  }
  return normalized;
}

export function getStoredReferralCode() {
  if (typeof window === "undefined") return "";
  try {
    return normalizeReferralCode(
      window.localStorage.getItem(REFERRAL_STORAGE_KEY) || ""
    );
  } catch {
    return "";
  }
}

export function subscribeReferralCode(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(REFERRAL_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(REFERRAL_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function clearStoredReferralCode() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
    window.dispatchEvent(new Event(REFERRAL_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function generateRandomReferralCode(length = 6) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < length; i += 1) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
