"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getDefaultCmsSnapshot } from "@/lib/cmsHelpers";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { subscribeFirestoreCms } from "@/lib/firestoreCms";

async function readJsonSafe(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function useCmsStore() {
  const [data, setData] = useState(() => ({
    ...getDefaultCmsSnapshot(),
    firestoreHasPackages: false,
    firestoreHasCourses: false,
    firestoreHasCareerPaths: false,
    firestoreHasMentors: false,
    firestoreHasTestimonials: false,
    usingFallback: true,
  }));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dataRef = useRef(data);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const applySnapshot = useCallback((snapshot) => {
    setData((prev) => ({
      ...prev,
      ...snapshot,
    }));
  }, []);

  const reloadCmsData = useCallback(async () => {
    try {
      const res = await fetch("/api/cms", { cache: "no-store" });
      const snapshot = await readJsonSafe(res);
      if (!res.ok || !snapshot) {
        throw new Error(
          snapshot?.error ||
            `Failed to load CMS data (HTTP ${res.status}). Check server environment variables.`
        );
      }
      applySnapshot(snapshot);
      setError("");
    } catch (err) {
      setError(err?.message || "Failed to load database content.");
    } finally {
      setLoading(false);
    }
  }, [applySnapshot]);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(async () => {
      if (!active) return;
      await reloadCmsData();
    });

    const handleVisibilityOrFocus = () => {
      if (!active) return;
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }
      reloadCmsData();
    };

    if (typeof window !== "undefined") {
      window.addEventListener("focus", handleVisibilityOrFocus);
      document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    }

    let unsubFirestore = () => {};
    if (isFirebaseConfigured) {
      unsubFirestore = subscribeFirestoreCms({
        onData: (snapshot) => {
          if (!active) return;
          // Only merge real-time Firestore client pushes if they carry live DB records
          if (snapshot.firestoreHasCourses || snapshot.firestoreHasPackages) {
            applySnapshot({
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
            });
            setLoading(false);
          }
        },
        onError: () => {
          // /api/cms server read remains authoritative
        },
      });
    }

    return () => {
      active = false;
      unsubFirestore();
      if (typeof window !== "undefined") {
        window.removeEventListener("focus", handleVisibilityOrFocus);
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityOrFocus
        );
      }
    };
  }, [applySnapshot, reloadCmsData]);

  const getAdminHeaders = async () => {
    const headers = { "Content-Type": "application/json" };
    if (auth?.currentUser) {
      const idToken = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${idToken}`;
    }
    return headers;
  };

  const saveCmsData = useCallback(
    async (nextState) => {
      setSaving(true);
      setError("");
      const previous = dataRef.current;
      setData((prev) => ({ ...prev, ...nextState }));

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
              `Failed to save changes (HTTP ${res.status}). Ensure you are signed in as admin.`
          );
        }
        if (result.data) {
          applySnapshot(result.data);
        }
        return { ok: true };
      } catch (err) {
        const message =
          err?.message ||
          "Failed to save to database. Ensure your account has admin role.";
        setError(message);
        setData(previous);
        return { ok: false, error: message };
      } finally {
        setSaving(false);
      }
    },
    [applySnapshot]
  );

  const seedStarterData = useCallback(async () => {
    setSaving(true);
    setError("");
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
            `Could not seed database (HTTP ${res.status}). Ensure your account has admin role.`
        );
      }
      if (result.data) {
        applySnapshot(result.data);
      } else {
        await reloadCmsData();
      }
      return { ok: true };
    } catch (err) {
      const message =
        err?.message ||
        "Could not seed Firestore. Ensure your account has role: 'admin'.";
      setError(message);
      return { ok: false, error: message };
    } finally {
      setSaving(false);
    }
  }, [applySnapshot, reloadCmsData]);

  return {
    data,
    loading,
    saving,
    error,
    saveCmsData,
    seedStarterData,
    reloadCmsData,
  };
}
