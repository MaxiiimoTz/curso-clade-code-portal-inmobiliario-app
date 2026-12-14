import "server-only";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { getPrismaClient } from "@/lib/database/prisma-client";
import {
  propertyDetailSelect,
  propertySummarySelect,
  toPropertyDetail,
  toPropertySummary,
} from "@/repositories/property-mappers";
import type { PublicPropertyFilters, PublicPropertyRepository } from "@/services/public-property-service";
import type { PropertyLocationOption } from "@/types/property-api";

/** Más recientes primero; el id desempata para que la paginación sea estable. */
const NEWEST_FIRST_ORDER = [{ createdAt: "desc" as const }, { id: "desc" as const }];

const PUBLISHED_PROPERTY_CONDITION = { isPublished: true } as const;

function buildRangeCondition(minimum: number | undefined, maximum: number | undefined) {
  if (minimum === undefined && maximum === undefined) {
    return undefined;
  }
  return {
    ...(minimum !== undefined && { gte: minimum }),
    ...(maximum !== undefined && { lte: maximum }),
  };
}

/**
 * Condición de consulta del catálogo público. Siempre exige `isPublished`:
 * solo las propiedades publicadas son visibles públicamente (spec §8).
 * Todos los filtros se combinan con AND (spec §10).
 */
export function buildPublishedPropertyWhere(filters: PublicPropertyFilters): Prisma.PropertyWhereInput {
  const priceRange = buildRangeCondition(filters.minPrice, filters.maxPrice);
  return {
    ...PUBLISHED_PROPERTY_CONDITION,
    ...(filters.operation !== undefined && { operation: filters.operation }),
    ...(filters.propertyType !== undefined && { propertyType: filters.propertyType }),
    ...(priceRange && { price: priceRange }),
    ...(filters.minBedrooms !== undefined && { bedrooms: { gte: filters.minBedrooms } }),
    ...(filters.minBathrooms !== undefined && { bathrooms: { gte: filters.minBathrooms } }),
    ...(filters.minUsableArea !== undefined && { usableAreaSquareMeters: { gte: filters.minUsableArea } }),
    // Los slugs los calcula un trigger de PostgreSQL a partir de comuna, ciudad y región.
    ...(filters.communeSlug !== undefined && { communeSlug: filters.communeSlug }),
    ...(filters.citySlug !== undefined && { citySlug: filters.citySlug }),
    ...(filters.regionSlug !== undefined && { regionSlug: filters.regionSlug }),
    ...(filters.isFeatured !== undefined && { isFeatured: filters.isFeatured }),
    // Cada palabra debe aparecer en el texto normalizado (columna mantenida por un trigger).
    ...(filters.searchTerms?.length && {
      AND: filters.searchTerms.map((searchTerm) => ({ searchText: { contains: searchTerm } })),
    }),
  };
}

function toSortedLocationOptions(records: { slug: string; name: string }[]): PropertyLocationOption[] {
  return records
    .filter((record) => record.slug !== "")
    .map((record) => ({ slug: record.slug, name: record.name }))
    .sort((firstOption, secondOption) => firstOption.name.localeCompare(secondOption.name, "es"));
}

export function createPrismaPublicPropertyRepository(
  getClient: () => PrismaClient = getPrismaClient,
): PublicPropertyRepository {
  return {
    async findPublishedSummaries({ filters, skip, take }) {
      const propertyRecords = await getClient().property.findMany({
        where: buildPublishedPropertyWhere(filters),
        orderBy: NEWEST_FIRST_ORDER,
        skip,
        take,
        select: propertySummarySelect,
      });
      return propertyRecords.map(toPropertySummary);
    },

    async countPublished(filters) {
      return getClient().property.count({ where: buildPublishedPropertyWhere(filters) });
    },

    async findPublishedDetailById(propertyId) {
      const propertyRecord = await getClient().property.findFirst({
        where: { id: propertyId, ...PUBLISHED_PROPERTY_CONDITION },
        select: propertyDetailSelect,
      });
      return propertyRecord ? toPropertyDetail(propertyRecord) : null;
    },

    async findPublishedLocations() {
      const client = getClient();
      const [communes, cities, regions] = await Promise.all([
        client.property.findMany({
          where: PUBLISHED_PROPERTY_CONDITION,
          distinct: ["communeSlug"],
          select: { communeSlug: true, commune: true },
        }),
        client.property.findMany({
          where: PUBLISHED_PROPERTY_CONDITION,
          distinct: ["citySlug"],
          select: { citySlug: true, city: true },
        }),
        client.property.findMany({
          where: PUBLISHED_PROPERTY_CONDITION,
          distinct: ["regionSlug"],
          select: { regionSlug: true, region: true },
        }),
      ]);

      return {
        communes: toSortedLocationOptions(communes.map(({ communeSlug, commune }) => ({ slug: communeSlug, name: commune }))),
        cities: toSortedLocationOptions(cities.map(({ citySlug, city }) => ({ slug: citySlug, name: city }))),
        regions: toSortedLocationOptions(regions.map(({ regionSlug, region }) => ({ slug: regionSlug, name: region }))),
      };
    },
  };
}
