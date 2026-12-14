import type { PropertyFilters } from "@/lib/property-filters";
import { toSearchTerms } from "@/lib/search-text";
import type { PropertyListQuery } from "@/schemas/property-query-schemas";
import type {
  PropertyDetail,
  PropertyListResponse,
  PropertyLocations,
  PropertySummary,
} from "@/types/property-api";

/** Filtros del catálogo público: búsqueda (spec §9), filtros (spec §10) y destacadas. */
export type PublicPropertyFilters = PropertyFilters & {
  /** Palabras normalizadas que deben aparecer todas en la propiedad. */
  searchTerms?: string[];
  isFeatured?: boolean;
};

/**
 * Acceso a datos que necesita el servicio. Solo expone propiedades publicadas:
 * la regla de visibilidad pública vive en la persistencia y el servicio no puede saltársela.
 */
export type PublicPropertyRepository = {
  findPublishedSummaries(options: {
    filters: PublicPropertyFilters;
    skip: number;
    take: number;
  }): Promise<PropertySummary[]>;
  countPublished(filters: PublicPropertyFilters): Promise<number>;
  findPublishedDetailById(propertyId: string): Promise<PropertyDetail | null>;
  /** Comunas, ciudades y regiones que tienen al menos una propiedad publicada. */
  findPublishedLocations(): Promise<PropertyLocations>;
};

export type PublicPropertyService = {
  listPublishedProperties(query: PropertyListQuery): Promise<PropertyListResponse>;
  getPublishedProperty(propertyId: string): Promise<PropertyDetail | null>;
  getPublishedLocations(): Promise<PropertyLocations>;
};

/** Traduce los parámetros validados de la API a filtros de dominio. */
export function toPublicPropertyFilters(query: PropertyListQuery): PublicPropertyFilters {
  const searchTerms = query.search ? toSearchTerms(query.search) : [];
  return {
    ...(searchTerms.length > 0 && { searchTerms }),
    ...(query.operation !== undefined && { operation: query.operation }),
    ...(query.type !== undefined && { propertyType: query.type }),
    ...(query.minPrice !== undefined && { minPrice: query.minPrice }),
    ...(query.maxPrice !== undefined && { maxPrice: query.maxPrice }),
    // Un mínimo de 0 equivale a "cualquiera" (no excluye propiedades sin ese dato, como terrenos).
    ...(query.bedrooms ? { minBedrooms: query.bedrooms } : {}),
    ...(query.bathrooms ? { minBathrooms: query.bathrooms } : {}),
    ...(query.minUsableArea ? { minUsableArea: query.minUsableArea } : {}),
    ...(query.commune !== undefined && { communeSlug: query.commune }),
    ...(query.city !== undefined && { citySlug: query.city }),
    ...(query.region !== undefined && { regionSlug: query.region }),
    ...(query.featured !== undefined && { isFeatured: query.featured }),
  };
}

export function createPublicPropertyService(repository: PublicPropertyRepository): PublicPropertyService {
  return {
    async listPublishedProperties(query) {
      const { page, pageSize } = query;
      const filters = toPublicPropertyFilters(query);
      const [properties, totalItems] = await Promise.all([
        repository.findPublishedSummaries({ filters, skip: (page - 1) * pageSize, take: pageSize }),
        repository.countPublished(filters),
      ]);

      return {
        data: properties,
        pagination: {
          page,
          pageSize,
          totalItems,
          totalPages: Math.ceil(totalItems / pageSize),
        },
      };
    },

    async getPublishedProperty(propertyId) {
      return repository.findPublishedDetailById(propertyId);
    },

    async getPublishedLocations() {
      return repository.findPublishedLocations();
    },
  };
}
