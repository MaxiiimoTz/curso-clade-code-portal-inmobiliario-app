import type { Prisma } from "@/generated/prisma/client";
import type { PropertyDetail, PropertyImage, PropertySummary } from "@/types/property-api";

/**
 * Selección de columnas y conversión de registros de Prisma a los contratos de la API.
 * Funciones puras: no acceden a la base de datos.
 */

const propertyImageSelect = {
  id: true,
  url: true,
  position: true,
  isMain: true,
} satisfies Prisma.PropertyImageSelect;

/** Orden de la galería: por posición (desempate por id para un orden estable). */
export const PROPERTY_IMAGE_GALLERY_ORDER = [
  { position: "asc" },
  { id: "asc" },
] satisfies Prisma.PropertyImageOrderByWithRelationInput[];

/** Orden para elegir la imagen principal: la marcada como principal y, si no hay, la primera. */
const PROPERTY_IMAGE_MAIN_FIRST_ORDER = [
  { isMain: "desc" },
  ...PROPERTY_IMAGE_GALLERY_ORDER,
] satisfies Prisma.PropertyImageOrderByWithRelationInput[];

export const propertySummarySelect = {
  id: true,
  title: true,
  operation: true,
  propertyType: true,
  price: true,
  currency: true,
  usableAreaSquareMeters: true,
  bedrooms: true,
  bathrooms: true,
  commune: true,
  city: true,
  region: true,
  isFeatured: true,
  createdAt: true,
  images: { select: propertyImageSelect, orderBy: PROPERTY_IMAGE_MAIN_FIRST_ORDER, take: 1 },
} satisfies Prisma.PropertySelect;

export const propertyDetailSelect = {
  ...propertySummarySelect,
  description: true,
  totalAreaSquareMeters: true,
  parkingSpaces: true,
  ageInYears: true,
  address: true,
  updatedAt: true,
  images: { select: propertyImageSelect, orderBy: PROPERTY_IMAGE_GALLERY_ORDER },
  features: { select: { feature: { select: { name: true } } } },
} satisfies Prisma.PropertySelect;

export type PropertySummaryRecord = Prisma.PropertyGetPayload<{ select: typeof propertySummarySelect }>;
export type PropertyDetailRecord = Prisma.PropertyGetPayload<{ select: typeof propertyDetailSelect }>;
type PropertyImageRecord = Prisma.PropertyImageGetPayload<{ select: typeof propertyImageSelect }>;

function decimalToNumber(value: Prisma.Decimal): number;
function decimalToNumber(value: Prisma.Decimal | null): number | null;
function decimalToNumber(value: Prisma.Decimal | null): number | null {
  return value === null ? null : value.toNumber();
}

function toPropertyImage(imageRecord: PropertyImageRecord): PropertyImage {
  return {
    id: imageRecord.id,
    url: imageRecord.url,
    position: imageRecord.position,
    isMain: imageRecord.isMain,
  };
}

function selectMainImage(images: readonly PropertyImageRecord[]): PropertyImage | null {
  const mainImage = images.find((image) => image.isMain) ?? images[0];
  return mainImage ? toPropertyImage(mainImage) : null;
}

export function toPropertySummary(propertyRecord: PropertySummaryRecord): PropertySummary {
  return {
    id: propertyRecord.id,
    title: propertyRecord.title,
    operation: propertyRecord.operation,
    propertyType: propertyRecord.propertyType,
    price: decimalToNumber(propertyRecord.price),
    currency: propertyRecord.currency,
    usableAreaSquareMeters: decimalToNumber(propertyRecord.usableAreaSquareMeters),
    bedrooms: propertyRecord.bedrooms,
    bathrooms: propertyRecord.bathrooms,
    commune: propertyRecord.commune,
    city: propertyRecord.city,
    region: propertyRecord.region,
    isFeatured: propertyRecord.isFeatured,
    mainImage: selectMainImage(propertyRecord.images),
    createdAt: propertyRecord.createdAt.toISOString(),
  };
}

export function toPropertyDetail(propertyRecord: PropertyDetailRecord): PropertyDetail {
  return {
    ...toPropertySummary(propertyRecord),
    description: propertyRecord.description,
    totalAreaSquareMeters: decimalToNumber(propertyRecord.totalAreaSquareMeters),
    parkingSpaces: propertyRecord.parkingSpaces,
    ageInYears: propertyRecord.ageInYears,
    address: propertyRecord.address,
    features: propertyRecord.features
      .map((propertyFeature) => propertyFeature.feature.name)
      .sort((firstName, secondName) => firstName.localeCompare(secondName, "es")),
    images: propertyRecord.images.map(toPropertyImage),
    updatedAt: propertyRecord.updatedAt.toISOString(),
  };
}
