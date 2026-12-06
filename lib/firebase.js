import { getApp, getApps, initializeApp } from "firebase/app";
import {
  browserPopupRedirectResolver,
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  initializeAuth,
  setPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

export function clearLegacyLocalAuthStorage() {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (
        key &&
        (key.startsWith("firebase:authUser") ||
          key.startsWith("firebase:persistence") ||
          key.startsWith("firebase:redirect") ||
          key.startsWith("firebase:host"))
      ) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage access errors
  }

  try {
    if (typeof window.indexedDB?.deleteDatabase === "function") {
      window.indexedDB.deleteDatabase("firebaseLocalStorageDb");
    }
  } catch {
    // Ignore IndexedDB cleanup errors
  }
}

export function clearSessionAuthStorage() {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const key = window.sessionStorage.key(i);
      if (key && key.startsWith("firebase:")) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => window.sessionStorage.removeItem(key));
  } catch {
    // Ignore storage access errors
  }
}

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  if (typeof window !== "undefined") {
    clearLegacyLocalAuthStorage();
    try {
      auth = initializeAuth(app, {
        persistence: browserSessionPersistence,
        popupRedirectResolver: browserPopupRedirectResolver,
      });
    } catch {
      auth = getAuth(app);
    }
  } else {
    auth = getAuth(app);
  }
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });
}

let persistencePromise = null;

export function ensureAuthPersistence() {
  if (typeof window === "undefined" || !auth) {
    return Promise.resolve();
  }
  clearLegacyLocalAuthStorage();
  if (!persistencePromise) {
    persistencePromise = setPersistence(auth, browserSessionPersistence).catch(
      () => {
        persistencePromise = null;
      }
    );
  }
  return persistencePromise;
}

if (typeof window !== "undefined" && auth) {
  ensureAuthPersistence();
}

export { app, auth, db, googleProvider };

