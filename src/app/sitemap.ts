import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getAllNotices } from "@/lib/notices";
import { getAllNews } from "@/lib/news";

// Pages Google should index. /results (noindex: private lookups) and /admin are left out on purpose.
const pages: [path: string, priority: number, freq: "daily" | "weekly" | "monthly" | "yearly"][] = [
  ["/", 1, "daily"],
  ["/admissions", 0.9, "weekly"],
  ["/fees", 0.8, "monthly"],
  ["/about", 0.8, "monthly"],
  ["/about/vision", 0.6, "yearly"],
  ["/about/principal-message", 0.5, "yearly"],
  ["/about/khagendra-thakur", 0.5, "yearly"],
  ["/about/anil-kumar-jha", 0.5, "yearly"],
  ["/academics", 0.8, "monthly"],
  ["/facilities", 0.8, "monthly"],
  ["/campus-life", 0.7, "monthly"],
  ["/faculty", 0.6, "monthly"],
  ["/achievements", 0.6, "monthly"],
  ["/notices", 0.8, "daily"],
  ["/news", 0.7, "weekly"],
  ["/gallery", 0.6, "weekly"],
  ["/downloads", 0.5, "weekly"],
  ["/contact", 0.8, "yearly"],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [notices, news] = await Promise.all([getAllNotices(), getAllNews()]);
  return [
    ...pages.map(([path, priority, changeFrequency]) => ({ url: `${site.url}${path === "/" ? "" : path}`, priority, changeFrequency })),
    ...notices.map((n) => ({ url: `${site.url}/notices/${n.id}`, lastModified: n.createdAt ?? n.date, priority: 0.4, changeFrequency: "yearly" as const })),
    ...news.map((n) => ({ url: `${site.url}/news/${n.id}`, lastModified: n.date, priority: 0.4, changeFrequency: "yearly" as const })),
  ];
}

// Rebuild this page in the background at most every 3600 seconds (and at once after a dashboard edit).
export const revalidate = 3600;
