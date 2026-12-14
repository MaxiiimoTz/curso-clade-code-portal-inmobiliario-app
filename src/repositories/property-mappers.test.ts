import { describe, expect, it } from "vitest";
import { Prisma } from "@/generated/prisma/client";
import {
  toPropertyDetail,
  toPropertySummary,
  type PropertyDetailRecord,
  type PropertySummaryRecord,
} from "@/repositories/property-mappers";

const CREATED_AT = new Date("2026-12-01T10:00:00.000Z");
const UPDATED_AT = new Date("2026-12-05T15:30:00.000Z");

function buildImage(overrides: Partial<PropertySummaryRecord["images"][number]> = {}) {
  return { id: "imagen-1", url: "https://res.cloudinary.com/demo/1.jpg", position: 0, isMain: false, ...overrides };
}

function buildSummaryRecord(overrides: Partial<PropertySummaryRecord> = {}): PropertySummaryRecord {
  return {
    id: "00000000-0000-7000-8000-000000000001",
    title: "Departamento en Providencia",
    operation: "SALE",
    propertyType: "APARTMENT",
    price: new Prisma.Decimal("285000.50"),
    currency: "USD",
    usableAreaSquareMeters: new Prisma.Decimal("68.25"),
    bedrooms: 2,
    bathrooms: 2,
    commune: "Providencia",
    city: "Santiago",
    region: "Región Metropolitana",
    isFeatured: true,
    createdAt: CREATED_AT,
    images: [],
    ...overrides,
  };
}

function buildDetailRecord(overrides: Partial<PropertyDetailRecord> = {}): PropertyDetailRecord {
  return {
    ...buildSummaryRecord(),
    description: "Departamento luminoso.",
    totalAreaSquareMeters: new Prisma.Decimal("75"),
    parkingSpaces: 1,
    ageInYears: 10,
    address: "Av. Providencia 2133",
    updatedAt: UPDATED_AT,
    features: [],
    ...overrides,
  };
}

describe("toPropertySummary", () => {
  it("convierte decimales a números y fechas a ISO 8601", () => {
    const summary = toPropertySummary(buildSummaryRecord());

    expect(summary.price).toBe(285000.5);
    expect(summary.usableAreaSquareMeters).toBe(68.25);
    expect(summary.createdAt).toBe("2026-12-01T10:00:00.000Z");
    expect(summary).not.toHaveProperty("images");
  });

  it("mantiene en null los campos opcionales ausentes", () => {
    const summary = toPropertySummary(
      buildSummaryRecord({ usableAreaSquareMeters: null, bedrooms: null, bathrooms: null }),
    );

    expect(summary.usableAreaSquareMeters).toBeNull();
    expect(summary.bedrooms).toBeNull();
    expect(summary.bathrooms).toBeNull();
  });

  it("usa como imagen principal la marcada como principal", () => {
    const summary = toPropertySummary(
      buildSummaryRecord({
        images: [buildImage({ id: "primera", position: 0 }), buildImage({ id: "principal", position: 1, isMain: true })],
      }),
    );

    expect(summary.mainImage?.id).toBe("principal");
  });

  it("si no hay imagen principal usa la primera, y null si no hay imágenes", () => {
    expect(toPropertySummary(buildSummaryRecord({ images: [buildImage({ id: "primera" })] })).mainImage?.id).toBe(
      "primera",
    );
    expect(toPropertySummary(buildSummaryRecord({ images: [] })).mainImage).toBeNull();
  });
});

describe("toPropertyDetail", () => {
  it("incluye los datos completos, la galería y las características ordenadas", () => {
    const detail = toPropertyDetail(
      buildDetailRecord({
        images: [
          buildImage({ id: "a", position: 0, isMain: true }),
          buildImage({ id: "b", position: 1 }),
        ],
        features: [
          { feature: { name: "Terraza" } },
          { feature: { name: "Ascensor" } },
          { feature: { name: "Ñandú room" } },
          { feature: { name: "Piscina" } },
        ],
      }),
    );

    expect(detail.totalAreaSquareMeters).toBe(75);
    expect(detail.address).toBe("Av. Providencia 2133");
    expect(detail.updatedAt).toBe("2026-12-05T15:30:00.000Z");
    expect(detail.images.map((image) => image.id)).toEqual(["a", "b"]);
    expect(detail.mainImage?.id).toBe("a");
    expect(detail.features).toEqual(["Ascensor", "Ñandú room", "Piscina", "Terraza"]);
  });
});
