// IPS Mohania - Admin: Admission Requests List Page

import Link from "next/link";
import { Suspense } from "react";
import { Search, Filter, Plus, ChevronRight, Clock } from "lucide-react";
import { getAdmissionRequests, getAdmissionDashboardStats, formatStatus, getStatusBadgeColor } from "@/services/admission.service";
import type { AdmissionStatus } from "@/types";
import { formatDistanceToNow } from "date-fns";

// ─── Page Props ───────────────────────────────────────────────────────────────

type SearchParams = {
  status?: string;
  class?: string;
  search?: string;
  page?: string;
};

// ─── Stat Cards ───────────────────────────────────────────────────────────────

async function AdmissionStats() {
  const stats = await getAdmissionDashboardStats();

  return (
    <div className="admin-stat-cards">
      <div className="admin-stat-card admin-stat-card--alert">
        <p className="admin-stat-label">Requires Action</p>
        <p className="admin-stat-value">{stats.requiresAction}</p>
        <p className="admin-stat-sub">New + Under Review</p>
      </div>
      <div className="admin-stat-card">
        <p className="admin-stat-label">New Applications</p>
        <p className="admin-stat-value">{stats.newCount}</p>
        <p className="admin-stat-sub">Awaiting review</p>
      </div>
      <div className="admin-stat-card">
        <p className="admin-stat-label">Under Review</p>
        <p className="admin-stat-value">{stats.underReviewCount}</p>
        <p className="admin-stat-sub">Being processed</p>
      </div>
      <div className="admin-stat-card">
        <p className="admin-stat-label">Contacted</p>
        <p className="admin-stat-value">{stats.contactedCount}</p>
        <p className="admin-stat-sub">Awaiting response</p>
      </div>
    </div>
  );
}

// ─── Admissions Table ─────────────────────────────────────────────────────────

