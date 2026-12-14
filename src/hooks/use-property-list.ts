"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPropertyList, type PropertyListParams } from "@/lib/api/properties-api-client";

export const propertyQueryKeys = {
  all: ["properties"] as const,
  list: (params: PropertyListParams) => [...propertyQueryKeys.all, "list", params] as const,
};

/** Listado de propiedades publicadas obtenido desde GET /api/properties. */
export function usePropertyList(params: PropertyListParams) {
  return useQuery({
    queryKey: propertyQueryKeys.list(params),
    queryFn: ({ signal }) => fetchPropertyList(params, signal),
  });
}
