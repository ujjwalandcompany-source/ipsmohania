// IPS Mohania - Motion Design System
// Centralized Framer Motion variants, transitions, and spring configs
// Import from here; never define animation values inline in components

import type { Variants, Transition } from "framer-motion";

// ─── Transition Presets ───────────────────────────────────────────────────────

export const transitions = {
  /** Standard ease — most UI transitions */
  ease: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } satisfies Transition,

  /** Slightly slower — section reveals, modals */
  easeOut: { duration: 0.35, ease: [0, 0, 0.2, 1] } satisfies Transition,

  /** Fast — micro-interactions, hover states */
  fast: { duration: 0.15, ease: [0.4, 0, 0.2, 1] } satisfies Transition,

  /** Spring — bouncy entry, CTAs */
  spring: { type: "spring", stiffness: 400, damping: 28 } satisfies Transition,

  /** Gentle spring — cards, drawers */
  springGentle: { type: "spring", stiffness: 240, damping: 24 } satisfies Transition,

  /** Layout spring — shared layout, reordering */
  springLayout: { type: "spring", stiffness: 300, damping: 30 } satisfies Transition,
} as const;

// ─── Fade Variants ────────────────────────────────────────────────────────────

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transitions.easeOut },
  exit:    { opacity: 0, transition: transitions.fast },
};

export const fadeInUp: Variants = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: transitions.easeOut },
  exit:    { opacity: 0, y: 12, transition: transitions.fast },
};

export const fadeInDown: Variants = {
  hidden:  { opacity: 0, y: -16 },
  visible: { opacity: 1, y: 0, transition: transitions.easeOut },
  exit:    { opacity: 0, y: -8, transition: transitions.fast },
};

export const fadeInLeft: Variants = {
  hidden:  { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0, transition: transitions.easeOut },
  exit:    { opacity: 0, x: -12, transition: transitions.fast },
};

export const fadeInRight: Variants = {
  hidden:  { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0, transition: transitions.easeOut },
  exit:    { opacity: 0, x: 12, transition: transitions.fast },
};

// ─── Stagger Container ────────────────────────────────────────────────────────

export const staggerContainer: Variants = {
  hidden:  { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

/** Tighter stagger for dense lists (notices, events) */
export const staggerContainerTight: Variants = {
  hidden:  { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02,
    },
  },
};

/** Slower stagger for hero section choreography */
export const staggerContainerSlow: Variants = {
  hidden:  { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

// ─── Card / Item Variants ─────────────────────────────────────────────────────

export const cardReveal: Variants = {
  hidden:  { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...transitions.springGentle },
  },
  exit:    { opacity: 0, y: -8, scale: 0.97, transition: transitions.fast },
};

export const listItem: Variants = {
  hidden:  { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0, transition: transitions.easeOut },
  exit:    { opacity: 0, x: -8, transition: transitions.fast },
};

// ─── Scale Variants ───────────────────────────────────────────────────────────

export const scaleIn: Variants = {
  hidden:  { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: transitions.spring },
  exit:    { opacity: 0, scale: 0.95, transition: transitions.fast },
};

export const scaleUp: Variants = {
  hidden:  { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: transitions.spring },
};

// ─── Drawer / Slide Variants ──────────────────────────────────────────────────

export const slideInLeft: Variants = {
  hidden:  { x: "-100%", opacity: 0 },
  visible: { x: 0, opacity: 1, transition: transitions.springGentle },
  exit:    { x: "-100%", opacity: 0, transition: transitions.ease },
};

export const slideInRight: Variants = {
  hidden:  { x: "100%", opacity: 0 },
  visible: { x: 0, opacity: 1, transition: transitions.springGentle },
  exit:    { x: "100%", opacity: 0, transition: transitions.ease },
};

export const slideDown: Variants = {
  hidden:  { height: 0, opacity: 0 },
  visible: { height: "auto", opacity: 1, transition: transitions.springGentle },
  exit:    { height: 0, opacity: 0, transition: transitions.ease },
};

// ─── Overlay / Backdrop ───────────────────────────────────────────────────────

export const overlayVariants: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: transitions.easeOut },
  exit:    { opacity: 0, transition: transitions.ease },
};

// ─── Status Badge ─────────────────────────────────────────────────────────────

export const badgePop: Variants = {
  hidden:  { opacity: 0, scale: 0.7 },
  visible: { opacity: 1, scale: 1, transition: transitions.spring },
};

// ─── Number Counter (for stats sections) ─────────────────────────────────────

export const counterReveal: Variants = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { ...transitions.easeOut, delay: 0.1 } },
};

// ─── Page Transition ──────────────────────────────────────────────────────────

export const pageTransition: Variants = {
  hidden:  { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: transitions.easeOut },
  exit:    { opacity: 0, y: -8, transition: transitions.fast },
};

// ─── Hero Section ─────────────────────────────────────────────────────────────

export const heroContainer: Variants = {
  hidden:  { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.2,
    },
  },
};

export const heroTagline: Variants = {
  hidden:  { opacity: 0, y: 12, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.45, ease: [0, 0, 0.2, 1] },
  },
};

export const heroHeadline: Variants = {
  hidden:  { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0, 0, 0.2, 1] },
  },
};

export const heroCta: Variants = {
  hidden:  { opacity: 0, y: 16, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { ...transitions.spring },
  },
};

// ─── Notification / Toast ─────────────────────────────────────────────────────

export const notificationSlide: Variants = {
  hidden:  { opacity: 0, y: -12, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: transitions.spring },
  exit:    { opacity: 0, x: 20, transition: transitions.fast },
};

// ─── Lightbox ─────────────────────────────────────────────────────────────────

export const lightboxBackdrop: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit:    { opacity: 0, transition: { duration: 0.2 } },
};

export const lightboxContent: Variants = {
  hidden:  { opacity: 0, scale: 0.88 },
  visible: { opacity: 1, scale: 1, transition: transitions.spring },
  exit:    { opacity: 0, scale: 0.92, transition: transitions.fast },
};

// ─── Accordion / Collapse ─────────────────────────────────────────────────────

export const accordionContent: Variants = {
  collapsed: { height: 0, opacity: 0, overflow: "hidden" },
  expanded:  { height: "auto", opacity: 1, overflow: "visible", transition: transitions.springGentle },
};

// ─── Status Update Confirmation ───────────────────────────────────────────────

export const statusUpdateFlash: Variants = {
  idle:    { backgroundColor: "transparent" },
  updated: { backgroundColor: "rgba(34, 197, 94, 0.12)", transition: { duration: 0.4 } },
};

// ─── Viewport Trigger Defaults ────────────────────────────────────────────────

export const viewportOptions = {
  once: true,
  margin: "-60px",
  amount: 0.15,
} as const;
