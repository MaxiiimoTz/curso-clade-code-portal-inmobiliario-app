"use client";

import { useQuery } from "@tanstack/react-query";
import { propertyQueryKeys } from "@/hooks/use-property-list";
import { fetchPropertyLocations } from "@/lib/api/properties-api-client";

/** Ubicaciones con propiedades publicadas (GET /api/properties/locations), para los filtros. */
export function usePropertyLocations() {
  return useQuery({
    queryKey: propertyQueryKeys.locations(),
    queryFn: async ({ signal }) => (await fetchPropertyLocations(signal)).data,
    // Cambian poco: se reutilizan durante la navegación por el catálogo.
    staleTime: 5 * 60_000,
  });
}
