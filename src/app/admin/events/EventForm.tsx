"use client";

// IPS Mohania - Enhanced Event Form
// Fixes the hardcoded imageUrl: undefined bug with real Cloudinary upload

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  MapPin,
  ImageIcon,
  Trash2,
  Loader2,
  AlertCircle,
  Upload,
} from "lucide-react";
import { eventSchema, type EventFormData } from "@/lib/validations";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import type { Event } from "@/types";

// ─── Cloudinary Upload ────────────────────────────────────────────────────────

declare global {
  interface Window {
    cloudinary?: {
      createUploadWidget: (
        options: Record<string, unknown>,
        callback: (error: unknown, result: { event: string; info: { secure_url: string; public_id: string } }) => void
      ) => { open: () => void };
    };
  }
}

function useCloudinaryWidget(onUpload: (url: string, id: string) => void) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  const openWidget = useCallback(() => {
    if (!cloudName) {
      alert(
        "Cloudinary is not configured. Please set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME in your .env file."
      );
      return;
    }

    if (!window.cloudinary) {
      // Load Cloudinary script if not present
      const script = document.createElement("script");
      script.src = "https://widget.cloudinary.com/v2.0/global/all.js";
      script.onload = () => openWidget();
      document.body.appendChild(script);
      return;
    }

    const widget = window.cloudinary.createUploadWidget(
      {
        cloudName,
        uploadPreset: "ips_mohania_events",
        folder: "ips_mohania/events",
        maxFiles: 1,
        resourceType: "image",
        clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
        maxFileSize: 5 * 1024 * 1024, // 5MB
        cropping: true,
        croppingAspectRatio: 16 / 9,
        showSkipCropButton: false,
        sources: ["local", "url"],
        multiple: false,
      },
      (error, result) => {
        if (!error && result?.event === "success") {
          onUpload(result.info.secure_url, result.info.public_id);
        }
      }
    );

    widget.open();
  }, [cloudName, onUpload]);

  return { openWidget, isConfigured: !!cloudName };
}

// ─── Image Preview ────────────────────────────────────────────────────────────

