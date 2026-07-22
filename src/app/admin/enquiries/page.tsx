// IPS Mohania - Admin: Contact Enquiries Page

import Link from "next/link";
import { Suspense } from "react";
import { Search, MessageSquare, ChevronRight, Clock } from "lucide-react";
import {
  getContactEnquiries,
  getEnquiryDashboardStats,
  formatEnquiryStatus,
  getEnquiryStatusColor,
} from "@/services/enquiry.service";
import type { EnquiryStatus } from "@/types";
import { format, formatDistanceToNow } from "date-fns";

type SearchParams = { status?: string; search?: string; page?: string };

// ─── Stats ────────────────────────────────────────────────────────────────────

async function EnquiryStats() {
  const stats = await getEnquiryDashboardStats();

  return (
    <div className="admin-stat-cards">
      <div className={`admin-stat-card ${stats.requiresAction > 0 ? "admin-stat-card--alert" : ""}`}>
        <p className="admin-stat-label">Requires Attention</p>
        <p className="admin-stat-value">{stats.requiresAction}</p>
        <p className="admin-stat-sub">New + In Progress</p>
      </div>
      <div className="admin-stat-card">
        <p className="admin-stat-label">New Enquiries</p>
        <p className="admin-stat-value">{stats.newCount}</p>
        <p className="admin-stat-sub">Awaiting response</p>
      </div>
      <div className="admin-stat-card">
        <p className="admin-stat-label">In Progress</p>
        <p className="admin-stat-value">{stats.inProgressCount}</p>
        <p className="admin-stat-sub">Being handled</p>
      </div>
    </div>
  );
}

// ─── Enquiries Table ──────────────────────────────────────────────────────────

async function EnquiriesTable({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, parseInt(searchParams.page ?? "1"));
  const status = searchParams.status as EnquiryStatus | undefined;
  const search = searchParams.search;

  const result = await getContactEnquiries({ status, search, page, pageSize: 20 });

  if (result.items.length === 0) {
    return (
      <div className="admin-empty-state">
        <div className="admin-empty-icon">✉️</div>
        <h3>No enquiries found</h3>
        <p>
          {search || status
            ? "Try adjusting your filters."
            : "Contact enquiries from the website will appear here."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact</th>
              <th>Category</th>
              <th>Message</th>
              <th>Received</th>
              <th>Status</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((enq) => (
              <tr key={enq.id} className="admin-table-row">
                <td>
                  <span className="admin-name-primary">{enq.name}</span>
                </td>
                <td>
                  <div className="admin-contact-cell">
                    {enq.phone && (
                      <a href={`tel:${enq.phone}`} className="admin-phone-link">
                        {enq.phone}
                      </a>
                    )}
                    {enq.email && (
                      <a href={`mailto:${enq.email}`} className="admin-email-link">
                        {enq.email}
                      </a>
                    )}
                  </div>
                </td>
                <td>
                  <span className="admin-class-badge">{enq.category || "General"}</span>
                </td>
                <td>
                  <p className="admin-message-preview">
                    {enq.message.length > 80
                      ? `${enq.message.substring(0, 80)}…`
                      : enq.message}
                  </p>
                </td>
                <td>
                  <div className="admin-date-cell">
                    <Clock size={12} />
                    {formatDistanceToNow(new Date(enq.createdAt), { addSuffix: true })}
                  </div>
                </td>
                <td>
                  <span
                    className={`admin-status-badge admin-status-badge--${getEnquiryStatusColor(enq.status)}`}
                  >
                    {formatEnquiryStatus(enq.status)}
                  </span>
                </td>
                <td>
                  <Link
                    href={`/admin/enquiries/${enq.id}`}
                    className="admin-action-link"
                    aria-label={`View enquiry from ${enq.name}`}
                  >
                    View <ChevronRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.totalPages > 1 && (
        <div className="admin-pagination">
          <p className="admin-pagination-info">
            Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, result.total)} of{" "}
            {result.total} enquiries
          </p>
          <div className="admin-pagination-controls">
            {result.hasPrevPage && (
              <Link
                href={`/admin/enquiries?page=${page - 1}${status ? `&status=${status}` : ""}${search ? `&search=${search}` : ""}`}
                className="btn btn-ghost btn-sm"
              >
                Previous
              </Link>
            )}
            <span className="admin-pagination-current">
              Page {page} of {result.totalPages}
            </span>
            {result.hasNextPage && (
              <Link
                href={`/admin/enquiries?page=${page + 1}${status ? `&status=${status}` : ""}${search ? `&search=${search}` : ""}`}
                className="btn btn-ghost btn-sm"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// ─── Status Filters ───────────────────────────────────────────────────────────

const STATUS_TABS = [
  { label: "All", value: "" },
  { label: "New", value: "NEW" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
  { label: "Spam", value: "SPAM" },
  { label: "Archived", value: "ARCHIVED" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Contact Enquiries</h1>
          <p className="admin-page-subtitle">
            Messages submitted via the public contact form.
          </p>
        </div>
      </div>

      <Suspense fallback={<div className="admin-stat-cards-skeleton" />}>
        <EnquiryStats />
      </Suspense>

      <div className="admin-filters">
        <form method="GET" className="admin-search-form">
          <div className="admin-search-wrap">
            <Search size={16} className="admin-search-icon" />
            <input
              name="search"
              type="search"
              defaultValue={params.search}
              placeholder="Search by name, email, or message..."
              className="admin-search-input"
            />
          </div>
          {params.status && (
            <input type="hidden" name="status" value={params.status} />
          )}
          <button type="submit" className="btn btn-primary btn-sm">
            Search
          </button>
        </form>

        <div className="admin-filter-tabs" role="tablist">
          {STATUS_TABS.map((tab) => {
            const isActive = (params.status ?? "") === tab.value;
            return (
              <Link
                key={tab.value}
                href={
                  tab.value
                    ? `/admin/enquiries?status=${tab.value}`
                    : "/admin/enquiries"
                }
                role="tab"
                aria-selected={isActive}
                className={`admin-filter-tab ${isActive ? "admin-filter-tab--active" : ""}`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      <Suspense fallback={<div className="admin-table-skeleton" />}>
        <EnquiriesTable searchParams={params} />
      </Suspense>
    </div>
  );
}
