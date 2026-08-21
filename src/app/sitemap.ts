import type { MetadataRoute } from "next";

const siteUrl = "https://cardfix-ai.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: `${siteUrl}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/audit`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/blog`, lastModified, changeFrequency: "monthly", priority: 0.7 },
  ];
}
