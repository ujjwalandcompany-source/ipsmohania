// IPS Mohania - Root Layout
// Sets up fonts, global components, metadata, accessibility

import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";
import "./components.css";

// ─── Fonts ────────────────────────────────────────────────────────────────────

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
  preload: true,
});

// ─── Site Metadata ────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.AUTH_URL || "https://ipsmohania.edu.in"
  ),
  title: {
    default: "IPS Mohania — Indian Public School, Kaimur, Bihar",
    template: "%s — IPS Mohania",
  },
  description:
    "IPS Mohania is a CBSE-affiliated school in Mohania, Kaimur, Bihar. We provide quality education from Nursery to Class XII in a nurturing environment.",
  keywords: [
    "IPS Mohania",
    "Indian Public School",
    "school Mohania",
    "CBSE school Bihar",
    "school Kaimur",
    "admissions Bihar",
    "best school Mohania",
  ],
  authors: [{ name: "IPS Mohania" }],
  creator: "IPS Mohania",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "IPS Mohania",
    title: "IPS Mohania — Indian Public School",
    description:
      "Quality CBSE education in Mohania, Kaimur, Bihar from Nursery to Class XII.",
  },
  twitter: {
    card: "summary_large_image",
    title: "IPS Mohania",
    description: "Quality CBSE education in Mohania, Kaimur, Bihar.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#1a2f5a",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// ─── Root Layout ──────────────────────────────────────────────────────────────

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* Skip link for keyboard/screen-reader users */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        {/* Public navbar — admin pages override layout entirely */}
        <Navbar />

        {/* Page content */}
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>

        {/* Footer */}
        <Footer />

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4500,
            style: {
              fontFamily: "var(--font-body)",
              fontSize: "0.875rem",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--surface-border)",
              boxShadow: "var(--shadow-lg)",
            },
            success: {
              iconTheme: {
                primary: "var(--color-success)",
                secondary: "#fff",
              },
            },
            error: {
              iconTheme: {
                primary: "var(--color-error)",
                secondary: "#fff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
