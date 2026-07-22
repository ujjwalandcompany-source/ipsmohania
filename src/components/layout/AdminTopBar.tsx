"use client";

// IPS Mohania - Admin Top Bar
// Breadcrumb-aware header bar for admin pages

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";

// ─── Breadcrumb builder from pathname ─────────────────────────────────────────

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  admissions: "Admissions",
  enquiries: "Enquiries",
  notices: "Notices",
  events: "Events",
  gallery: "Gallery",
  forms: "Forms",
  "website-data": "Website Content",
  admins: "Admin Users",
  new: "New",
};

function buildBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: { label: string; href: string }[] = [];
  let path = "";

  for (const seg of segments) {
    path += `/${seg}`;
    const label = SEGMENT_LABELS[seg] ?? capitalize(seg);
    // Skip generic IDs (cuid-like strings)
    if (seg.length > 20 && /^[a-z0-9]+$/.test(seg)) {
      crumbs.push({ label: "Detail", href: path });
    } else {
      crumbs.push({ label, href: path });
    }
  }

  return crumbs;
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AdminTopBar({ username }: { username: string }) {
  const pathname = usePathname();
  const breadcrumbs = buildBreadcrumbs(pathname);

  return (
    <div className="admin-topbar">
      {/* Breadcrumbs */}
      <nav className="admin-breadcrumb" aria-label="Breadcrumb">
        <ol className="admin-breadcrumb-list">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <li key={crumb.href} className="admin-breadcrumb-item">
                {isLast ? (
                  <span
                    className="admin-breadcrumb-current"
                    aria-current="page"
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <>
                    <Link href={crumb.href} className="admin-breadcrumb-link">
                      {crumb.label}
                    </Link>
                    <ChevronRight
                      size={13}
                      className="admin-breadcrumb-sep"
                      aria-hidden
                    />
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Right side: view site link */}
      <div className="admin-topbar-right">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="admin-view-site-link"
        >
          <ExternalLink size={13} />
          View Website
        </a>
      </div>
    </div>
  );
}
