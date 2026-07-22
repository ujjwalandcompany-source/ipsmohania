// IPS Mohania - Centralized Zod Validation Schemas
// Used by both client-side React Hook Form and server-side actions

import { z } from "zod";

// ─── Common Validators ────────────────────────────────────────────────────────

const phoneSchema = z
  .string()
  .min(10, "Enter a valid 10-digit mobile number")
  .max(15, "Phone number is too long")
  .regex(/^[+]?[0-9\s\-()]+$/, "Enter a valid phone number");

const emailSchema = z
  .string()
  .email("Enter a valid email address")
  .toLowerCase();

// ─── Admission Request Schema ─────────────────────────────────────────────────

export const admissionRequestSchema = z.object({
  // Student Information
  studentName: z
    .string()
    .min(2, "Student name must be at least 2 characters")
    .max(100, "Name is too long")
    .trim(),

  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required")
    .refine((val) => {
      const date = new Date(val);
      const now = new Date();
      const minAge = new Date(now.getFullYear() - 20, now.getMonth(), now.getDate());
      const maxAge = new Date(now.getFullYear() - 3, now.getMonth(), now.getDate());
      return date >= minAge && date <= maxAge;
    }, "Please enter a valid date of birth"),

  gender: z.enum(["Male", "Female", "Other"], {
    errorMap: () => ({ message: "Please select a gender" }),
  }),

  applyingForClass: z.enum(
    ["Nursery", "LKG", "UKG", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"],
    { errorMap: () => ({ message: "Please select a class" }) }
  ),

  currentSchool: z
    .string()
    .max(200, "School name is too long")
    .optional()
    .or(z.literal("")),

  academicYear: z
    .string()
    .min(1, "Academic year is required")
    .regex(/^\d{4}-\d{2,4}$/, "Enter a valid academic year, e.g. 2025-26"),

  // Guardian Information
  guardianName: z
    .string()
    .min(2, "Guardian name must be at least 2 characters")
    .max(100, "Name is too long")
    .trim(),

  relationship: z.enum(
    ["Father", "Mother", "Guardian", "Other"],
    { errorMap: () => ({ message: "Please select a relationship" }) }
  ),

  mobileNumber: phoneSchema,

  email: emailSchema.optional().or(z.literal("")),

  city: z
    .string()
    .max(100, "City name is too long")
    .optional()
    .or(z.literal("")),

  preferredContact: z
    .enum(["phone", "email", "whatsapp"])
    .optional(),

  // Additional Information
  hasSibling: z.boolean().default(false),

  siblingDetails: z
    .string()
    .max(300, "Details are too long")
    .optional()
    .or(z.literal("")),

  message: z
    .string()
    .max(1000, "Message is too long")
    .optional()
    .or(z.literal("")),
});

export type AdmissionRequestFormData = z.infer<typeof admissionRequestSchema>;

// ─── Contact Enquiry Schema ───────────────────────────────────────────────────

export const contactEnquirySchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long")
    .trim(),

  email: emailSchema.optional().or(z.literal("")),

  phone: phoneSchema.optional().or(z.literal("")),

  category: z
    .enum(["General", "Admissions", "Academics", "Transport", "Fee", "Other"])
    .optional(),

  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message is too long"),
}).refine(
  (data) => data.email || data.phone,
  {
    message: "Please provide either an email or phone number",
    path: ["email"],
  }
);

export type ContactEnquiryFormData = z.infer<typeof contactEnquirySchema>;

// ─── Notice Schema ────────────────────────────────────────────────────────────

export const noticeSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(300, "Title is too long")
    .trim(),

  content: z
    .string()
    .max(10000, "Content is too long")
    .optional()
    .or(z.literal("")),

  category: z.enum([
    "GENERAL", "ACADEMIC", "EXAMINATION", "ADMISSION",
    "HOLIDAY", "EVENT", "TRANSPORT", "URGENT"
  ]).default("GENERAL"),

  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),

  isPinned: z.boolean().default(false),

  isUrgent: z.boolean().default(false),

  expiresAt: z.string().optional().or(z.literal("")),

  attachments: z.array(z.object({
    label: z.string().min(1, "Attachment label is required").max(200),
    url: z.string().url("Enter a valid URL"),
    fileType: z.string().min(1, "File type is required"),
    fileSize: z.number().optional(),
  })).optional().default([]),
});

