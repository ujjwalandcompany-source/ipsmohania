// IPS Mohania - Public Admissions Page
// Information-first design leading to native admission request flow

import type { Metadata } from "next";
import { Suspense } from "react";
import {
  CheckCircle,
  Clock,
  FileText,
  Phone,
  ChevronRight,
  GraduationCap,
  Users,
  CalendarCheck,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { AdmissionRequestForm } from "@/components/public/AdmissionRequestForm";
import { getWebsiteData } from "@/services/websitedata.service";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Admissions — IPS Mohania",
  description:
    "Apply for admission to Indian Public School Mohania. Learn about the admission process, eligibility, and submit your enquiry online.",
  openGraph: {
    title: "Admissions — IPS Mohania",
    description:
      "Begin your child's journey at IPS Mohania. Submit an admission enquiry online.",
  },
};

// ─── Admission Process Steps ──────────────────────────────────────────────────

const PROCESS_STEPS = [
  {
    number: "01",
    icon: FileText,
    title: "Submit Enquiry",
    description:
      "Fill out the online admission enquiry form with your child's details and your contact information.",
  },
  {
    number: "02",
    icon: Phone,
    title: "School Contact",
    description:
      "Our admissions team will review your enquiry and contact you within 2–3 working days to discuss next steps.",
  },
  {
    number: "03",
    icon: CalendarCheck,
    title: "Interaction & Assessment",
    description:
      "You and your child will be invited to the school for an informal interaction and, where required, a brief assessment.",
  },
  {
    number: "04",
    icon: CheckCircle,
    title: "Offer of Admission",
    description:
      "Successful applicants receive a written offer of admission with details of fee payment and document submission.",
  },
];

// ─── Classes Available ────────────────────────────────────────────────────────

const CLASS_GROUPS = [
  {
    label: "Pre-Primary",
    classes: ["Nursery", "LKG", "UKG"],
    description: "Foundational early childhood education in a nurturing environment.",
  },
  {
    label: "Primary",
    classes: ["Class I – V"],
    description: "CBSE curriculum building core academic and social skills.",
  },
  {
    label: "Middle School",
    classes: ["Class VI – VIII"],
    description: "Broadening horizons across subjects with project-based learning.",
  },
  {
    label: "Secondary",
    classes: ["Class IX – X"],
    description: "Rigorous CBSE preparation for Board examinations.",
  },
  {
    label: "Senior Secondary",
    classes: ["Class XI – XII"],
    description: "Science and Commerce streams aligned to national competitive examinations.",
  },
];

// ─── Required Documents ───────────────────────────────────────────────────────

const REQUIRED_DOCUMENTS = [
  "Birth certificate of the student",
  "Previous school Transfer Certificate (if applicable)",
  "Report card / Progress report from last school",
  "4 recent passport-size photographs of the student",
  "Aadhaar card of parent / guardian",
  "Residential address proof",
];

// ─── Admission Status Banner ──────────────────────────────────────────────────

