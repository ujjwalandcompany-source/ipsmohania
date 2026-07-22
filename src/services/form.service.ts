// IPS Mohania - Registration Form Service
// Full persistence layer for online form embeds

import { prisma } from "./prisma";
import type { RegistrationForm, FormStatus, ActionResult, PaginatedResult } from "@/types";

// ─── DTOs ─────────────────────────────────────────────────────────────────────

export type CreateFormDto = {
  title: string;
  description?: string;
  embedCode: string;
  status?: FormStatus;
  openDate?: string;
  closeDate?: string;
};

export type UpdateFormDto = Partial<CreateFormDto>;

export type FormListFilter = {
  status?: FormStatus;
  search?: string;
  page?: number;
  pageSize?: number;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Determines if a form is currently open based on its date window.
 * A form with no dates set is always considered open (when ACTIVE).
 */
export function isFormCurrentlyOpen(form: RegistrationForm): boolean {
  if (form.status !== "ACTIVE") return false;
  const now = new Date();
  if (form.openDate && new Date(form.openDate) > now) return false;
  if (form.closeDate && new Date(form.closeDate) < now) return false;
  return true;
}

/**
 * Human-readable availability label for a form.
 */
export function getFormAvailabilityLabel(form: RegistrationForm): {
  label: string;
  variant: "open" | "closed" | "upcoming" | "inactive";
} {
  if (form.status === "INACTIVE") {
    return { label: "Inactive", variant: "inactive" };
  }

  const now = new Date();

  if (form.openDate && new Date(form.openDate) > now) {
    return {
      label: `Opens ${new Date(form.openDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`,
      variant: "upcoming",
    };
  }

  if (form.closeDate && new Date(form.closeDate) < now) {
    return {
      label: `Closed ${new Date(form.closeDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`,
      variant: "closed",
    };
  }

  if (form.closeDate) {
    return {
      label: `Open until ${new Date(form.closeDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`,
      variant: "open",
    };
  }

  return { label: "Open", variant: "open" };
}

// ─── Public: Get Active Forms ─────────────────────────────────────────────────

export async function getActiveForms(): Promise<RegistrationForm[]> {
  const now = new Date();

  return prisma.registrationForm.findMany({
    where: {
      status: "ACTIVE",
      OR: [{ openDate: null }, { openDate: { lte: now } }],
      AND: [
        {
          OR: [{ closeDate: null }, { closeDate: { gte: now } }],
        },
      ],
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Includes upcoming forms (future openDate) so visitors can see what's coming.
 */
export async function getAllPublicForms(): Promise<RegistrationForm[]> {
  const now = new Date();

  return prisma.registrationForm.findMany({
    where: {
      status: "ACTIVE",
      // Exclude forms that have already closed
      OR: [{ closeDate: null }, { closeDate: { gte: now } }],
    },
    orderBy: [{ openDate: "asc" }, { createdAt: "desc" }],
  });
}

// ─── Public: Get Single Form by ID ───────────────────────────────────────────

export async function getPublicFormById(
  id: string
): Promise<RegistrationForm | null> {
  const form = await prisma.registrationForm.findUnique({ where: { id } });
  if (!form || form.status === "INACTIVE") return null;
  return form;
}

// ─── Admin: Get All Forms (paginated) ────────────────────────────────────────

export async function getAllForms(
  filter: FormListFilter = {}
): Promise<PaginatedResult<RegistrationForm>> {
  const { status, search, page = 1, pageSize = 20 } = filter;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const skip = (page - 1) * pageSize;

  const [items, total] = await Promise.all([
    prisma.registrationForm.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.registrationForm.count({ where }),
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

// ─── Admin: Create Form ───────────────────────────────────────────────────────

export async function createForm(
  dto: CreateFormDto,
  createdById: string
): Promise<ActionResult<RegistrationForm>> {
  try {
    const form = await prisma.$transaction(async (tx) => {
      const created = await tx.registrationForm.create({
        data: {
          title: dto.title.trim(),
          description: dto.description?.trim() || null,
          embedCode: dto.embedCode.trim(),
          status: dto.status ?? "ACTIVE",
          openDate: dto.openDate ? new Date(dto.openDate) : null,
          closeDate: dto.closeDate ? new Date(dto.closeDate) : null,
          createdById,
        },
      });

      await tx.auditLog.create({
        data: {
          action: "CREATE",
          entity: "RegistrationForm",
          entityId: created.id,
          userId: createdById,
          summary: `Form created: "${dto.title}"`,
          metadata: { status: dto.status },
        },
      });

      return created;
    });

    return { success: true, data: form };
  } catch (error) {
    console.error("[form.service] createForm error:", error);
    return { success: false, error: "Failed to create form." };
  }
}

// ─── Admin: Update Form ───────────────────────────────────────────────────────

export async function updateForm(
  id: string,
  dto: UpdateFormDto,
  userId: string
): Promise<ActionResult<RegistrationForm>> {
  try {
    const existing = await prisma.registrationForm.findUnique({
      where: { id },
      select: { id: true, title: true },
    });

    if (!existing) {
      return { success: false, error: "Form not found." };
    }

    const form = await prisma.$transaction(async (tx) => {
      const updated = await tx.registrationForm.update({
        where: { id },
        data: {
          ...(dto.title && { title: dto.title.trim() }),
          ...(dto.description !== undefined && {
            description: dto.description?.trim() || null,
          }),
          ...(dto.embedCode && { embedCode: dto.embedCode.trim() }),
          ...(dto.status && { status: dto.status }),
          ...(dto.openDate !== undefined && {
            openDate: dto.openDate ? new Date(dto.openDate) : null,
          }),
          ...(dto.closeDate !== undefined && {
            closeDate: dto.closeDate ? new Date(dto.closeDate) : null,
          }),
        },
      });

      await tx.auditLog.create({
        data: {
          action: "UPDATE",
          entity: "RegistrationForm",
          entityId: id,
          userId,
          summary: `Form updated: "${existing.title}"`,
        },
      });

      return updated;
    });

    return { success: true, data: form };
  } catch (error) {
    console.error("[form.service] updateForm error:", error);
    return { success: false, error: "Failed to update form." };
  }
}

// ─── Admin: Delete Form ───────────────────────────────────────────────────────

export async function deleteForm(
  id: string,
  userId: string
): Promise<ActionResult<void>> {
  try {
    const existing = await prisma.registrationForm.findUnique({
      where: { id },
      select: { id: true, title: true },
    });

    if (!existing) {
      return { success: false, error: "Form not found." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.registrationForm.delete({ where: { id } });

      await tx.auditLog.create({
        data: {
          action: "DELETE",
          entity: "RegistrationForm",
          entityId: id,
          userId,
          summary: `Form deleted: "${existing.title}"`,
        },
      });
    });

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[form.service] deleteForm error:", error);
    return { success: false, error: "Failed to delete form." };
  }
}

// ─── Admin: Toggle Form Status ────────────────────────────────────────────────

export async function toggleFormStatus(
  id: string,
  userId: string
): Promise<ActionResult<RegistrationForm>> {
  try {
    const existing = await prisma.registrationForm.findUnique({
      where: { id },
      select: { id: true, status: true, title: true },
    });

    if (!existing) {
      return { success: false, error: "Form not found." };
    }

    const newStatus: FormStatus =
      existing.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.registrationForm.update({
        where: { id },
        data: { status: newStatus },
      });

      await tx.auditLog.create({
        data: {
          action: newStatus === "ACTIVE" ? "PUBLISH" : "UNPUBLISH",
          entity: "RegistrationForm",
          entityId: id,
          userId,
          summary: `Form "${existing.title}" set to ${newStatus}`,
        },
      });

      return result;
    });

    return { success: true, data: updated };
  } catch (error) {
    console.error("[form.service] toggleFormStatus error:", error);
    return { success: false, error: "Failed to update form status." };
  }
}
