"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getDefaultCmsSnapshot } from "@/lib/cmsHelpers";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { subscribeFirestoreCms } from "@/lib/firestoreCms";

const FOCUS_REFRESH_COOLDOWN_MS = 15000;

async function readJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

const initialSnapshot = {
  data: {
    ...getDefaultCmsSnapshot(),
    firestoreHasPackages: false,
    firestoreHasCourses: false,
    firestoreHasCareerPaths: false,
    firestoreHasMentors: false,
    firestoreHasTestimonials: false,
    usingFallback: true,
  },
  loading: true,
  saving: false,
  error: "",
};

let sharedState = initialSnapshot;
const listeners = new Set();
let activeSubscribers = 0;
let unsubFirestore = null;
let focusCleanup = null;
let inFlightReload = null;
let lastLoadedAt = 0;

function notifyAll() {
  for (const listener of listeners) {
    listener();
  }
}

function setSharedState(updater) {
  sharedState =
    typeof updater === "function"
      ? updater(sharedState)
      : { ...sharedState, ...updater };
  notifyAll();
}

function applySharedSnapshot(snapshot) {
  setSharedState((prev) => ({
    ...prev,
    data: {
      ...prev.data,
      ...snapshot,
    },
  }));
}

async function fetchCmsShared(force = false) {
  if (inFlightReload) {
    return inFlightReload;
  }
  const now = Date.now();
  if (!force && lastLoadedAt > 0 && now - lastLoadedAt < FOCUS_REFRESH_COOLDOWN_MS) {
    return sharedState.data;
  }

  inFlightReload = (async () => {
    try {
      const res = await fetch("/api/cms", { cache: "no-store" });
      const snapshot = await readJsonSafe(res);
      if (!res.ok || !snapshot) {
        throw new Error(
          snapshot?.error ||
            snapshot?.message ||
            `Failed to load CMS data (HTTP ${res.status}). Check server environment variables.`
        );
      }
      lastLoadedAt = Date.now();
      setSharedState((prev) => ({
        ...prev,
        data: { ...prev.data, ...snapshot },
        error: "",
        loading: false,
      }));
      return snapshot;
    } catch (err) {
      setSharedState((prev) => ({
        ...prev,
        error: err?.message || "Failed to load database content.",
        loading: false,
      }));
      return null;
    } finally {
      inFlightReload = null;
    }
  })();

  return inFlightReload;
}

function ensureStoreStarted() {
  if (activeSubscribers === 0) {
    if (lastLoadedAt === 0) {
      fetchCmsShared(true);
    }

    if (typeof window !== "undefined" && !focusCleanup) {
      const handleVisibilityOrFocus = () => {
        if (
          typeof document !== "undefined" &&
          document.visibilityState === "hidden"
        ) {
          return;
        }
        fetchCmsShared(false);
      };
      window.addEventListener("focus", handleVisibilityOrFocus);
      document.addEventListener("visibilitychange", handleVisibilityOrFocus);
      focusCleanup = () => {
        window.removeEventListener("focus", handleVisibilityOrFocus);
        document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      };
    }

    if (isFirebaseConfigured && !unsubFirestore) {
      unsubFirestore = subscribeFirestoreCms({
        onData: (snapshot) => {
          if (snapshot.firestoreHasCourses || snapshot.firestoreHasPackages) {
            lastLoadedAt = Date.now();
            setSharedState((prev) => ({
              ...prev,
              loading: false,
              data: {
                ...prev.data,
                packageCategories: snapshot.packageCategories,
                courses: snapshot.courses,
                firestoreHasPackages: snapshot.firestoreHasPackages,
                firestoreHasCourses: snapshot.firestoreHasCourses,
                ...(snapshot.firestoreHasCareerPaths
                  ? {
                    careerPaths: snapshot.careerPaths,
                    firestoreHasCareerPaths: true,
                  }
                  : {}),
                ...(snapshot.firestoreHasMentors
                  ? {
                    mentors: snapshot.mentors,
                    firestoreHasMentors: true,
                  }
                  : {}),
                ...(snapshot.firestoreHasTestimonials
                  ? {
                    testimonials: snapshot.testimonials,
                    firestoreHasTestimonials: true,
                  }
                  : {}),
              },
            }));
          }
        },
        onError: () => {
          // /api/cms server read remains authoritative
        },
      });
    }
  }

  activeSubscribers += 1;
}

function releaseStore() {
  activeSubscribers = Math.max(0, activeSubscribers - 1);
  if (activeSubscribers === 0) {
    unsubFirestore?.();
    unsubFirestore = null;
    focusCleanup?.();
    focusCleanup = null;
  }
}

function subscribeStore(listener) {
  listeners.add(listener);
  ensureStoreStarted();
  return () => {
    listeners.delete(listener);
    releaseStore();
  };
}

function getClientSnapshot() {
  return sharedState;
}

function getServerSnapshot() {
  return initialSnapshot;
}

export function useCmsStore() {
  const state = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const reloadCmsData = useCallback(() => fetchCmsShared(true), []);

  const getAdminHeaders = async () => {
    const headers = { "Content-Type": "application/json" };
    if (auth?.currentUser) {
      const idToken = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${idToken}`;
    }
    return headers;
  };

  const saveCmsData = useCallback(async (nextState) => {
    const previousData = sharedState.data;
    setSharedState((prev) => ({
      ...prev,
      saving: true,
      error: "",
      data: { ...prev.data, ...nextState },
    }));

    try {
      const headers = await getAdminHeaders();
      const res = await fetch("/api/cms", {
        method: "PUT",
        headers,
        body: JSON.stringify(nextState),
      });
      const result = await readJsonSafe(res);
      if (!res.ok || !result?.ok) {
        throw new Error(
          result?.error ||
            result?.message ||
            `Failed to save changes (HTTP ${res.status}). Ensure you are signed in as admin.`
        );
      }
      lastLoadedAt = Date.now();
      if (result.data) {
        applySharedSnapshot(result.data);
      }
      setSharedState((prev) => ({ ...prev, saving: false }));
      return { ok: true };
    } catch (err) {
      const message =
        err?.message ||
        "Failed to save to database. Ensure your account has admin role.";
      setSharedState((prev) => ({
        ...prev,
        saving: false,
        error: message,
        data: previousData,
      }));
      return { ok: false, error: message };
    }
  }, []);

  const seedStarterData = useCallback(async () => {
    setSharedState((prev) => ({ ...prev, saving: true, error: "" }));
    try {
      const headers = await getAdminHeaders();
      const res = await fetch("/api/cms", {
        method: "POST",
        headers,
        body: JSON.stringify({ action: "seed" }),
      });
      const result = await readJsonSafe(res);
      if (!res.ok || !result?.ok) {
        throw new Error(
          result?.error ||
            result?.message ||
            `Could not seed database (HTTP ${res.status}). Ensure your account has admin role.`
        );
      }
      lastLoadedAt = Date.now();
      if (result.data) {
        applySharedSnapshot(result.data);
      } else {
        await fetchCmsShared(true);
      }
      setSharedState((prev) => ({ ...prev, saving: false }));
      return { ok: true };
    } catch (err) {
      const message =
        err?.message ||
        "Could not seed Firestore. Ensure your account has role: 'admin'.";
      setSharedState((prev) => ({ ...prev, saving: false, error: message }));
      return { ok: false, error: message };
    }
  }, []);

  return {
    data: state.data,
    loading: state.loading,
    saving: state.saving,
    error: state.error,
    saveCmsData,
    seedStarterData,
    reloadCmsData,
  };
}
