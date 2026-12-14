import { isLocationSlug } from "@/lib/location-slug";
import { isPropertyOperation, isPropertyType, type PropertyOperation, type PropertyType } from "@/types/property";

/**
 * Filtros del catálogo (spec §10) y su representación en la URL y en la API:
 * `/properties?operation=SALE&type=APARTMENT&minPrice=100000&bedrooms=3&commune=las-condes`.
 */
export type PropertyFilters = {
  operation?: PropertyOperation;
  propertyType?: PropertyType;
  minPrice?: number;
  maxPrice?: number;
  /** Dormitorios mínimos ("3 o más"). */
  minBedrooms?: number;
  /** Baños mínimos ("2 o más"). */
  minBathrooms?: number;
  /** Superficie útil mínima en m². */
  minUsableArea?: number;
  communeSlug?: string;
  citySlug?: string;
  regionSlug?: string;
};

/** Nombre de cada filtro en la URL / query string de la API (plan §9). */
export const PROPERTY_FILTER_PARAMS = {
  operation: "operation",
  propertyType: "type",
  minPrice: "minPrice",
  maxPrice: "maxPrice",
  minBedrooms: "bedrooms",
  minBathrooms: "bathrooms",
  minUsableArea: "minUsableArea",
  communeSlug: "commune",
  citySlug: "city",
  regionSlug: "region",
} as const satisfies Record<keyof PropertyFilters, string>;

export const MAX_FILTER_PRICE = 1_000_000_000;
export const MAX_FILTER_ROOMS = 20;
export const MAX_FILTER_AREA = 1_000_000;

type ReadableSearchParams = Pick<URLSearchParams, "get">;

function parseBoundedNumber(rawValue: string | null, maximum: number, isInteger: boolean): number | undefined {
  if (rawValue === null || rawValue.trim() === "") {
    return undefined;
  }
  const value = Number(rawValue);
  if (!Number.isFinite(value) || value < 0 || value > maximum || (isInteger && !Number.isInteger(value))) {
    return undefined;
  }
  return value;
}

/**
 * Lee los filtros desde la URL ignorando los valores no válidos, para que una URL
 * manipulada nunca rompa el catálogo. Un máximo de precio menor que el mínimo se descarta.
 */
export function parsePropertyFilters(searchParams: ReadableSearchParams): PropertyFilters {
  const operation = searchParams.get(PROPERTY_FILTER_PARAMS.operation);
  const propertyType = searchParams.get(PROPERTY_FILTER_PARAMS.propertyType);
  const minPrice = parseBoundedNumber(searchParams.get(PROPERTY_FILTER_PARAMS.minPrice), MAX_FILTER_PRICE, false);
  let maxPrice = parseBoundedNumber(searchParams.get(PROPERTY_FILTER_PARAMS.maxPrice), MAX_FILTER_PRICE, false);
  if (minPrice !== undefined && maxPrice !== undefined && maxPrice < minPrice) {
    maxPrice = undefined;
  }
  const minBedrooms = parseBoundedNumber(searchParams.get(PROPERTY_FILTER_PARAMS.minBedrooms), MAX_FILTER_ROOMS, true);
  const minBathrooms = parseBoundedNumber(searchParams.get(PROPERTY_FILTER_PARAMS.minBathrooms), MAX_FILTER_ROOMS, true);
  const minUsableArea = parseBoundedNumber(
    searchParams.get(PROPERTY_FILTER_PARAMS.minUsableArea),
    MAX_FILTER_AREA,
    false,
  );
  const communeSlug = searchParams.get(PROPERTY_FILTER_PARAMS.communeSlug);
  const citySlug = searchParams.get(PROPERTY_FILTER_PARAMS.citySlug);
  const regionSlug = searchParams.get(PROPERTY_FILTER_PARAMS.regionSlug);

  return {
    ...(isPropertyOperation(operation) && { operation }),
    ...(isPropertyType(propertyType) && { propertyType }),
    ...(minPrice !== undefined && { minPrice }),
    ...(maxPrice !== undefined && { maxPrice }),
    // 0 dormitorios/baños mínimos equivale a "cualquiera".
    ...(minBedrooms ? { minBedrooms } : {}),
    ...(minBathrooms ? { minBathrooms } : {}),
    ...(minUsableArea ? { minUsableArea } : {}),
    ...(isLocationSlug(communeSlug) && { communeSlug }),
    ...(isLocationSlug(citySlug) && { citySlug }),
    ...(isLocationSlug(regionSlug) && { regionSlug }),
  };
}

/** Escribe los filtros definidos en `searchParams` (en un orden estable). */
export function appendPropertyFilters(searchParams: URLSearchParams, filters: PropertyFilters): void {
  for (const filterKey of Object.keys(PROPERTY_FILTER_PARAMS) as (keyof PropertyFilters)[]) {
    const value = filters[filterKey];
    if (value !== undefined) {
      searchParams.set(PROPERTY_FILTER_PARAMS[filterKey], String(value));
    }
  }
}

/** Quita de `searchParams` todos los parámetros de filtro. */
export function removePropertyFilters(searchParams: URLSearchParams): void {
  for (const paramName of Object.values(PROPERTY_FILTER_PARAMS)) {
    searchParams.delete(paramName);
  }
}

/** Cantidad de filtros activos (sin contar la operación, que tiene su propio título). */
export function countActiveFilters(filters: PropertyFilters): number {
  return (Object.keys(filters) as (keyof PropertyFilters)[]).filter(
    (filterKey) => filterKey !== "operation" && filters[filterKey] !== undefined,
  ).length;
}
