import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { createPrismaPublicPropertyRepository } from "@/repositories/public-property-repository";
import { createTestPrismaClient, truncateDomainTables } from "@/test/integration/test-database";

const prismaClient = createTestPrismaClient();
const repository = createPrismaPublicPropertyRepository(() => prismaClient);

let imageSequence = 0;

function createProperty(overrides: Partial<Prisma.PropertyCreateInput> = {}) {
  return prismaClient.property.create({
    data: {
      title: "Propiedad de prueba",
      description: "Descripción",
      operation: "SALE",
      propertyType: "HOUSE",
      price: "150000.00",
      address: "Calle 123",
      commune: "Ñuñoa",
      city: "Santiago",
      region: "Región Metropolitana",
      isPublished: true,
      ...overrides,
    },
  });
}

function createImage(propertyId: string, position: number, isMain = false) {
  imageSequence += 1;
  return prismaClient.propertyImage.create({
    data: {
      propertyId,
      position,
      isMain,
      url: `https://res.cloudinary.com/demo/${imageSequence}.jpg`,
      publicId: `portal/imagen-${imageSequence}`,
    },
  });
}

beforeEach(async () => {
  await truncateDomainTables(prismaClient);
});

afterAll(async () => {
  await prismaClient.$disconnect();
});

describe("findPublishedSummaries y countPublished", () => {
  it("devuelve solo propiedades publicadas, de la más reciente a la más antigua", async () => {
    await createProperty({ title: "Antigua", createdAt: new Date("2026-01-01T00:00:00Z") });
    await createProperty({ title: "Reciente", createdAt: new Date("2026-06-01T00:00:00Z") });
    await createProperty({ title: "Borrador", isPublished: false, createdAt: new Date("2026-12-01T00:00:00Z") });

    const properties = await repository.findPublishedSummaries({ filters: {}, skip: 0, take: 10 });

    expect(properties.map((property) => property.title)).toEqual(["Reciente", "Antigua"]);
    expect(await repository.countPublished({})).toBe(2);
  });

  it("pagina con skip y take sin repetir resultados", async () => {
    for (let day = 1; day <= 5; day += 1) {
      await createProperty({ title: `Día ${day}`, createdAt: new Date(`2026-03-0${day}T00:00:00Z`) });
    }

    const firstPage = await repository.findPublishedSummaries({ filters: {}, skip: 0, take: 2 });
    const secondPage = await repository.findPublishedSummaries({ filters: {}, skip: 2, take: 2 });
    const thirdPage = await repository.findPublishedSummaries({ filters: {}, skip: 4, take: 2 });

    expect([...firstPage, ...secondPage, ...thirdPage].map((property) => property.title)).toEqual([
      "Día 5",
      "Día 4",
      "Día 3",
      "Día 2",
      "Día 1",
    ]);
  });

  it("filtra por operación y por destacadas, combinables y siempre entre publicadas", async () => {
    await createProperty({ title: "Venta destacada", operation: "SALE", isFeatured: true });
    await createProperty({ title: "Venta normal", operation: "SALE" });
    await createProperty({ title: "Arriendo destacado", operation: "RENT", isFeatured: true });
    await createProperty({ title: "Borrador destacado", operation: "RENT", isFeatured: true, isPublished: false });

    const titlesFor = async (filters: Parameters<typeof repository.countPublished>[0]) =>
      (await repository.findPublishedSummaries({ filters, skip: 0, take: 10 })).map((property) => property.title).sort();

    expect(await titlesFor({ operation: "SALE" })).toEqual(["Venta destacada", "Venta normal"]);
    expect(await titlesFor({ isFeatured: true })).toEqual(["Arriendo destacado", "Venta destacada"]);
    expect(await titlesFor({ operation: "RENT", isFeatured: true })).toEqual(["Arriendo destacado"]);
    expect(await repository.countPublished({ operation: "RENT" })).toBe(1);
    expect(await repository.countPublished({ isFeatured: false })).toBe(1);
  });

  it("incluye la imagen principal de cada propiedad", async () => {
    const property = await createProperty();
    await createImage(property.id, 0);
    const mainImage = await createImage(property.id, 1, true);

    const [summary] = await repository.findPublishedSummaries({ filters: {}, skip: 0, take: 10 });

    expect(summary?.mainImage?.id).toBe(mainImage.id);
    expect(summary?.price).toBe(150000);
  });
});

describe("findPublishedDetailById", () => {
  it("devuelve el detalle con galería ordenada y características", async () => {
    const property = await createProperty();
    const secondImage = await createImage(property.id, 1);
    const firstImage = await createImage(property.id, 0, true);
    const swimmingPool = await prismaClient.feature.create({ data: { name: "Piscina" } });
    const elevator = await prismaClient.feature.create({ data: { name: "Ascensor" } });
    await prismaClient.propertyFeature.createMany({
      data: [
        { propertyId: property.id, featureId: swimmingPool.id },
        { propertyId: property.id, featureId: elevator.id },
      ],
    });

    const detail = await repository.findPublishedDetailById(property.id);

    expect(detail?.images.map((image) => image.id)).toEqual([firstImage.id, secondImage.id]);
    expect(detail?.mainImage?.id).toBe(firstImage.id);
    expect(detail?.features).toEqual(["Ascensor", "Piscina"]);
    expect(detail?.description).toBe("Descripción");
  });

  it("devuelve null para una propiedad no publicada o inexistente", async () => {
    const draft = await createProperty({ isPublished: false });

    expect(await repository.findPublishedDetailById(draft.id)).toBeNull();
    expect(await repository.findPublishedDetailById("00000000-0000-7000-8000-999999999999")).toBeNull();
  });
});
