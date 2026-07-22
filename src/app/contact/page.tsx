// IPS Mohania - Public Contact Page

import type { Metadata } from "next";
import { Phone, Mail, MapPin, Clock, MessageSquare } from "lucide-react";
import { getWebsiteData } from "@/services/websitedata.service";
import { ContactForm } from "./ContactForm";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Contact Us — IPS Mohania",
  description:
    "Get in touch with IPS Mohania. Find our address, phone number, email, and submit an enquiry online.",
};

// ─── Contact Info Card ────────────────────────────────────────────────────────

function ContactInfoCard({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="contact-info-card">
      <div className="contact-info-icon">
        <Icon size={22} />
      </div>
      <div>
        <p className="contact-info-label">{label}</p>
        <div className="contact-info-value">{children}</div>
      </div>
    </div>
  );
}

// ─── Map Embed ────────────────────────────────────────────────────────────────

function MapEmbed({ embedCode }: { embedCode: string }) {
  if (!embedCode) {
    return (
      <div className="contact-map-placeholder">
        <MapPin size={32} />
        <p>Map coming soon</p>
      </div>
    );
  }

  // Render the iframe embed from website data (already configured by admin)
  return (
    <div
      className="contact-map-wrap"
      dangerouslySetInnerHTML={{ __html: embedCode }}
      aria-label="School location map"
    />
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function ContactPage() {
  const data = await getWebsiteData();

  const phone = data.contact_phone;
  const email = data.contact_email;
  const address = data.contact_address;
  const hours = data.contact_hours;
  const mapEmbed = data.contact_map_embed;

  return (
    <>
      {/* Page Hero */}
      <PageHeader
        icon={<MessageSquare size={16} />}
        badge="Contact"
        title="Get in Touch"
        description="We'd love to hear from you. Reach out with any questions about admissions, academics, or school life at IPS Mohania."
        breadcrumb="Contact"
      />

      {/* Main Content */}
      <section className="section">
        <div className="container">
          <div className="contact-page-grid">
            {/* Left: Info + Map */}
            <div className="contact-info-col">
              <div className="contact-info-cards">
                {address && (
                  <ContactInfoCard icon={MapPin} label="Address">
                    <address style={{ fontStyle: "normal" }}>{address}</address>
                  </ContactInfoCard>
                )}

                {phone && (
                  <ContactInfoCard icon={Phone} label="Phone">
                    <a href={`tel:${phone}`} className="contact-link">
                      {phone}
                    </a>
                    <p className="contact-link-hint">
                      Call or WhatsApp during school hours
                    </p>
                  </ContactInfoCard>
                )}

                {email && (
                  <ContactInfoCard icon={Mail} label="Email">
                    <a href={`mailto:${email}`} className="contact-link">
                      {email}
                    </a>
                    <p className="contact-link-hint">
                      We typically respond within 1–2 working days
                    </p>
                  </ContactInfoCard>
                )}

                {hours && (
                  <ContactInfoCard icon={Clock} label="School Hours">
                    <span>{hours}</span>
                  </ContactInfoCard>
                )}
              </div>

              {/* Map */}
              <div className="contact-map-section">
                <h3 className="contact-map-heading">
                  <MapPin size={18} />
                  Find Us
                </h3>
                <MapEmbed embedCode={mapEmbed ?? ""} />
              </div>
            </div>

            {/* Right: Contact Form */}
            <div className="contact-form-col">
              <div className="contact-form-card">
                <div className="contact-form-card-header">
                  <MessageSquare size={20} />
                  <div>
                    <h2 className="contact-form-heading">Send a Message</h2>
                    <p className="contact-form-subheading">
                      Use this form to send us a message and we'll get back
                      to you as soon as possible.
                    </p>
                  </div>
                </div>
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
