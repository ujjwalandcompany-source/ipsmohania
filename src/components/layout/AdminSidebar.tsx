"use client";

// IPS Mohania - Admin Sidebar
// Persistent left sidebar with all admin navigation links

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  MessageSquare,
  Bell,
  Calendar,
  Image as GalleryIcon,
  FileText,
  Settings,
  Users,
  LogOut,
  GraduationCap as SchoolIcon,
} from "lucide-react";
import type { UserRole } from "@/types";

// ─── Nav Items ────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  {
    group: "Overview",
    items: [
      { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    group: "Admissions & Enquiries",
    items: [
      { href: "/admin/admissions", label: "Admission Requests", icon: GraduationCap },
      { href: "/admin/enquiries", label: "Contact Enquiries", icon: MessageSquare },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/admin/notices", label: "Notices", icon: Bell },
      { href: "/admin/events", label: "Events", icon: Calendar },
      { href: "/admin/gallery", label: "Gallery", icon: GalleryIcon },
      { href: "/admin/forms", label: "Online Forms", icon: FileText },
    ],
  },
  {
    group: "Configuration",
    items: [
      { href: "/admin/website-data", label: "Website Content", icon: Settings },
    ],
  },
];

const SUPERADMIN_ITEMS = [
  { href: "/admin/admins", label: "Admin Users", icon: Users },
];

// ─── Sidebar Link ─────────────────────────────────────────────────────────────

function SidebarLink({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
}) {
  const pathname = usePathname();
  const isActive =
    href === "/admin/dashboard"
      ? pathname === "/admin/dashboard"
      : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`sidebar-link ${isActive ? "sidebar-link--active" : ""}`}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon size={17} className="sidebar-link-icon" />
      <span className="sidebar-link-label">{label}</span>
    </Link>
  );
}

// ─── Sidebar Component ────────────────────────────────────────────────────────

export function AdminSidebar({
  username,
  role,
}: {
  username: string;
  role: UserRole;
}) {
  const isSuperAdmin = role === "SUPERADMIN";

  return (
    <aside className="admin-sidebar" aria-label="Admin navigation">
      {/* Logo */}
      <div className="admin-sidebar-logo">
        <Link href="/admin/dashboard" aria-label="Admin dashboard">
          <SchoolIcon size={22} className="admin-sidebar-logo-icon" />
          <div className="admin-sidebar-logo-text">
            <span className="admin-sidebar-school">IPS Mohania</span>
            <span className="admin-sidebar-admin">Administration</span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="admin-sidebar-nav" aria-label="Admin sections">
        {NAV_ITEMS.map((group) => (
          <div key={group.group} className="sidebar-group">
            <p className="sidebar-group-label">{group.group}</p>
            {group.items.map((item) => (
              <SidebarLink
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
              />
            ))}
          </div>
        ))}

        {isSuperAdmin && (
          <div className="sidebar-group">
            <p className="sidebar-group-label">Super Admin</p>
            {SUPERADMIN_ITEMS.map((item) => (
              <SidebarLink
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
              />
            ))}
          </div>
        )}
      </nav>

      {/* User + Sign out */}
      <div className="admin-sidebar-footer">
        <div className="admin-sidebar-user">
          <div className="admin-sidebar-avatar" aria-hidden>
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="admin-sidebar-user-info">
            <p className="admin-sidebar-username">{username}</p>
            <p className="admin-sidebar-role">
              {role === "SUPERADMIN" ? "Super Admin" : "Admin"}
            </p>
          </div>
        </div>
        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            className="admin-sidebar-signout"
            aria-label="Sign out"
          >
            <LogOut size={16} />
          </button>
        </form>
      </div>
    </aside>
  );
}
