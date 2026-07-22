"use client";

// IPS Mohania - Admission Detail Client Components
// Status updater and note form with optimistic feedback

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, ChevronDown, Send } from "lucide-react";
import { formatStatus } from "@/services/admission.service";
import type { AdmissionStatus } from "@/types";
import toast from "react-hot-toast";
import { updateAdmissionStatusAction, addAdmissionNoteAction } from "./actions";

// ─── Status Updater ───────────────────────────────────────────────────────────

export function AdmissionStatusUpdater({
  admissionId,
  currentStatus,
  validTransitions,
}: {
  admissionId: string;
  currentStatus: AdmissionStatus;
  validTransitions: AdmissionStatus[];
}) {
  const [isPending, startTransition] = useTransition();
  const [selectedStatus, setSelectedStatus] = useState<AdmissionStatus | "">("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  if (validTransitions.length === 0) return null;

  function handleUpdate() {
    if (!selectedStatus) return;

    setError(null);
    startTransition(async () => {
      const result = await updateAdmissionStatusAction(admissionId, {
        status: selectedStatus,
        reason: reason || undefined,
      });

      if (result.success) {
        toast.success(`Status updated to ${formatStatus(selectedStatus)}`);
        setIsOpen(false);
        setSelectedStatus("");
        setReason("");
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="admission-status-updater">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-primary"
        aria-expanded={isOpen}
      >
        Update Status
        <ChevronDown
          size={16}
          style={{
            transform: isOpen ? "rotate(180deg)" : "none",
            transition: "transform 150ms ease",
          }}
        />
      </button>

      {isOpen && (
        <div className="status-updater-panel">
          <div className="form-field">
            <label className="form-label">New Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as AdmissionStatus)}
              className="form-select"
            >
              <option value="">Select new status...</option>
              {validTransitions.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Reason / Note (optional)</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why is the status changing?"
              className="form-input"
            />
          </div>

          {error && (
            <div className="form-submit-error" role="alert">
              <AlertCircle size={16} />
              <p>{error}</p>
            </div>
          )}

          <div className="status-updater-actions">
            <button
              onClick={() => setIsOpen(false)}
              className="btn btn-ghost btn-sm"
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              onClick={handleUpdate}
              className="btn btn-primary btn-sm"
              disabled={!selectedStatus || isPending}
            >
              {isPending ? (
                <><Loader2 size={14} className="spin" /> Updating...</>
              ) : (
                "Confirm Update"
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Note Form ────────────────────────────────────────────────────────────────

export function AdmissionNoteForm({ admissionId }: { admissionId: string }) {
  const [isPending, startTransition] = useTransition();
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;

    setError(null);
    startTransition(async () => {
      const result = await addAdmissionNoteAction(admissionId, { content });

      if (result.success) {
        setContent("");
        toast.success("Note added");
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="admin-note-add-form">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add an internal note about this application..."
        rows={3}
        className="form-textarea"
        disabled={isPending}
      />
      {error && (
        <p className="form-error" role="alert">
          <AlertCircle size={13} /> {error}
        </p>
      )}
      <button
        type="submit"
        className="btn btn-outline btn-sm"
        disabled={!content.trim() || isPending}
      >
        {isPending ? (
          <><Loader2 size={14} className="spin" /> Adding...</>
        ) : (
          <><Send size={14} /> Add Note</>
        )}
      </button>
    </form>
  );
}
