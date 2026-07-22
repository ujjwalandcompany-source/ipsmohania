"use client";

// IPS Mohania - Form Embed Component
// Safely renders third-party iframe embed code using DOMPurify
// Matches the existing pattern already used in the codebase

import { useEffect, useRef, useState } from "react";
import { Loader2, AlertCircle, ExternalLink } from "lucide-react";

// ─── DOMPurify loader ─────────────────────────────────────────────────────────

async function sanitizeEmbedCode(raw: string): Promise<string> {
  // DOMPurify is a browser-only library — import dynamically
  const DOMPurify = (await import("dompurify")).default;

  return DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: ["iframe"],
    ALLOWED_ATTR: [
      "src",
      "width",
      "height",
      "frameborder",
      "marginheight",
      "marginwidth",
      "scrolling",
      "allowfullscreen",
      "title",
      "aria-label",
      "loading",
      "style",
    ],
    FORCE_BODY: false,
  });
}

// ─── Extract source URL for fallback link ─────────────────────────────────────

function extractIframeSrc(embedCode: string): string | null {
  const match = embedCode.match(/src=["']([^"']+)["']/i);
  return match ? match[1] : null;
}

// ─── Component ────────────────────────────────────────────────────────────────

type FormEmbedProps = {
  embedCode: string;
  title: string;
};

export function FormEmbed({ embedCode, title }: FormEmbedProps) {
  const [sanitized, setSanitized] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const fallbackSrc = extractIframeSrc(embedCode);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setError(null);

    sanitizeEmbedCode(embedCode)
      .then((clean) => {
        if (!cancelled) {
          setSanitized(clean);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Unable to load this form. Please use the direct link below."
          );
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [embedCode]);

  // Loading state
  if (isLoading) {
    return (
      <div className="form-embed-loading" role="status" aria-live="polite">
        <Loader2 size={24} className="spin" aria-hidden />
        <span>Loading form...</span>
      </div>
    );
  }

  // Error state
  if (error || !sanitized) {
    return (
      <div className="form-embed-error" role="alert">
        <AlertCircle size={20} />
        <div>
          <p className="form-embed-error-msg">{error ?? "Form unavailable."}</p>
          {fallbackSrc && (
            <a
              href={fallbackSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
              style={{ marginTop: "0.75rem", display: "inline-flex" }}
            >
              <ExternalLink size={14} />
              Open Form in New Tab
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="form-embed-container">
      {/* Sanitized iframe */}
      <div
        ref={containerRef}
        className="form-embed-inner"
        dangerouslySetInnerHTML={{ __html: sanitized }}
        aria-label={`${title} form embed`}
      />

      {/* Fallback external link for accessibility / mobile */}
      {fallbackSrc && (
        <div className="form-embed-fallback">
          <a
            href={fallbackSrc}
            target="_blank"
            rel="noopener noreferrer"
            className="form-embed-fallback-link"
          >
            <ExternalLink size={13} />
            Open this form in a new tab
          </a>
        </div>
      )}
    </div>
  );
}
