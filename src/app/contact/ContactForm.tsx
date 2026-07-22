"use client";

// IPS Mohania - Real Contact Enquiry Form
// Replaces the previous mocked form with actual server persistence

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  MessageSquare,
  Tag,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { contactEnquirySchema, type ContactEnquiryFormData } from "@/lib/validations";
import { submitContactEnquiryAction } from "@/app/admin/enquiries/actions";
import { staggerContainer, fadeInUp, scaleIn } from "@/lib/motion";

const ENQUIRY_CATEGORIES = [
  "General",
  "Admissions",
  "Academics",
  "Transport",
  "Fee",
  "Other",
];

function SuccessState({ onReset }: { onReset: () => void }) {
  return (
    <motion.div
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      className="contact-success"
    >
      <div className="contact-success-icon">
        <CheckCircle size={48} />
      </div>
      <h3>Message Received</h3>
      <p>
        Thank you for reaching out to IPS Mohania. Our team will review your
        message and get back to you within 1–2 working days.
      </p>
      <button onClick={onReset} className="btn btn-outline btn-sm">
        Send Another Message
      </button>
    </motion.div>
  );
}

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactEnquiryFormData>({
    resolver: zodResolver(contactEnquirySchema),
  });

  async function onSubmit(data: ContactEnquiryFormData) {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await submitContactEnquiryAction(data);

      if (result.success) {
        setIsSuccess(true);
        reset();
      } else {
        setSubmitError(result.error);
      }
    } catch {
      setSubmitError(
        "Unable to send your message right now. Please try again or call us directly."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleReset() {
    setIsSuccess(false);
    setSubmitError(null);
  }

  if (isSuccess) {
    return <SuccessState onReset={handleReset} />;
  }

  return (
    <motion.form
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="contact-form"
    >
      {/* Name */}
      <motion.div variants={fadeInUp} className="form-field">
        <label htmlFor="contact-name" className="form-label">
          Your Name <span className="form-required" aria-label="required">*</span>
        </label>
        <div className="input-wrap">
          <User size={16} className="input-icon" />
          <input
            id="contact-name"
            {...register("name")}
            type="text"
            placeholder="Your full name"
            className="form-input input-with-icon"
            autoComplete="name"
          />
        </div>
        {errors.name && (
          <p className="form-error" role="alert">
            <AlertCircle size={13} /> {errors.name.message}
          </p>
        )}
      </motion.div>

      {/* Email + Phone */}
      <motion.div variants={fadeInUp} className="form-grid-2">
        <div className="form-field">
          <label htmlFor="contact-email" className="form-label">
            Email Address
          </label>
          <div className="input-wrap">
            <Mail size={16} className="input-icon" />
            <input
              id="contact-email"
              {...register("email")}
              type="email"
              placeholder="your@email.com"
              className="form-input input-with-icon"
              autoComplete="email"
            />
          </div>
          {errors.email && (
            <p className="form-error" role="alert">
              <AlertCircle size={13} /> {errors.email.message}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="contact-phone" className="form-label">
            Phone Number
          </label>
          <div className="input-wrap">
            <Phone size={16} className="input-icon" />
            <input
              id="contact-phone"
              {...register("phone")}
              type="tel"
              placeholder="Mobile number"
              className="form-input input-with-icon"
              autoComplete="tel"
            />
          </div>
          {errors.phone && (
            <p className="form-error" role="alert">
              <AlertCircle size={13} /> {errors.phone.message}
            </p>
          )}
        </div>
      </motion.div>

      {/* At least one contact hint */}
      <motion.p variants={fadeInUp} className="form-hint" style={{ marginTop: "-0.5rem" }}>
        Please provide at least one way we can reach you.
      </motion.p>

      {/* Category */}
      <motion.div variants={fadeInUp} className="form-field">
        <label htmlFor="contact-category" className="form-label">
          Subject / Category
        </label>
        <div className="input-wrap">
          <Tag size={16} className="input-icon" />
          <select
            id="contact-category"
            {...register("category")}
            className="form-select input-with-icon"
          >
            <option value="">Select a category (optional)</option>
            {ENQUIRY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      {/* Message */}
      <motion.div variants={fadeInUp} className="form-field">
        <label htmlFor="contact-message" className="form-label">
          Your Message <span className="form-required" aria-label="required">*</span>
        </label>
        <div className="input-wrap input-wrap-textarea">
          <MessageSquare size={16} className="input-icon input-icon-top" />
          <textarea
            id="contact-message"
            {...register("message")}
            rows={5}
            placeholder="Write your message here..."
            className="form-textarea input-with-icon"
          />
        </div>
        {errors.message && (
          <p className="form-error" role="alert">
            <AlertCircle size={13} /> {errors.message.message}
          </p>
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

      {/* Submit */}
      <motion.div variants={fadeInUp}>
        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="spin" />
              Sending...
            </>
          ) : (
            <>
              Send Message
              <Send size={16} />
            </>
          )}
        </button>
      </motion.div>
    </motion.form>
  );
}
