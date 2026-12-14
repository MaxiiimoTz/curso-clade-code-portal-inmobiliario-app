import type { Currency, PropertyOperation, PropertyType } from "@/types/property";

const LOCALE = "es-CL";

export const PROPERTY_OPERATION_LABELS: Record<PropertyOperation, string> = {
  SALE: "Venta",
  RENT: "Arriendo",
};

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  HOUSE: "Casa",
  APARTMENT: "Departamento",
  LAND: "Terreno",
  OFFICE: "Oficina",
  COMMERCIAL: "Local comercial",
  OTHER: "Otro",
};

const currencyFormatters = new Map<Currency, Intl.NumberFormat>();

function getCurrencyFormatter(currency: Currency): Intl.NumberFormat {
  let formatter = currencyFormatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE, { style: "currency", currency, maximumFractionDigits: 0 });
    currencyFormatters.set(currency, formatter);
  }
  return formatter;
}

/** Precio con formato chileno (p. ej. "US$395.000"); los arriendos se muestran por mes. */
export function formatPropertyPrice(price: number, currency: Currency, operation: PropertyOperation): string {
  const formattedPrice = getCurrencyFormatter(currency).format(price);
  return operation === "RENT" ? `${formattedPrice} /mes` : formattedPrice;
}

/** Ubicación breve para tarjetas: comuna y ciudad (solo la comuna si coinciden). */
export function formatShortLocation(commune: string, city: string): string {
  return commune.localeCompare(city, LOCALE, { sensitivity: "base" }) === 0 ? commune : `${commune}, ${city}`;
}
