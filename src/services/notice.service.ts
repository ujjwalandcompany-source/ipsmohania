// IPS Mohania - Notice Service (Enhanced)
// Extends existing notice functionality with attachments, categories, pagination

import { prisma } from "./prisma";
import type {
  Notice,
  NoticeWithAttachments,
  NoticeCategory,
  NoticeStatus,
  CreateNoticeDto,
  UpdateNoticeDto,
  NoticeListFilter,
  PaginatedResult,
  ActionResult,
} from "@/types";

// ─── Public: Get Published Notices ───────────────────────────────────────────

export async function getPublishedNotices(
  filter: NoticeListFilter = {}
): Promise<PaginatedResult<NoticeWithAttachments>> {
  const { category, isPinned, search, page = 1, pageSize = 15 } = filter;

  const where: Record<string, unknown> = {
    status: "PUBLISHED",
    OR: [
      { expiresAt: null },
      { expiresAt: { gte: new Date() } },
    ],
  };

  if (category) where.category = category;
  if (isPinned !== undefined) where.isPinned = isPinned;

  if (search) {
    (where as Record<string, unknown>).AND = [
      {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { content: { contains: search, mode: "insensitive" } },
        ],
      },
    ];
  }

  const skip = (page - 1) * pageSize;

  const [items, total] = await Promise.all([
    prisma.notice.findMany({
      where,
      include: {
        attachments: true,
        author: { select: { id: true, username: true } },
      },
      orderBy: [{ isPinned: "desc" }, { isUrgent: "desc" }, { publishedAt: "desc" }],
      skip,
      take: pageSize,
    }),
    prisma.notice.count({ where }),
  ]);

  return {
    items: items as NoticeWithAttachments[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
    hasNextPage: page * pageSize < total,
    hasPrevPage: page > 1,
  };
}

// ─── Public: Get Single Notice ────────────────────────────────────────────────

export async function getPublishedNoticeById(
  id: string
): Promise<NoticeWithAttachments | null> {
  return prisma.notice.findFirst({
    where: { id, status: "PUBLISHED" },
    include: {
      attachments: true,
      author: { select: { id: true, username: true } },
    },
  }) as Promise<NoticeWithAttachments | null>;
}

// ─── Public: Get Pinned Notices (Homepage) ────────────────────────────────────

export async function getPinnedNotices(limit = 5): Promise<NoticeWithAttachments[]> {
  return prisma.notice.findMany({
    where: {
      status: "PUBLISHED",
      isPinned: true,
      OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
    },
    include: {
      attachments: true,
      author: { select: { id: true, username: true } },
    },
    orderBy: [{ isUrgent: "desc" }, { publishedAt: "desc" }],
    take: limit,
  }) as Promise<NoticeWithAttachments[]>;
}

// ─── Public: Get Urgent Notices ───────────────────────────────────────────────

export async function getUrgentNotices(limit = 3): Promise<Notice[]> {
  return prisma.notice.findMany({
    where: {
      status: "PUBLISHED",
      isUrgent: true,
      OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
    },
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
}

// ─── Admin: Get All Notices ───────────────────────────────────────────────────

export async function getAllNotices(
  filter: NoticeListFilter = {}
): Promise<PaginatedResult<NoticeWithAttachments>> {
  const { category, status, isPinned, search, page = 1, pageSize = 20 } = filter;

  const where: Record<string, unknown> = {};

  if (category) where.category = category;
  if (status) where.status = status;
  if (isPinned !== undefined) where.isPinned = isPinned;

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { content: { contains: search, mode: "insensitive" } },
    ];
  }

  const skip = (page - 1) * pageSize;

  const [items, total] = await Promise.all([
    prisma.notice.findMany({
      where,
      include: {
        attachments: true,
        author: { select: { id: true, username: true } },
      },
      orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
      skip,
      take: pageSize,
    }),
    prisma.notice.count({ where }),
  ]);

  return {
    items: items as NoticeWithAttachments[],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
    hasNextPage: page * pageSize < total,
    hasPrevPage: page > 1,
  };
}

// ─── Admin: Create Notice ─────────────────────────────────────────────────────

export async function createNotice(
  dto: CreateNoticeDto,
  authorId: string
): Promise<ActionResult<Notice>> {
  try {
    const notice = await prisma.$transaction(async (tx) => {
      const created = await tx.notice.create({
        data: {
          title: dto.title,
          content: dto.content,
          category: dto.category ?? "GENERAL",
          status: dto.status ?? "DRAFT",
          isPinned: dto.isPinned ?? false,
          isUrgent: dto.isUrgent ?? false,
          publishedAt:
            dto.status === "PUBLISHED"
              ? dto.publishedAt ?? new Date()
              : null,
          expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
          authorId,
          attachments:
            dto.attachments && dto.attachments.length > 0
              ? {
                  create: dto.attachments.map((a) => ({
                    label: a.label,
                    url: a.url,
                    fileType: a.fileType,
                    fileSize: a.fileSize,
                  })),
                }
              : undefined,
        },
      });

      await tx.auditLog.create({
        data: {
          action: "CREATE",
          entity: "Notice",
          entityId: created.id,
          userId: authorId,
          summary: `Notice created: "${dto.title}"`,
          metadata: { status: dto.status, category: dto.category },
        },
      });

      return created;
    });

    return { success: true, data: notice };
  } catch (error) {
    console.error("[notice.service] createNotice error:", error);
    return { success: false, error: "Failed to create notice." };
  }
}

