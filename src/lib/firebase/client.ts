"use client";
// Firebase Web SDK for the admin dashboard ONLY. Public pages never import this file,
// so visitors don't download the SDK. It uses the new site's own `aksd-school-web` project
// config from .env.local; nothing here is secret. Admin SDK / service-account keys
// must never be added to this project's frontend.
import { getApp, getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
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

export const firebaseApp = () => (getApps().length ? getApp() : initializeApp(config));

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