async function AdmissionStatusBanner() {
  const data = await getWebsiteData();
  const isOpen = data.admissions_open === "true";
  const message = data.admissions_message;

  if (!message) return null;

  return (
    <div
      className={`admission-status-banner ${
        isOpen ? "admission-status-banner--open" : "admission-status-banner--closed"
      }`}
      role="status"
    >
      <div className="container">
        <div className="admission-status-inner">
          {isOpen ? (
            <CheckCircle size={20} aria-hidden />
          ) : (
            <AlertCircle size={20} aria-hidden />
          )}
          <p>
            <strong>{isOpen ? "Admissions Open" : "Admissions Status"}:</strong>{" "}
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdmissionsPage() {
  return (
    <>
      {/* Status banner */}
      <Suspense fallback={null}>
        <AdmissionStatusBanner />
      </Suspense>

      {/* Hero */}
      <PageHeader
        icon={<GraduationCap size={16} />}
        badge="Admissions"
        title="Begin Your Child's Journey"
        titleAccent=" at IPS Mohania"
        description="We welcome families who share our belief in the power of holistic education. Our admission process is designed to be straightforward, personal, and respectful of your time."
        breadcrumb="Admissions"
        size="lg"
        actions={[
          { label: "Apply Now", href: "#apply" },
          { label: "Ask a Question", href: "/contact", variant: "secondary" },
        ]}
      />

      {/* Admission Process */}
      <section className="section section--alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">How Admissions Work</h2>
            <p className="section-desc">
              A simple, transparent process from enquiry to enrolment.
            </p>
          </div>
          <div className="process-steps">
            {PROCESS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="process-step">
                  <div className="process-step-number">{step.number}</div>
                  <div className="process-step-icon">
                    <Icon size={24} />
                  </div>
                  <h3 className="process-step-title">{step.title}</h3>
                  <p className="process-step-desc">{step.description}</p>
                  {idx < PROCESS_STEPS.length - 1 && (
                    <div className="process-step-connector" aria-hidden />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Classes Available */}
      <section className="section">
        <div className="container">
          <div className="admissions-content-grid">
            <div className="admissions-classes">
              <div className="section-header section-header--left">
                <h2 className="section-title">Classes Available</h2>
                <p className="section-desc">
                  IPS Mohania offers CBSE-affiliated education from Nursery
                  through Class XII.
                </p>
              </div>
              <div className="class-groups">
                {CLASS_GROUPS.map((group) => (
                  <div key={group.label} className="class-group">
                    <div className="class-group-header">
                      <BookOpen size={16} />
                      <h3>{group.label}</h3>
                      <div className="class-group-tags">
                        {group.classes.map((cls) => (
                          <span key={cls} className="class-tag">{cls}</span>
                        ))}
                      </div>
                    </div>
                    <p className="class-group-desc">{group.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Required Documents */}
            <div className="admissions-docs">
              <div className="admissions-docs-card">
                <div className="admissions-docs-header">
                  <FileText size={20} />
                  <h3>Documents Required</h3>
                </div>
                <p className="admissions-docs-note">
                  These documents will be required at the time of admission
                  confirmation. You do not need to submit them with this enquiry.
                </p>
                <ul className="admissions-docs-list">
                  {REQUIRED_DOCUMENTS.map((doc) => (
                    <li key={doc} className="admissions-docs-item">
                      <CheckCircle size={15} />
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="admissions-contact-card">
                <Users size={20} />
                <h3>Speak with Admissions</h3>
                <p>
                  Prefer to call? Our admissions office is open Monday–Saturday,
                  9 AM–4 PM.
                </p>
                <Suspense fallback={null}>
                  <AdmissionsContactLink />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section id="apply" className="section section--alt section--form">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Submit Your Enquiry</h2>
            <p className="section-desc">
              Fill in the details below. Our admissions team will review your
              application and contact you within 2–3 working days.
            </p>
          </div>
          <div className="form-container">
            <AdmissionRequestForm />
          </div>
        </div>
      </section>

      {/* FAQ strip */}
      <section className="section">
        <div className="container">
          <div className="admissions-faq">
            <div className="admissions-faq-header">
              <Clock size={20} />
              <h3>Frequently Asked Questions</h3>
            </div>
            <div className="admissions-faq-grid">
              {[
                {
                  q: "When do admissions open?",
                  a: "Admissions for the new academic year typically open in January–February. Check the status banner at the top of this page or contact us for current availability.",
                },
                {
                  q: "Is there an entrance test?",
                  a: "For Classes I–VIII, there is an informal interaction. For Classes IX–XII, a brief academic assessment may be scheduled at the school's discretion.",
                },
                {
                  q: "Can I apply mid-year?",
                  a: "Mid-year admissions are considered subject to seat availability. Please contact the school directly for mid-year enquiries.",
                },
                {
                  q: "How long does the process take?",
                  a: "From enquiry to final offer, the process typically takes 1–2 weeks depending on document readiness and seat availability.",
                },
              ].map((faq) => (
                <div key={faq.q} className="admissions-faq-item">
                  <h4>{faq.q}</h4>
                  <p>{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Dynamic Contact Link ─────────────────────────────────────────────────────

async function AdmissionsContactLink() {
  const data = await getWebsiteData();
  const phone = data.contact_phone;

  if (!phone) return null;

  return (
    <a href={`tel:${phone}`} className="btn btn-outline btn-sm">
      <Phone size={15} />
      {phone}
    </a>
  );
}
