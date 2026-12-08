"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  auth,
  clearLegacyLocalAuthStorage,
  clearSessionAuthStorage,
  db,
  ensureAuthPersistence,
  googleProvider,
  isFirebaseConfigured,
} from "@/lib/firebase";
import {
  clearStoredReferralCode,
  generateRandomReferralCode,
  getStoredReferralCode,
  normalizeReferralCode,
} from "@/lib/referral";
import { isApprovedAdmin, isRegularUser } from "@/lib/rbac";

export const ACCOUNT_REMOVED_ERROR =
  "Account not found or has been removed. Please register again.";

const PROTECTED_ROUTE_PREFIXES = [
  "/admin",
  "/dashboard",
  "/profile",
  "/my-courses",
  "/wallet",
];

function isLoginOrProtectedPath(pathname) {
  if (!pathname) return false;
  if (
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/admin/login" ||
    pathname === "/admin/register"
  ) {
    return true;
  }
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

const AuthContext = createContext(null);

function formatFirebaseAuthError(error) {
  const code = error?.code || "";
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password should be at least 6 characters long.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please check and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before finishing.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in your Firebase Console yet.";
    default:
      return error?.message || "Authentication failed. Please try again.";
  }
}

async function generateUniqueReferralCode() {
  if (!db) return generateRandomReferralCode(6);

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = generateRandomReferralCode(6);
    try {
      const q = query(
        collection(db, "users"),
        where("referralCode", "==", candidate),
        limit(1)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        return candidate;
      }
    } catch {
      return candidate;
    }
  }

  return generateRandomReferralCode(6);
}