export type NoticeFormData = z.infer<typeof noticeSchema>;

// ─── Event Schema ─────────────────────────────────────────────────────────────

export const eventSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(300, "Title is too long")
    .trim(),

  description: z
    .string()
    .max(5000, "Description is too long")
    .optional()
    .or(z.literal("")),

  date: z
    .string()
    .min(1, "Event date is required"),

  endDate: z.string().optional().or(z.literal("")),

  location: z
    .string()
    .max(300, "Location is too long")
    .optional()
    .or(z.literal("")),

  imageUrl: z
    .string()
    .url("Enter a valid image URL")
    .optional()
    .or(z.literal("")),

  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),

  category: z
    .string()
    .max(100)
    .optional()
    .or(z.literal("")),
});

export type EventFormData = z.infer<typeof eventSchema>;

// ─── Gallery Item Schema ──────────────────────────────────────────────────────

export const galleryItemSchema = z.object({
  title: z
    .string()
    .min(2, "Title must be at least 2 characters")
    .max(200, "Title is too long")
    .trim(),

  imageUrl: z.string().url("A valid image URL is required"),

  cloudinaryId: z.string().optional(),

  category: z.enum([
    "CAMPUS", "CLASSROOM", "EVENTS", "SPORTS",
    "CULTURAL", "ACHIEVEMENTS", "CELEBRATIONS", "GENERAL"
  ]).default("GENERAL"),

  description: z
    .string()
    .max(500, "Description is too long")
    .optional()
    .or(z.literal("")),

  isPublished: z.boolean().default(true),
});

export type GalleryItemFormData = z.infer<typeof galleryItemSchema>;

// ─── Registration Form Schema ─────────────────────────────────────────────────

export const registrationFormSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(200, "Title is too long")
    .trim(),

  description: z
    .string()
    .max(1000, "Description is too long")
    .optional()
    .or(z.literal("")),

  embedCode: z
    .string()
    .min(10, "Embed code is required")
    .refine(
      (val) => val.includes("<iframe") || val.includes("<form"),
      "Embed code must contain a valid iframe or form element"
    ),

  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),

  openDate: z.string().optional().or(z.literal("")),
  closeDate: z.string().optional().or(z.literal("")),
});

export type RegistrationFormData = z.infer<typeof registrationFormSchema>;

// ─── Admin Auth Schema ────────────────────────────────────────────────────────

export const loginSchema = z.object({
  username: z
    .string()
    .min(3, "Username is required")
    .max(100, "Username is too long"),

  password: z
    .string()
    .min(6, "Password is required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// ─── Admin User Management Schema ─────────────────────────────────────────────

export const createAdminSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username is too long")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Username can only contain letters, numbers, dots, dashes, underscores")
    .trim()
    .toLowerCase(),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),

  role: z.enum(["ADMIN", "SUPERADMIN"]).default("ADMIN"),
});

export const updateAdminPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// ─── Admission Status Update Schema ──────────────────────────────────────────

export const updateAdmissionStatusSchema = z.object({
  status: z.enum([
    "NEW", "UNDER_REVIEW", "CONTACTED", "DOCUMENTS_REQUESTED",
    "INTERVIEW_SCHEDULED", "ACCEPTED", "WAITLISTED", "REJECTED",
    "WITHDRAWN", "CLOSED"
  ]),
  reason: z.string().max(500).optional(),
});

// ─── Website Data Schema ──────────────────────────────────────────────────────

export const websiteDataSchema = z.record(
  z.string(),
  z.string().max(10000, "Value is too long")
);

// ─── Add Note Schema ──────────────────────────────────────────────────────────

export const addNoteSchema = z.object({
  content: z
    .string()
    .min(5, "Note must be at least 5 characters")
    .max(2000, "Note is too long"),
});

export type AddNoteFormData = z.infer<typeof addNoteSchema>;

// ─── Helper: Server-side validation runner ────────────────────────────────────

export function validateSchema<T>(
  schema: z.ZodType<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string[]> } {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors: Record<string, string[]> = {};
    result.error.errors.forEach((err) => {
      const key = err.path.join(".");
      if (!errors[key]) errors[key] = [];
      errors[key].push(err.message);
    });
    return { success: false, errors };
  }

  return { success: true, data: result.data };
}
