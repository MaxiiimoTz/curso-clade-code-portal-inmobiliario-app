import type { Currency, PropertyOperation, PropertyType } from "@/types/property";

/**
 * Contratos de la API REST pública de propiedades (GET /api/properties y /api/properties/{id}).
 * Compartidos por backend y frontend. Las fechas viajan como cadenas ISO 8601.
 */

export type PropertyImage = {
  id: string;
  url: string;
  position: number;
  isMain: boolean;
};

/** Datos de una tarjeta del catálogo (spec §8). */
export type PropertySummary = {
  id: string;
  title: string;
  operation: PropertyOperation;
  propertyType: PropertyType;
  price: number;
  currency: Currency;
  usableAreaSquareMeters: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  commune: string;
  city: string;
  region: string;
  isFeatured: boolean;
  /** Imagen principal; si no hay una marcada, la primera de la galería. */
  mainImage: PropertyImage | null;
  createdAt: string;
};

/** Datos del detalle de una propiedad (spec §12). */
export type PropertyDetail = PropertySummary & {
  description: string;
  totalAreaSquareMeters: number | null;
  parkingSpaces: number | null;
  ageInYears: number | null;
  address: string;
  /** Nombres de las características, en orden alfabético. */
  features: string[];
  /** Galería ordenada por posición. */
  images: PropertyImage[];
  updatedAt: string;
};

export type PaginationMetadata = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type PropertyListResponse = {
  data: PropertySummary[];
  pagination: PaginationMetadata;
};

export type PropertyDetailResponse = {
  data: PropertyDetail;
};

/** Opción de ubicación para los filtros: `slug` va en la URL y `name` se muestra. */
export type PropertyLocationOption = {
  slug: string;
  name: string;
};

/** Ubicaciones con propiedades publicadas, ordenadas alfabéticamente. */
export type PropertyLocations = {
  communes: PropertyLocationOption[];
  cities: PropertyLocationOption[];
  regions: PropertyLocationOption[];
};

export type PropertyLocationsResponse = {
  data: PropertyLocations;
};

/** Formato de error común de la API (plan §14). */
export type ApiErrorResponse = {
  message: string;
  status: number;
};
