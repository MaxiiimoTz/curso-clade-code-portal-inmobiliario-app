import type { PropertyListQuery } from "@/schemas/property-query-schemas";
import type { PropertyOperation } from "@/types/property";
import type { PropertyDetail, PropertyListResponse, PropertySummary } from "@/types/property-api";

/** Filtros del catálogo público (se amplían con búsqueda y demás filtros en pasos posteriores). */
export type PublicPropertyFilters = {
  operation?: PropertyOperation;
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
};

export type PublicPropertyService = {
  listPublishedProperties(query: PropertyListQuery): Promise<PropertyListResponse>;
  getPublishedProperty(propertyId: string): Promise<PropertyDetail | null>;
};

export function toPublicPropertyFilters(query: PropertyListQuery): PublicPropertyFilters {
  const filters: PublicPropertyFilters = {};
  if (query.operation !== undefined) {
    filters.operation = query.operation;
  }
  if (query.featured !== undefined) {
    filters.isFeatured = query.featured;
  }
  return filters;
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
  };
}
