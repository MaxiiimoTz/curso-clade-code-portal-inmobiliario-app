import type { NextRequest } from "next/server";
import { connection } from "next/server";
import { publicPropertyService } from "@/app/api/properties/public-property-service-instance";
import { errorResponse, internalServerErrorResponse } from "@/lib/http/api-responses";
import { propertyListQuerySchema, searchParamsToObject } from "@/schemas/property-query-schemas";
import type { PropertyListResponse } from "@/types/property-api";

/**
 * GET /api/properties — catálogo público de propiedades publicadas, paginado y
 * ordenado de la más reciente a la más antigua.
 *
 * Parámetros: `page` (≥ 1, por defecto 1), `pageSize` (1–50, por defecto 12),
 * `operation` (SALE | RENT) y `featured` (true | false).
 * Respuestas: 200 con `{ data, pagination }`, 400 si los parámetros no son válidos, 500 ante errores.
 */
export async function GET(request: NextRequest): Promise<Response> {
  await connection();

  const parsedQuery = propertyListQuerySchema.safeParse(searchParamsToObject(request.nextUrl.searchParams));
  if (!parsedQuery.success) {
    return errorResponse(400, parsedQuery.error.issues[0]?.message ?? "Parámetros de consulta no válidos.");
  }

  try {
    const propertyList: PropertyListResponse = await publicPropertyService.listPublishedProperties(parsedQuery.data);
    return Response.json(propertyList);
  } catch (error) {
    return internalServerErrorResponse("GET /api/properties", error);
  }
}
