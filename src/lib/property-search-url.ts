import { isPropertyOperation } from "@/types/property";

export const PROPERTIES_CATALOG_PATH = "/properties";

export type PropertySearchInput = {
  search?: string | null;
  operation?: string | null;
};

/**
 * Construye la URL del catálogo a partir del buscador (spec §9 y §10):
 * `/properties?search=providencia&operation=SALE`. Omite los valores vacíos o no válidos.
 */
export function buildPropertySearchUrl({ search, operation }: PropertySearchInput): string {
  const searchParams = new URLSearchParams();

  const normalizedSearch = search?.trim().replace(/\s+/g, " ");
  if (normalizedSearch) {
    searchParams.set("search", normalizedSearch);
  }
  if (isPropertyOperation(operation)) {
    searchParams.set("operation", operation);
  }

  const queryString = searchParams.toString();
  return queryString ? `${PROPERTIES_CATALOG_PATH}?${queryString}` : PROPERTIES_CATALOG_PATH;
}
