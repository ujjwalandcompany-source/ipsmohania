// IPS Mohania - Admin Dashboard
// Actionable overview with real data from multiple services

import Link from "next/link";
import { Suspense } from "react";
import {
  GraduationCap,
  MessageSquare,
  Bell,
  Calendar,
  ChevronRight,
  TrendingUp,
  Clock,
  AlertCircle,
} from "lucide-react";
import { getAdminDashboardStats, getDashboardMiniStats } from "@/services/dashboard.service";
import { format, formatDistanceToNow } from "date-fns";

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  title,
  value,
  subtitle,
  href,
  icon: Icon,
  variant = "default",
  urgent = false,
}: {
  title: string;
  value: number | string;
  subtitle: string;
  href: string;
  icon: React.ElementType;
  variant?: "default" | "primary" | "success" | "warning";
  urgent?: boolean;
}) {
  return (
    <Link href={href} className={`dashboard-stat-card dashboard-stat-card--${variant} ${urgent ? "dashboard-stat-card--urgent" : ""}`}>
      <div className="dashboard-stat-header">
        <div className={`dashboard-stat-icon dashboard-stat-icon--${variant}`}>
          <Icon size={22} />
        </div>
        {urgent && (
          <span className="dashboard-stat-urgent-badge" aria-label="Requires attention">
            <AlertCircle size={14} />
          </span>
        )}
      </div>
      <div className="dashboard-stat-body">
        <p className="dashboard-stat-value">{value}</p>
        <p className="dashboard-stat-title">{title}</p>
        <p className="dashboard-stat-sub">{subtitle}</p>
      </div>
      <div className="dashboard-stat-arrow">
        <ChevronRight size={16} />
      </div>
    </Link>
  );
}

// ─── Stats Section ────────────────────────────────────────────────────────────

async function DashboardStats() {
  const stats = await getAdminDashboardStats();
  const mini = await getDashboardMiniStats();

  return (
    <>
      {/* Primary stat cards */}
      <div className="dashboard-stats-grid">
        <StatCard
          title="Pending Admissions"
          value={stats.newAdmissions}
          subtitle="New and under review"
          href="/admin/admissions?status=NEW"
          icon={GraduationCap}
          variant={stats.newAdmissions > 0 ? "primary" : "default"}
          urgent={stats.newAdmissions > 0}
        />
        <StatCard
          title="Open Enquiries"
          value={stats.pendingEnquiries}
          subtitle="Awaiting response"
          href="/admin/enquiries?status=NEW"
          icon={MessageSquare}
          variant={stats.pendingEnquiries > 0 ? "warning" : "default"}
          urgent={stats.pendingEnquiries > 0}
        />
        <StatCard
          title="Active Notices"
          value={stats.activeNotices}
          subtitle="Published and visible"
          href="/admin/notices"
          icon={Bell}
          variant="success"
        />
        <StatCard
          title="Upcoming Events"
          value={stats.upcomingEvents}
          subtitle="Published events ahead"
          href="/admin/events"
          icon={Calendar}
        />
      </div>

      {/* Secondary metrics */}
      <div className="dashboard-mini-stats">
        <div className="dashboard-mini-stat">
          <TrendingUp size={16} />
          <span><strong>{mini.totalAdmissionsThisMonth}</strong> applications this month</span>
        </div>
        <div className="dashboard-mini-stat">
          <GraduationCap size={16} />
          <span><strong>{mini.admissionsAccepted}</strong> total accepted</span>
        </div>
        <div className="dashboard-mini-stat">
          <MessageSquare size={16} />
          <span><strong>{mini.totalEnquiriesThisMonth}</strong> enquiries this month</span>
        </div>
      </div>
    </>
  );
}

// ─── Recent Activity ──────────────────────────────────────────────────────────

async function RecentActivity() {
  const stats = await getAdminDashboardStats();

  if (stats.recentActivity.length === 0) {
    return (
      <div className="dashboard-activity-empty">
        <p>No recent activity. Actions taken in the admin panel will appear here.</p>
      </div>
    );
  }

  const actionEmoji: Record<string, string> = {
    CREATE: "✨",
    UPDATE: "✏️",
    DELETE: "🗑️",
    STATUS_CHANGE: "🔄",
    PUBLISH: "📢",
    UNPUBLISH: "📋",
    LOGIN: "🔐",
    LOGOUT: "👋",
  };

  return (
    <div className="dashboard-activity-list">
      {stats.recentActivity.map((item) => (
        <div key={item.id} className="dashboard-activity-item">
          <span className="dashboard-activity-emoji" aria-hidden>
            {actionEmoji[item.action] ?? "📌"}
          </span>
          <div className="dashboard-activity-content">
            <p className="dashboard-activity-desc">{item.description}</p>
            <p className="dashboard-activity-time">
              <Clock size={11} />
              {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Quick Actions ────────────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  { label: "Publish a Notice", href: "/admin/notices/new", icon: Bell },
  { label: "Add an Event", href: "/admin/events/new", icon: Calendar },
  { label: "Review Applications", href: "/admin/admissions?status=NEW", icon: GraduationCap },
  { label: "Check Enquiries", href: "/admin/enquiries?status=NEW", icon: MessageSquare },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function AdminDashboardPage() {
  const now = new Date();

  return (
    <div className="admin-page">
      {/* Welcome header */}
      <div className="dashboard-header">
        <div>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="admin-page-subtitle">
            {format(now, "EEEE, d MMMM yyyy")} · IPS Mohania Administration
          </p>
        </div>
        <div className="dashboard-quick-actions">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="dashboard-quick-action"
              >
                <Icon size={16} />
                {action.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <Suspense
        fallback={
          <div className="dashboard-stats-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="dashboard-stat-card dashboard-stat-card--skeleton" />
            ))}
          </div>
        }
      >
        <DashboardStats />
      </Suspense>

      {/* Activity + Links grid */}
      <div className="dashboard-bottom-grid">
        {/* Recent Activity */}
        <div className="dashboard-panel">
          <div className="dashboard-panel-header">
            <h2 className="dashboard-panel-title">Recent Activity</h2>
            <p className="dashboard-panel-subtitle">Last 10 actions across the system</p>
          </div>
          <Suspense fallback={<div className="dashboard-activity-skeleton" />}>
            <RecentActivity />
          </Suspense>
        </div>

        {/* Navigation shortcuts */}
        <div className="dashboard-panel">
          <div className="dashboard-panel-header">
            <h2 className="dashboard-panel-title">Manage</h2>
            <p className="dashboard-panel-subtitle">Jump to any section</p>
          </div>
          <nav className="dashboard-nav-list">
            {[
              { label: "Admission Requests", href: "/admin/admissions", icon: GraduationCap, badge: null },
              { label: "Contact Enquiries", href: "/admin/enquiries", icon: MessageSquare, badge: null },
              { label: "Notices & Circulars", href: "/admin/notices", icon: Bell, badge: null },
              { label: "Events", href: "/admin/events", icon: Calendar, badge: null },
              { label: "Gallery", href: "/admin/gallery", icon: null, badge: null },
              { label: "Online Forms", href: "/admin/forms", icon: null, badge: null },
              { label: "Website Content", href: "/admin/website-data", icon: null, badge: null },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="dashboard-nav-item">
                  {Icon && <Icon size={16} />}
                  <span>{item.label}</span>
                  <ChevronRight size={14} className="dashboard-nav-arrow" />
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
