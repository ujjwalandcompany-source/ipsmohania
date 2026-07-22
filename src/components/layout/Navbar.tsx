"use client";

// IPS Mohania - Public Navigation
// Floating glass navbar with scroll-driven morph, magic hover pill,
// gradient-ring logo mark, and an animated mobile drawer.

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import {
  GraduationCap,
  Bell,
  Calendar,
  Image as ImageIcon,
  Phone,
  BookOpen,
  Home,
  FileText,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { slideInLeft, overlayVariants } from "@/lib/motion";

// ─── Nav Links ────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/about", label: "About", icon: BookOpen },
  { href: "/academics", label: "Academics", icon: BookOpen },
  { href: "/notices", label: "Notices", icon: Bell },
  { href: "/events", label: "Events", icon: Calendar },
  { href: "/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/forms", label: "Forms", icon: FileText },
  { href: "/admissions", label: "Admissions", icon: GraduationCap },
  { href: "/contact", label: "Contact", icon: Phone },
];

// Local motion variants — specific to the navbar's own choreography.
const drawerListVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.045, delayChildren: 0.1 } },
};

const drawerItemVariants = {
  hidden: { opacity: 0, x: -14 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
  },
};

const navEntrance = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

const EASE = [0.16, 1, 0.3, 1] as const;
const MORPH_RANGE = [0, 90]; // px of scroll over which the shell morphs

function useIsActive(href: string) {
  const pathname = usePathname();
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

// ─── Animated hamburger / close icon ───────────────────────────────────────────

function MenuGlyph({ open }: { open: boolean }) {
  const bar = {
    closed: (custom: number) => ({
      rotate: 0,
      y: custom,
      opacity: 1,
    }),
    open: (custom: number) => ({
      rotate: custom === 0 ? 45 : custom === 6 ? -45 : 0,
      y: 0,
      opacity: custom === 0 || custom === 6 ? 1 : 0,
    }),
  };

  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden focusable="false">
      {[-6, 0, 6].map((offset) => (
        <motion.line
          key={offset}
          x1="2"
          y1="10"
          x2="18"
          y2="10"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          custom={offset}
          variants={bar}
          animate={open ? "open" : "closed"}
          transition={{ duration: 0.32, ease: EASE }}
          style={{ originX: "10px", originY: "10px" }}
        />
      ))}
    </svg>
  );
}

// ─── Desktop Nav (owns the shared "magic hover pill") ──────────────────────────

