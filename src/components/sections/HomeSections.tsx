"use client";

// IPS Mohania - Homepage Section Components
// Hero, AnnouncementBar, NoticesTicker, UpcomingEvents, SchoolStats

import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import {
  ChevronRight,
  Bell,
  Calendar,
  GraduationCap,
  AlertTriangle,
  Pin,
  ArrowRight,
  MapPin,
  Phone,
  Award,
  Users,
  BookOpen,
  Building,
} from "lucide-react";
import {
  heroContainer,
  heroTagline,
  heroHeadline,
  heroCta,
  staggerContainer,
  staggerContainerTight,
  fadeInUp,
  cardReveal,
  counterReveal,
  viewportOptions,
} from "@/lib/motion";
import { format } from "date-fns";
import type {
  NoticeWithAttachments,
  EventWithAuthor,
  WebsiteDataMap,
} from "@/types";

// ─── Announcement Bar ─────────────────────────────────────────────────────────

export function AnnouncementBar({ message }: { message: string }) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="announcement-bar"
      role="banner"
      aria-label="School announcement"
    >
      <div className="container">
        <div className="announcement-bar-inner">
          <Bell size={15} aria-hidden />
          <p>{message}</p>
          <Link href="/notices" className="announcement-bar-link">
            View all notices <ArrowRight size={13} />
          </Link>
          <button
            onClick={() => setDismissed(true)}
            className="announcement-bar-close"
            aria-label="Dismiss announcement"
          >
            ×
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Hero Section ─────────────────────────────────────────────────────────────

