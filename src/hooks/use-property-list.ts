"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchPropertyList, type PropertyListParams } from "@/lib/api/properties-api-client";

export const propertyQueryKeys = {
  all: ["properties"] as const,
  list: (params: PropertyListParams) => [...propertyQueryKeys.all, "list", params] as const,
  locations: () => [...propertyQueryKeys.all, "locations"] as const,
};

type UsePropertyListOptions = {
  /** Mantiene los resultados anteriores visibles mientras se cargan los nuevos (paginación). */
  keepPreviousResults?: boolean;
};

/** Listado de propiedades publicadas obtenido desde GET /api/properties. */
export function usePropertyList(params: PropertyListParams, options: UsePropertyListOptions = {}) {
  return useQuery({
    queryKey: propertyQueryKeys.list(params),
    queryFn: ({ signal }) => fetchPropertyList(params, signal),
    placeholderData: options.keepPreviousResults ? keepPreviousData : undefined,
  });
}
