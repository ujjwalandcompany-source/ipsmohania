"use client";

// IPS Mohania - Gallery Preview (Homepage + Gallery Page)
// Responsive grid with accessible lightbox

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ZoomIn, Image as ImageIcon, ArrowRight } from "lucide-react";
import {
  staggerContainer,
  cardReveal,
  lightboxBackdrop,
  lightboxContent,
  viewportOptions,
} from "@/lib/motion";
import type { GalleryCategory } from "@/types";

type GalleryItem = {
  id: string;
  title: string;
  imageUrl: string;
  category: GalleryCategory;
};

// ─── Lightbox ─────────────────────────────────────────────────────────────────

function Lightbox({
  items,
  initialIndex,
  onClose,
}: {
  items: GalleryItem[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const current = items[index];

  const prev = useCallback(() => {
    setIndex((i) => (i > 0 ? i - 1 : items.length - 1));
  }, [items.length]);

  const next = useCallback(() => {
    setIndex((i) => (i < items.length - 1 ? i + 1 : 0));
  }, [items.length]);

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        className="lightbox-backdrop"
        variants={lightboxBackdrop}
        initial="hidden"
        animate="visible"
        exit="exit"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`Gallery image: ${current.title}`}
      >
        <motion.div
          className="lightbox-content"
          variants={lightboxContent}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="lightbox-close"
            aria-label="Close gallery"
          >
            <X size={22} />
          </button>

          {/* Prev */}
          {items.length > 1 && (
            <button
              onClick={prev}
              className="lightbox-nav lightbox-nav--prev"
              aria-label="Previous image"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          {/* Image */}
          <AnimatePresence mode="wait">
            <motion.figure
              key={current.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lightbox-figure"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.imageUrl}
                alt={current.title}
                className="lightbox-img"
              />
              <figcaption className="lightbox-caption">
                <span className="lightbox-title">{current.title}</span>
                <span className="lightbox-counter">
                  {index + 1} / {items.length}
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>

          {/* Next */}
          {items.length > 1 && (
            <button
              onClick={next}
              className="lightbox-nav lightbox-nav--next"
              aria-label="Next image"
            >
              <ChevronRight size={26} />
            </button>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Gallery Grid ─────────────────────────────────────────────────────────────

function GalleryGrid({
  items,
  onItemClick,
}: {
  items: GalleryItem[];
  onItemClick: (index: number) => void;
}) {
  return (
    <motion.div
      className="gallery-grid"
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOptions}
    >
      {items.map((item, idx) => (
        <motion.div key={item.id} variants={cardReveal}>
          <button
            onClick={() => onItemClick(idx)}
            className="gallery-item"
            aria-label={`View ${item.title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.imageUrl}
              alt={item.title}
              className="gallery-item-img"
              loading="lazy"
            />
            <div className="gallery-item-overlay">
              <ZoomIn size={22} />
              <span className="gallery-item-title">{item.title}</span>
            </div>
          </button>
        </motion.div>
      ))}
    </motion.div>
  );
}

// ─── Gallery Preview (Homepage) ───────────────────────────────────────────────

export function GalleryPreview({ items }: { items: GalleryItem[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <section className="section" aria-labelledby="gallery-preview-heading">
      <div className="container">
        <div className="section-header-row">
          <div>
            <div className="section-eyebrow">
              <ImageIcon size={15} />
              School Life
            </div>
            <h2 id="gallery-preview-heading" className="section-title">
              Campus Gallery
            </h2>
          </div>
          <Link href="/gallery" className="btn btn-outline btn-sm">
            Full Gallery <ArrowRight size={14} />
          </Link>
        </div>

        <GalleryGrid
          items={items}
          onItemClick={(idx) => setLightboxIndex(idx)}
        />

        <AnimatePresence>
          {lightboxIndex !== null && (
            <Lightbox
              items={items}
              initialIndex={lightboxIndex}
              onClose={() => setLightboxIndex(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── Full Gallery Page Component ──────────────────────────────────────────────

const CATEGORY_LABELS: Record<GalleryCategory, string> = {
  CAMPUS: "Campus",
  CLASSROOM: "Classroom",
  EVENTS: "Events",
  SPORTS: "Sports",
  CULTURAL: "Cultural",
  ACHIEVEMENTS: "Achievements",
  CELEBRATIONS: "Celebrations",
  GENERAL: "General",
};

export function GalleryPageGrid({
  items,
  activeCategory,
}: {
  items: GalleryItem[];
  activeCategory: string;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = ["ALL", ...new Set(items.map((i) => i.category))];

  const filtered =
    activeCategory === "ALL"
      ? items
      : items.filter((i) => i.category === activeCategory);

  return (
    <>
      {/* Category filter */}
      <div className="gallery-category-filter" role="tablist" aria-label="Filter gallery by category">
        {categories.map((cat) => (
          <button
            key={cat}
            role="tab"
            aria-selected={activeCategory === cat}
            onClick={() => {
              const url = new URL(window.location.href);
              if (cat === "ALL") url.searchParams.delete("category");
              else url.searchParams.set("category", cat);
              window.history.pushState({}, "", url);
              window.dispatchEvent(new PopStateEvent("popstate"));
            }}
            className={`gallery-category-btn ${
              activeCategory === cat ? "gallery-category-btn--active" : ""
            }`}
          >
            {cat === "ALL" ? "All" : CATEGORY_LABELS[cat as GalleryCategory]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="gallery-empty">
          <ImageIcon size={40} />
          <p>No images in this category yet.</p>
        </div>
      ) : (
        <GalleryGrid
          items={filtered}
          onItemClick={(idx) => setLightboxIndex(idx)}
        />
      )}

      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            items={filtered}
            initialIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