async function resolveReferrerUid(rawCode, currentUid) {
  const normalized = normalizeReferralCode(rawCode);
  if (!normalized || !db) return null;

  try {
    const q = query(
      collection(db, "users"),
      where("referralCode", "==", normalized),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const referrerDoc = snap.docs[0];
    if (referrerDoc.id === currentUid) return null;
    return referrerDoc.id;
  } catch {
    return null;
  }
}

async function ensureUserDocument({
  firebaseUser,
  name,
  email,
  phone,
  referralCodeInput,
}) {
  if (!db || !firebaseUser) return null;

  const userRef = doc(db, "users", firebaseUser.uid);
  const existing = await getDoc(userRef);
  if (existing.exists()) {
    return existing.data();
  }

  const uniqueReferralCode = await generateUniqueReferralCode();
  const effectiveRefInput = referralCodeInput || getStoredReferralCode();
  const referredBy = await resolveReferrerUid(
    effectiveRefInput,
    firebaseUser.uid
  );

  const profilePayload = {
    uid: firebaseUser.uid,
    name: name || firebaseUser.displayName || "Vertiple Learner",
    email: email || firebaseUser.email || "",
    phone: phone || firebaseUser.phoneNumber || "",
    referralCode: uniqueReferralCode,
    referredBy: referredBy || null,
    purchasedPackages: [],
    walletBalance: 0,
    totalEarnings: 0,
    role: "user",
    status: "active",
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, profilePayload);
  clearStoredReferralCode();
  return profilePayload;
}

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(() => isFirebaseConfigured);
  const [authError, setAuthError] = useState("");

  const isRegisteringRef = useRef(false);
  const protectedMountCountRef = useRef(0);
  const handlingMissingRef = useRef(false);
  const profileUnsubRef = useRef(null);

  const clearAuthError = useCallback(() => {
    setAuthError("");
  }, []);

  const detachProfileListener = useCallback(() => {
    if (profileUnsubRef.current) {
      profileUnsubRef.current();
      profileUnsubRef.current = null;
    }
  }, []);

  const handleMissingFirestoreAccount = useCallback(
    async (shouldShowAndRedirect = true) => {
      if (handlingMissingRef.current) return;
      handlingMissingRef.current = true;
      try {
        detachProfileListener();
        if (shouldShowAndRedirect) {
          setAuthError(ACCOUNT_REMOVED_ERROR);
        }
        if (auth) {
          await signOut(auth);
        }
        clearSessionAuthStorage();
        clearLegacyLocalAuthStorage();
        setUser(null);
        setUserProfile(null);
        setLoading(false);

        if (
          shouldShowAndRedirect &&
          typeof window !== "undefined" &&
          window.location.pathname !== "/login"
        ) {
          router.replace("/login");
        }
      } finally {
        handlingMissingRef.current = false;
      }
    },
    [detachProfileListener, router]
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      return undefined;
    }

    let isMounted = true;
    let unsubscribeAuth = null;

    const attachProfileListener = (firebaseUser, userRef) => {
      detachProfileListener();
      profileUnsubRef.current = onSnapshot(
        userRef,
        (snap) => {
          if (!isMounted) return;
          if (!snap.exists()) {
            const livePath =
              typeof window !== "undefined" ? window.location.pathname : "";
            if (
              isRegisteringRef.current ||
              livePath.startsWith("/register") ||
              livePath.startsWith("/admin/register")
            ) {
              setUserProfile(null);
              setLoading(false);
              return;
            }
            if (!snap.metadata?.fromCache) {
              const enforceLive =
                isLoginOrProtectedPath(livePath) ||
                protectedMountCountRef.current > 0;
              handleMissingFirestoreAccount(enforceLive);
            } else {
              setUser(firebaseUser);
              setLoading(false);
            }
            return;
          }
          setUser(firebaseUser);
          setUserProfile(snap.data());
          setLoading(false);
        },
        () => {
          if (!isMounted) return;
          setUser(firebaseUser);
          setLoading(false);
        }
      );
    };

    ensureAuthPersistence().finally(() => {
      if (!isMounted) return;

      unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
        if (!isMounted) return;

        detachProfileListener();

        if (!firebaseUser) {
          setUser(null);
          setUserProfile(null);
          setLoading(false);
          return;
        }

        const currentPath =
          typeof window !== "undefined" ? window.location.pathname : "";
        const isOnRegisterPage =
          currentPath.startsWith("/register") ||
          currentPath.startsWith("/admin/register");

        // Keep loading true while resolving Firestore profile & role from server
        setLoading(true);

        // Do not block new users in the middle of completing /register
        if (isRegisteringRef.current || isOnRegisterPage) {
          setUser(firebaseUser);
          const userRef = doc(db, "users", firebaseUser.uid);
          profileUnsubRef.current = onSnapshot(
            userRef,
            (snap) => {
              if (!isMounted) return;
              setUserProfile(snap.exists() ? snap.data() : null);
              setLoading(false);
            },
            () => {
              if (!isMounted) return;
              setLoading(false);
            }
          );
          return;
        }

        const userRef = doc(db, "users", firebaseUser.uid);
        const shouldEnforceLoginOrProtected =
          isLoginOrProtectedPath(currentPath) ||
          protectedMountCountRef.current > 0;

        try {
          let initialSnap;
          try {
            initialSnap = await getDocFromServer(userRef);
          } catch {
            initialSnap = await getDoc(userRef);
          }

          if (!isMounted) return;

          if (!initialSnap.exists()) {
            await handleMissingFirestoreAccount(shouldEnforceLoginOrProtected);
            return;
          }

          setUser(firebaseUser);
          setUserProfile(initialSnap.data());
          setLoading(false);

          attachProfileListener(firebaseUser, userRef);
        } catch {
          if (!isMounted) return;
          await handleMissingFirestoreAccount(shouldEnforceLoginOrProtected);
        }
      });
    });

    return () => {
      isMounted = false;
      if (unsubscribeAuth) unsubscribeAuth();
      detachProfileListener();
    };
  }, [detachProfileListener, handleMissingFirestoreAccount]);

  const registerWithEmail = useCallback(
    async ({ name, email, phone, password, referralCodeInput }) => {
      if (!isFirebaseConfigured || !auth || !db) {
        throw new Error(
          "Firebase is not configured yet. Add your Firebase keys to .env.local and restart the dev server."
        );
      }

      isRegisteringRef.current = true;
      setAuthError("");
      try {
        await ensureAuthPersistence();
        let cred;
        try {
          cred = await createUserWithEmailAndPassword(
            auth,
            email.trim(),
            password
          );
        } catch (createErr) {
          if (createErr?.code !== "auth/email-already-in-use") {
            throw createErr;
          }

          let existingCred;
          try {
            existingCred = await signInWithEmailAndPassword(
              auth,
              email.trim(),
              password
            );
          } catch {
            throw new Error(
              "This email is already registered in Firebase Auth with a different password (or Google Sign-In). Use your original password to restore the deleted profile, or delete the user from Firebase Authentication → Users."
            );
          }

          const userDocRef = doc(db, "users", existingCred.user.uid);
          let existingSnap;
          try {
            existingSnap = await getDocFromServer(userDocRef);
          } catch {
            existingSnap = await getDoc(userDocRef);
          }

          if (existingSnap.exists()) {
            await signOut(auth);
            setUser(null);
            setUserProfile(null);
            throw new Error(
              "An account with this email already exists. Try signing in instead."
            );
          }

          cred = existingCred;
        }

        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }

        const profile = await ensureUserDocument({
          firebaseUser: cred.user,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          referralCodeInput,
        });

        setUser(cred.user);
        setUserProfile(profile);
        return { user: cred.user, profile };
      } catch (err) {
        if (
          err?.message ===
            "An account with this email already exists. Try signing in instead." ||
          err?.message?.startsWith("This email is already registered")
        ) {
          throw err;
        }
        throw new Error(formatFirebaseAuthError(err));
      } finally {
        isRegisteringRef.current = false;
      }
    },
    []
  );

  const loginWithEmail = useCallback(
    async ({ email, password }) => {
      if (!isFirebaseConfigured || !auth || !db) {
        throw new Error(
          "Firebase is not configured yet. Add your Firebase keys to .env.local and restart the dev server."
        );
      }

      setAuthError("");
      try {
        await ensureAuthPersistence();
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        const userRef = doc(db, "users", cred.user.uid);
        const userSnap = await getDocFromServer(userRef);
        if (!userSnap.exists()) {
          await handleMissingFirestoreAccount(true);
          throw new Error(ACCOUNT_REMOVED_ERROR);
        }

        try {
          await updateDoc(userRef, {
            activeSession: true,
            lastLoginAt: serverTimestamp(),
          });
        } catch {
          // Non-blocking session timestamp update
        }

        const profile = userSnap.data();
        setUser(cred.user);
        setUserProfile(profile);
        setLoading(false);
        return { user: cred.user, profile };
      } catch (err) {
        if (err?.message === ACCOUNT_REMOVED_ERROR) {
          throw err;
        }
        throw new Error(formatFirebaseAuthError(err));
      }
    },
    [handleMissingFirestoreAccount]
  );

  const loginWithGoogle = useCallback(
    async (referralCodeInput = "", options = { createIfMissing: false }) => {
      if (!isFirebaseConfigured || !auth || !db || !googleProvider) {
        throw new Error(
          "Firebase is not configured yet. Add your Firebase keys to .env.local and restart the dev server."
        );
      }

      const allowCreate = Boolean(options?.createIfMissing);
      if (allowCreate) {
        isRegisteringRef.current = true;
      }
      setAuthError("");

      try {
        await ensureAuthPersistence();
        const cred = await signInWithPopup(auth, googleProvider);
        const userRef = doc(db, "users", cred.user.uid);
        const existingSnap = await getDocFromServer(userRef);

        if (!existingSnap.exists() && !allowCreate) {
          await handleMissingFirestoreAccount(true);
          throw new Error(ACCOUNT_REMOVED_ERROR);
        }

        const profile = existingSnap.exists()
          ? existingSnap.data()
          : await ensureUserDocument({
              firebaseUser: cred.user,
              name: cred.user.displayName || "",
              email: cred.user.email || "",
              phone: cred.user.phoneNumber || "",
              referralCodeInput,
            });

        if (existingSnap.exists()) {
          try {
            await updateDoc(userRef, {
              activeSession: true,
              lastLoginAt: serverTimestamp(),
            });
          } catch {
            // Non-blocking session timestamp update
          }
        }

        setUser(cred.user);
        setUserProfile(profile);
        setLoading(false);
        return { user: cred.user, profile };
      } catch (err) {
        if (err?.message === ACCOUNT_REMOVED_ERROR) {
          throw err;
        }
        throw new Error(formatFirebaseAuthError(err));
      } finally {
        isRegisteringRef.current = false;
      }
    },
    [handleMissingFirestoreAccount]
  );

  const resetPassword = useCallback(async (email) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        "Firebase is not configured yet. Add your Firebase keys to .env.local."
      );
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  }, []);

  const logout = useCallback(async () => {
    detachProfileListener();
    setAuthError("");

    const activeUid = auth?.currentUser?.uid || user?.uid;
    if (db && activeUid) {
      try {
        await updateDoc(doc(db, "users", activeUid), {
          activeSession: false,
          lastLogoutAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking session cleanup
      }
    }

    if (auth) {
      await signOut(auth);
    }

    clearSessionAuthStorage();
    clearLegacyLocalAuthStorage();
    setUser(null);
    setUserProfile(null);
    setLoading(false);
  }, [detachProfileListener, user]);

  const refreshProfile = useCallback(async () => {
    if (!db || !user) return null;
    const snap = await getDocFromServer(doc(db, "users", user.uid));
    if (!snap.exists()) {
      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : "";
      if (
        !currentPath.startsWith("/register") &&
        !currentPath.startsWith("/admin/register")
      ) {
        const enforce =
          isLoginOrProtectedPath(currentPath) ||
          protectedMountCountRef.current > 0;
        await handleMissingFirestoreAccount(enforce);
      }
      return null;
    }
    const data = snap.data();
    setUserProfile(data);
    return data;
  }, [user, handleMissingFirestoreAccount]);

  const registerAdminWithEmail = useCallback(
    async ({ name, email, phone, password, adminNote }) => {
      if (!isFirebaseConfigured || !auth || !db) {
        throw new Error(
          "Firebase is not configured yet. Add your Firebase keys to .env.local and restart the dev server."
        );
      }

      isRegisteringRef.current = true;
      setAuthError("");
      try {
        await ensureAuthPersistence();
        let cred;
        try {
          cred = await createUserWithEmailAndPassword(
            auth,
            email.trim(),
            password
          );
        } catch (createErr) {
          if (createErr?.code !== "auth/email-already-in-use") {
            throw createErr;
          }
          try {
            cred = await signInWithEmailAndPassword(
              auth,
              email.trim(),
              password
            );
          } catch {
            throw new Error(
              "This email already exists in Firebase Authentication with a different password. Use your original password or a different admin email."
            );
          }
        }

        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }

        const idToken = await cred.user.getIdToken();
        const res = await fetch("/api/admin/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            adminNote: adminNote?.trim() || "",
          }),
        });
        const result = await res.json().catch(() => ({}));
        if (!res.ok || !result.ok) {
          await signOut(auth);
          setUser(null);
          setUserProfile(null);
          const apiErr = new Error(
            result.error || result.message || "Admin registration failed."
          );
          if (res.status === 429) {
            apiErr.preserveMessage = true;
          }
          throw apiErr;
        }

        setUser(cred.user);
        setUserProfile(result.profile);
        setLoading(false);
        return { user: cred.user, profile: result.profile };
      } catch (err) {
        if (
          err?.preserveMessage ||
          err?.message?.includes("regular student account") ||
          err?.message?.includes("already exists in Firebase Authentication")
        ) {
          throw err;
        }
        throw new Error(formatFirebaseAuthError(err));
      } finally {
        isRegisteringRef.current = false;
      }
    },
    []
  );

  const loginAdminWithEmail = useCallback(
    async ({ email, password }) => {
      if (!isFirebaseConfigured || !auth || !db) {
        throw new Error(
          "Firebase is not configured yet. Add your Firebase keys to .env.local and restart the dev server."
        );
      }

      setAuthError("");
      try {
        await ensureAuthPersistence();
        const cred = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        const idToken = await cred.user.getIdToken();
        const res = await fetch("/api/admin/auth/verify-session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({}),
        });
        const result = await res.json().catch(() => ({}));

        if (res.status === 429) {
          const throttleErr = new Error(
            result.message ||
              result.error ||
              "Too many requests. Please try again shortly."
          );
          throttleErr.preserveMessage = true;
          throw throttleErr;
        }

        if (!res.ok || !result.ok || !result.exists || !result.profile) {
          await handleMissingFirestoreAccount(false);
          throw new Error(ACCOUNT_REMOVED_ERROR);
        }

        if (isRegularUser(result.profile)) {
          await signOut(auth);
          setUser(null);
          setUserProfile(null);
          throw new Error(
            "This is a regular user account. Please sign in on the Student Login page (/login)."
          );
        }

        setUser(cred.user);
        setUserProfile(result.profile);
        setLoading(false);
        return {
          user: cred.user,
          profile: result.profile,
          hasSuperAdmin: result.hasSuperAdmin,
        };
      } catch (err) {
        if (
          err?.preserveMessage ||
          err?.message === ACCOUNT_REMOVED_ERROR ||
          err?.message?.includes("regular user account")
        ) {
          throw err;
        }
        throw new Error(formatFirebaseAuthError(err));
      }
    },
    [handleMissingFirestoreAccount]
  );

  const loginAdminWithGoogle = useCallback(
    async ({ allowCreate = false, adminNote = "" } = {}) => {
      if (!isFirebaseConfigured || !auth || !db || !googleProvider) {
        throw new Error(
          "Firebase is not configured yet. Add your Firebase keys to .env.local and restart the dev server."
        );
      }

      if (allowCreate) {
        isRegisteringRef.current = true;
      }
      setAuthError("");

      try {
        await ensureAuthPersistence();
        const cred = await signInWithPopup(auth, googleProvider);
        const idToken = await cred.user.getIdToken();

        const endpoint = allowCreate
          ? "/api/admin/auth/register"
          : "/api/admin/auth/verify-session";
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify(
            allowCreate
              ? {
                  name: cred.user.displayName || "",
                  phone: cred.user.phoneNumber || "",
                  adminNote,
                }
              : {}
          ),
        });
        const result = await res.json().catch(() => ({}));

        if (!res.ok || !result.ok || !result.profile) {
          await signOut(auth);
          setUser(null);
          setUserProfile(null);
          const apiErr = new Error(
            result.error ||
              result.message ||
              "No Admin account found. Please request access on Admin Register first."
          );
          if (res.status === 429) {
            apiErr.preserveMessage = true;
          }
          throw apiErr;
        }

        if (isRegularUser(result.profile)) {
          await signOut(auth);
          setUser(null);
          setUserProfile(null);
          throw new Error(
            "This Google account is registered as a regular user. Please sign in at /login."
          );
        }

        setUser(cred.user);
        setUserProfile(result.profile);
        setLoading(false);
        return { user: cred.user, profile: result.profile };
      } catch (err) {
        if (
          err?.preserveMessage ||
          err?.message?.includes("regular user") ||
          err?.message?.includes("No Admin account") ||
          err?.message?.includes("regular student account")
        ) {
          throw err;
        }
        throw new Error(formatFirebaseAuthError(err));
      } finally {
        isRegisteringRef.current = false;
      }
    },
    []
  );

  const claimInitialSuperAdmin = useCallback(async () => {
    if (!auth?.currentUser) return null;
    const idToken = await auth.currentUser.getIdToken();
    const res = await fetch("/api/admin/auth/verify-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ action: "claim-initial-super-admin" }),
    });
    const result = await res.json().catch(() => ({}));
    if (res.ok && result.ok && result.profile) {
      setUserProfile(result.profile);
      return result.profile;
    }
    return null;
  }, []);

  const registerProtectedMount = useCallback(() => {
    protectedMountCountRef.current += 1;
    return () => {
      protectedMountCountRef.current = Math.max(
        0,
        protectedMountCountRef.current - 1
      );
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      userProfile,
      loading,
      authError,
      clearAuthError,
      isFirebaseConfigured,
      registerWithEmail,
      loginWithEmail,
      loginWithGoogle,
      registerAdminWithEmail,
      loginAdminWithEmail,
      loginAdminWithGoogle,
      claimInitialSuperAdmin,
      resetPassword,
      logout,
      refreshProfile,
      registerProtectedMount,
    }),
    [
      user,
      userProfile,
      loading,
      authError,
      clearAuthError,
      registerWithEmail,
      loginWithEmail,
      loginWithGoogle,
      registerAdminWithEmail,
      loginAdminWithEmail,
      loginAdminWithGoogle,
      claimInitialSuperAdmin,
      resetPassword,
      logout,
      refreshProfile,
      registerProtectedMount,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}

export function ProtectedRoute({ children, requiredRole = null }) {
  const router = useRouter();
  const { user, userProfile, loading, registerProtectedMount } = useAuth();

  useEffect(() => {
    return registerProtectedMount();
  }, [registerProtectedMount]);

  const roleMatches = (profile) => {
    if (!requiredRole) return true;
    if (requiredRole === "admin") return isApprovedAdmin(profile);
    if (requiredRole === "user" || requiredRole === "student") {
      return isRegularUser(profile) || isApprovedAdmin(profile);
    }
    return profile?.role === requiredRole;
  };

  useEffect(() => {
    if (loading) return;
    if (!user || !userProfile) {
      router.replace("/login");
      return;
    }
    if (!roleMatches(userProfile)) {
      router.replace("/");
    }
  });

  if (loading || !user || !userProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm font-medium text-slate-500">
        Verifying your session...
      </div>
    );
  }

  if (!roleMatches(userProfile)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm font-medium text-slate-500">
        Checking permissions...
      </div>
    );
  }

  return children;
}