async function AdmissionsTable({ searchParams }: { searchParams: SearchParams }) {
  const page = Math.max(1, parseInt(searchParams.page ?? "1"));
  const status = searchParams.status as AdmissionStatus | undefined;
  const applyingForClass = searchParams.class;
  const search = searchParams.search;

  const result = await getAdmissionRequests({
    status,
    applyingForClass,
    search,
    page,
    pageSize: 20,
  });

  if (result.items.length === 0) {
    return (
      <div className="admin-empty-state">
        <div className="admin-empty-icon">📋</div>
        <h3>No applications found</h3>
        <p>
          {search || status || applyingForClass
            ? "Try adjusting your filters to see more results."
            : "New admission applications will appear here when parents submit enquiries."}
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
              <th>Reference</th>
              <th>Student Name</th>
              <th>Class</th>
              <th>Guardian</th>
              <th>Contact</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((req) => (
              <tr key={req.id} className="admin-table-row">
                <td>
                  <span className="admin-ref-badge">{req.referenceNumber}</span>
                </td>
                <td>
                  <div className="admin-name-cell">
                    <span className="admin-name-primary">{req.studentName}</span>
                    <span className="admin-name-secondary">{req.academicYear}</span>
                  </div>
                </td>
                <td>
                  <span className="admin-class-badge">Class {req.applyingForClass}</span>
                </td>
                <td>
                  <div className="admin-name-cell">
                    <span className="admin-name-primary">{req.guardianName}</span>
                    <span className="admin-name-secondary">{req.relationship}</span>
                  </div>
                </td>
                <td>
                  <div className="admin-contact-cell">
                    <a href={`tel:${req.mobileNumber}`} className="admin-phone-link">
                      {req.mobileNumber}
                    </a>
                    {req.email && (
                      <a href={`mailto:${req.email}`} className="admin-email-link">
                        {req.email}
                      </a>
                    )}
                  </div>
                </td>
                <td>
                  <div className="admin-date-cell">
                    <Clock size={12} />
                    {formatDistanceToNow(new Date(req.submittedAt), { addSuffix: true })}
                  </div>
                </td>
                <td>
                  <span className={`admin-status-badge admin-status-badge--${getStatusBadgeColor(req.status)}`}>
                    {formatStatus(req.status)}
                  </span>
                </td>
                <td>
                  <Link
                    href={`/admin/admissions/${req.id}`}
                    className="admin-action-link"
                    aria-label={`View application for ${req.studentName}`}
                  >
                    View <ChevronRight size={14} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {result.totalPages > 1 && (
        <div className="admin-pagination">
          <p className="admin-pagination-info">
            Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, result.total)} of {result.total} applications
          </p>
          <div className="admin-pagination-controls">
            {result.hasPrevPage && (
              <Link
                href={buildPageUrl(searchParams, page - 1)}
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
                href={buildPageUrl(searchParams, page + 1)}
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

function buildPageUrl(params: SearchParams, page: number): string {
  const q = new URLSearchParams();
  if (params.status) q.set("status", params.status);
  if (params.class) q.set("class", params.class);
  if (params.search) q.set("search", params.search);
  q.set("page", String(page));
  return `/admin/admissions?${q.toString()}`;
}

// ─── Status Filters ───────────────────────────────────────────────────────────

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "New", value: "NEW" },
  { label: "Under Review", value: "UNDER_REVIEW" },
  { label: "Contacted", value: "CONTACTED" },
  { label: "Docs Requested", value: "DOCUMENTS_REQUESTED" },
  { label: "Interview Set", value: "INTERVIEW_SCHEDULED" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Waitlisted", value: "WAITLISTED" },
  { label: "Rejected", value: "REJECTED" },
];

const CLASS_FILTERS = ["Nursery", "LKG", "UKG", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

// ─── Page Component ───────────────────────────────────────────────────────────

export default async function AdminAdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Admission Requests</h1>
          <p className="admin-page-subtitle">
            Review and manage admission enquiries from prospective parents.
          </p>
        </div>
      </div>

      {/* Stats */}
      <Suspense fallback={<div className="admin-stat-cards-skeleton" />}>
        <AdmissionStats />
      </Suspense>

      {/* Filters */}
      <div className="admin-filters">
        <form method="GET" className="admin-search-form">
          <div className="admin-search-wrap">
            <Search size={16} className="admin-search-icon" />
            <input
              name="search"
              type="search"
              defaultValue={params.search}
              placeholder="Search by name, phone, or reference..."
              className="admin-search-input"
            />
          </div>
          <input type="hidden" name="status" value={params.status ?? ""} />
          <button type="submit" className="btn btn-primary btn-sm">
            Search
          </button>
        </form>

        {/* Status filter tabs */}
        <div className="admin-filter-tabs" role="tablist" aria-label="Filter by status">
          {STATUS_FILTERS.map((filter) => {
            const isActive = (params.status ?? "") === filter.value;
            const href = filter.value
              ? `/admin/admissions?status=${filter.value}`
              : "/admin/admissions";
            return (
              <Link
                key={filter.value}
                href={href}
                role="tab"
                aria-selected={isActive}
                className={`admin-filter-tab ${isActive ? "admin-filter-tab--active" : ""}`}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>

        {/* Class filter */}
        <form method="GET" className="admin-class-filter">
          <Filter size={14} />
          <select
            name="class"
            defaultValue={params.class ?? ""}
            onChange={(e) => {
              const url = new URL(window.location.href);
              if (e.target.value) url.searchParams.set("class", e.target.value);
              else url.searchParams.delete("class");
              window.location.href = url.toString();
            }}
            className="admin-select-sm"
          >
            <option value="">All Classes</option>
            {CLASS_FILTERS.map((cls) => (
              <option key={cls} value={cls}>Class {cls}</option>
            ))}
          </select>
        </form>
      </div>

      {/* Table */}
      <Suspense fallback={<div className="admin-table-skeleton" />}>
        <AdmissionsTable searchParams={params} />
      </Suspense>
    </div>
  );
}
