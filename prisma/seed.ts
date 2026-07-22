// IPS Mohania - Database Seed
// Populates default website configuration values and creates the superadmin user
// SAFE FOR PRODUCTION: uses upsert - will not destroy existing data
// Run: npm run db:seed

import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ─── Default Website Configuration ───────────────────────────────────────────

const DEFAULT_WEBSITE_DATA: Array<{ key: string; value: string }> = [
  // School Identity
  { key: "school_motto", value: "Knowledge, Character, Excellence" },
  { key: "school_affiliation", value: "Bihar Board Affiliated" },
  { key: "school_founded_year", value: "2007" },

  // Contact
  { key: "contact_address", value: "Ward No. 13, Shivpuri Colony, Mohania, Kaimur District, Bihar - 821109" },
  { key: "contact_phone", value: "+91 91996 40429" },
  { key: "contact_email", value: "ipsmohania@gmail.com" },
  { key: "contact_hours", value: "Monday - Saturday, 9:00 AM - 4:00 PM" },
  { key: "contact_map_embed", value: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3611.1224354946075!2d83.6173602!3d25.165343399999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x398de06b9390e25f%3A0x5fad8bad946ea7ae!2sIndian%20Public%20School%2C%20Mohania%2C%20Kaimur!5e0!3m2!1sen!2sin!4v1783700243350!5m2!1sen!2sin" },

  // About
  { key: "about_mission", value: "To provide holistic, value-based education that prepares students to excel academically, socially, and ethically in a rapidly changing world." },
  { key: "about_vision", value: "To be the most trusted school in Kaimur, where every child discovers their potential and graduates ready for life." },
  { key: "about_history", value: "IPS Mohania was established with the vision of bringing quality CBSE education to the Mohania region of Kaimur district, Bihar." },

  // Principal
  { key: "principal_message", value: "At IPS Mohania, we believe every child carries within them an extraordinary capacity to learn, grow, and contribute to the world. Our dedicated faculty and nurturing environment are here to support that journey every step of the way." },
  { key: "principal_name", value: "The Principal" },
  { key: "principal_image_url", value: "" },

  // Stats
  { key: "students_count", value: "400" },
  { key: "teachers_count", value: "19" },
  { key: "classrooms_count", value: "20" },
  { key: "years_established", value: "19" },

  // Homepage
  { key: "home_announcement", value: "" },
  { key: "home_announcement_active", value: "false" },
  { key: "home_video_url", value: "" },

  // Admissions
  { key: "admissions_open", value: "true" },
  { key: "admissions_message", value: "Applications are now open for the 2025-26 academic year. Submit your enquiry online or visit the school." },
];

// ─── Seed ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Starting database seed...\n");

  // Upsert website data (safe — won't overwrite admin-edited values on re-seed)
  console.log("📋 Upserting default website configuration...");
  let skipped = 0;
  let inserted = 0;

  for (const item of DEFAULT_WEBSITE_DATA) {
    // Only insert if key does not already exist (preserves admin edits)
    const existing = await prisma.websiteData.findUnique({
      where: { key: item.key },
    });

    if (!existing) {
      await prisma.websiteData.create({ data: item });
      inserted++;
    } else {
      skipped++;
    }
  }

  console.log(
    `   ✓ ${inserted} new keys inserted, ${skipped} existing keys preserved.\n`
  );

  // Create or update superadmin
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    console.warn(
      "⚠️  ADMIN_USERNAME or ADMIN_PASSWORD not set in .env — skipping superadmin creation."
    );
  } else {
    console.log(`👤 Creating/updating superadmin: ${username}`);
    const hashed = await bcrypt.hash(password, 12);

    await prisma.user.upsert({
      where: { username },
      create: {
        username,
        password: hashed,
        role: "SUPERADMIN",
      },
      update: {
        password: hashed,
        role: "SUPERADMIN",
      },
    });

    console.log(`   ✓ Superadmin "${username}" ready.\n`);
  }

  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
