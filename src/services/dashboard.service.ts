// IPS Mohania - Admin Dashboard Service
// Aggregates actionable stats and recent activity for the admin home screen

import { prisma } from "./prisma";
import type { AdminDashboardStats, RecentActivityItem } from "@/types";

// ─── Main Dashboard Stats ─────────────────────────────────────────────────────

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const now = new Date();

  const [
    newAdmissions,
    pendingEnquiries,
    activeNotices,
    upcomingEvents,
    recentAuditLogs,
  ] = await Promise.all([
    // New & Under Review admissions
    prisma.admissionRequest.count({
      where: { status: { in: ["NEW", "UNDER_REVIEW"] } },
    }),

    // New + In Progress enquiries
    prisma.contactEnquiry.count({
      where: { status: { in: ["NEW", "IN_PROGRESS"] } },
    }),

    // Published non-expired notices
    prisma.notice.count({
      where: {
        status: "PUBLISHED",
        OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
      },
    }),

    // Upcoming events
    prisma.event.count({
      where: {
        status: "PUBLISHED",
        date: { gte: now },
      },
    }),

    // Recent audit log entries (last 10)
    prisma.auditLog.findMany({
      take: 10,
      orderBy: { performedAt: "desc" },
      include: {
        user: { select: { username: true } },
      },
    }),
  ]);

  const recentActivity: RecentActivityItem[] = recentAuditLogs.map((log) => ({
    id: log.id,
    description: log.summary,
    timestamp: log.performedAt,
    entity: log.entity,
    action: log.action,
  }));

  return {
    newAdmissions,
    pendingEnquiries,
    activeNotices,
    upcomingEvents,
    recentActivity,
  };
}

// ─── Mini Stats for Dashboard Cards ──────────────────────────────────────────

export async function getDashboardMiniStats() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalAdmissionsThisMonth,
    admissionsAccepted,
    totalEnquiriesThisMonth,
    galleryCount,
  ] = await Promise.all([
    prisma.admissionRequest.count({
      where: { submittedAt: { gte: thirtyDaysAgo } },
    }),
    prisma.admissionRequest.count({ where: { status: "ACCEPTED" } }),
    prisma.contactEnquiry.count({
      where: { createdAt: { gte: thirtyDaysAgo } },
    }),
    prisma.galleryItem.count({ where: { isPublished: true } }),
  ]);

  return {
    totalAdmissionsThisMonth,
    admissionsAccepted,
    totalEnquiriesThisMonth,
    galleryCount,
  };
}
