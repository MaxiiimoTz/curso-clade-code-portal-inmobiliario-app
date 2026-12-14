import { connection } from "next/server";
import { publicPropertyService } from "@/app/api/properties/public-property-service-instance";
import { internalServerErrorResponse } from "@/lib/http/api-responses";
import type { PropertyLocationsResponse } from "@/types/property-api";

/**
 * GET /api/properties/locations — comunas, ciudades y regiones con propiedades
 * publicadas, para las opciones de los filtros del catálogo (spec §10).
 *
 * Respuestas: 200 con `{ data: { communes, cities, regions } }`, 500 ante errores.
 */
export async function GET(): Promise<Response> {
  await connection();

  try {
    const responseBody: PropertyLocationsResponse = { data: await publicPropertyService.getPublishedLocations() };
    return Response.json(responseBody);
  } catch (error) {
    return internalServerErrorResponse("GET /api/properties/locations", error);
  }
}