// ─── Admin: Update Notice ─────────────────────────────────────────────────────

export async function updateNotice(
  id: string,
  dto: UpdateNoticeDto,
  userId: string
): Promise<ActionResult<Notice>> {
  try {
    const existing = await prisma.notice.findUnique({
      where: { id },
      select: { id: true, status: true, title: true },
    });

    if (!existing) {
      return { success: false, error: "Notice not found." };
    }

    const wasPublished = existing.status === "PUBLISHED";
    const isPublishing = dto.status === "PUBLISHED";

    const notice = await prisma.$transaction(async (tx) => {
      // Replace attachments if provided
      if (dto.attachments !== undefined) {
        await tx.noticeAttachment.deleteMany({ where: { noticeId: id } });
      }

      const updated = await tx.notice.update({
        where: { id },
        data: {
          title: dto.title,
          content: dto.content,
          category: dto.category,
          status: dto.status,
          isPinned: dto.isPinned,
          isUrgent: dto.isUrgent,
          publishedAt:
            isPublishing && !wasPublished ? new Date() : undefined,
          expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
          attachments:
            dto.attachments && dto.attachments.length > 0
              ? {
                  create: dto.attachments.map((a) => ({
                    label: a.label,
                    url: a.url,
                    fileType: a.fileType,
                    fileSize: a.fileSize,
                  })),
                }
              : undefined,
        },
      });

      const action =
        isPublishing && !wasPublished ? "PUBLISH" :
        !isPublishing && wasPublished ? "UNPUBLISH" : "UPDATE";

      await tx.auditLog.create({
        data: {
          action,
          entity: "Notice",
          entityId: id,
          userId,
          summary: `Notice "${existing.title}" ${action.toLowerCase()}d`,
        },
      });

      return updated;
    });

    return { success: true, data: notice };
  } catch (error) {
    console.error("[notice.service] updateNotice error:", error);
    return { success: false, error: "Failed to update notice." };
  }
}

// ─── Admin: Delete Notice ─────────────────────────────────────────────────────

export async function deleteNotice(
  id: string,
  userId: string
): Promise<ActionResult<void>> {
  try {
    const existing = await prisma.notice.findUnique({
      where: { id },
      select: { id: true, title: true },
    });

    if (!existing) {
      return { success: false, error: "Notice not found." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.notice.delete({ where: { id } });

      await tx.auditLog.create({
        data: {
          action: "DELETE",
          entity: "Notice",
          entityId: id,
          userId,
          summary: `Notice deleted: "${existing.title}"`,
        },
      });
    });

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[notice.service] deleteNotice error:", error);
    return { success: false, error: "Failed to delete notice." };
  }
}

// ─── Admin: Toggle Pin ────────────────────────────────────────────────────────

export async function toggleNoticePin(
  id: string,
  userId: string
): Promise<ActionResult<Notice>> {
  try {
    const existing = await prisma.notice.findUnique({
      where: { id },
      select: { id: true, isPinned: true, title: true },
    });

    if (!existing) {
      return { success: false, error: "Notice not found." };
    }

    const updated = await prisma.notice.update({
      where: { id },
      data: { isPinned: !existing.isPinned },
    });

    return { success: true, data: updated };
  } catch (error) {
    console.error("[notice.service] toggleNoticePin error:", error);
    return { success: false, error: "Failed to update notice." };
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const NOTICE_CATEGORY_LABELS: Record<NoticeCategory, string> = {
  GENERAL: "General",
  ACADEMIC: "Academic",
  EXAMINATION: "Examination",
  ADMISSION: "Admission",
  HOLIDAY: "Holiday",
  EVENT: "Event",
  TRANSPORT: "Transport",
  URGENT: "Urgent",
};

export const NOTICE_CATEGORY_COLORS: Record<
  NoticeCategory,
  "blue" | "green" | "red" | "yellow" | "purple" | "orange" | "gray"
> = {
  GENERAL: "gray",
  ACADEMIC: "blue",
  EXAMINATION: "purple",
  ADMISSION: "green",
  HOLIDAY: "yellow",
  EVENT: "blue",
  TRANSPORT: "orange",
  URGENT: "red",
};
