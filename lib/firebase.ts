import { initializeApp, getApps } from "firebase/app";
import type { FirebaseOptions } from "firebase/app";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { useEffect, useState } from "react";
import type { Bureau, Parent, Teacher, LedgerEntry } from "./types";

/* ──────────────────────────────────────────────
   Firebase Config — reads from .env.local
   ────────────────────────────────────────────── */

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseEnabled = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
);

const app = isFirebaseEnabled
  ? (getApps()[0] ?? initializeApp(firebaseConfig))
  : null;

export const db = isFirebaseEnabled && app ? getFirestore(app) : null;
export const auth = isFirebaseEnabled && app ? getAuth(app) : null;

/* ──────────────────────────────────────────────
   Auth helpers
   ────────────────────────────────────────────── */

export async function signUp(email: string, password: string) {
  if (!auth) throw new Error("Firebase not configured");
  return createUserWithEmailAndPassword(auth, email, password);
}

export async function signIn(email: string, password: string) {
  if (!auth) throw new Error("Firebase not configured");
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signOut() {
  if (!auth) throw new Error("Firebase not configured");
  return fbSignOut(auth);
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return { user, loading, isLoggedIn: !!user };
}

/* ──────────────────────────────────────────────
   Bureau profile helpers
   ────────────────────────────────────────────── */

export async function saveBureauProfile(userId: string, data: Omit<Bureau, "id">) {
  if (!db) {
    localStorage.setItem(`bureau:${userId}`, JSON.stringify({ id: userId, ...data }));
    return;
  }
  await setDoc(doc(db, "bureaus", userId), { ...data, createdAt: new Date().toISOString() });
}

export function useBureauProfile(userId: string | undefined) {
  const [bureau, setBureau] = useState<Bureau | null>(null);

  useEffect(() => {
    if (!userId) return;
    if (!db) {
      const stored = localStorage.getItem(`bureau:${userId}`);
      if (stored) setBureau(JSON.parse(stored));
      return;
    }
    const unsub = onSnapshot(doc(db, "bureaus", userId), (snap) => {
      if (snap.exists()) {
        setBureau({ id: snap.id, ...snap.data() } as Bureau);
      }
    });
    return unsub;
  }, [userId]);

  return bureau;
}

/* ──────────────────────────────────────────────
   Local storage helpers (offline / no-firebase)
   ────────────────────────────────────────────── */

function localGet<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(key) ?? "[]");
}

function localSet<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

/* ──────────────────────────────────────────────
   Multi-tenant data hooks
   Path: bureaus/{userId}/parents, teachers, ledger
   ────────────────────────────────────────────── */

export function useParents(userId: string | undefined) {
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    if (!db) {
      setParents(localGet(`bureau:${userId}:parents`));
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, "bureaus", userId, "parents"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setParents(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Parent)));
      setLoading(false);
    });
    return unsub;
  }, [userId]);

  return { parents, loading };
}

export function useTeachers(userId: string | undefined) {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    if (!db) {
      setTeachers(localGet(`bureau:${userId}:teachers`));
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, "bureaus", userId, "teachers"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setTeachers(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Teacher)));
      setLoading(false);
    });
    return unsub;
  }, [userId]);

  return { teachers, loading };
}

export function useLedger(userId: string | undefined) {
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    if (!db) {
      setLedger(localGet(`bureau:${userId}:ledger`));
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, "bureaus", userId, "ledger"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setLedger(snap.docs.map((d) => ({ id: d.id, ...d.data() } as LedgerEntry)));
      setLoading(false);
    });
    return unsub;
  }, [userId]);

  return { ledger, loading };
}

/* ──────────────────────────────────────────────
   CRUD operations — all scoped to user's bureau
   ────────────────────────────────────────────── */

