import { z } from "zod";
import { PROPERTY_OPERATIONS } from "@/types/property";

export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 50;

/**
 * Parámetros de consulta de GET /api/properties.
 * Los parámetros desconocidos se ignoran (búsqueda, demás filtros y orden llegan en pasos posteriores).
 */
export const propertyListQuerySchema = z.object({
  /** Venta o arriendo. */
  operation: z.enum(PROPERTY_OPERATIONS, { error: "operation debe ser SALE o RENT." }).optional(),
  /** Solo propiedades destacadas (`true`) o solo no destacadas (`false`). */
  featured: z
    .enum(["true", "false"], { error: "featured debe ser true o false." })
    .transform((value) => value === "true")
    .optional(),
  page: z.coerce
    .number({ error: "page debe ser un número." })
    .int("page debe ser un número entero.")
    .min(1, "page debe ser mayor o igual a 1.")
    .default(1),
  pageSize: z.coerce
    .number({ error: "pageSize debe ser un número." })
    .int("pageSize debe ser un número entero.")
    .min(1, "pageSize debe ser mayor o igual a 1.")
    .max(MAX_PAGE_SIZE, `pageSize no puede ser mayor que ${MAX_PAGE_SIZE}.`)
    .default(DEFAULT_PAGE_SIZE),
});

export type PropertyListQuery = z.infer<typeof propertyListQuerySchema>;

export const propertyIdSchema = z.uuid("El identificador de la propiedad no es válido.");

/** Convierte los parámetros de la URL en un objeto (solo el primer valor de cada clave). */
export function searchParamsToObject(searchParams: URLSearchParams): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of searchParams) {
    values[key] ??= value;
  }
  return values;
}
