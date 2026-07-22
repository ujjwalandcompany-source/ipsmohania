// IPS Mohania - 404 Not Found Page

import Link from "next/link";
import { Home, Search, Bell, Calendar } from "lucide-react";

export default function NotFound() {
  return (
    <div className="not-found-page">
      <div className="not-found-content">
        <div className="not-found-code" aria-hidden>
          404
        </div>
        <h1 className="not-found-heading">Page not found</h1>
        <p className="not-found-desc">
          The page you're looking for doesn't exist or may have moved. Let's
          get you back on track.
        </p>

        <div className="not-found-actions">
          <Link href="/" className="btn btn-primary btn-lg">
            <Home size={18} />
            Go to Homepage
          </Link>
        </div>

        <div className="not-found-suggestions">
          <p className="not-found-suggestions-label">
            You might be looking for:
          </p>
          <div className="not-found-links">
            <Link href="/notices" className="not-found-link">
              <Bell size={16} />
              Notices &amp; Circulars
            </Link>
            <Link href="/admissions" className="not-found-link">
              <Search size={16} />
              Admissions
            </Link>
            <Link href="/events" className="not-found-link">
              <Calendar size={16} />
              School Events
            </Link>
            <Link href="/contact" className="not-found-link">
              <Home size={16} />
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