function DesktopNav() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <nav
      className="navbar-links"
      aria-label="Main navigation"
      onMouseLeave={() => setHovered(null)}
    >
      {NAV_LINKS.map((link) => {
        const isActive = useIsActive(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`nav-link ${isActive ? "nav-link--active" : ""}`}
            aria-current={isActive ? "page" : undefined}
            onMouseEnter={() => setHovered(link.href)}
          >
            {hovered === link.href && (
              <motion.span
                className="nav-link-hoverpill"
                layoutId="nav-hoverpill"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <span className="nav-link-label">{link.label}</span>
            {isActive && (
              <motion.span
                className="nav-link-indicator"
                layoutId="nav-indicator"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

// ─── Mobile Nav Link ──────────────────────────────────────────────────────────

function MobileNavLink({
  href,
  label,
  icon: Icon,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  onClick: () => void;
}) {
  const isActive = useIsActive(href);

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`mobile-nav-link ${isActive ? "mobile-nav-link--active" : ""}`}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon size={19} className="mobile-nav-icon" />
      <span>{label}</span>
      <ChevronRight size={15} className="mobile-nav-arrow" />
    </Link>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Continuous scroll-driven morph — the shell tightens, gains depth, and
  // its corners round off smoothly instead of snapping at a breakpoint.
  const { scrollY } = useScroll();
  const shellRadius = useTransform(scrollY, MORPH_RANGE, ["0px", "18px"]);
  const shellMarginX = useTransform(scrollY, MORPH_RANGE, ["0px", "14px"]);
  const shellMarginTop = useTransform(scrollY, MORPH_RANGE, ["0px", "10px"]);
  const shellPadY = useTransform(scrollY, MORPH_RANGE, ["0.15rem", "0rem"]);
  const shellShadow = useTransform(
    scrollY,
    MORPH_RANGE,
    [
      "0 1px 0 rgba(15,23,42,0.03)",
      "0 10px 30px -12px rgba(7,16,33,0.22), 0 2px 8px -2px rgba(7,16,33,0.10)",
    ]
  );

  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 8));

  // Close drawer on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && mobileOpen) setMobileOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Lock body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Focus management
  useEffect(() => {
    if (mobileOpen && drawerRef.current) {
      const firstLink = drawerRef.current.querySelector<HTMLElement>("a, button");
      firstLink?.focus();
    }
  }, [mobileOpen]);

  function close() {
    setMobileOpen(false);
  }

  return (
    <>
      <motion.div
        className="navbar-sticky-zone"
        variants={navEntrance}
        initial="hidden"
        animate="visible"
      >
        <motion.header
          className={`navbar-shell ${scrolled ? "navbar-shell--scrolled" : ""}`}
          role="banner"
          style={{
            borderRadius: shellRadius,
            marginInline: shellMarginX,
            marginTop: shellMarginTop,
            paddingBlock: shellPadY,
            boxShadow: shellShadow,
          }}
        >
          <div className="container navbar-inner">
            {/* Logo */}
            <Link href="/" className="navbar-logo" aria-label="IPS Mohania home">
              <motion.div
                className="navbar-logo-mark"
                whileHover={{ scale: 1.06 }}
                transition={{ type: "spring", stiffness: 350, damping: 14 }}
              >
                <Image
                  src="/IPS_logo_no_bg.png"
                  alt="IPS Mohania crest"
                  width={56}
                  height={56}
                  className="navbar-logo-img"
                  priority
                />
              </motion.div>
              <div className="navbar-logo-text">
                <span className="navbar-logo-name">IPS Mohania</span>
                <span className="navbar-logo-sub">Indian Public School</span>
              </div>
            </Link>

            {/* Desktop navigation with shared magic hover pill */}
            <DesktopNav />

            {/* Desktop CTA */}
            <div className="navbar-cta">
              <Link href="/admissions#apply" className="navbar-cta-btn">
                <span>Admissions</span>
                <span className="navbar-cta-btn-icon">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            </div>

            {/* Mobile menu toggle */}
            <button
              className="navbar-menu-btn"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            >
              <MenuGlyph open={mobileOpen} />
            </button>
          </div>
        </motion.header>
      </motion.div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Overlay */}
            <motion.div
              className="mobile-nav-overlay"
              variants={overlayVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={close}
              aria-hidden="true"
            />

            {/* Drawer */}
            <motion.div
              ref={drawerRef}
              id="mobile-nav"
              className="mobile-nav-drawer"
              variants={slideInLeft}
              initial="hidden"
              animate="visible"
              exit="exit"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              {/* Drawer header */}
              <div className="mobile-nav-header">
                <Link
                  href="/"
                  onClick={close}
                  className="mobile-nav-logo"
                  aria-label="IPS Mohania home"
                >
                  <span className="mobile-nav-logo-icon">
                    <Image
                      src="/IPS_logo_no_bg.png"
                      alt="IPS Mohania crest"
                      width={30}
                      height={30}
                    />
                  </span>
                  <span>IPS Mohania</span>
                </Link>
                <button onClick={close} className="mobile-nav-close" aria-label="Close navigation">
                  <MenuGlyph open />
                </button>
              </div>

              {/* Links */}
              <motion.nav
                className="mobile-nav-links"
                aria-label="Mobile navigation"
                variants={drawerListVariants}
                initial="hidden"
                animate="visible"
              >
                {NAV_LINKS.map((link) => (
                  <motion.div key={link.href} variants={drawerItemVariants}>
                    <MobileNavLink
                      href={link.href}
                      label={link.label}
                      icon={link.icon}
                      onClick={close}
                    />
                  </motion.div>
                ))}
              </motion.nav>

              {/* Drawer CTA */}
              <motion.div
                className="mobile-nav-footer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.32, duration: 0.3, ease: EASE }}
              >
                <Link href="/admissions#apply" onClick={close} className="btn btn-primary btn-full">
                  <GraduationCap size={18} />
                  Apply for Admission
                  <ChevronRight size={16} />
                </Link>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}