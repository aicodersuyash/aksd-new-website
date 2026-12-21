"use client";
// Firebase Web SDK for the admin dashboard ONLY. Public pages never import this file,
// so visitors don't download the SDK. It uses the new site's own `aksd-school-web` project
// config from .env.local; nothing here is secret. Admin SDK / service-account keys
// must never be added to this project's frontend.
import { deleteApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, inMemoryPersistence, initializeAuth, signOut, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";

const config: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Local testing only: NEXT_PUBLIC_FIREBASE_EMULATOR=1 points everything at the Firebase emulators.
const EMULATOR = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1";

let auth: Auth | undefined;
let db: Firestore | undefined;

export const firebaseApp = () => getApps().find((a) => a.name === "[DEFAULT]") ?? initializeApp(config);

/**
 * Creates a sign-in account for someone else (used by admins to add teachers) and returns its user ID.
 * It runs in a separate, throw-away Firebase instance so the admin stays signed in as themselves.
 */
export async function createAccount(email: string, password: string): Promise<string> {
  const app = initializeApp(config, `create-${Date.now()}`);
  try {
    const a = initializeAuth(app, { persistence: inMemoryPersistence });
    if (EMULATOR) connectAuthEmulator(a, "http://127.0.0.1:9099", { disableWarnings: true });
    const cred = await createUserWithEmailAndPassword(a, email, password);
    await signOut(a);
    return cred.user.uid;
  } finally {
    await deleteApp(app).catch(() => undefined);
  }
}

export function getAuthClient() {
  if (!auth) {
    auth = getAuth(firebaseApp());
    if (EMULATOR) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  return auth;
}
export function getDb() {
  if (!db) {
    db = getFirestore(firebaseApp());
    if (EMULATOR) connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  return db;
}