export function HeroSection({
  websiteData,
  admissionsOpen,
}: {
  websiteData: WebsiteDataMap;
  admissionsOpen: boolean;
}) {
  const motto = websiteData.school_motto || "Excellence in Education";
  const affiliation = websiteData.school_affiliation || "Bihar Board Affiliated";

  return (
    <section className="hero" aria-labelledby="hero-heading">
      {/* Background decoration */}
      <div className="hero-bg" aria-hidden>
        <div className="hero-bg-pattern" />
        <div className="hero-bg-accent" />
        <div className="hero-bg-orb-2" />
        <div className="hero-bg-ring" />
      </div>

      <div className="container">
        <motion.div
          className="hero-content"
          variants={heroContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Tagline */}
          <motion.div variants={heroTagline} className="hero-tagline">
            <span className="hero-tagline-badge">
              <Award size={13} />
              {affiliation}
            </span>
            <span className="hero-tagline-divider" aria-hidden>·</span>
            <span className="hero-tagline-location">
              <MapPin size={13} />
              Mohania, Kaimur, Bihar
            </span>
          </motion.div>

          {/* Main heading */}
          <motion.h1
            id="hero-heading"
            variants={heroHeadline}
            className="hero-heading"
          >
            Indian Public School
            <span className="hero-heading-school"> Mohania</span>
          </motion.h1>

          {/* Sub-heading / motto */}
          <motion.p variants={heroHeadline} className="hero-motto">
            {motto}
          </motion.p>

          {/* Description */}
          <motion.p variants={fadeInUp} className="hero-desc">
            A school where every child is seen, heard, and encouraged to grow
            — academically, personally, and in character.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={heroCta} className="hero-ctas">
            {admissionsOpen ? (
              <Link href="/admissions#apply" className="btn btn-primary btn-xl hero-cta-primary">
                Apply for Admission
                <ChevronRight size={20} />
              </Link>
            ) : (
              <Link href="/admissions" className="btn btn-primary btn-xl hero-cta-primary">
                Admission Enquiry
                <ChevronRight size={20} />
              </Link>
            )}
            <Link href="/about" className="btn btn-outline btn-xl hero-cta-secondary">
              Discover the School
            </Link>
          </motion.div>

          {/* Trust indicators */}
          <motion.div variants={fadeInUp} className="hero-trust">
            <div className="hero-trust-item">
              <GraduationCap size={16} />
              <span>CBSE Curriculum</span>
            </div>
            <div className="hero-trust-item">
              <Users size={16} />
              <span>Experienced Faculty</span>
            </div>
            <div className="hero-trust-item">
              <Building size={16} />
              <span>Modern Facilities</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedNumber({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 1800;
    const step = 16;
    const increment = target / (duration / step);

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, step);

    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

// ─── School Stats ─────────────────────────────────────────────────────────────

export function SchoolStats({ websiteData }: { websiteData: WebsiteDataMap }) {
  const stats = [
    {
      icon: Users,
      label: "Students",
      value: parseInt(websiteData.students_count || "0"),
      suffix: "+",
    },
    {
      icon: BookOpen,
      label: "Faculty Members",
      value: parseInt(websiteData.teachers_count || "0"),
      suffix: "+",
    },
    {
      icon: Building,
      label: "Classrooms",
      value: parseInt(websiteData.classrooms_count || "0"),
      suffix: "",
    },
    {
      icon: Award,
      label: "Years of Excellence",
      value: parseInt(websiteData.years_established || "0"),
      suffix: "+",
    },
  ].filter((s) => s.value > 0);

  if (stats.length === 0) return null;

  return (
    <section className="section section--navy stats-section" aria-label="School statistics">
      <div className="container">
        <motion.div
          className="stats-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOptions}
        >
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                variants={counterReveal}
                className="stat-item"
              >
                <div className="stat-icon">
                  <Icon size={28} />
                </div>
                <p className="stat-value">
                  <AnimatedNumber target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="stat-label">{stat.label}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Pinned Notices ───────────────────────────────────────────────────────────

export function PinnedNotices({ notices }: { notices: NoticeWithAttachments[] }) {
  if (notices.length === 0) return null;

  return (
    <section className="section section--alt" aria-labelledby="notices-heading">
      <div className="container">
        <div className="section-header-row">
          <div>
            <div className="section-eyebrow">
              <Bell size={15} />
              Important
            </div>
            <h2 id="notices-heading" className="section-title">
              Notices &amp; Circulars
            </h2>
          </div>
          <Link href="/notices" className="btn btn-outline btn-sm">
            All Notices <ArrowRight size={14} />
          </Link>
        </div>

        <motion.div
          className="notices-home-list"
          variants={staggerContainerTight}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOptions}
        >
          {notices.map((notice) => (
            <motion.div
              key={notice.id}
              variants={fadeInUp}
              className={`notice-home-item ${notice.isUrgent ? "notice-home-item--urgent" : ""
                } ${notice.isPinned ? "notice-home-item--pinned" : ""}`}
            >
              <div className="notice-home-item-left">
                <div className="notice-home-icons">
                  {notice.isPinned && (
                    <Pin size={13} className="notice-pin-icon" aria-label="Pinned" />
                  )}
                  {notice.isUrgent && (
                    <AlertTriangle
                      size={13}
                      className="notice-urgent-icon"
                      aria-label="Urgent"
                    />
                  )}
                </div>
                <div>
                  <p className="notice-home-title">{notice.title}</p>
                  {notice.publishedAt && (
                    <time className="notice-home-date">
                      {format(new Date(notice.publishedAt), "dd MMM yyyy")}
                    </time>
                  )}
                </div>
              </div>
              {notice.attachments.length > 0 && (
                <span className="notice-home-attach">
                  {notice.attachments.length} attachment
                  {notice.attachments.length > 1 ? "s" : ""}
                </span>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Upcoming Events ──────────────────────────────────────────────────────────

export function UpcomingEvents({ events }: { events: EventWithAuthor[] }) {
  if (events.length === 0) return null;

  return (
    <section className="section" aria-labelledby="events-heading">
      <div className="container">
        <div className="section-header-row">
          <div>
            <div className="section-eyebrow">
              <Calendar size={15} />
              Upcoming
            </div>
            <h2 id="events-heading" className="section-title">
              School Events
            </h2>
          </div>
          <Link href="/events" className="btn btn-outline btn-sm">
            All Events <ArrowRight size={14} />
          </Link>
        </div>

        <motion.div
          className="events-home-grid"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOptions}
        >
          {events.slice(0, 3).map((event) => (
            <motion.article
              key={event.id}
              variants={cardReveal}
              className="event-home-card"
              aria-labelledby={`event-${event.id}-title`}
            >
              {/* Banner image */}
              {event.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={event.imageUrl}
                  alt={`${event.title} banner`}
                  className="event-home-banner"
                  loading="lazy"
                />
              ) : (
                <div className="event-home-banner-placeholder" aria-hidden>
                  <Calendar size={32} />
                </div>
              )}

              <div className="event-home-card-body">
                {/* Date chip */}
                <div className="event-home-date-chip">
                  <span className="event-home-day">
                    {format(new Date(event.date), "dd")}
                  </span>
                  <span className="event-home-month">
                    {format(new Date(event.date), "MMM")}
                  </span>
                </div>

                <div className="event-home-info">
                  {event.category && (
                    <span className="event-home-category">{event.category}</span>
                  )}
                  <h3
                    id={`event-${event.id}-title`}
                    className="event-home-title"
                  >
                    {event.title}
                  </h3>
                  {event.location && (
                    <p className="event-home-location">
                      <MapPin size={13} />
                      {event.location}
                    </p>
                  )}
                  {event.description && (
                    <p className="event-home-desc">
                      {event.description.length > 120
                        ? `${event.description.substring(0, 120)}…`
                        : event.description}
                    </p>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>

        {events.length > 3 && (
          <div className="section-footer-action">
            <Link href="/events" className="btn btn-outline">
              View {events.length - 3} more events <ChevronRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Principal's Message ──────────────────────────────────────────────────────

export function PrincipalMessage({ websiteData }: { websiteData: WebsiteDataMap }) {
  const message = websiteData.principal_message;
  const name = websiteData.principal_name;
  const imageUrl = websiteData.principal_image_url;

  if (!message) return null;

  return (
    <section className="section section--alt" aria-labelledby="principal-heading">
      <div className="container">
        <motion.div
          className="principal-section"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOptions}
        >
          <motion.div variants={fadeInUp} className="principal-content">
            <div className="section-eyebrow">
              <Award size={15} />
              From the Principal
            </div>
            <h2 id="principal-heading" className="section-title">
              A Message to Our Community
            </h2>
            <blockquote className="principal-quote">
              <p>{message}</p>
            </blockquote>
            {name && (
              <footer className="principal-attribution">
                <div className="principal-avatar">
                  {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt={name}
                      className="principal-avatar-img"
                    />
                  ) : (
                    <div className="principal-avatar-placeholder">
                      <Users size={24} />
                    </div>
                  )}
                </div>
                <div>
                  <p className="principal-name">{name}</p>
                  <p className="principal-title-label">Principal, IPS Mohania</p>
                </div>
              </footer>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Admission CTA ────────────────────────────────────────────────────────────

export function AdmissionCTA({ admissionsOpen }: { admissionsOpen: boolean }) {
  return (
    <section className="section section--cta" aria-labelledby="cta-heading">
      <div className="container">
        <motion.div
          className="cta-block"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOptions}
        >
          <motion.div variants={heroTagline} className="cta-eyebrow">
            <GraduationCap size={16} />
            {admissionsOpen ? "Now Accepting Applications" : "Admission Enquiries"}
          </motion.div>
          <motion.h2 id="cta-heading" variants={heroHeadline} className="cta-heading">
            Is IPS Mohania the right school
            <br />
            <span className="cta-heading-accent">for your child?</span>
          </motion.h2>
          <motion.p variants={fadeInUp} className="cta-desc">
            We would love to meet you and your family. Start with a simple
            online enquiry — our admissions team will be in touch.
          </motion.p>
          <motion.div variants={heroCta} className="cta-actions">
            <Link href="/admissions#apply" className="btn btn-primary-inverted btn-xl">
              Start Your Application
              <ChevronRight size={20} />
            </Link>
            <Link href="/contact" className="btn btn-outline-inverted btn-xl">
              <Phone size={17} />
              Contact Us
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}