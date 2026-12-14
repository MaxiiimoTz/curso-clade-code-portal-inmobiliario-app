import { z } from "zod";
import { isLocationSlug, MAX_LOCATION_SLUG_LENGTH } from "@/lib/location-slug";
import { MAX_FILTER_AREA, MAX_FILTER_PRICE, MAX_FILTER_ROOMS } from "@/lib/property-filters";
import { MAX_SEARCH_LENGTH } from "@/lib/search-text";
import { PROPERTY_OPERATIONS, PROPERTY_TYPES } from "@/types/property";

export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 50;

function nonNegativeNumber(parameterName: string, maximum: number) {
  return z.coerce
    .number({ error: `${parameterName} debe ser un número.` })
    .min(0, `${parameterName} no puede ser negativo.`)
    .max(maximum, `${parameterName} no puede ser mayor que ${maximum}.`);
}

function roomCount(parameterName: string) {
  return z.coerce
    .number({ error: `${parameterName} debe ser un número.` })
    .int(`${parameterName} debe ser un número entero.`)
    .min(0, `${parameterName} no puede ser negativo.`)
    .max(MAX_FILTER_ROOMS, `${parameterName} no puede ser mayor que ${MAX_FILTER_ROOMS}.`);
}

function locationSlug(parameterName: string) {
  return z
    .string()
    .max(MAX_LOCATION_SLUG_LENGTH, `${parameterName} es demasiado largo.`)
    .refine(isLocationSlug, `${parameterName} debe ser un identificador como "las-condes".`);
}

/**
 * Parámetros de consulta de GET /api/properties (plan §9).
 * Los parámetros desconocidos se ignoran (el orden llega en el paso 12).
 */
export const propertyListQuerySchema = z
  .object({
    /** Búsqueda textual en título, descripción, comuna, ciudad y región (spec §9). */
    search: z
      .string()
      .trim()
      .max(MAX_SEARCH_LENGTH, `search no puede tener más de ${MAX_SEARCH_LENGTH} caracteres.`)
      .optional(),
    /** Venta o arriendo. */
    operation: z.enum(PROPERTY_OPERATIONS, { error: "operation debe ser SALE o RENT." }).optional(),
    /** Tipo de propiedad. */
    type: z.enum(PROPERTY_TYPES, { error: `type debe ser uno de: ${PROPERTY_TYPES.join(", ")}.` }).optional(),
    minPrice: nonNegativeNumber("minPrice", MAX_FILTER_PRICE).optional(),
    maxPrice: nonNegativeNumber("maxPrice", MAX_FILTER_PRICE).optional(),
    /** Dormitorios mínimos. */
    bedrooms: roomCount("bedrooms").optional(),
    /** Baños mínimos. */
    bathrooms: roomCount("bathrooms").optional(),
    /** Superficie útil mínima en m². */
    minUsableArea: nonNegativeNumber("minUsableArea", MAX_FILTER_AREA).optional(),
    commune: locationSlug("commune").optional(),
    city: locationSlug("city").optional(),
    region: locationSlug("region").optional(),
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
  })
  .refine(
    (query) => query.minPrice === undefined || query.maxPrice === undefined || query.minPrice <= query.maxPrice,
    { message: "minPrice no puede ser mayor que maxPrice.", path: ["minPrice"] },
  );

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
