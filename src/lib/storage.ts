"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_TAXPAYER_PROFILE,
  type TaxpayerProfile,
} from "@tax-engine/core";
export { formatInr } from "./format";

export const SAVED_SLUGS_KEY = "taxatlas_saved_slugs_v1";
export const TAXPAYER_PROFILE_KEY = "taxatlas_profile_v1";
export const SAVED_UPDATED_EVENT = "taxatlas:saved-updated";
export const PROFILE_UPDATED_EVENT = "taxatlas:profile-updated";

const EMPTY_SLUGS: string[] = [];
let cachedSlugsRaw: string | null = null;
let cachedSlugsParsed: string[] = EMPTY_SLUGS;

let cachedProfileRaw: string | null = null;
let cachedProfileParsed: TaxpayerProfile = DEFAULT_TAXPAYER_PROFILE;

export function readSavedSlugs(): string[] {
  if (typeof window === "undefined") return EMPTY_SLUGS;
  try {
    const raw = window.localStorage.getItem(SAVED_SLUGS_KEY);
    if (raw === cachedSlugsRaw) return cachedSlugsParsed;
    cachedSlugsRaw = raw;
    if (!raw) {
      cachedSlugsParsed = EMPTY_SLUGS;
      return cachedSlugsParsed;
    }
    const parsed = JSON.parse(raw);
    cachedSlugsParsed = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : EMPTY_SLUGS;
    return cachedSlugsParsed;
  } catch {
    return EMPTY_SLUGS;
  }
}

export function writeSavedSlugs(slugs: string[]): void {
  if (typeof window === "undefined") return;
  const unique = Array.from(new Set(slugs));
  const raw = JSON.stringify(unique);
  window.localStorage.setItem(SAVED_SLUGS_KEY, raw);
  cachedSlugsRaw = raw;
  cachedSlugsParsed = unique;
  window.dispatchEvent(new CustomEvent(SAVED_UPDATED_EVENT, { detail: unique }));
}

export function toggleSavedSlug(slug: string): string[] {
  const current = readSavedSlugs();
  const exists = current.includes(slug);
  const next = exists ? current.filter((s) => s !== slug) : [...current, slug];
  writeSavedSlugs(next);
  return next;
}

function subscribeSaved(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SAVED_UPDATED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SAVED_UPDATED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useSavedSlugs(): string[] {
  return useSyncExternalStore(
    subscribeSaved,
    readSavedSlugs,
    () => EMPTY_SLUGS
  );
}

export function readStoredProfile(): TaxpayerProfile {
  if (typeof window === "undefined") return DEFAULT_TAXPAYER_PROFILE;
  try {
    const raw = window.localStorage.getItem(TAXPAYER_PROFILE_KEY);
    if (raw === cachedProfileRaw) return cachedProfileParsed;
    cachedProfileRaw = raw;
    if (!raw) {
      cachedProfileParsed = DEFAULT_TAXPAYER_PROFILE;
      return cachedProfileParsed;
    }
    const parsed = JSON.parse(raw) as Partial<TaxpayerProfile>;
    cachedProfileParsed = {
      ...DEFAULT_TAXPAYER_PROFILE,
      ...parsed,
      oldRegimeDeductions: {
        ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
        ...(parsed.oldRegimeDeductions ?? {}),
      },
    };
    return cachedProfileParsed;
  } catch {
    return DEFAULT_TAXPAYER_PROFILE;
  }
}

export function writeStoredProfile(profile: TaxpayerProfile): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(profile);
  window.localStorage.setItem(TAXPAYER_PROFILE_KEY, raw);
  cachedProfileRaw = raw;
  cachedProfileParsed = profile;
  window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT));
}

function subscribeProfile(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(PROFILE_UPDATED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PROFILE_UPDATED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useStoredProfile(): TaxpayerProfile {
  return useSyncExternalStore(
    subscribeProfile,
    readStoredProfile,
    () => DEFAULT_TAXPAYER_PROFILE
  );
}

export function encodeSlugsForShare(slugs: string[]): string {
  const json = JSON.stringify(Array.from(new Set(slugs)));
  if (typeof window === "undefined") return "";
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeSlugsFromShare(param: string): string[] {
  if (!param || typeof window === "undefined") return [];
  try {
    const pad = param.length % 4 === 0 ? "" : "=".repeat(4 - (param.length % 4));
    const base64 = param.replace(/-/g, "+").replace(/_/g, "/") + pad;
    const bin = atob(base64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is string => typeof s === "string" && /^[a-z0-9-]+$/.test(s)
    );
  } catch {
    return [];
  }
}
