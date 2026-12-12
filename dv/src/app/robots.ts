// app/robots.ts (NEW)
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The admin panel should never show up in search results.
      disallow: "/admin",
    },
  };
}