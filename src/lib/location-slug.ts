import { normalizeSearchText } from "@/lib/search-text";

const LOCATION_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_LOCATION_SLUG_LENGTH = 100;

/**
 * Slug de una comuna, ciudad o región, igual que la función `slugify_location`
 * de PostgreSQL: "Las Condes" → "las-condes", "Región del Biobío" → "region-del-biobio".
 */
export function slugifyLocation(location: string): string {
  return normalizeSearchText(location).replaceAll(" ", "-");
}

export function isLocationSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= MAX_LOCATION_SLUG_LENGTH && LOCATION_SLUG_PATTERN.test(value);
}
