import { requestJson } from "@/lib/api/http-client";
import { appendPropertyFilters, type PropertyFilters } from "@/lib/property-filters";
import type { PropertyListResponse, PropertyLocationsResponse } from "@/types/property-api";

/** Parámetros admitidos por GET /api/properties. */
export type PropertyListParams = PropertyFilters & {
  search?: string;
  featured?: boolean;
  page?: number;
  pageSize?: number;
};

const PROPERTIES_API_PATH = "/api/properties";
const PROPERTY_LOCATIONS_API_PATH = "/api/properties/locations";

export function buildPropertyListPath({ search, featured, page, pageSize, ...filters }: PropertyListParams): string {
  const searchParams = new URLSearchParams();
  if (search) searchParams.set("search", search);
  appendPropertyFilters(searchParams, filters);
  if (featured !== undefined) searchParams.set("featured", String(featured));
  if (page !== undefined) searchParams.set("page", String(page));
  if (pageSize !== undefined) searchParams.set("pageSize", String(pageSize));

  const queryString = searchParams.toString();
  return queryString ? `${PROPERTIES_API_PATH}?${queryString}` : PROPERTIES_API_PATH;
}

/** Cliente REST del catálogo público (usado por el frontend; nunca accede a la base de datos). */
export function fetchPropertyList(params: PropertyListParams, signal?: AbortSignal): Promise<PropertyListResponse> {
  return requestJson<PropertyListResponse>(buildPropertyListPath(params), { signal });
}

/** Comunas, ciudades y regiones disponibles para los filtros. */
export function fetchPropertyLocations(signal?: AbortSignal): Promise<PropertyLocationsResponse> {
  return requestJson<PropertyLocationsResponse>(PROPERTY_LOCATIONS_API_PATH, { signal });
}
