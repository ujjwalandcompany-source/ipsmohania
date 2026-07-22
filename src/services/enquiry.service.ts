// IPS Mohania - Contact Enquiry Service
// Full persistence layer for contact enquiry workflow

import { prisma } from "./prisma";
import type {
  ContactEnquiry,
  ContactEnquiryFull,
  EnquiryStatus,
  CreateContactEnquiryDto,
  UpdateEnquiryStatusDto,
  AddEnquiryNoteDto,
  EnquiryListFilter,
  PaginatedResult,
  ActionResult,
} from "@/types";

// ─── Create Contact Enquiry ───────────────────────────────────────────────────

export async function createContactEnquiry(
  dto: CreateContactEnquiryDto,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<ActionResult<{ id: string }>> {
  try {
    // Basic spam check: same IP + same message within 10 minutes
    if (meta?.ipAddress) {
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const recentFromIp = await prisma.contactEnquiry.count({
        where: {
          ipAddress: meta.ipAddress,
          createdAt: { gte: tenMinutesAgo },
        },
      });

      if (recentFromIp >= 3) {
        return {
          success: false,
          error: "Too many enquiries submitted. Please wait a few minutes before trying again.",
        };
      }
    }

    const enquiry = await prisma.$transaction(async (tx) => {
      const created = await tx.contactEnquiry.create({
        data: {
          name: dto.name.trim(),
          email: dto.email?.trim().toLowerCase() || null,
          phone: dto.phone?.trim() || null,
          category: dto.category || "General",
          message: dto.message.trim(),
          status: "NEW",
          ipAddress: meta?.ipAddress || null,
          userAgent: meta?.userAgent
            ? meta.userAgent.substring(0, 500)
            : null,
        },
        select: { id: true },
      });

      await tx.auditLog.create({
        data: {
          action: "CREATE",
          entity: "ContactEnquiry",
          entityId: created.id,
          summary: `New contact enquiry from ${dto.name} (${dto.category || "General"})`,
          metadata: { category: dto.category },
        },
      });

      return created;
    });

    return { success: true, data: enquiry };
  } catch (error) {
    console.error("[enquiry.service] createContactEnquiry error:", error);
    return {
      success: false,
      error: "Failed to submit your enquiry. Please try again.",
    };
  }
}

// ─── Get All Enquiries (Admin) ────────────────────────────────────────────────

export async function getContactEnquiries(
  filter: EnquiryListFilter = {}
): Promise<PaginatedResult<ContactEnquiry>> {
  const { status, search, page = 1, pageSize = 20 } = filter;

  const where: Record<string, unknown> = {};

  if (status) where.status = status;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { phone: { contains: search } },
      { message: { contains: search, mode: "insensitive" } },
    ];
  }

  const skip = (page - 1) * pageSize;

  const [items, total] = await Promise.all([
    prisma.contactEnquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.contactEnquiry.count({ where }),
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

// ─── Get Single Enquiry ───────────────────────────────────────────────────────

export async function getContactEnquiryById(
  id: string
): Promise<ContactEnquiryFull | null> {
  return prisma.contactEnquiry.findUnique({
    where: { id },
    include: {
      notes: {
        include: {
          author: { select: { id: true, username: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  }) as Promise<ContactEnquiryFull | null>;
}

// ─── Update Enquiry Status ────────────────────────────────────────────────────

export async function updateEnquiryStatus(
  id: string,
  dto: UpdateEnquiryStatusDto,
  userId: string
): Promise<ActionResult<ContactEnquiry>> {
  try {
    const existing = await prisma.contactEnquiry.findUnique({
      where: { id },
      select: { id: true, status: true, name: true },
    });

    if (!existing) {
      return { success: false, error: "Enquiry not found." };
    }

    if (existing.status === dto.status) {
      return { success: false, error: "Status is already set to that value." };
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.contactEnquiry.update({
        where: { id },
        data: { status: dto.status },
      });

      await tx.auditLog.create({
        data: {
          action: "STATUS_CHANGE",
          entity: "ContactEnquiry",
          entityId: id,
          userId,
          summary: `Enquiry from ${existing.name} status changed to ${dto.status}`,
          metadata: {
            fromStatus: existing.status,
            toStatus: dto.status,
          },
        },
      });

      return result;
    });

    return { success: true, data: updated };
  } catch (error) {
    console.error("[enquiry.service] updateEnquiryStatus error:", error);
    return { success: false, error: "Failed to update status." };
  }
}

// ─── Add Note to Enquiry ──────────────────────────────────────────────────────

export async function addEnquiryNote(
  enquiryId: string,
  dto: AddEnquiryNoteDto,
  userId: string
): Promise<ActionResult<{ id: string }>> {
  try {
    const exists = await prisma.contactEnquiry.findUnique({
      where: { id: enquiryId },
      select: { id: true },
    });

    if (!exists) {
      return { success: false, error: "Enquiry not found." };
    }

    const note = await prisma.enquiryNote.create({
      data: {
        enquiryId,
        content: dto.content,
        authorId: userId,
      },
      select: { id: true },
    });

    return { success: true, data: note };
  } catch (error) {
    console.error("[enquiry.service] addEnquiryNote error:", error);
    return { success: false, error: "Failed to add note." };
  }
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export async function getEnquiryDashboardStats() {
  const [newCount, inProgressCount, byCategory] = await Promise.all([
    prisma.contactEnquiry.count({ where: { status: "NEW" } }),
    prisma.contactEnquiry.count({ where: { status: "IN_PROGRESS" } }),
    prisma.contactEnquiry.groupBy({
      by: ["category"],
      _count: { category: true },
      where: { status: { not: "ARCHIVED" } },
    }),
  ]);

  return {
    newCount,
    inProgressCount,
    requiresAction: newCount + inProgressCount,
    byCategory: byCategory.map((c) => ({
      category: c.category || "General",
      count: c._count.category,
    })),
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function formatEnquiryStatus(status: EnquiryStatus): string {
  const labels: Record<EnquiryStatus, string> = {
    NEW: "New",
    IN_PROGRESS: "In Progress",
    RESOLVED: "Resolved",
    SPAM: "Spam",
    ARCHIVED: "Archived",
  };
  return labels[status] ?? status;
}

export function getEnquiryStatusColor(
  status: EnquiryStatus
): "blue" | "yellow" | "green" | "red" | "gray" {
  const map: Record<EnquiryStatus, "blue" | "yellow" | "green" | "red" | "gray"> = {
    NEW: "blue",
    IN_PROGRESS: "yellow",
    RESOLVED: "green",
    SPAM: "red",
    ARCHIVED: "gray",
  };
  return map[status] ?? "gray";
}
