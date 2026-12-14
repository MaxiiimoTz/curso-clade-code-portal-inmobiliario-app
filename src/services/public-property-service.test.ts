import { describe, expect, it, vi } from "vitest";
import {
  createPublicPropertyService,
  toPublicPropertyFilters,
  type PublicPropertyRepository,
} from "@/services/public-property-service";
import type { PropertyDetail, PropertySummary } from "@/types/property-api";

function buildSummary(id: string): PropertySummary {
  return {
    id,
    title: `Propiedad ${id}`,
    operation: "SALE",
    propertyType: "HOUSE",
    price: 100_000,
    currency: "USD",
    usableAreaSquareMeters: 100,
    bedrooms: 3,
    bathrooms: 2,
    commune: "Ñuñoa",
    city: "Santiago",
    region: "Región Metropolitana",
    isFeatured: false,
    mainImage: null,
    createdAt: "2026-12-01T00:00:00.000Z",
  };
}

function createFakeRepository(overrides: Partial<PublicPropertyRepository> = {}): PublicPropertyRepository {
  return {
    findPublishedSummaries: vi.fn().mockResolvedValue([]),
    countPublished: vi.fn().mockResolvedValue(0),
    findPublishedDetailById: vi.fn().mockResolvedValue(null),
    ...overrides,
  };
}

describe("listPublishedProperties", () => {
  it("calcula el desplazamiento según la página y devuelve la metadata de paginación", async () => {
    const properties = [buildSummary("a"), buildSummary("b")];
    const repository = createFakeRepository({
      findPublishedSummaries: vi.fn().mockResolvedValue(properties),
      countPublished: vi.fn().mockResolvedValue(25),
    });

    const result = await createPublicPropertyService(repository).listPublishedProperties({ page: 3, pageSize: 10 });

    expect(repository.findPublishedSummaries).toHaveBeenCalledWith({ filters: {}, skip: 20, take: 10 });
    expect(repository.countPublished).toHaveBeenCalledWith({});
    expect(result).toEqual({
      data: properties,
      pagination: { page: 3, pageSize: 10, totalItems: 25, totalPages: 3 },
    });
  });

  it("devuelve cero páginas cuando no hay propiedades publicadas", async () => {
    const result = await createPublicPropertyService(createFakeRepository()).listPublishedProperties({
      page: 1,
      pageSize: 12,
    });

    expect(result).toEqual({ data: [], pagination: { page: 1, pageSize: 12, totalItems: 0, totalPages: 0 } });
  });

  it("aplica los filtros de operación y destacadas al listado y al conteo", async () => {
    const repository = createFakeRepository();

    await createPublicPropertyService(repository).listPublishedProperties({
      page: 1,
      pageSize: 6,
      operation: "RENT",
      featured: true,
    });

    const expectedFilters = { operation: "RENT", isFeatured: true };
    expect(repository.findPublishedSummaries).toHaveBeenCalledWith({ filters: expectedFilters, skip: 0, take: 6 });
    expect(repository.countPublished).toHaveBeenCalledWith(expectedFilters);
  });
});

describe("toPublicPropertyFilters", () => {
  it("omite los filtros no indicados", () => {
    expect(toPublicPropertyFilters({ page: 1, pageSize: 12 })).toEqual({});
  });

  it("conserva featured=false como filtro explícito", () => {
    expect(toPublicPropertyFilters({ page: 1, pageSize: 12, featured: false })).toEqual({ isFeatured: false });
  });
});

describe("getPublishedProperty", () => {
  it("devuelve el detalle de la propiedad publicada", async () => {
    const detail = { ...buildSummary("a") } as PropertyDetail;
    const repository = createFakeRepository({ findPublishedDetailById: vi.fn().mockResolvedValue(detail) });

    await expect(createPublicPropertyService(repository).getPublishedProperty("a")).resolves.toBe(detail);
    expect(repository.findPublishedDetailById).toHaveBeenCalledWith("a");
  });

  it("devuelve null si la propiedad no existe o no está publicada", async () => {
    await expect(
      createPublicPropertyService(createFakeRepository()).getPublishedProperty("inexistente"),
    ).resolves.toBeNull();
  });
});
