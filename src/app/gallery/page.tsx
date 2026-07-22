// IPS Mohania - Public Gallery Page

import type { Metadata } from "next";
import { Image as ImageIcon } from "lucide-react";
import { prisma } from "@/services/prisma";
import { GalleryPageGrid } from "@/components/sections/GalleryPreview";
import type { GalleryCategory } from "@/types";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Campus Gallery — IPS Mohania",
  description:
    "Explore campus life, events, sports, cultural programmes, and student activities at IPS Mohania through our photo gallery.",
};

type SearchParams = { category?: string };

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const activeCategory = params.category ?? "ALL";

  const items = await prisma.galleryItem.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      imageUrl: true,
      category: true,
    },
  });

  return (
    <>
      {/* Page Hero */}
      <PageHeader
        icon={<ImageIcon size={16} />}
        badge="Gallery"
        title="Campus Gallery"
        description="A window into school life at IPS Mohania — from classrooms and sports fields to cultural celebrations and achievements."
        breadcrumb="Gallery"
      />

      {/* Gallery */}
      <section className="section">
        <div className="container">
          {items.length === 0 ? (
            <div className="gallery-empty" style={{ padding: "5rem 2rem" }}>
              <ImageIcon size={48} />
              <h3 style={{ marginTop: "1rem" }}>Gallery Coming Soon</h3>
              <p>Photos will be added here by the school administration.</p>
            </div>
          ) : (
            <GalleryPageGrid
              items={items}
              activeCategory={activeCategory}
            />
          )}
        </div>
      </section>
    </>
  );
}
