"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { getAuthClient, getDb } from "@/lib/firebase/client";
import { refreshPublicPages, type ContentTag } from "@/app/admin/actions";
import type { Classes } from "@/lib/admin/marks";

// Who is signed in, and what they may do. This only shapes the screens;
// the real protection is in the Firestore rules, which check every read and write.
// Teachers only see Marks entry, for the classes and subjects an admin gave them.
export type Role = "admin" | "editor" | "teacher";
// The school owner's account is always an admin. Set in .env.production (must match firestore.rules).
const OWNER_UID = process.env.NEXT_PUBLIC_OWNER_UID || "zhpbdToNAefmCXb8pNO5gfznDCH2";

type Ctx = {
  user: User | null;
  role: Role | null;
  classes: Classes;
  loading: boolean;
  signInEmail: (email: string, password: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signOutNow: () => Promise<void>;
  refresh: (...tags: ContentTag[]) => Promise<void>;
};
const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [classes, setClasses] = useState<Classes>({});
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(getAuthClient(), async (u) => {
        setLoading(true);
        setUser(u);
        let r: Role | null = null;
        let c: Classes = {};
        if (u?.uid === OWNER_UID) r = "admin";
        else if (u) {
          try {
            const snap = await getDoc(doc(getDb(), "admins", u.uid));
            const v = snap.data()?.role;
            r = v === "admin" || v === "editor" || v === "teacher" ? v : null;
            if (r === "teacher") c = (snap.data()?.classes as Classes) ?? {};
          } catch {
            r = null;
          }
        }
        setRole(r);
        setClasses(c);
        setLoading(false);
      }),
    [],
  );

  const refresh = useCallback(async (...tags: ContentTag[]) => {
    const u = getAuthClient().currentUser;
    if (u) await refreshPublicPages(await u.getIdToken(), tags).catch(() => undefined);
  }, []);

  const value: Ctx = {
    user,
    role,
    classes,
    loading,
    signInEmail: async (email, password) => void (await signInWithEmailAndPassword(getAuthClient(), email, password)),
    signInGoogle: async () => void (await signInWithPopup(getAuthClient(), new GoogleAuthProvider())),
    signOutNow: () => signOut(getAuthClient()),
    refresh,
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth outside AuthProvider");
  return c;
}
