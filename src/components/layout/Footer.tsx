// IPS Mohania - Footer Component
// Server component using websiteData for dynamic contact info

import Link from "next/link";
import { GraduationCap, Phone, Mail, MapPin, ExternalLink } from "lucide-react";
import { getWebsiteData } from "@/services/websitedata.service";

const QUICK_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/academics", label: "Academics" },
  { href: "/admissions", label: "Admissions" },
  { href: "/notices", label: "Notices & Circulars" },
  { href: "/events", label: "School Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/forms", label: "Online Forms" },
  { href: "/contact", label: "Contact Us" },
];

const ADMIN_LINKS = [
  { href: "/admin/dashboard", label: "Admin Dashboard" },
];

export async function Footer() {
  const data = await getWebsiteData();

  const phone = data.contact_phone;
  const email = data.contact_email;
  const address = data.contact_address;
  const affiliation = data.school_affiliation || "Bihar Board Affiliated";
  const founded = data.school_founded_year;

  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="footer-top">
        <div className="container">
          <div className="footer-grid">
            {/* Brand Column */}
            <div className="footer-brand">
              <Link href="/" className="footer-logo" aria-label="IPS Mohania home">
                <div className="footer-logo-icon" aria-hidden>
                  <GraduationCap size={26} />
                </div>
                <div>
                  <span className="footer-logo-name">IPS Mohania</span>
                  <span className="footer-logo-sub">Indian Public School</span>
                </div>
              </Link>

              <p className="footer-tagline">
                Nurturing minds and building character in Mohania, Kaimur, Bihar.
              </p>

              <div className="footer-badges">
                <span className="footer-badge">{affiliation}</span>
                {founded && (
                  <span className="footer-badge">Est. {founded}</span>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-column">
              <h3 className="footer-heading">Quick Links</h3>
              <nav aria-label="Footer navigation">
                <ul className="footer-links">
                  {QUICK_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="footer-link">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Contact Info */}
            <div className="footer-column">
              <h3 className="footer-heading">Contact Us</h3>
              <address className="footer-contact" style={{ fontStyle: "normal" }}>
                {address && (
                  <div className="footer-contact-item">
                    <MapPin size={15} aria-hidden />
                    <span>{address}</span>
                  </div>
                )}
                {phone && (
                  <div className="footer-contact-item">
                    <Phone size={15} aria-hidden />
                    <a href={`tel:${phone}`} className="footer-contact-link">
                      {phone}
                    </a>
                  </div>
                )}
                {email && (
                  <div className="footer-contact-item">
                    <Mail size={15} aria-hidden />
                    <a href={`mailto:${email}`} className="footer-contact-link">
                      {email}
                    </a>
                  </div>
                )}
              </address>
            </div>

            {/* Admissions CTA */}
            <div className="footer-column">
              <h3 className="footer-heading">Admissions</h3>
              <p className="footer-admission-text">
                We welcome applications from families looking for quality
                education in Kaimur.
              </p>
              <Link href="/admissions#apply" className="btn btn-primary btn-sm footer-admission-btn">
                Apply Now
              </Link>
              <Link href="/contact" className="footer-link footer-contact-link-sm">
                Have a question? Contact us
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer bottom bar */}
      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-inner">
            <p className="footer-copyright">
              © {currentYear} Indian Public School Mohania. All rights reserved.
            </p>
            <div className="footer-bottom-links">
              <Link href="/admin/login" className="footer-admin-link">
                <ExternalLink size={12} />
                Staff Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
