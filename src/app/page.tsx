// IPS Mohania - Homepage
// Server component that fetches all data and renders the homepage story

import type { Metadata } from "next";
import { Suspense } from "react";
import { getWebsiteData } from "@/services/websitedata.service";
import { getPinnedNotices } from "@/services/notice.service";
import { prisma } from "@/services/prisma";
import {
  AnnouncementBar,
  HeroSection,
  SchoolStats,
  PinnedNotices,
  UpcomingEvents,
  PrincipalMessage,
  AdmissionCTA,
} from "@/components/sections/HomeSections";
import { GalleryPreview } from "@/components/sections/GalleryPreview";

export const metadata: Metadata = {
  title: "IPS Mohania — Indian Public School, Kaimur, Bihar",
  description:
    "IPS Mohania is a CBSE-affiliated school in Mohania, Kaimur, Bihar providing quality education from Nursery to Class XII. Admissions open.",
  openGraph: {
    title: "IPS Mohania — Indian Public School",
    description:
      "Quality CBSE education in Mohania, Kaimur, Bihar. Admissions open.",
    type: "website",
  },
};

// Revalidate homepage data every 10 minutes
export const revalidate = 600;

async function getHomeData() {
  const [websiteData, pinnedNotices, upcomingEvents, recentGallery] =
    await Promise.all([
      getWebsiteData(),
      getPinnedNotices(6),
      prisma.event.findMany({
        where: {
          status: "PUBLISHED",
          date: { gte: new Date() },
        },
        include: {
          author: { select: { id: true, username: true } },
        },
        orderBy: { date: "asc" },
        take: 6,
      }),
      prisma.galleryItem.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          title: true,
          imageUrl: true,
          category: true,
        },
      }),
    ]);

  return { websiteData, pinnedNotices, upcomingEvents, recentGallery };
}

export default async function HomePage() {
  const { websiteData, pinnedNotices, upcomingEvents, recentGallery } =
    await getHomeData();

  const announcementActive =
    websiteData.home_announcement_active === "true";
  const announcementMessage = websiteData.home_announcement;
  const admissionsOpen = websiteData.admissions_open === "true";

  return (
    <>
      {/* Skip link - accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Announcement bar */}
      {announcementActive && announcementMessage && (
        <AnnouncementBar message={announcementMessage} />
      )}

      <main id="main-content">
        {/* Hero */}
        <HeroSection
          websiteData={websiteData}
          admissionsOpen={admissionsOpen}
        />

        {/* Stats bar */}
        <SchoolStats websiteData={websiteData} />

        {/* Principal's message */}
        <Suspense fallback={null}>
          <PrincipalMessage websiteData={websiteData} />
        </Suspense>

        {/* Pinned notices */}
        <Suspense fallback={null}>
          <PinnedNotices notices={pinnedNotices} />
        </Suspense>

        {/* Upcoming events */}
        <Suspense fallback={null}>
          <UpcomingEvents events={upcomingEvents} />
        </Suspense>

        {/* Gallery preview */}
        <Suspense fallback={null}>
          <GalleryPreview items={recentGallery} />
        </Suspense>

        {/* Admission CTA - always last */}
        <AdmissionCTA admissionsOpen={admissionsOpen} />
      </main>
    </>
  );
}