export async function addParent(userId: string, data: Omit<Parent, "id">) {
  if (!db) {
    const list = localGet<Parent>(`bureau:${userId}:parents`);
    const entry = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    localSet(`bureau:${userId}:parents`, [entry, ...list]);
    return entry.id;
  }
  const ref = await addDoc(collection(db, "bureaus", userId, "parents"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function addTeacher(userId: string, data: Omit<Teacher, "id">) {
  if (!db) {
    const list = localGet<Teacher>(`bureau:${userId}:teachers`);
    const entry = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    localSet(`bureau:${userId}:teachers`, [entry, ...list]);
    return entry.id;
  }
  const ref = await addDoc(collection(db, "bureaus", userId, "teachers"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function addLedgerEntry(userId: string, data: Omit<LedgerEntry, "id">) {
  if (!db) {
    const list = localGet<LedgerEntry>(`bureau:${userId}:ledger`);
    const entry = { ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    localSet(`bureau:${userId}:ledger`, [entry, ...list]);
    return entry.id;
  }
  const ref = await addDoc(collection(db, "bureaus", userId, "ledger"), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateParentStatus(userId: string, parentId: string, status: string) {
  if (!db) {
    const list = localGet<Parent>(`bureau:${userId}:parents`);
    localSet(`bureau:${userId}:parents`, list.map((p) => (p.id === parentId ? { ...p, status: status as Parent["status"] } : p)));
    return;
  }
  await updateDoc(doc(db, "bureaus", userId, "parents", parentId), { status });
}

export async function updateTeacherStatus(userId: string, teacherId: string, status: string) {
  if (!db) {
    const list = localGet<Teacher>(`bureau:${userId}:teachers`);
    localSet(`bureau:${userId}:teachers`, list.map((t) => (t.id === teacherId ? { ...t, status: status as Teacher["status"] } : t)));
    return;
  }
  await updateDoc(doc(db, "bureaus", userId, "teachers", teacherId), { status });
}

export async function markLedgerPaid(userId: string, entryId: string, paidAmount: number) {
  if (!db) {
    const list = localGet<LedgerEntry>(`bureau:${userId}:ledger`);
    localSet(
      `bureau:${userId}:ledger`,
      list.map((e) =>
        e.id === entryId
          ? { ...e, paid: paidAmount, balance: e.parentAmount - paidAmount, status: paidAmount >= e.parentAmount ? "Clear" : "Partial" }
          : e
      ) as LedgerEntry[]
    );
    return;
  }
  // We need to read current data to compute balance — simpler approach: pass balance from frontend
  await updateDoc(doc(db, "bureaus", userId, "ledger", entryId), { paid: paidAmount });
}

export async function deleteParent(userId: string, parentId: string) {
  if (!db) {
    const list = localGet<Parent>(`bureau:${userId}:parents`);
    localSet(`bureau:${userId}:parents`, list.filter((p) => p.id !== parentId));
    return;
  }
  await deleteDoc(doc(db, "bureaus", userId, "parents", parentId));
}

export async function deleteTeacher(userId: string, teacherId: string) {
  if (!db) {
    const list = localGet<Teacher>(`bureau:${userId}:teachers`);
    localSet(`bureau:${userId}:teachers`, list.filter((t) => t.id !== teacherId));
    return;
  }
  await deleteDoc(doc(db, "bureaus", userId, "teachers", teacherId));
}

/* ──────────────────────────────────────────────
   Public form submissions (no auth needed)
   Path: leads/{bureauId}/parents or teachers
   ────────────────────────────────────────────── */

export async function submitPublicForm(
  collectionName: "parents" | "teachers",
  bureauId: string,
  data: Record<string, string>
) {
  if (!db) {
    const key = `leads:${bureauId}:${collectionName}`;
    const existing = localGet<Record<string, string>>(key);
    localSet(key, [{ ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...existing]);
    return { mode: "local" as const };
  }

  await addDoc(collection(db, "leads", bureauId, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    status: "New",
    source: "public-form",
  });

  return { mode: "firebase" as const };
}
