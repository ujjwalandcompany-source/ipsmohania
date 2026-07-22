// IPS Mohania - Admission Request Service
// Full persistence layer for native admission request workflow

import { prisma } from "./prisma";
import type {
  AdmissionRequest,
  AdmissionRequestFull,
  AdmissionStatus,
  CreateAdmissionRequestDto,
  UpdateAdmissionStatusDto,
  AddAdmissionNoteDto,
  AdmissionListFilter,
  PaginatedResult,
  ActionResult,
} from "@/types";

// ─── Reference Number Generator ──────────────────────────────────────────────

/**
 * Generates a human-readable, unique reference number.
 * Format: IPS-YYYY-XXXXXX (e.g. IPS-2025-004821)
 */
async function generateReferenceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `IPS-${year}-`;

  // Get count of existing requests this year to derive sequential component
  const count = await prisma.admissionRequest.count({
    where: {
      referenceNumber: {
        startsWith: prefix,
      },
    },
  });

  // Pad with zeros, add random suffix to prevent collisions under concurrent load
  const sequence = String(count + 1).padStart(4, "0");
  const random = Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, "0");

  return `${prefix}${sequence}${random}`;
}

// ─── Create Admission Request ─────────────────────────────────────────────────

export async function createAdmissionRequest(
  dto: CreateAdmissionRequestDto
): Promise<ActionResult<{ id: string; referenceNumber: string }>> {
  try {
    // Check for recent duplicate: same guardian phone + student name within 24h
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const duplicate = await prisma.admissionRequest.findFirst({
      where: {
        mobileNumber: dto.mobileNumber,
        studentName: { equals: dto.studentName, mode: "insensitive" },
        submittedAt: { gte: oneDayAgo },
      },
      select: { id: true, referenceNumber: true },
    });

    if (duplicate) {
      return {
        success: false,
        error: `An application already exists for this student with reference number ${duplicate.referenceNumber}. Please contact the school if you need to make changes.`,
      };
    }

    const referenceNumber = await generateReferenceNumber();

    const request = await prisma.$transaction(async (tx) => {
      const created = await tx.admissionRequest.create({
        data: {
          ...dto,
          referenceNumber,
          dateOfBirth: new Date(dto.dateOfBirth),
          status: "NEW",
          source: "website",
        },
        select: { id: true, referenceNumber: true },
      });

      // Create initial status history record
      await tx.admissionStatusHistory.create({
        data: {
          admissionRequestId: created.id,
          fromStatus: null,
          toStatus: "NEW",
          reason: "Application submitted via website",
        },
      });

      // Audit log
      await tx.auditLog.create({
        data: {
          action: "CREATE",
          entity: "AdmissionRequest",
          entityId: created.id,
          summary: `New admission request submitted for ${dto.studentName} (Class ${dto.applyingForClass})`,
          metadata: {
            referenceNumber,
            applyingForClass: dto.applyingForClass,
            academicYear: dto.academicYear,
          },
        },
      });

      return created;
    });

    return { success: true, data: request };
  } catch (error) {
    console.error("[admission.service] createAdmissionRequest error:", error);
    return { success: false, error: "Failed to submit application. Please try again." };
  }
}

// ─── Get All Admission Requests (Admin) ───────────────────────────────────────

