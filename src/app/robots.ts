// IPS Mohania - Robots.txt

import type { MetadataRoute } from "next";

const BASE_URL = process.env.AUTH_URL ?? "https://ipsmohania.edu.in";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
