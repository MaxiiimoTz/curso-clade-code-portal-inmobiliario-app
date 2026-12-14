import { describe, expect, it } from "vitest";
import { PROPERTY_TYPES } from "../../src/types/property";
import { buildSeedPhotoUrl, SEED_FEATURE_NAMES, SEED_PHOTO_IDS, SEED_PROPERTIES, seedPropertyId } from "./seed-data";
import { buildSeedPropertyImages, SEED_IMAGE_PUBLIC_ID_PREFIX } from "./seed-database";

const UUID_VERSION_7_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const publishedProperties = SEED_PROPERTIES.filter((property) => property.isPublished);

describe("seedPropertyId", () => {
  it("genera UUID v7 válidos y deterministas", () => {
    expect(seedPropertyId(7)).toBe("00000000-0000-7000-8000-000000000007");
    expect(seedPropertyId(7)).toMatch(UUID_VERSION_7_PATTERN);
  });
});

describe("características del seed", () => {
  it("incluye las características de ejemplo de la especificación sin duplicados", () => {
    expect(new Set(SEED_FEATURE_NAMES).size).toBe(SEED_FEATURE_NAMES.length);
    expect(SEED_FEATURE_NAMES).toEqual(
      expect.arrayContaining(["Piscina", "Gimnasio", "Quincho", "Ascensor", "Pet friendly"]),
    );
  });
});

describe("propiedades del seed", () => {
  it("tienen ids únicos", () => {
    const propertyIds = SEED_PROPERTIES.map((property) => property.id);
    expect(new Set(propertyIds).size).toBe(propertyIds.length);
  });

  it("incluyen publicaciones en venta y en arriendo", () => {
    const publishedOperations = new Set(publishedProperties.map((property) => property.operation));
    expect(publishedOperations).toEqual(new Set(["SALE", "RENT"]));
  });

  it("incluyen casas, departamentos, terrenos y oficinas publicados", () => {
    const publishedTypes = new Set(publishedProperties.map((property) => property.propertyType));
    for (const requiredType of ["HOUSE", "APARTMENT", "LAND", "OFFICE"] as const) {
      expect(publishedTypes).toContain(requiredType);
    }
    for (const propertyType of publishedTypes) {
      expect(PROPERTY_TYPES).toContain(propertyType);
    }
  });

  it("cubren distintas comunas, ciudades y regiones", () => {
    expect(new Set(publishedProperties.map((property) => property.commune)).size).toBeGreaterThanOrEqual(10);
    expect(new Set(publishedProperties.map((property) => property.city)).size).toBeGreaterThanOrEqual(5);
    expect(new Set(publishedProperties.map((property) => property.region)).size).toBeGreaterThanOrEqual(5);
  });

  it("tienen una variedad realista de precios por operación", () => {
    const salePrices = publishedProperties.filter((property) => property.operation === "SALE").map((p) => p.price);
    const rentPrices = publishedProperties.filter((property) => property.operation === "RENT").map((p) => p.price);

    expect(Math.min(...salePrices)).toBeGreaterThanOrEqual(50_000);
    expect(Math.max(...salePrices)).toBeGreaterThan(Math.min(...salePrices) * 5);
    expect(Math.max(...rentPrices)).toBeLessThan(10_000);
    expect(new Set(rentPrices).size).toBe(rentPrices.length);
  });

  it("incluyen destacadas solo entre las publicadas y algunos borradores", () => {
    const featuredProperties = SEED_PROPERTIES.filter((property) => property.isFeatured);
    expect(featuredProperties.length).toBeGreaterThanOrEqual(4);
    expect(featuredProperties.every((property) => property.isPublished)).toBe(true);
    expect(SEED_PROPERTIES.some((property) => !property.isPublished)).toBe(true);
  });

  it("usan solo características definidas y sin repetir dentro de una propiedad", () => {
    for (const property of SEED_PROPERTIES) {
      expect(new Set(property.featureNames).size).toBe(property.featureNames.length);
      for (const featureName of property.featureNames) {
        expect(SEED_FEATURE_NAMES).toContain(featureName);
      }
    }
  });

  it("respetan las restricciones de la base de datos", () => {
    const optionalCounts = (property: (typeof SEED_PROPERTIES)[number]) => [
      property.bedrooms,
      property.bathrooms,
      property.parkingSpaces,
      property.ageInYears,
    ];

    for (const property of SEED_PROPERTIES) {
      expect(property.price).toBeGreaterThan(0);
      expect(property.title.length).toBeLessThanOrEqual(200);
      expect(property.listedDaysAgo).toBeGreaterThanOrEqual(0);
      for (const area of [property.usableAreaSquareMeters, property.totalAreaSquareMeters]) {
        if (area !== null) {
          expect(area).toBeGreaterThan(0);
        }
      }
      for (const count of optionalCounts(property)) {
        if (count !== null) {
          expect(count).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it("todas tienen al menos una foto, sin repetir fotos dentro de una propiedad", () => {
    const knownPhotoIds = Object.values(SEED_PHOTO_IDS) as string[];
    for (const property of SEED_PROPERTIES) {
      expect(property.photos.length).toBeGreaterThanOrEqual(1);
      expect(new Set(property.photos).size).toBe(property.photos.length);
      for (const photoId of property.photos) {
        expect(knownPhotoIds).toContain(photoId);
      }
    }
  });

  it("los terrenos no declaran dormitorios, baños ni superficie útil", () => {
    const lands = SEED_PROPERTIES.filter((property) => property.propertyType === "LAND");
    expect(lands.length).toBeGreaterThan(0);
    for (const land of lands) {
      expect(land.bedrooms).toBeNull();
      expect(land.bathrooms).toBeNull();
      expect(land.usableAreaSquareMeters).toBeNull();
      expect(land.totalAreaSquareMeters).not.toBeNull();
    }
  });
});

describe("imágenes del seed", () => {
  it("construye URLs de Unsplash con recorte para la web", () => {
    expect(buildSeedPhotoUrl(SEED_PHOTO_IDS.warehouse)).toBe(
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1600&q=80",
    );
  });

  it("arma la galería en orden con la primera foto como principal", () => {
    const firstProperty = SEED_PROPERTIES[0]!;
    const images = buildSeedPropertyImages(firstProperty);

    expect(images.map((image) => image.position)).toEqual(firstProperty.photos.map((_, index) => index));
    expect(images.filter((image) => image.isMain)).toEqual([images[0]]);
    expect(images[0]?.url).toBe(buildSeedPhotoUrl(firstProperty.photos[0]!));
  });

  it("usa publicIds únicos con el prefijo del seed", () => {
    const publicIds = SEED_PROPERTIES.flatMap((property) => buildSeedPropertyImages(property)).map(
      (image) => image.publicId,
    );

    expect(new Set(publicIds).size).toBe(publicIds.length);
    expect(publicIds.every((publicId) => publicId.startsWith(SEED_IMAGE_PUBLIC_ID_PREFIX))).toBe(true);
  });
});
