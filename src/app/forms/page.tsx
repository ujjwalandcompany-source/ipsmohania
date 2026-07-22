// IPS Mohania - Public Forms & Downloads Page
// Lists all active registration forms with safe iframe embed rendering

import type { Metadata } from "next";
import { FileText, Clock, Calendar, ChevronDown, AlertCircle } from "lucide-react";

import { format } from "date-fns";
import { FormEmbed } from "./FormEmbed";
import { getAllPublicForms, getFormAvailabilityLabel, isFormCurrentlyOpen } from "@/services/form.service";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Forms & Downloads — IPS Mohania",
  description:
    "Access active registration forms, admission forms, and other school forms at IPS Mohania.",
};

// ─── Form Card ────────────────────────────────────────────────────────────────

function FormCard({
  form,
}: {
  form: Awaited<ReturnType<typeof getAllPublicForms>>[number];
}) {
  const availability = getFormAvailabilityLabel(form);
  const isOpen = isFormCurrentlyOpen(form);

  return (
    <article
      className={`public-form-card ${!isOpen ? "public-form-card--closed" : ""}`}
      aria-labelledby={`form-${form.id}-title`}
    >
      {/* Card header */}
      <div className="public-form-card-header">
        <div className="public-form-card-icon" aria-hidden>
          <FileText size={22} />
        </div>

        <div className="public-form-card-info">
          <h2
            id={`form-${form.id}-title`}
            className="public-form-card-title"
          >
            {form.title}
          </h2>

          {form.description && (
            <p className="public-form-card-desc">{form.description}</p>
          )}

          {/* Availability badge */}
          <div className="public-form-card-meta">
            <span
              className={`public-form-avail-badge public-form-avail-badge--${availability.variant}`}
            >
              {availability.variant === "open" ? (
                <span className="public-form-avail-dot" aria-hidden />
              ) : (
                <Clock size={11} />
              )}
              {availability.label}
            </span>

            {form.openDate && (
              <span className="public-form-card-date">
                <Calendar size={12} />
                Opens {format(new Date(form.openDate), "d MMM yyyy")}
              </span>
            )}
            {form.closeDate && (
              <span className="public-form-card-date">
                <Clock size={12} />
                Closes {format(new Date(form.closeDate), "d MMM yyyy")}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Embed or closed message */}
      {isOpen ? (
        <div className="public-form-embed-wrap">
          <FormEmbed embedCode={form.embedCode} title={form.title} />
        </div>
      ) : (
        <div className="public-form-closed-notice">
          <AlertCircle size={18} />
          <div>
            <p className="public-form-closed-title">
              {availability.variant === "upcoming"
                ? "This form is not yet open"
                : "This form is currently closed"}
            </p>
            <p className="public-form-closed-desc">
              {availability.variant === "upcoming"
                ? `Registration opens on ${form.openDate ? format(new Date(form.openDate), "d MMMM yyyy") : "a future date"}.`
                : `The registration window for this form has ended.`}
            </p>
          </div>
        </div>
      )}
    </article>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="public-forms-empty">
      <FileText size={48} className="public-forms-empty-icon" aria-hidden />
      <h2>No Forms Available Right Now</h2>
      <p>
        There are no active registration forms at the moment. Please check
        back during the school&apos;s registration period, or contact the
        school directly if you need to submit an application.
      </p>
      <a href="/contact" className="btn btn-outline btn-sm">
        Contact the School
      </a>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function FormsPage() {
  const forms = await getAllPublicForms();

  const openForms = forms.filter(isFormCurrentlyOpen);
  const upcomingOrClosedForms = forms.filter((f) => !isFormCurrentlyOpen(f));

  return (
    <>
      {/* Page Hero */}
      <PageHeader
        icon={<FileText size={16} />}
        badge="Forms"
        title="Forms & Registration"
        description="Official school registration forms and applications. Fill these online and submit directly — no printing required."
        breadcrumb="Forms"
      />

      {/* Main content */}
      <section className="section">
        <div className="container">
          {forms.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="public-forms-layout">
              {/* Currently open forms */}
              {openForms.length > 0 && (
                <div className="public-forms-section">
                  <div className="public-forms-section-header">
                    <h2 className="public-forms-section-title">
                      <span className="public-forms-open-dot" aria-hidden />
                      Open Now
                    </h2>
                    <p className="public-forms-section-desc">
                      The following forms are currently accepting submissions.
                    </p>
                  </div>

                  <div className="public-forms-list">
                    {openForms.map((form) => (
                      <FormCard key={form.id} form={form} />
                    ))}
                  </div>
                </div>
              )}

              {/* Upcoming / Closed forms */}
              {upcomingOrClosedForms.length > 0 && (
                <div className="public-forms-section public-forms-section--muted">
                  <div className="public-forms-section-header">
                    <h2 className="public-forms-section-title">
                      Upcoming &amp; Recently Closed
                    </h2>
                    <p className="public-forms-section-desc">
                      These forms are not currently accepting submissions.
                    </p>
                  </div>

                  <div className="public-forms-list">
                    {upcomingOrClosedForms.map((form) => (
                      <FormCard key={form.id} form={form} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Help section */}
          <div className="public-forms-help">
            <div className="public-forms-help-inner">
              <h3>Need Assistance?</h3>
              <p>
                If you have trouble accessing a form, or if you prefer to
                submit a physical application, please contact the school
                admissions office directly.
              </p>
              <div className="public-forms-help-actions">
                <a href="/contact" className="btn btn-outline btn-sm">
                  Contact Admissions Office
                </a>
                <a href="/admissions" className="btn btn-ghost btn-sm">
                  View Admissions Info
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
