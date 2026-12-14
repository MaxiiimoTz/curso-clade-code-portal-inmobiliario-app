/**
 * Tipos de dominio de propiedades compartidos por frontend y backend.
 * Deben coincidir con los enums de prisma/schema.prisma (lo verifica domain-enums.test.ts).
 */

/** Tipo de operación (spec §3). */
export const PROPERTY_OPERATIONS = ["SALE", "RENT"] as const;
export type PropertyOperation = (typeof PROPERTY_OPERATIONS)[number];

/** Tipo de propiedad (spec §3). */
export const PROPERTY_TYPES = ["HOUSE", "APARTMENT", "LAND", "OFFICE", "COMMERCIAL", "OTHER"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

/** Moneda del precio (spec §3). */
export const CURRENCIES = ["USD"] as const;
export type Currency = (typeof CURRENCIES)[number];

function isOneOf<Value extends string>(allowedValues: readonly Value[], value: unknown): value is Value {
  return typeof value === "string" && (allowedValues as readonly string[]).includes(value);
}

export function isPropertyOperation(value: unknown): value is PropertyOperation {
  return isOneOf(PROPERTY_OPERATIONS, value);
}

export function isPropertyType(value: unknown): value is PropertyType {
  return isOneOf(PROPERTY_TYPES, value);
}
