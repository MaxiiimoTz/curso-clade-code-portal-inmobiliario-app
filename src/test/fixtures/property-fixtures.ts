import type { PropertyListResponse, PropertySummary } from "@/types/property-api";

export function buildPropertySummary(overrides: Partial<PropertySummary> = {}): PropertySummary {
  return {
    id: "00000000-0000-7000-8000-000000000001",
    title: "Departamento 3D2B con vista en Las Condes",
    operation: "SALE",
    propertyType: "APARTMENT",
    price: 395_000,
    currency: "USD",
    usableAreaSquareMeters: 98,
    bedrooms: 3,
    bathrooms: 2,
    commune: "Las Condes",
    city: "Santiago",
    region: "Región Metropolitana",
    isFeatured: true,
    mainImage: null,
    createdAt: "2026-12-12T00:00:00.000Z",
    ...overrides,
  };
}

export function buildPropertyListResponse(properties: PropertySummary[]): PropertyListResponse {
  return {
    data: properties,
    pagination: { page: 1, pageSize: 12, totalItems: properties.length, totalPages: properties.length ? 1 : 0 },
  };
}
