import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { SEED_FEATURE_NAMES, SEED_PROPERTIES, seedPropertyId } from "../../../prisma/seed/seed-data";
import { seedDatabase } from "../../../prisma/seed/seed-database";
import { createTestPrismaClient, truncateDomainTables } from "@/test/integration/test-database";

const prismaClient = createTestPrismaClient();
const REFERENCE_DATE = new Date("2026-12-01T12:00:00Z");
const EXPECTED_IMAGE_COUNT = SEED_PROPERTIES.reduce((total, property) => total + property.photos.length, 0);

beforeEach(async () => {
  await truncateDomainTables(prismaClient);
});

afterAll(async () => {
  await prismaClient.$disconnect();
});

describe("seedDatabase", () => {
  it("carga todas las características y propiedades", async () => {
    const summary = await seedDatabase(prismaClient, { now: REFERENCE_DATE });

    expect(summary).toEqual({
      featureCount: SEED_FEATURE_NAMES.length,
      propertyCount: SEED_PROPERTIES.length,
      imageCount: EXPECTED_IMAGE_COUNT,
    });
    expect(await prismaClient.propertyImage.count()).toBe(EXPECTED_IMAGE_COUNT);
    expect(await prismaClient.propertyImage.count({ where: { isMain: true } })).toBe(SEED_PROPERTIES.length);
    expect(await prismaClient.feature.count()).toBe(SEED_FEATURE_NAMES.length);
    expect(await prismaClient.property.count()).toBe(SEED_PROPERTIES.length);
    expect(await prismaClient.property.count({ where: { isPublished: false } })).toBe(
      SEED_PROPERTIES.filter((property) => !property.isPublished).length,
    );
  });

  it("guarda los datos de una propiedad con sus características y fecha de publicación", async () => {
    await seedDatabase(prismaClient, { now: REFERENCE_DATE });

    const property = await prismaClient.property.findUniqueOrThrow({
      where: { id: seedPropertyId(1) },
      include: { features: { include: { feature: true } } },
    });

    expect(property.title).toBe("Departamento 3D2B con vista en Las Condes");
    expect(property.currency).toBe("USD");
    expect(property.price.toString()).toBe("395000");
    expect(property.createdAt.toISOString()).toBe("2026-11-29T12:00:00.000Z");
    expect(property.features.map((propertyFeature) => propertyFeature.feature.name).sort()).toEqual(
      [...SEED_PROPERTIES[0]!.featureNames].sort(),
    );
  });

  it("es idempotente: ejecutarlo dos veces no duplica datos", async () => {
    await seedDatabase(prismaClient, { now: REFERENCE_DATE });
    await seedDatabase(prismaClient, { now: REFERENCE_DATE });

    const expectedPropertyFeatureCount = SEED_PROPERTIES.reduce(
      (total, property) => total + property.featureNames.length,
      0,
    );
    expect(await prismaClient.feature.count()).toBe(SEED_FEATURE_NAMES.length);
    expect(await prismaClient.property.count()).toBe(SEED_PROPERTIES.length);
    expect(await prismaClient.propertyFeature.count()).toBe(expectedPropertyFeatureCount);
    expect(await prismaClient.propertyImage.count()).toBe(EXPECTED_IMAGE_COUNT);
  });

  it("reemplaza las imágenes del seed y conserva las subidas por otros medios", async () => {
    await seedDatabase(prismaClient, { now: REFERENCE_DATE });
    const uploadedImage = await prismaClient.propertyImage.create({
      data: {
        propertyId: seedPropertyId(1),
        url: "https://res.cloudinary.com/demo/image/upload/portal/subida.jpg",
        publicId: "portal/subida",
        position: 10,
      },
    });

    await seedDatabase(prismaClient, { now: REFERENCE_DATE });

    expect(await prismaClient.propertyImage.count()).toBe(EXPECTED_IMAGE_COUNT + 1);
    expect(await prismaClient.propertyImage.findUnique({ where: { id: uploadedImage.id } })).not.toBeNull();
    const mainImage = await prismaClient.propertyImage.findFirstOrThrow({
      where: { propertyId: seedPropertyId(1), isMain: true },
    });
    expect(mainImage.url).toContain("images.unsplash.com");
  });

  it("restaura los datos del seed y conserva registros ajenos al seed", async () => {
    await seedDatabase(prismaClient, { now: REFERENCE_DATE });
    await prismaClient.property.update({ where: { id: seedPropertyId(1) }, data: { title: "Título editado" } });
    const userFeature = await prismaClient.feature.create({ data: { name: "Sala de cine" } });

    await seedDatabase(prismaClient, { now: REFERENCE_DATE });

    const restoredProperty = await prismaClient.property.findUniqueOrThrow({ where: { id: seedPropertyId(1) } });
    expect(restoredProperty.title).toBe(SEED_PROPERTIES[0]!.title);
    expect(await prismaClient.feature.findUnique({ where: { id: userFeature.id } })).not.toBeNull();
  });
});
