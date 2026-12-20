import type { MetadataRoute } from "next";
import { loadAllBreaks } from "@/lib/content";
import {
  DEADLINE_DEFINITIONS,
  getAllEntityEntries,
  getAllPersonaEntries,
  getAllTopicEntries,
} from "@/lib/slugs";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const breaks = loadAllBreaks();

  const latestModifiedIso = breaks
    .map((b) => b.last_verified)
    .filter((d): d is string => Boolean(d && /^\d{4}-\d{2}-\d{2}/.test(d)))
    .sort()
    .pop();
  const defaultLastModified = latestModifiedIso
    ? new Date(latestModifiedIso)
    : new Date("2026-12-17T00:00:00Z");

  const staticRoutes = [
    "",
    "/compare",
    "/directory",
    "/tools",
    "/tools/advance-tax",
    "/tools/capital-loss",
    "/tools/tds-rates",
    "/tools/layoff-gratuity",
    "/tools/rent-80gg",
    "/tools/residency",
    "/tools/business",
    "/tools/msme",
    "/tools/donations-80g",
    "/crosswalk",
    "/changes",
    "/updates",
    "/saved",
    "/calendar",
    "/skills",
    "/agent",
    "/all",
    "/how-we-list",
    "/sources",
    "/privacy",
    "/ai-safety",
    "/disclaimer",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: defaultLastModified,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const entityRoutes = getAllEntityEntries(breaks).map((e) => ({
    url: `${baseUrl}/entities/${e.slug}`,
    lastModified: defaultLastModified,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const topicRoutes = getAllTopicEntries(breaks).map((t) => ({
    url: `${baseUrl}/topics/${t.slug}`,
    lastModified: defaultLastModified,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const personaRoutes = getAllPersonaEntries(breaks).map((p) => ({
    url: `${baseUrl}/for/${p.slug}`,
    lastModified: defaultLastModified,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const deadlineRoutes = DEADLINE_DEFINITIONS.map((d) => ({
    url: `${baseUrl}/deadlines/${d.slug}`,
    lastModified: defaultLastModified,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const breakRoutes = breaks.map((b) => ({
    url: `${baseUrl}/breaks/${b.slug}`,
    lastModified: b.last_verified ? new Date(b.last_verified) : defaultLastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...entityRoutes,
    ...topicRoutes,
    ...personaRoutes,
    ...deadlineRoutes,
    ...breakRoutes,
  ];
}
