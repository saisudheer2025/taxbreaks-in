import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";

/**
 * Generates consistent page-specific title, description, canonical URL,
 * Open Graph, and Twitter Card metadata so inner routes never inherit
 * homepage OG tags or og:url.
 */
export function buildPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const siteUrl = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl =
    normalizedPath === "/" ? siteUrl : `${siteUrl}${normalizedPath}`;

  return {
    title,
    description,
    alternates: { canonical: normalizedPath },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonicalUrl,
      siteName: "TaxBreaks.in",
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
