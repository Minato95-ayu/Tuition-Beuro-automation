/* ──────────────────────────────────────────────
   Teaching Bureau — Shared Types
   Every entity carries a bureauId so data stays
   isolated per bureau owner (multi-tenant).
   ────────────────────────────────────────────── */

export type ParentStatus = "New" | "Urgent" | "Matching" | "Demo Done" | "Joined" | "Lost";
export type TeacherStatus = "Ready" | "Busy" | "On Leave" | "Blocked";
export type PaymentStatus = "Pending" | "Partial" | "Clear";

export interface Bureau {
  id: string;            // Firebase Auth UID
  name: string;          // e.g. "Rohini Tutors"
  ownerName: string;
  city: string;
  createdAt: string;
}

export interface Parent {
  id: string;
  bureauId: string;
  name: string;
  mobile: string;
  location: string;
  className: string;     // e.g. "Class 10"
  subjects: string;      // e.g. "Maths, Science"
  budget: string;        // e.g. "4000"
  timing: string;        // e.g. "6-8 PM"
  status: ParentStatus;
  source: "public-form" | "manual" | "import";
  notes: string;
  createdAt: string;
}

export interface Teacher {
  id: string;
  bureauId: string;
  name: string;
  mobile: string;
  qualification: string;
  subjects: string;
  experience: string;
  location: string;
  fees: string;
  status: TeacherStatus;
  source: "public-form" | "manual" | "import";
  notes: string;
  createdAt: string;
}

export interface MatchOption {
  teacherId: string;
  teacherName: string;
  score: number;         // 0–100
  reason: string;
}

export interface Match {
  parentId: string;
  parentName: string;
  requirement: string;
  options: MatchOption[];
}

export interface LedgerEntry {
  id: string;
  bureauId: string;
  parentId: string;
  parentName: string;
  teacherId: string;
  teacherName: string;
  parentAmount: number;
  teacherAmount: number;
  bureauShare: number;
  paid: number;
  balance: number;
  dueDate: string;
  status: PaymentStatus;
  createdAt: string;
}
