import "server-only";
import { createRemoteJWKSet, decodeJwt, jwtVerify } from "jose";
import { FIRESTORE_BASE, FIRESTORE_EMULATOR } from "@/lib/firestore";

// Verifies a Firebase Auth ID token on the server WITHOUT the Admin SDK (no
// service-account key needed): the token's signature is checked against Google's
// public keys, then the user's role is read from Firestore using their own token,
// so the Firestore rules decide what they may see.

const PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "aksd-school-web";
// The school owner's account is always an admin. Set in .env.production (must match firestore.rules).
const OWNER_UID = process.env.NEXT_PUBLIC_OWNER_UID || "zhpbdToNAefmCXb8pNO5gfznDCH2";
const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));

export type Role = "admin" | "editor";

export async function verifyStaff(idToken: string): Promise<{ uid: string; role: Role } | null> {
  if (!idToken || idToken.length > 4096) return null;
  let uid: string;
  try {
    if (FIRESTORE_EMULATOR) {
      // Emulator tokens are unsigned. This branch only exists when the whole site runs against local emulators.
      uid = String(decodeJwt(idToken).sub ?? "");
    } else {
      const { payload } = await jwtVerify(idToken, JWKS, { issuer: `https://securetoken.google.com/${PROJECT}`, audience: PROJECT });
      uid = String(payload.sub ?? "");
    }
  } catch {
    return null;
  }
  if (!uid) return null;
  if (uid === OWNER_UID) return { uid, role: "admin" };
  const res = await fetch(`${FIRESTORE_BASE}/admins/${encodeURIComponent(uid)}`, { headers: { authorization: `Bearer ${idToken}` }, cache: "no-store" });
  if (!res.ok) return null;
  const role = ((await res.json()) as { fields?: { role?: { stringValue?: string } } }).fields?.role?.stringValue;
  return role === "admin" || role === "editor" ? { uid, role } : null;
}