export async function getAdmissionRequests(
  filter: AdmissionListFilter = {}
): Promise<PaginatedResult<AdmissionRequest>> {
  const {
    status,
    applyingForClass,
    search,
    page = 1,
    pageSize = 20,
  } = filter;

  const where: Record<string, unknown> = {};

  if (status) where.status = status;
  if (applyingForClass) where.applyingForClass = applyingForClass;

  if (search) {
    where.OR = [
      { studentName: { contains: search, mode: "insensitive" } },
      { guardianName: { contains: search, mode: "insensitive" } },
      { mobileNumber: { contains: search } },
      { referenceNumber: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  const skip = (page - 1) * pageSize;

  const [items, total] = await Promise.all([
    prisma.admissionRequest.findMany({
      where,
      orderBy: { submittedAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.admissionRequest.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
    hasNextPage: page * pageSize < total,
    hasPrevPage: page > 1,
  };
}

// ─── Get Single Admission Request ─────────────────────────────────────────────

export async function getAdmissionRequestById(
  id: string
): Promise<AdmissionRequestFull | null> {
  return prisma.admissionRequest.findUnique({
    where: { id },
    include: {
      notes: {
        include: {
          author: { select: { id: true, username: true } },
        },
        orderBy: { createdAt: "asc" },
      },
      statusHistory: {
        orderBy: { changedAt: "asc" },
      },
    },
  }) as Promise<AdmissionRequestFull | null>;
}

// ─── Get Admission Request by Reference ───────────────────────────────────────

export async function getAdmissionRequestByReference(
  referenceNumber: string
): Promise<AdmissionRequest | null> {
  return prisma.admissionRequest.findUnique({
    where: { referenceNumber: referenceNumber.toUpperCase() },
  });
}

// ─── Update Admission Status ──────────────────────────────────────────────────

export async function updateAdmissionStatus(
  id: string,
  dto: UpdateAdmissionStatusDto,
  userId: string
): Promise<ActionResult<AdmissionRequest>> {
  try {
    const existing = await prisma.admissionRequest.findUnique({
      where: { id },
      select: { id: true, status: true, studentName: true, referenceNumber: true },
    });

    if (!existing) {
      return { success: false, error: "Admission request not found." };
    }

    if (existing.status === dto.status) {
      return { success: false, error: "Status is already set to that value." };
    }

    // Validate status transitions
    const validTransitions = getValidStatusTransitions(existing.status);
    if (!validTransitions.includes(dto.status)) {
      return {
        success: false,
        error: `Cannot transition from ${formatStatus(existing.status)} to ${formatStatus(dto.status)}.`,
      };
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.admissionRequest.update({
        where: { id },
        data: { status: dto.status },
      });

      await tx.admissionStatusHistory.create({
        data: {
          admissionRequestId: id,
          fromStatus: existing.status,
          toStatus: dto.status,
          changedById: userId,
          reason: dto.reason,
        },
      });

      await tx.auditLog.create({
        data: {
          action: "STATUS_CHANGE",
          entity: "AdmissionRequest",
          entityId: id,
          userId,
          summary: `Status changed from ${existing.status} to ${dto.status} for ${existing.studentName} (${existing.referenceNumber})`,
          metadata: {
            fromStatus: existing.status,
            toStatus: dto.status,
            reason: dto.reason,
          },
        },
      });

      return result;
    });

    return { success: true, data: updated };
  } catch (error) {
    console.error("[admission.service] updateAdmissionStatus error:", error);
    return { success: false, error: "Failed to update status. Please try again." };
  }
}

// ─── Add Note to Admission Request ────────────────────────────────────────────

export async function addAdmissionNote(
  admissionRequestId: string,
  dto: AddAdmissionNoteDto,
  userId: string
): Promise<ActionResult<{ id: string }>> {
  try {
    const exists = await prisma.admissionRequest.findUnique({
      where: { id: admissionRequestId },
      select: { id: true },
    });

    if (!exists) {
      return { success: false, error: "Admission request not found." };
    }

    const note = await prisma.admissionNote.create({
      data: {
        admissionRequestId,
        content: dto.content,
        authorId: userId,
      },
      select: { id: true },
    });

    return { success: true, data: note };
  } catch (error) {
    console.error("[admission.service] addAdmissionNote error:", error);
    return { success: false, error: "Failed to add note." };
  }
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export async function getAdmissionDashboardStats() {
  const [newCount, underReviewCount, contactedCount, statusBreakdown] =
    await Promise.all([
      prisma.admissionRequest.count({ where: { status: "NEW" } }),
      prisma.admissionRequest.count({ where: { status: "UNDER_REVIEW" } }),
      prisma.admissionRequest.count({ where: { status: "CONTACTED" } }),
      prisma.admissionRequest.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
    ]);

  return {
    newCount,
    underReviewCount,
    contactedCount,
    requiresAction: newCount + underReviewCount,
    statusBreakdown: statusBreakdown.map((s) => ({
      status: s.status,
      count: s._count.status,
    })),
  };
}

// ─── Status Transition Rules ──────────────────────────────────────────────────

export function getValidStatusTransitions(
  current: AdmissionStatus
): AdmissionStatus[] {
  const transitions: Record<AdmissionStatus, AdmissionStatus[]> = {
    NEW: ["UNDER_REVIEW", "CONTACTED", "REJECTED", "WITHDRAWN"],
    UNDER_REVIEW: ["CONTACTED", "DOCUMENTS_REQUESTED", "INTERVIEW_SCHEDULED", "ACCEPTED", "WAITLISTED", "REJECTED", "WITHDRAWN"],
    CONTACTED: ["UNDER_REVIEW", "DOCUMENTS_REQUESTED", "INTERVIEW_SCHEDULED", "ACCEPTED", "WAITLISTED", "REJECTED", "WITHDRAWN"],
    DOCUMENTS_REQUESTED: ["UNDER_REVIEW", "INTERVIEW_SCHEDULED", "ACCEPTED", "WAITLISTED", "REJECTED", "WITHDRAWN"],
    INTERVIEW_SCHEDULED: ["ACCEPTED", "WAITLISTED", "REJECTED", "WITHDRAWN"],
    ACCEPTED: ["WITHDRAWN", "CLOSED"],
    WAITLISTED: ["ACCEPTED", "REJECTED", "WITHDRAWN", "CLOSED"],
    REJECTED: ["CLOSED"],
    WITHDRAWN: ["CLOSED"],
    CLOSED: [],
  };

  return transitions[current] ?? [];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function formatStatus(status: AdmissionStatus): string {
  const labels: Record<AdmissionStatus, string> = {
    NEW: "New",
    UNDER_REVIEW: "Under Review",
    CONTACTED: "Contacted",
    DOCUMENTS_REQUESTED: "Documents Requested",
    INTERVIEW_SCHEDULED: "Interview Scheduled",
    ACCEPTED: "Accepted",
    WAITLISTED: "Waitlisted",
    REJECTED: "Rejected",
    WITHDRAWN: "Withdrawn",
    CLOSED: "Closed",
  };
  return labels[status] ?? status;
}

export function getStatusBadgeColor(
  status: AdmissionStatus
): "blue" | "yellow" | "green" | "red" | "gray" | "purple" | "orange" {
  const map: Record<AdmissionStatus, "blue" | "yellow" | "green" | "red" | "gray" | "purple" | "orange"> = {
    NEW: "blue",
    UNDER_REVIEW: "yellow",
    CONTACTED: "purple",
    DOCUMENTS_REQUESTED: "orange",
    INTERVIEW_SCHEDULED: "purple",
    ACCEPTED: "green",
    WAITLISTED: "yellow",
    REJECTED: "red",
    WITHDRAWN: "gray",
    CLOSED: "gray",
  };
  return map[status] ?? "gray";
}
