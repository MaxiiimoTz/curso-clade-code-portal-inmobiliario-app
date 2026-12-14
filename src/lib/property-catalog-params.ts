import {
  appendPropertyFilters,
  parsePropertyFilters,
  removePropertyFilters,
  type PropertyFilters,
} from "@/lib/property-filters";
import { PROPERTIES_CATALOG_PATH } from "@/lib/property-search-url";
import { MAX_SEARCH_LENGTH } from "@/lib/search-text";
import type { PropertyOperation } from "@/types/property";

/** Propiedades por página en el catálogo. */
export const CATALOG_PAGE_SIZE = 12;

export type CatalogParams = {
  page: number;
  /** Texto buscado, recortado; ausente si está vacío. */
  search?: string;
  /** Filtros válidos de la URL (spec §10). */
  filters: PropertyFilters;
};

type ReadableSearchParams = Pick<URLSearchParams, "get" | "toString">;

function parsePageNumber(rawPage: string | null): number {
  if (rawPage === null || !/^\d+$/.test(rawPage)) {
    return 1;
  }
  const page = Number(rawPage);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

function toCatalogHref(searchParams: URLSearchParams): string {
  const queryString = searchParams.toString();
  return queryString ? `${PROPERTIES_CATALOG_PATH}?${queryString}` : PROPERTIES_CATALOG_PATH;
}

/**
 * Lee los parámetros del catálogo desde la URL
 * (`/properties?search=providencia&operation=SALE&commune=las-condes&bedrooms=3&page=2`).
 * Los valores no válidos se ignoran: una URL manipulada nunca rompe la página.
 */
export function parseCatalogParams(searchParams: ReadableSearchParams): CatalogParams {
  const search = searchParams.get("search")?.trim().replace(/\s+/g, " ").slice(0, MAX_SEARCH_LENGTH);
  return {
    page: parsePageNumber(searchParams.get("page")),
    ...(search && { search }),
    filters: parsePropertyFilters(searchParams),
  };
}

/**
 * URL del catálogo para otra página conservando el resto de los parámetros
 * (búsqueda, filtros). La página 1 no se escribe en la URL.
 */
export function buildCatalogPageHref(searchParams: ReadableSearchParams, page: number): string {
  const nextSearchParams = new URLSearchParams(searchParams.toString());
  if (page <= 1) {
    nextSearchParams.delete("page");
  } else {
    nextSearchParams.set("page", String(page));
  }
  return toCatalogHref(nextSearchParams);
}

/**
 * URL del catálogo con un nuevo texto de búsqueda: conserva los filtros y vuelve a
 * la primera página. Un texto vacío quita la búsqueda.
 */
export function buildCatalogSearchHref(searchParams: ReadableSearchParams, search: string): string {
  const nextSearchParams = new URLSearchParams(searchParams.toString());
  nextSearchParams.delete("page");
  const normalizedSearch = search.trim().replace(/\s+/g, " ");
  if (normalizedSearch) {
    nextSearchParams.set("search", normalizedSearch);
  } else {
    nextSearchParams.delete("search");
  }
  return toCatalogHref(nextSearchParams);
}

/**
 * URL del catálogo con nuevos filtros: reemplaza todos los filtros, conserva la
 * búsqueda y vuelve a la primera página. Sin filtros, los quita todos.
 */
export function buildCatalogFiltersHref(searchParams: ReadableSearchParams, filters: PropertyFilters): string {
  const nextSearchParams = new URLSearchParams(searchParams.toString());
  nextSearchParams.delete("page");
  removePropertyFilters(nextSearchParams);
  appendPropertyFilters(nextSearchParams, filters);
  return toCatalogHref(nextSearchParams);
}

const CATALOG_TITLES: Record<PropertyOperation | "ALL", string> = {
  ALL: "Propiedades",
  SALE: "Propiedades en venta",
  RENT: "Propiedades en arriendo",
};

export function getCatalogTitle(operation: PropertyOperation | undefined): string {
  return CATALOG_TITLES[operation ?? "ALL"];
}
