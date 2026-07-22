// IPS Mohania - Website Data Service
// Fetches dynamic website configuration values from the database

import { prisma } from "./prisma";
import type { WebsiteDataMap } from "@/types";

// ─── Get All Website Data as Map ──────────────────────────────────────────────

export async function getWebsiteData(): Promise<WebsiteDataMap> {
  const rows = await prisma.websiteData.findMany();

  return rows.reduce<WebsiteDataMap>((acc, row) => {
    acc[row.key] = row.value;
    return acc;
  }, {});
}

// ─── Get Single Value ─────────────────────────────────────────────────────────

export async function getWebsiteDataValue(key: string): Promise<string | null> {
  const row = await prisma.websiteData.findUnique({ where: { key } });
  return row?.value ?? null;
}

// ─── Upsert a Single Value ────────────────────────────────────────────────────

export async function setWebsiteDataValue(
  key: string,
  value: string
): Promise<void> {
  await prisma.websiteData.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
}

// ─── Bulk Update ──────────────────────────────────────────────────────────────

export async function updateWebsiteData(
  data: Record<string, string>
): Promise<void> {
  await prisma.$transaction(
    Object.entries(data).map(([key, value]) =>
      prisma.websiteData.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      })
    )
  );
}
