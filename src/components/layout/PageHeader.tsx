// IPS Mohania — Shared Page Header Component
// Premium hero banner used across all public school pages.
// Provides consistent branding, animated dot grid, floating orbs,
// breadcrumb, badge, title (with optional gold accent), description,
// and optional CTA buttons.

import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Home } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PageHeaderAction {
  label: string;
  href: string;
  /** Primary = gold filled, secondary = outline white */
  variant?: "primary" | "secondary";
  icon?: React.ReactNode;
}

export interface PageHeaderProps {
  /** Icon displayed inside the badge pill */
  icon: React.ReactNode;
  /** Short label shown in the badge (e.g. "Academics") */
  badge: string;
  /** Main heading — rendered as h1 */
  title: string;
  /** Optional gold-accented continuation of the title (rendered on its own line) */
  titleAccent?: string;
  /** Paragraph below the heading */
  description: string;
  /** Breadcrumb label — auto-linked from Home › {breadcrumb} */
  breadcrumb: string;
  /** Optional CTA buttons below the description */
  actions?: PageHeaderAction[];
  /** Use the larger "featured" variant (Academics / Admissions) */
  size?: "default" | "lg";
}

// ─── Component ────────────────────────────────────────────────────────────────

export function PageHeader({
  icon,
  badge,
  title,
  titleAccent,
  description,
  breadcrumb,
  actions,
  size = "default",
}: PageHeaderProps) {
  return (
    <section
      className={`ph ${size === "lg" ? "ph--lg" : ""}`}
      aria-labelledby="ph-heading"
    >
      {/* Decorative background layers */}
      <div className="ph-bg" aria-hidden>
        <div className="ph-bg-dots" />
        <div className="ph-bg-orb ph-bg-orb--gold" />
        <div className="ph-bg-orb ph-bg-orb--blue" />
        <div className="ph-bg-glow" />
      </div>

      <div className="container">
        <div className="ph-row">
          <div className={`ph-inner ${!actions ? "ph-inner--compact" : ""}`}>
            {/* Breadcrumb */}
            <nav className="ph-breadcrumb" aria-label="Breadcrumb">
              <Link href="/" className="ph-breadcrumb-link">
                <Home size={13} />
                Home
              </Link>
              <ChevronRight size={12} className="ph-breadcrumb-sep" aria-hidden />
              <span className="ph-breadcrumb-current" aria-current="page">
                {breadcrumb}
              </span>
            </nav>

            {/* Badge */}
            <div className="ph-badge">
              {icon}
              {badge}
            </div>

            {/* Heading */}
            <h1 id="ph-heading" className="ph-title">
              {title}
              {titleAccent && (
                <span className="ph-title-accent">{titleAccent}</span>
              )}
            </h1>

            {/* Description */}
            <p className="ph-desc">{description}</p>

            {/* Actions */}
            {actions && actions.length > 0 && (
              <div className="ph-actions">
                {actions.map((action) => (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={`btn ${
                      action.variant === "secondary"
                        ? "btn-outline-inverted"
                        : "btn-primary-inverted"
                    } btn-lg ph-action`}
                  >
                    {action.label}
                    {action.icon ?? <ChevronRight size={18} />}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Decorative school crest — right side on larger screens */}
          <div className="ph-visual" aria-hidden="true">
            <div className="ph-visual-ring" />
            <div className="ph-visual-glow" />
            <Image
              src="/IPS_logo_no_bg.png"
              alt=""
              width={240}
              height={240}
              className="ph-visual-img"
            />
          </div>
        </div>
      </div>

      {/* Bottom gold thread accent */}
      <div className="ph-edge" aria-hidden />
    </section>
  );
}