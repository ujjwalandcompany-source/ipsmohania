"use client";

// IPS Mohania - Public Admission Request Form
// Multi-step form with validation, error recovery, and success state

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Calendar,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  Users,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  AlertCircle,
  Loader2,
  BookOpen,
} from "lucide-react";
import { admissionRequestSchema, type AdmissionRequestFormData } from "@/lib/validations";
import { submitAdmissionRequestAction } from "@/app/admin/admissions/actions";
import { fadeInUp, staggerContainer, cardReveal, scaleIn } from "@/lib/motion";

// ─── Step Definitions ─────────────────────────────────────────────────────────

const STEPS = [
  { id: "student", label: "Student Details", icon: GraduationCap },
  { id: "guardian", label: "Parent / Guardian", icon: Users },
  { id: "additional", label: "Additional Info", icon: BookOpen },
] as const;

type StepId = typeof STEPS[number]["id"];

// ─── Current Academic Year Helper ────────────────────────────────────────────

function getCurrentAcademicYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  // Academic year starts in April in India
  return month >= 4 ? `${year}-${String(year + 1).slice(2)}` : `${year - 1}-${String(year).slice(2)}`;
}

// ─── Classes Available ────────────────────────────────────────────────────────

const CLASSES = ["Nursery", "LKG", "UKG", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const ACADEMIC_YEARS = [getCurrentAcademicYear(), `${new Date().getFullYear() + 1}-${String(new Date().getFullYear() + 2).slice(2)}`];

// ─── Sub-components ───────────────────────────────────────────────────────────

function FormField({
  label,
  error,
  required,
  children,
  hint,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="form-field">
      <label className="form-label">
        {label}
        {required && <span className="form-required" aria-label="required"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="form-hint">{hint}</p>}
      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key="error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="form-error"
            role="alert"
          >
            <AlertCircle size={13} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Step Progress ────────────────────────────────────────────────────────────

function StepProgress({
  currentStep,
  completedSteps,
}: {
  currentStep: number;
  completedSteps: number[];
}) {
  return (
    <div className="step-progress" role="list" aria-label="Application steps">
      {STEPS.map((step, idx) => {
        const isActive = idx === currentStep;
        const isCompleted = completedSteps.includes(idx);
        const Icon = step.icon;

        return (
          <div
            key={step.id}
            role="listitem"
            aria-current={isActive ? "step" : undefined}
            className={`step-item ${isActive ? "step-active" : ""} ${isCompleted ? "step-completed" : ""}`}
          >
            <div className="step-icon">
              {isCompleted ? (
                <CheckCircle size={18} />
              ) : (
                <Icon size={18} />
              )}
            </div>
            <span className="step-label">{step.label}</span>
            {idx < STEPS.length - 1 && (
              <div className={`step-connector ${isCompleted ? "step-connector-done" : ""}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Success State ────────────────────────────────────────────────────────────

function SuccessState({ referenceNumber }: { referenceNumber: string }) {
  return (
    <motion.div
      variants={scaleIn}
      initial="hidden"
      animate="visible"
      className="admission-success"
    >
      <div className="success-icon-wrap">
        <CheckCircle size={56} />
      </div>

      <h2 className="success-heading">Application Submitted!</h2>
      <p className="success-message">
        Your admission enquiry has been received. Our team will review it
        and contact you within 2–3 working days.
      </p>

      <div className="success-ref-card">
        <p className="success-ref-label">Your Reference Number</p>
        <p className="success-ref-number">{referenceNumber}</p>
        <p className="success-ref-hint">
          Please save this number for future correspondence with the school.
        </p>
      </div>

      <div className="success-next-steps">
        <h3>What happens next?</h3>
        <ol>
          <li>Our admissions team reviews your application.</li>
          <li>We will call or email you within 2–3 working days.</li>
          <li>You may be invited for an interaction / assessment.</li>
          <li>Offer of admission is communicated in writing.</li>
        </ol>
      </div>

      <a href="/contact" className="btn btn-outline success-contact-link">
        Have a question? Contact Us
      </a>
    </motion.div>
  );
}

// ─── Main Form Component ──────────────────────────────────────────────────────

export function AdmissionRequestForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm<AdmissionRequestFormData>({
    resolver: zodResolver(admissionRequestSchema),
    defaultValues: {
      academicYear: getCurrentAcademicYear(),
      hasSibling: false,
      preferredContact: "phone",
    },
  });

  const hasSibling = watch("hasSibling");

  // Field groups per step for targeted validation
  const stepFields: Record<number, (keyof AdmissionRequestFormData)[]> = {
    0: ["studentName", "dateOfBirth", "gender", "applyingForClass", "currentSchool", "academicYear"],
    1: ["guardianName", "relationship", "mobileNumber", "email", "city", "preferredContact"],
    2: ["hasSibling", "siblingDetails", "message"],
  };

  async function handleNextStep() {
    const fieldsToValidate = stepFields[currentStep];
    const isValid = await trigger(fieldsToValidate);

    if (isValid) {
      setCompletedSteps((prev) =>
        prev.includes(currentStep) ? prev : [...prev, currentStep]
      );
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handlePrevStep() {
    setCurrentStep((prev) => prev - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(data: AdmissionRequestFormData) {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await submitAdmissionRequestAction(data);

      if (result.success) {
        setReferenceNumber(result.data.referenceNumber);
        setCompletedSteps([0, 1, 2]);
      } else {
        setSubmitError(result.error);
      }
    } catch {
      setSubmitError("Something went wrong. Please try again or contact the school directly.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Show success
  if (referenceNumber) {
    return <SuccessState referenceNumber={referenceNumber} />;
  }

  return (
    <div className="admission-form-wrap">
      <StepProgress currentStep={currentStep} completedSteps={completedSteps} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <AnimatePresence mode="wait">
          {/* ── Step 0: Student Details ───────────────────────────────────── */}
          {currentStep === 0 && (
            <motion.div
              key="step-0"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, x: -20 }}
              className="form-step"
            >
              <motion.h3 variants={fadeInUp} className="step-heading">
                Student Information
              </motion.h3>

              <motion.div variants={fadeInUp} className="form-grid-2">
                <FormField label="Student's Full Name" error={errors.studentName?.message} required>
                  <div className="input-wrap">
                    <User size={16} className="input-icon" />
                    <input
                      {...register("studentName")}
                      type="text"
                      placeholder="As per birth certificate"
                      className="form-input input-with-icon"
                      autoComplete="name"
                    />
                  </div>
                </FormField>

                <FormField label="Date of Birth" error={errors.dateOfBirth?.message} required>
                  <div className="input-wrap">
                    <Calendar size={16} className="input-icon" />
                    <input
                      {...register("dateOfBirth")}
                      type="date"
                      className="form-input input-with-icon"
                    />
                  </div>
                </FormField>
              </motion.div>

              <motion.div variants={fadeInUp} className="form-grid-2">
                <FormField label="Gender" error={errors.gender?.message} required>
                  <select {...register("gender")} className="form-select">
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other / Prefer not to say</option>
                  </select>
                </FormField>

                <FormField label="Applying for Class" error={errors.applyingForClass?.message} required>
                  <select {...register("applyingForClass")} className="form-select">
                    <option value="">Select class</option>
                    {CLASSES.map((cls) => (
                      <option key={cls} value={cls}>Class {cls}</option>
                    ))}
                  </select>
                </FormField>
              </motion.div>

              <motion.div variants={fadeInUp} className="form-grid-2">
                <FormField
                  label="Current School"
                  error={errors.currentSchool?.message}
                  hint="Leave blank if not currently enrolled"
                >
                  <input
                    {...register("currentSchool")}
                    type="text"
                    placeholder="Previous or current school name"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Academic Year Applying For" error={errors.academicYear?.message} required>
                  <select {...register("academicYear")} className="form-select">
                    {ACADEMIC_YEARS.map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </FormField>
              </motion.div>
            </motion.div>
          )}

          {/* ── Step 1: Guardian Details ──────────────────────────────────── */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, x: -20 }}
              className="form-step"
            >
              <motion.h3 variants={fadeInUp} className="step-heading">
                Parent / Guardian Information
              </motion.h3>

              <motion.div variants={fadeInUp} className="form-grid-2">
                <FormField label="Full Name" error={errors.guardianName?.message} required>
                  <div className="input-wrap">
                    <User size={16} className="input-icon" />
                    <input
                      {...register("guardianName")}
                      type="text"
                      placeholder="Parent or guardian full name"
                      className="form-input input-with-icon"
                    />
                  </div>
                </FormField>

                <FormField label="Relationship to Student" error={errors.relationship?.message} required>
                  <select {...register("relationship")} className="form-select">
                    <option value="">Select relationship</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Guardian">Guardian</option>
                    <option value="Other">Other</option>
                  </select>
                </FormField>
              </motion.div>

              <motion.div variants={fadeInUp} className="form-grid-2">
                <FormField label="Mobile Number" error={errors.mobileNumber?.message} required>
                  <div className="input-wrap">
                    <Phone size={16} className="input-icon" />
                    <input
                      {...register("mobileNumber")}
                      type="tel"
                      placeholder="10-digit mobile number"
                      className="form-input input-with-icon"
                      autoComplete="tel"
                    />
                  </div>
                </FormField>

                <FormField
                  label="Email Address"
                  error={errors.email?.message}
                  hint="Optional, but recommended for written correspondence"
                >
                  <div className="input-wrap">
                    <Mail size={16} className="input-icon" />
                    <input
                      {...register("email")}
                      type="email"
                      placeholder="your@email.com"
                      className="form-input input-with-icon"
                      autoComplete="email"
                    />
                  </div>
                </FormField>
              </motion.div>

              <motion.div variants={fadeInUp} className="form-grid-2">
                <FormField label="City / Locality" error={errors.city?.message}>
                  <div className="input-wrap">
                    <MapPin size={16} className="input-icon" />
                    <input
                      {...register("city")}
                      type="text"
                      placeholder="Your city or area"
                      className="form-input input-with-icon"
                    />
                  </div>
                </FormField>

                <FormField label="Preferred Contact Method" error={errors.preferredContact?.message}>
                  <select {...register("preferredContact")} className="form-select">
                    <option value="phone">Phone Call</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                  </select>
                </FormField>
              </motion.div>
            </motion.div>
          )}

          {/* ── Step 2: Additional Info ───────────────────────────────────── */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, x: -20 }}
              className="form-step"
            >
              <motion.h3 variants={fadeInUp} className="step-heading">
                Additional Information
              </motion.h3>

              <motion.div variants={fadeInUp} className="form-field">
                <label className="form-checkbox-label">
                  <input
                    {...register("hasSibling")}
                    type="checkbox"
                    className="form-checkbox"
                  />
                  <span>A sibling currently studies at IPS Mohania</span>
                </label>
              </motion.div>

              <AnimatePresence>
                {hasSibling && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="form-field"
                  >
                    <FormField label="Sibling's Name and Class" error={errors.siblingDetails?.message}>
                      <input
                        {...register("siblingDetails")}
                        type="text"
                        placeholder="e.g. Priya Singh, Class VIII"
                        className="form-input"
                      />
                    </FormField>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div variants={fadeInUp}>
                <FormField
                  label="Message or Questions"
                  error={errors.message?.message}
                  hint="Any specific queries, special needs, or anything the school should know"
                >
                  <textarea
                    {...register("message")}
                    rows={4}
                    placeholder="Optional — any questions or information you'd like to share..."
                    className="form-textarea"
                  />
                </FormField>
              </motion.div>

              <motion.div variants={fadeInUp} className="form-consent-notice">
                <p>
                  By submitting this form, you agree that IPS Mohania may
                  contact you regarding your admission enquiry. Your information
                  will be used solely for this purpose and not shared with third
                  parties.
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Global Submit Error ─────────────────────────────────────────── */}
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
              <div>
                <strong>Submission failed</strong>
                <p>{submitError}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Navigation ─────────────────────────────────────────────────── */}
        <div className="form-nav">
          {currentStep > 0 && (
            <button
              type="button"
              onClick={handlePrevStep}
              className="btn btn-ghost"
              disabled={isSubmitting}
            >
              <ChevronLeft size={16} />
              Back
            </button>
          )}

          <div className="form-nav-right">
            {currentStep < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="btn btn-primary"
              >
                Continue
                <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application
                    <ChevronRight size={16} />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
