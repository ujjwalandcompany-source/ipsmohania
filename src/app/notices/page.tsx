// IPS Mohania - Public Notices & Circulars Page

import type { Metadata } from "next";
import Link from "next/link";
import {
  Pin,
  AlertTriangle,
  Paperclip,
  FileText,
  Search,
  Calendar,
  Tag,
  ChevronRight,
  Bell,
  Download,
  ExternalLink,
} from "lucide-react";
import { getPublishedNotices } from "@/services/notice.service";
import { NOTICE_CATEGORY_LABELS, NOTICE_CATEGORY_COLORS } from "@/services/notice.service";
import { format } from "date-fns";
import type { NoticeCategory, NoticeWithAttachments } from "@/types";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Notices & Circulars — IPS Mohania",
  description:
    "Stay up to date with the latest school notices, circulars, and announcements from IPS Mohania.",
};

// ─── Page Props ───────────────────────────────────────────────────────────────

type SearchParams = {
  category?: string;
  search?: string;
  page?: string;
};

// ─── Notice Card ──────────────────────────────────────────────────────────────

function NoticeCard({ notice }: { notice: NoticeWithAttachments }) {
  const categoryColor = NOTICE_CATEGORY_COLORS[notice.category];
  const categoryLabel = NOTICE_CATEGORY_LABELS[notice.category];

  // File type icon helper
  function getFileIcon(fileType: string) {
    const ext = fileType.toLowerCase();
    if (ext === "pdf") return "📄";
    if (["doc", "docx"].includes(ext)) return "📝";
    if (["xls", "xlsx"].includes(ext)) return "📊";
    if (["jpg", "jpeg", "png", "gif"].includes(ext)) return "🖼️";
    return "📎";
  }

  return (
    <article
      className={`notice-card ${notice.isPinned ? "notice-card--pinned" : ""} ${
        notice.isUrgent ? "notice-card--urgent" : ""
      }`}
      aria-labelledby={`notice-${notice.id}-title`}
    >
      {/* Card header */}
      <div className="notice-card-header">
        <div className="notice-card-meta">
          <span
            className={`notice-category-badge notice-category-badge--${categoryColor}`}
          >
            <Tag size={11} />
            {categoryLabel}
          </span>

          {notice.isPinned && (
            <span className="notice-pinned-badge" aria-label="Pinned notice">
              <Pin size={11} />
              Pinned
            </span>
          )}

          {notice.isUrgent && (
            <span className="notice-urgent-badge" aria-label="Urgent notice">
              <AlertTriangle size={11} />
              Urgent
            </span>
          )}
        </div>

        <time
          className="notice-card-date"
          dateTime={
            notice.publishedAt
              ? new Date(notice.publishedAt).toISOString()
              : undefined
          }
        >
          <Calendar size={12} />
          {notice.publishedAt
            ? format(new Date(notice.publishedAt), "dd MMM yyyy")
            : "Unpublished"}
        </time>
      </div>

      {/* Title */}
      <h2
        id={`notice-${notice.id}-title`}
        className="notice-card-title"
      >
        {notice.title}
      </h2>

      {/* Content preview */}
      {notice.content && (
        <p className="notice-card-content">
          {notice.content.length > 280
            ? `${notice.content.substring(0, 280)}…`
            : notice.content}
        </p>
      )}

      {/* Attachments */}
      {notice.attachments.length > 0 && (
        <div className="notice-attachments">
          <p className="notice-attachments-label">
            <Paperclip size={13} />
            {notice.attachments.length === 1
              ? "1 Attachment"
              : `${notice.attachments.length} Attachments`}
          </p>
          <div className="notice-attachment-list">
            {notice.attachments.map((att) => (
              <a
                key={att.id}
                href={att.url}
                target="_blank"
                rel="noopener noreferrer"
                className="notice-attachment-link"
                aria-label={`Download ${att.label} (${att.fileType.toUpperCase()})`}
              >
                <span className="notice-attachment-icon" aria-hidden>
                  {getFileIcon(att.fileType)}
                </span>
                <span className="notice-attachment-label">{att.label}</span>
                <span className="notice-attachment-type">
                  {att.fileType.toUpperCase()}
                </span>
                {att.url.startsWith("http") ? (
                  <ExternalLink size={12} className="notice-attachment-ext" />
                ) : (
                  <Download size={12} className="notice-attachment-ext" />
                )}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Expiry notice */}
      {notice.expiresAt && (
        <p className="notice-expiry">
          Valid until {format(new Date(notice.expiresAt), "dd MMMM yyyy")}
        </p>
      )}
    </article>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="notices-empty">
      <Bell size={40} className="notices-empty-icon" />
      <h3>
        {hasFilters ? "No notices match your search" : "No notices published yet"}
      </h3>
      <p>
        {hasFilters
          ? "Try removing your filters or searching with different keywords."
          : "Check back soon — new notices will appear here when published."}
      </p>
      {hasFilters && (
        <Link href="/notices" className="btn btn-outline btn-sm">
          Clear all filters
        </Link>
      )}
    </div>
  );
}

// ─── Category Filter Tabs ─────────────────────────────────────────────────────

const CATEGORY_TABS: { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "General", value: "GENERAL" },
  { label: "Academic", value: "ACADEMIC" },
  { label: "Examination", value: "EXAMINATION" },
  { label: "Admission", value: "ADMISSION" },
  { label: "Holiday", value: "HOLIDAY" },
  { label: "Event", value: "EVENT" },
  { label: "Transport", value: "TRANSPORT" },
  { label: "Urgent", value: "URGENT" },
];

function buildFilterUrl(
  base: string,
  params: Record<string, string | undefined>
): string {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) q.set(k, v);
  });
  const str = q.toString();
  return str ? `${base}?${str}` : base;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1"));
  const category = params.category as NoticeCategory | undefined;
  const search = params.search;

  const result = await getPublishedNotices({
    category,
    search,
    page,
    pageSize: 12,
  });

  const hasFilters = !!(category || search);

  return (
    <>
      {/* Page Hero */}
      <PageHeader
        icon={<Bell size={16} />}
        badge="Notices"
        title="Notices & Circulars"
        description="Official school communications, circulars, and important announcements for parents and students."
        breadcrumb="Notices"
      />

      {/* Filters */}
      <section className="section section-sm section--alt">
        <div className="container">
          {/* Search */}
          <form method="GET" className="notices-search-form">
            <div className="notices-search-wrap">
              <Search size={18} className="notices-search-icon" />
              <input
                name="search"
                type="search"
                defaultValue={search}
                placeholder="Search notices..."
                className="notices-search-input"
                autoComplete="off"
              />
              {category && (
                <input type="hidden" name="category" value={category} />
              )}
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
            {hasFilters && (
              <Link href="/notices" className="btn btn-ghost btn-sm">
                Clear
              </Link>
            )}
          </form>

          {/* Category tabs */}
          <nav
            className="notices-category-tabs"
            aria-label="Filter notices by category"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = (params.category ?? "") === tab.value;
              const href = buildFilterUrl("/notices", {
                category: tab.value || undefined,
                search,
              });
              return (
                <Link
                  key={tab.value}
                  href={href}
                  className={`notices-category-tab ${
                    isActive ? "notices-category-tab--active" : ""
                  }`}
                  aria-current={isActive ? "true" : undefined}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Notices Grid */}
      <section className="section">
        <div className="container">
          {/* Results count */}
          {result.total > 0 && (
            <p className="notices-results-count">
              Showing {(page - 1) * 12 + 1}–
              {Math.min(page * 12, result.total)} of {result.total}{" "}
              {result.total === 1 ? "notice" : "notices"}
              {search && ` matching "${search}"`}
              {category && ` in ${NOTICE_CATEGORY_LABELS[category]}`}
            </p>
          )}

          {result.items.length === 0 ? (
            <EmptyState hasFilters={hasFilters} />
          ) : (
            <div className="notices-grid">
              {result.items.map((notice) => (
                <NoticeCard key={notice.id} notice={notice} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {result.totalPages > 1 && (
            <nav
              className="notices-pagination"
              aria-label="Notice pages"
            >
              {result.hasPrevPage && (
                <Link
                  href={buildFilterUrl("/notices", {
                    category: params.category,
                    search,
                    page: String(page - 1),
                  })}
                  className="btn btn-outline"
                  aria-label="Previous page"
                >
                  ← Previous
                </Link>
              )}

              <span className="notices-pagination-info">
                Page {page} of {result.totalPages}
              </span>

              {result.hasNextPage && (
                <Link
                  href={buildFilterUrl("/notices", {
                    category: params.category,
                    search,
                    page: String(page + 1),
                  })}
                  className="btn btn-outline"
                  aria-label="Next page"
                >
                  Next →
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
