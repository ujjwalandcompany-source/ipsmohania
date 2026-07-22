"use server";

// IPS Mohania - Contact Enquiry Server Actions

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  createContactEnquiry,
  updateEnquiryStatus,
  addEnquiryNote,
} from "@/services/enquiry.service";
import {
  contactEnquirySchema,
  addNoteSchema,
  validateSchema,
} from "@/lib/validations";
import { contactRateLimit, getClientIp } from "@/lib/rate-limit";
import type { ActionResult, EnquiryStatus } from "@/types";

// ─── Public: Submit Contact Enquiry ──────────────────────────────────────────

export async function submitContactEnquiryAction(
  formData: unknown
): Promise<ActionResult<{ id: string }>> {
  const headersList = await headers();
  const ip = getClientIp(headersList);
  const ua = headersList.get("user-agent") || "";

  // Rate limit
  const rateCheck = contactRateLimit(ip);
  if (!rateCheck.allowed) {
    return {
      success: false,
      error: `Too many enquiries submitted. Please wait ${rateCheck.retryAfter} seconds before trying again.`,
    };
  }

  // Validate
  const validation = validateSchema(contactEnquirySchema, formData);
  if (!validation.success) {
    return {
      success: false,
      error: "Please check the form for errors.",
      fieldErrors: validation.errors,
    };
  }

  return createContactEnquiry(validation.data, { ipAddress: ip, userAgent: ua });
}

// ─── Admin: Update Enquiry Status ─────────────────────────────────────────────

export async function updateEnquiryStatusAction(
  enquiryId: string,
  status: EnquiryStatus
): Promise<ActionResult<void>> {
  const session = await auth();
  
  // Update the check to ensure the ID exists
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  const result = await updateEnquiryStatus(
    enquiryId,
    { status },
    session.user.id // TypeScript now knows this is strictly a string
  );

  if (result.success) {
    revalidatePath("/admin/enquiries");
    revalidatePath(`/admin/enquiries/${enquiryId}`);
    return { success: true, data: undefined };
  }

  return result;
}

// ─── Admin: Add Internal Note ─────────────────────────────────────────────────

export async function addEnquiryNoteAction(
  enquiryId: string,
  formData: unknown
): Promise<ActionResult<void>> {
  const session = await auth();
  
  // Apply the same check here
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized." };
  }

  const validation = validateSchema(addNoteSchema, formData);
  if (!validation.success) {
    return {
      success: false,
      error: "Note content is invalid.",
      fieldErrors: validation.errors,
    };
  }

  const result = await addEnquiryNote(enquiryId, validation.data, session.user.id);

  if (result.success) {
    revalidatePath(`/admin/enquiries/${enquiryId}`);
    return { success: true, data: undefined };
  }

  return result;
}