// IPS Mohania - Admin: Admission Request Detail Page

import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, Phone, Mail, MapPin, BookOpen, Users, FileText } from "lucide-react";
import { getAdmissionRequestById, formatStatus, getStatusBadgeColor, getValidStatusTransitions } from "@/services/admission.service";
import { format } from "date-fns";
import { AdmissionNoteForm, AdmissionStatusUpdater } from "../AdmissionStatusUpdater";

// ─── Section Component ────────────────────────────────────────────────────────

function DetailSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="admin-detail-section">
      <div className="admin-detail-section-header">
        <Icon size={18} />
        <h3>{title}</h3>
      </div>
      <div className="admin-detail-section-body">{children}</div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="admin-detail-row">
      <dt className="admin-detail-label">{label}</dt>
      <dd className="admin-detail-value">{value || <span className="text-muted">—</span>}</dd>
    </div>
  );
}

// ─── Status History Timeline ──────────────────────────────────────────────────

function StatusTimeline({
  history,
}: {
  history: { toStatus: string; fromStatus: string | null; changedAt: Date; reason: string | null }[];
}) {
  return (
    <div className="status-timeline">
      {history.map((entry, idx) => (
        <div key={idx} className="status-timeline-entry">
          <div className="status-timeline-dot" />
          <div className="status-timeline-content">
            <p className="status-timeline-action">
              Status set to{" "}
              <strong>{formatStatus(entry.toStatus as Parameters<typeof formatStatus>[0])}</strong>
              {entry.fromStatus && (
                <> (from {formatStatus(entry.fromStatus as Parameters<typeof formatStatus>[0])})</>
              )}
            </p>
            {entry.reason && (
              <p className="status-timeline-reason">{entry.reason}</p>
            )}
            <p className="status-timeline-time">
              <Clock size={12} />
              {format(new Date(entry.changedAt), "dd MMM yyyy, h:mm a")}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Notes Thread ─────────────────────────────────────────────────────────────

function NotesThread({
  notes,
}: {
  notes: { id: string; content: string; createdAt: Date; author: { username: string } }[];
}) {
  if (notes.length === 0) {
    return (
      <p className="admin-notes-empty">No internal notes yet. Add one below.</p>
    );
  }

  return (
    <div className="admin-notes-thread">
      {notes.map((note) => (
        <div key={note.id} className="admin-note">
          <div className="admin-note-header">
            <span className="admin-note-author">{note.author.username}</span>
            <span className="admin-note-time">
              {format(new Date(note.createdAt), "dd MMM yyyy, h:mm a")}
            </span>
          </div>
          <p className="admin-note-content">{note.content}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default async function AdmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const request = await getAdmissionRequestById(id);

  if (!request) notFound();

  const validTransitions = getValidStatusTransitions(request.status);

  return (
    <div className="admin-page">
      {/* Back navigation */}
      <div className="admin-page-back">
        <Link href="/admin/admissions" className="admin-back-link">
          <ArrowLeft size={16} />
          Back to Admissions
        </Link>
      </div>

      {/* Header */}
      <div className="admin-page-header">
        <div>
          <div className="admin-ref-header">
            <span className="admin-ref-badge admin-ref-badge--lg">{request.referenceNumber}</span>
            <span className={`admin-status-badge admin-status-badge--${getStatusBadgeColor(request.status)} admin-status-badge--lg`}>
              {formatStatus(request.status)}
            </span>
          </div>
          <h1 className="admin-page-title">{request.studentName}</h1>
          <p className="admin-page-subtitle">
            Submitted {format(new Date(request.submittedAt), "dd MMMM yyyy, h:mm a")}
          </p>
        </div>

        {/* Status Updater */}
        {validTransitions.length > 0 && (
          <AdmissionStatusUpdater
            admissionId={request.id}
            currentStatus={request.status}
            validTransitions={validTransitions}
          />
        )}
      </div>

      <div className="admin-detail-grid">
        {/* Left Column: Details */}
        <div className="admin-detail-main">
          {/* Student Info */}
          <DetailSection title="Student Information" icon={BookOpen}>
            <dl className="admin-detail-list">
              <DetailRow label="Full Name" value={request.studentName} />
              <DetailRow
                label="Date of Birth"
                value={format(new Date(request.dateOfBirth), "dd MMMM yyyy")}
              />
              <DetailRow label="Gender" value={request.gender} />
              <DetailRow label="Applying for Class" value={`Class ${request.applyingForClass}`} />
              <DetailRow label="Academic Year" value={request.academicYear} />
              <DetailRow label="Current School" value={request.currentSchool} />
            </dl>
          </DetailSection>

          {/* Guardian Info */}
          <DetailSection title="Parent / Guardian" icon={Users}>
            <dl className="admin-detail-list">
              <DetailRow label="Name" value={request.guardianName} />
              <DetailRow label="Relationship" value={request.relationship} />
              <DetailRow label="Mobile" value={request.mobileNumber} />
              <DetailRow label="Email" value={request.email} />
              <DetailRow label="City" value={request.city} />
              <DetailRow label="Preferred Contact" value={request.preferredContact} />
            </dl>

            {/* Quick contact actions */}
            <div className="admin-quick-contact">
              <a
                href={`tel:${request.mobileNumber}`}
                className="btn btn-outline btn-sm"
              >
                <Phone size={14} />
                Call {request.mobileNumber}
              </a>
              {request.email && (
                <a
                  href={`mailto:${request.email}?subject=Admission Enquiry - ${request.referenceNumber}`}
                  className="btn btn-outline btn-sm"
                >
                  <Mail size={14} />
                  Email
                </a>
              )}
            </div>
          </DetailSection>

          {/* Additional Info */}
          {(request.hasSibling || request.message) && (
            <DetailSection title="Additional Information" icon={FileText}>
              <dl className="admin-detail-list">
                {request.hasSibling && (
                  <DetailRow
                    label="Sibling at School"
                    value={request.siblingDetails || "Yes (details not provided)"}
                  />
                )}
                {request.message && (
                  <div className="admin-detail-row admin-detail-row--full">
                    <dt className="admin-detail-label">Message from Parent</dt>
                    <dd className="admin-detail-message">{request.message}</dd>
                  </div>
                )}
              </dl>
            </DetailSection>
          )}
        </div>

        {/* Right Column: Status History + Notes */}
        <div className="admin-detail-sidebar">
          {/* Status History */}
          <div className="admin-sidebar-card">
            <h3 className="admin-sidebar-heading">
              <Clock size={16} /> Status History
            </h3>
            <StatusTimeline history={request.statusHistory} />
          </div>

          {/* Internal Notes */}
          <div className="admin-sidebar-card">
            <h3 className="admin-sidebar-heading">
              <FileText size={16} /> Internal Notes
            </h3>
            <NotesThread notes={request.notes} />
            <div className="admin-notes-form-wrap">
              <AdmissionNoteForm admissionId={request.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