function BannerImageField({
  imageUrl,
  onUpload,
  onRemove,
}: {
  imageUrl: string | undefined;
  onUpload: (url: string, id: string) => void;
  onRemove: () => void;
}) {
  const { openWidget, isConfigured } = useCloudinaryWidget(onUpload);

  if (imageUrl) {
    return (
      <div className="event-banner-preview">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt="Event banner preview"
          className="event-banner-img"
        />
        <div className="event-banner-actions">
          <button
            type="button"
            onClick={openWidget}
            className="btn btn-outline btn-sm"
          >
            <Upload size={14} />
            Replace
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="btn btn-ghost btn-sm btn-danger"
            aria-label="Remove banner image"
          >
            <Trash2 size={14} />
            Remove
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="event-banner-upload">
      {isConfigured ? (
        <button
          type="button"
          onClick={openWidget}
          className="event-banner-upload-btn"
        >
          <ImageIcon size={28} />
          <span>Upload Banner Image</span>
          <span className="event-banner-hint">
            16:9 recommended · Max 5MB · JPG, PNG, WebP
          </span>
        </button>
      ) : (
        <div className="event-banner-unconfigured">
          <ImageIcon size={24} />
          <p>
            <strong>Cloudinary not configured.</strong>
            <br />
            Set <code>NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code> in your{" "}
            <code>.env</code> file to enable banner uploads.
          </p>
          <p className="form-hint">
            You can also paste a direct image URL below instead.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Main Form ────────────────────────────────────────────────────────────────

const EVENT_CATEGORIES = [
  "Academic",
  "Sports",
  "Cultural",
  "Examination",
  "Holiday",
  "Parent Meeting",
  "Celebration",
  "Other",
];

type EventFormProps = {
  event?: Event;
  onSubmit: (data: EventFormData) => Promise<{ success: boolean; error?: string }>;
  onCancel?: () => void;
};

export function EventForm({ event, onSubmit, onCancel }: EventFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [useDirectUrl, setUseDirectUrl] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: event
      ? {
          title: event.title,
          description: event.description ?? "",
          date: event.date
            ? new Date(event.date).toISOString().slice(0, 16)
            : "",
          endDate: event.endDate
            ? new Date(event.endDate).toISOString().slice(0, 16)
            : "",
          location: event.location ?? "",
          imageUrl: event.imageUrl ?? "",
          status: event.status,
          category: event.category ?? "",
        }
      : {
          status: "DRAFT",
          imageUrl: "",
        },
  });

  const watchImageUrl = watch("imageUrl");

  function handleImageUpload(url: string, _id: string) {
    setValue("imageUrl", url);
  }

  function handleImageRemove() {
    setValue("imageUrl", "");
  }

  async function handleFormSubmit(data: EventFormData) {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Normalize empty strings to undefined
      const normalized: EventFormData = {
        ...data,
        imageUrl: data.imageUrl || undefined,
        endDate: data.endDate || undefined,
        location: data.location || undefined,
        category: data.category || undefined,
        description: data.description || undefined,
      };

      const result = await onSubmit(normalized);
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
      className="event-form"
    >
      {/* Title */}
      <motion.div variants={fadeInUp} className="form-field">
        <label className="form-label">
          Event Title <span className="form-required">*</span>
        </label>
        <input
          {...register("title")}
          type="text"
          placeholder="Event name..."
          className="form-input form-input-lg"
        />
        {errors.title && (
          <p className="form-error"><AlertCircle size={13} /> {errors.title.message}</p>
        )}
      </motion.div>

      {/* Date / End Date / Location */}
      <motion.div variants={fadeInUp} className="form-grid-3">
        <div className="form-field">
          <label className="form-label">
            Event Date & Time <span className="form-required">*</span>
          </label>
          <div className="input-wrap">
            <Calendar size={15} className="input-icon" />
            <input
              {...register("date")}
              type="datetime-local"
              className="form-input input-with-icon"
            />
          </div>
          {errors.date && (
            <p className="form-error"><AlertCircle size={13} /> {errors.date.message}</p>
          )}
        </div>

        <div className="form-field">
          <label className="form-label">End Date & Time (optional)</label>
          <div className="input-wrap">
            <Calendar size={15} className="input-icon" />
            <input
              {...register("endDate")}
              type="datetime-local"
              className="form-input input-with-icon"
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Location</label>
          <div className="input-wrap">
            <MapPin size={15} className="input-icon" />
            <input
              {...register("location")}
              type="text"
              placeholder="e.g. School Auditorium"
              className="form-input input-with-icon"
            />
          </div>
        </div>
      </motion.div>

      {/* Category + Status */}
      <motion.div variants={fadeInUp} className="form-grid-2">
        <div className="form-field">
          <label className="form-label">Category</label>
          <select {...register("category")} className="form-select">
            <option value="">None</option>
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">Status</label>
          <select {...register("status")} className="form-select">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>
      </motion.div>

      {/* Description */}
      <motion.div variants={fadeInUp} className="form-field">
        <label className="form-label">Description</label>
        <textarea
          {...register("description")}
          rows={5}
          placeholder="Event details, schedule, what to bring, etc."
          className="form-textarea"
        />
      </motion.div>

      {/* Banner Image */}
      <motion.div variants={fadeInUp} className="form-field">
        <div className="form-label-row">
          <label className="form-label">Banner Image</label>
          <button
            type="button"
            onClick={() => setUseDirectUrl(!useDirectUrl)}
            className="btn-text btn-sm"
          >
            {useDirectUrl ? "Use upload widget" : "Enter URL directly"}
          </button>
        </div>

        {useDirectUrl ? (
          <div className="input-wrap">
            <ImageIcon size={15} className="input-icon" />
            <input
              {...register("imageUrl")}
              type="url"
              placeholder="https://..."
              className="form-input input-with-icon"
            />
          </div>
        ) : (
          <BannerImageField
            imageUrl={watchImageUrl || undefined}
            onUpload={handleImageUpload}
            onRemove={handleImageRemove}
          />
        )}

        {errors.imageUrl && (
          <p className="form-error"><AlertCircle size={13} /> {errors.imageUrl.message}</p>
        )}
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
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <><Loader2 size={16} className="spin" /> Saving...</>
          ) : event ? (
            "Save Changes"
          ) : (
            "Create Event"
          )}
        </button>
      </div>
    </motion.form>
  );
}
