import { z } from "zod";

/* ──────────────────────────────────────────────
   Validation schemas — prevent garbage data entry
   ────────────────────────────────────────────── */

const mobileRegex = /^[6-9]\d{9}$/;

export const parentFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  mobile: z.string().regex(mobileRegex, "Valid 10-digit mobile number required"),
  location: z.string().min(2, "Location required"),
  className: z.string().min(1, "Class required"),
  subjects: z.string().min(2, "At least one subject required"),
  budget: z.string().min(1, "Budget required"),
  timing: z.string().min(1, "Timing required"),
});

export const teacherFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  mobile: z.string().regex(mobileRegex, "Valid 10-digit mobile number required"),
  qualification: z.string().min(2, "Qualification required"),
  subjects: z.string().min(2, "At least one subject required"),
  experience: z.string().min(1, "Experience required"),
  location: z.string().min(2, "Location required"),
  fees: z.string().min(1, "Fees required"),
});

export const bureauSignupSchema = z.object({
  bureauName: z.string().min(2, "Bureau name required"),
  ownerName: z.string().min(2, "Owner name required"),
  city: z.string().min(2, "City required"),
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type ParentFormData = z.infer<typeof parentFormSchema>;
export type TeacherFormData = z.infer<typeof teacherFormSchema>;
export type BureauSignupData = z.infer<typeof bureauSignupSchema>;
export type LoginData = z.infer<typeof loginSchema>;
