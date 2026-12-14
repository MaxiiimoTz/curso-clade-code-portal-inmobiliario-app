import type { NextRequest } from "next/server";
import { connection } from "next/server";
import { publicPropertyService } from "@/app/api/properties/public-property-service-instance";
import { errorResponse, internalServerErrorResponse } from "@/lib/http/api-responses";
import { propertyIdSchema } from "@/schemas/property-query-schemas";
import type { PropertyDetailResponse } from "@/types/property-api";

const PROPERTY_NOT_FOUND_MESSAGE = "Propiedad no encontrada";

/**
 * GET /api/properties/{id} — detalle público de una propiedad publicada.
 *
 * Respuestas: 200 con `{ data }`, 400 si el id no es un UUID válido, 404 si no existe
 * o no está publicada (no se distingue para no revelar borradores), 500 ante errores.
 */
export async function GET(_request: NextRequest, context: RouteContext<"/api/properties/[id]">): Promise<Response> {
  await connection();

  const { id } = await context.params;
  const parsedPropertyId = propertyIdSchema.safeParse(id);
  if (!parsedPropertyId.success) {
    return errorResponse(400, parsedPropertyId.error.issues[0]?.message ?? "Identificador no válido.");
  }

  try {
    const property = await publicPropertyService.getPublishedProperty(parsedPropertyId.data);
    if (!property) {
      return errorResponse(404, PROPERTY_NOT_FOUND_MESSAGE);
    }
    const responseBody: PropertyDetailResponse = { data: property };
    return Response.json(responseBody);
  } catch (error) {
    return internalServerErrorResponse(`GET /api/properties/${parsedPropertyId.data}`, error);
  }
}
