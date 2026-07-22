"use server";

// IPS Mohania - Admission Server Actions
// All mutations for admission request lifecycle

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  createAdmissionRequest,
  updateAdmissionStatus,
  addAdmissionNote,
} from "@/services/admission.service";
import {
  admissionRequestSchema,
  updateAdmissionStatusSchema,
  addNoteSchema,
  validateSchema,
} from "@/lib/validations";
import { admissionRateLimit, getClientIp } from "@/lib/rate-limit";
import type { ActionResult } from "@/types";

// ─── Public: Submit Admission Request ────────────────────────────────────────

export async function submitAdmissionRequestAction(
  formData: unknown
): Promise<ActionResult<{ id: string; referenceNumber: string }>> {
  // Rate limit by IP
  const headersList = await headers();
  const ip = getClientIp(headersList);
  const rateCheck = admissionRateLimit(ip);

  if (!rateCheck.allowed) {
    return {
      success: false,
      error: `Too many applications submitted. Please wait ${rateCheck.retryAfter} seconds before trying again.`,
    };
  }

  // Validate
  const validation = validateSchema(admissionRequestSchema, formData);
  if (!validation.success) {
    return {
      success: false,
      error: "Please check the form for errors and try again.",
      fieldErrors: validation.errors,
    };
  }

  return createAdmissionRequest({
    ...validation.data,
    dateOfBirth: new Date(validation.data.dateOfBirth),
  });
}

// ─── Admin: Update Admission Status ──────────────────────────────────────────

export async function updateAdmissionStatusAction(
  admissionId: string,
  formData: unknown
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || !session.user.id) {
    return { success: false, error: "Unauthorized. Please log in." };
  }

  const validation = validateSchema(updateAdmissionStatusSchema, formData);
  if (!validation.success) {
    return {
      success: false,
      error: "Invalid status update.",
      fieldErrors: validation.errors,
    };
  }

  const result = await updateAdmissionStatus(
    admissionId,
    validation.data,
    session.user.id
  );

  if (result.success) {
    revalidatePath("/admin/admissions");
    revalidatePath(`/admin/admissions/${admissionId}`);
    return { success: true, data: undefined };
  }

  return result;
}

// ─── Admin: Add Internal Note ─────────────────────────────────────────────────

export async function addAdmissionNoteAction(
  admissionId: string,
  formData: unknown
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || !session.user.id) {
    return { success: false, error: "Unauthorized. Please log in." };
  }

  const validation = validateSchema(addNoteSchema, formData);
  if (!validation.success) {
    return {
      success: false,
      error: "Note content is invalid.",
      fieldErrors: validation.errors,
    };
  }

  const result = await addAdmissionNote(
    admissionId,
    validation.data,
    session.user.id
  );

  if (result.success) {
    revalidatePath(`/admin/admissions/${admissionId}`);
    return { success: true, data: undefined };
  }

  return result;
}
