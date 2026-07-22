"use client";

// IPS Mohania - Enhanced Notice Form
// Replaces the incomplete NoticeForm with full attachment and category support

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Trash2,
  Link as LinkIcon,
  AlertTriangle,
  Pin,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileText,
} from "lucide-react";
import { noticeSchema, type NoticeFormData } from "@/lib/validations";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import type { NoticeWithAttachments } from "@/types";

const FILE_TYPES = ["PDF", "DOC", "DOCX", "XLS", "XLSX", "JPG", "PNG", "ZIP", "Other"];

const CATEGORIES = [
  { value: "GENERAL", label: "General" },
  { value: "ACADEMIC", label: "Academic" },
  { value: "EXAMINATION", label: "Examination" },
  { value: "ADMISSION", label: "Admission" },
  { value: "HOLIDAY", label: "Holiday" },
  { value: "EVENT", label: "Event" },
  { value: "TRANSPORT", label: "Transport" },
  { value: "URGENT", label: "Urgent" },
];

type NoticeFormProps = {
  notice?: NoticeWithAttachments;
  onSubmit: (data: NoticeFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel?: () => void;
};

export function NoticeForm({ notice, onSubmit, onCancel }: NoticeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showAttachments, setShowAttachments] = useState(
    (notice?.attachments?.length ?? 0) > 0
  );

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<NoticeFormData>({
    resolver: zodResolver(noticeSchema),
    defaultValues: notice
      ? {
          title: notice.title,
          content: notice.content ?? "",
          category: notice.category,
          status: notice.status,
          isPinned: notice.isPinned,
          isUrgent: notice.isUrgent,
          expiresAt: notice.expiresAt
            ? new Date(notice.expiresAt).toISOString().split("T")[0]
            : "",
          attachments: notice.attachments.map((a) => ({
            label: a.label,
            url: a.url,
            fileType: a.fileType,
            fileSize: a.fileSize ?? undefined,
          })),
        }
      : {
          category: "GENERAL",
          status: "DRAFT",
          isPinned: false,
          isUrgent: false,
          attachments: [],
        },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "attachments",
  });

  const watchIsUrgent = watch("isUrgent");
  const watchStatus = watch("status");

  async function handleFormSubmit(data: NoticeFormData) {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await onSubmit(data);
      if (!result.success) {
        setSubmitError(result.error ?? "An error occurred.");
      }
    } catch {
      setSubmitError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <motion.form
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="notice-form"
    >
      {/* Title */}
      <motion.div variants={fadeInUp} className="form-field">
        <label className="form-label">
          Notice Title <span className="form-required">*</span>
        </label>
        <input
          {...register("title")}
          type="text"
          placeholder="Clear, descriptive title..."
          className="form-input form-input-lg"
        />
        {errors.title && (
          <p className="form-error"><AlertCircle size={13} /> {errors.title.message}</p>
        )}
      </motion.div>

      {/* Category + Status row */}
      <motion.div variants={fadeInUp} className="form-grid-2">
        <div className="form-field">
          <label className="form-label">Category</label>
          <select {...register("category")} className="form-select">
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">Publication Status</label>
          <select {...register("status")} className="form-select">
            <option value="DRAFT">Draft — not visible publicly</option>
            <option value="PUBLISHED">Published — visible publicly</option>
          </select>
        </div>
      </motion.div>

      {/* Flags row */}
      <motion.div variants={fadeInUp} className="form-flags-row">
        <label className="form-checkbox-label">
          <input {...register("isPinned")} type="checkbox" className="form-checkbox" />
          <Pin size={14} />
          <span>Pin to top of notice board</span>
        </label>

        <label className={`form-checkbox-label ${watchIsUrgent ? "form-checkbox-label--urgent" : ""}`}>
          <input {...register("isUrgent")} type="checkbox" className="form-checkbox" />
          <AlertTriangle size={14} />
          <span>Mark as Urgent</span>
        </label>

        <div className="form-field form-field-inline">
          <label className="form-label-sm">Expires on (optional)</label>
          <input
            {...register("expiresAt")}
            type="date"
            className="form-input form-input-sm"
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
      </motion.div>

      {/* Content */}
      <motion.div variants={fadeInUp} className="form-field">
        <label className="form-label">Notice Content</label>
        <textarea
          {...register("content")}
          rows={8}
          placeholder="Full notice content. Can be left blank if the attachment is self-explanatory."
          className="form-textarea"
        />
        {errors.content && (
          <p className="form-error"><AlertCircle size={13} /> {errors.content.message}</p>
        )}
      </motion.div>

      {/* Attachments Section */}
      <motion.div variants={fadeInUp} className="form-attachments-section">
        <button
          type="button"
          onClick={() => setShowAttachments(!showAttachments)}
          className="form-attachments-toggle"
          aria-expanded={showAttachments}
        >
          <FileText size={16} />
          <span>Attachments ({fields.length})</span>
          {showAttachments ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        <AnimatePresence>
          {showAttachments && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="form-attachments-body"
            >
              {fields.length === 0 && (
                <p className="form-attachments-empty">
                  No attachments added. Click below to attach a document link.
                </p>
              )}

              {fields.map((field, index) => (
                <motion.div
                  key={field.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="attachment-row"
                >
                  <div className="form-grid-3">
                    <div className="form-field">
                      <label className="form-label-sm">Label / Filename</label>
                      <input
                        {...register(`attachments.${index}.label`)}
                        type="text"
                        placeholder="e.g. Exam Schedule PDF"
                        className="form-input form-input-sm"
                      />
                      {errors.attachments?.[index]?.label && (
                        <p className="form-error text-xs">
                          {errors.attachments[index]!.label!.message}
                        </p>
                      )}
                    </div>

                    <div className="form-field">
                      <label className="form-label-sm">URL / Link</label>
                      <div className="input-wrap">
                        <LinkIcon size={14} className="input-icon" />
                        <input
                          {...register(`attachments.${index}.url`)}
                          type="url"
                          placeholder="https://..."
                          className="form-input form-input-sm input-with-icon"
                        />
                      </div>
                      {errors.attachments?.[index]?.url && (
                        <p className="form-error text-xs">
                          {errors.attachments[index]!.url!.message}
                        </p>
                      )}
                    </div>

                    <div className="form-field">
                      <label className="form-label-sm">File Type</label>
                      <div className="attachment-type-row">
                        <select
                          {...register(`attachments.${index}.fileType`)}
                          className="form-select form-select-sm"
                        >
                          {FILE_TYPES.map((ft) => (
                            <option key={ft} value={ft.toLowerCase()}>{ft}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="btn-icon btn-icon--danger"
                          aria-label="Remove attachment"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              <button
                type="button"
                onClick={() =>
                  append({ label: "", url: "", fileType: "pdf" })
                }
                className="btn btn-outline btn-sm"
              >
                <Plus size={15} />
                Add Attachment
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Submit Error */}
      <AnimatePresence>
        {submitError && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="form-submit-error"
            role="alert"
          >
            <AlertCircle size={18} />
            <p>{submitError}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-ghost"
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}

        <div className="form-actions-right">
          {watchStatus === "DRAFT" && (
            <button
              type="submit"
              className="btn btn-outline"
              disabled={isSubmitting}
            >
              Save Draft
            </button>
          )}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <><Loader2 size={16} className="spin" /> Saving...</>
            ) : notice ? (
              "Save Changes"
            ) : watchStatus === "PUBLISHED" ? (
              "Publish Notice"
            ) : (
              "Create Notice"
            )}
          </button>
        </div>
      </div>
    </motion.form>
  );
}
