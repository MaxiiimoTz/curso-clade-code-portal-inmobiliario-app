import type { ApiErrorResponse } from "@/types/property-api";

export const INTERNAL_SERVER_ERROR_MESSAGE = "Ocurrió un error inesperado. Inténtalo nuevamente más tarde.";

/** Respuesta de error con el formato común de la API (plan §14). */
export function errorResponse(status: number, message: string): Response {
  const body: ApiErrorResponse = { message, status };
  return Response.json(body, { status });
}

/**
 * Registra el error en el servidor y devuelve un 500 genérico, sin exponer
 * detalles internos ni stack traces al cliente.
 */
export function internalServerErrorResponse(context: string, error: unknown): Response {
  console.error(`[API] ${context}`, error);
  return errorResponse(500, INTERNAL_SERVER_ERROR_MESSAGE);
}
