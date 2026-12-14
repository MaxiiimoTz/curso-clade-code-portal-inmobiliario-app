/** Largo máximo aceptado para el texto de búsqueda. */
export const MAX_SEARCH_LENGTH = 100;

/** Máximo de palabras que se combinan en una búsqueda. */
export const MAX_SEARCH_TERMS = 8;

/**
 * Normaliza un texto igual que la función `normalize_search_text` de PostgreSQL
 * (migración property_search): minúsculas, sin tildes y con todo lo que no sea
 * letra o número reemplazado por un espacio.
 *
 * Ej.: "Ñuñoa, Región Metropolitana" → "nunoa region metropolitana".
 */
export function normalizeSearchText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Palabras de búsqueda normalizadas y sin repetir. Cada palabra debe aparecer en la
 * propiedad (en cualquier orden): "casa vitacura" → ["casa", "vitacura"].
 */
export function toSearchTerms(input: string): string[] {
  const words = normalizeSearchText(input).split(" ").filter(Boolean);
  return [...new Set(words)].slice(0, MAX_SEARCH_TERMS);
}
