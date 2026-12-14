import { requestJson } from "@/lib/api/http-client";
import type { PropertyOperation } from "@/types/property";
import type { PropertyListResponse } from "@/types/property-api";

/** Parámetros admitidos por GET /api/properties. */
export type PropertyListParams = {
  page?: number;
  pageSize?: number;
  operation?: PropertyOperation;
  featured?: boolean;
};

const PROPERTIES_API_PATH = "/api/properties";

export function buildPropertyListPath(params: PropertyListParams): string {
  const searchParams = new URLSearchParams();
  if (params.operation !== undefined) searchParams.set("operation", params.operation);
  if (params.featured !== undefined) searchParams.set("featured", String(params.featured));
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.pageSize !== undefined) searchParams.set("pageSize", String(params.pageSize));

  const queryString = searchParams.toString();
  return queryString ? `${PROPERTIES_API_PATH}?${queryString}` : PROPERTIES_API_PATH;
}

/** Cliente REST del catálogo público (usado por el frontend; nunca accede a la base de datos). */
export function fetchPropertyList(params: PropertyListParams, signal?: AbortSignal): Promise<PropertyListResponse> {
  return requestJson<PropertyListResponse>(buildPropertyListPath(params), { signal });
}
