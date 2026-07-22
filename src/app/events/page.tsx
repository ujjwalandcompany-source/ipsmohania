// IPS Mohania - Public Events Page

import type { Metadata } from "next";
import { Calendar, MapPin, Clock, ChevronRight } from "lucide-react";
import { prisma } from "@/services/prisma";
import { format, isPast, isToday } from "date-fns";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "School Events — IPS Mohania",
  description:
    "Stay up to date with upcoming school events, celebrations, examinations, and activities at IPS Mohania.",
};

// ─── Event Card ───────────────────────────────────────────────────────────────

function EventCard({
  event,
  isPastEvent = false,
}: {
  event: {
    id: string;
    title: string;
    description: string | null;
    date: Date;
    endDate: Date | null;
    location: string | null;
    imageUrl: string | null;
    category: string | null;
  };
  isPastEvent?: boolean;
}) {
  const eventDate = new Date(event.date);
  const today = isToday(eventDate);

  return (
    <article
      className={`event-card ${isPastEvent ? "event-card--past" : ""} ${today ? "event-card--today" : ""}`}
      aria-labelledby={`event-${event.id}-heading`}
    >
      {/* Banner */}
      <div className="event-card-banner">
        {event.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.imageUrl}
            alt={`${event.title} banner`}
            className="event-card-banner-img"
            loading="lazy"
          />
        ) : (
          <div className="event-card-banner-placeholder" aria-hidden>
            <Calendar size={36} />
          </div>
        )}

        {/* Date badge */}
        <div className="event-card-date-badge">
          <span className="event-card-day">
            {format(eventDate, "dd")}
          </span>
          <span className="event-card-month">
            {format(eventDate, "MMM")}
          </span>
          <span className="event-card-year">
            {format(eventDate, "yyyy")}
          </span>
        </div>

        {today && (
          <div className="event-card-today-badge" aria-label="Happening today">
            Today
          </div>
        )}
      </div>

      {/* Body */}
      <div className="event-card-body">
        {event.category && (
          <span className="event-card-category">{event.category}</span>
        )}

        <h2
          id={`event-${event.id}-heading`}
          className="event-card-title"
        >
          {event.title}
        </h2>

        {/* Meta */}
        <div className="event-card-meta">
          <div className="event-card-meta-item">
            <Clock size={14} aria-hidden />
            <time dateTime={eventDate.toISOString()}>
              {format(eventDate, "EEEE, d MMMM yyyy")}
              {" · "}
              {format(eventDate, "h:mm a")}
              {event.endDate &&
                ` – ${format(new Date(event.endDate), "h:mm a")}`}
            </time>
          </div>

          {event.location && (
            <div className="event-card-meta-item">
              <MapPin size={14} aria-hidden />
              <span>{event.location}</span>
            </div>
          )}
        </div>

        {event.description && (
          <p className="event-card-desc">
            {event.description.length > 200
              ? `${event.description.substring(0, 200)}…`
              : event.description}
          </p>
        )}
      </div>
    </article>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyEvents({ message }: { message: string }) {
  return (
    <div className="events-empty">
      <Calendar size={40} aria-hidden />
      <p>{message}</p>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function EventsPage() {
  const now = new Date();

  const [upcomingEvents, pastEvents] = await Promise.all([
    prisma.event.findMany({
      where: { status: "PUBLISHED", date: { gte: now } },
      orderBy: { date: "asc" },
    }),
    prisma.event.findMany({
      where: { status: "PUBLISHED", date: { lt: now } },
      orderBy: { date: "desc" },
      take: 12,
    }),
  ]);

  return (
    <>
      {/* Page Hero */}
      <PageHeader
        icon={<Calendar size={16} />}
        badge="Events"
        title="School Events & Activities"
        description="Explore upcoming school events, cultural programmes, sports days, examinations, and celebrations at IPS Mohania."
        breadcrumb="Events"
      />

      {/* Upcoming Events */}
      <section className="section" aria-labelledby="upcoming-events-heading">
        <div className="container">
          <div className="section-header section-header--left">
            <h2 id="upcoming-events-heading" className="section-title">
              Upcoming Events
            </h2>
            {upcomingEvents.length > 0 && (
              <p className="section-desc">
                {upcomingEvents.length}{" "}
                {upcomingEvents.length === 1 ? "event" : "events"} scheduled
              </p>
            )}
          </div>

          {upcomingEvents.length === 0 ? (
            <EmptyEvents message="No upcoming events are scheduled at the moment. Check back soon." />
          ) : (
            <div className="events-grid">
              {upcomingEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <section
          className="section section--alt"
          aria-labelledby="past-events-heading"
        >
          <div className="container">
            <div className="section-header section-header--left">
              <h2 id="past-events-heading" className="section-title">
                Past Events
              </h2>
              <p className="section-desc">A look at recent school activities</p>
            </div>

            <div className="events-grid events-grid--past">
              {pastEvents.map((event) => (
                <EventCard key={event.id} event={event} isPastEvent />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
