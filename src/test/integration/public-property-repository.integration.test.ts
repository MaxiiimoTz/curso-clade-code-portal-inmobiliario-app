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

describe("búsqueda textual", () => {
  const titlesMatching = async (searchTerms: string[], extraFilters: Parameters<typeof repository.countPublished>[0] = {}) =>
    (await repository.findPublishedSummaries({ filters: { ...extraFilters, searchTerms }, skip: 0, take: 50 }))
      .map((property) => property.title)
      .sort();

  beforeEach(async () => {
    await createProperty({ title: "Departamento en Ñuñoa", commune: "Ñuñoa", operation: "SALE" });
    await createProperty({
      title: "Casa familiar",
      description: "Amplio jardín y quincho.",
      commune: "Vitacura",
      operation: "SALE",
    });
    await createProperty({
      title: "Oficina en el centro",
      commune: "Concepción",
      city: "Concepción",
      region: "Región del Biobío",
      operation: "RENT",
    });
    await createProperty({ title: "Borrador en Ñuñoa", commune: "Ñuñoa", isPublished: false });
  });

  it("el trigger guarda el texto normalizado sin tildes ni signos", async () => {
    const [record] = await prismaClient.$queryRaw<{ search_text: string }[]>`
      SELECT search_text FROM properties WHERE title = 'Departamento en Ñuñoa'`;

    expect(record?.search_text).toBe("departamento en nunoa descripcion nunoa santiago region metropolitana");
  });

  it("encuentra coincidencias sin importar tildes ni mayúsculas", async () => {
    expect(await titlesMatching(["nunoa"])).toEqual(["Departamento en Ñuñoa"]);
    expect(await titlesMatching(["concepcion"])).toEqual(["Oficina en el centro"]);
    expect(await titlesMatching(["biobio"])).toEqual(["Oficina en el centro"]);
  });

  it("busca en título, descripción, comuna, ciudad y región", async () => {
    expect(await titlesMatching(["quincho"])).toEqual(["Casa familiar"]);
    expect(await titlesMatching(["metropolitana"])).toEqual(["Casa familiar", "Departamento en Ñuñoa"]);
  });

  it("exige todas las palabras, en cualquier orden", async () => {
    expect(await titlesMatching(["vitacura", "casa"])).toEqual(["Casa familiar"]);
    expect(await titlesMatching(["casa", "nunoa"])).toEqual([]);
  });

  it("se combina con otros filtros y nunca muestra borradores", async () => {
    expect(await titlesMatching(["centro"], { operation: "SALE" })).toEqual([]);
    expect(await titlesMatching(["centro"], { operation: "RENT" })).toEqual(["Oficina en el centro"]);
    expect(await repository.countPublished({ searchTerms: ["borrador"] })).toBe(0);
  });

  it("actualiza el texto de búsqueda cuando cambia la propiedad", async () => {
    const property = await prismaClient.property.findFirstOrThrow({ where: { title: "Casa familiar" } });

    await prismaClient.property.update({ where: { id: property.id }, data: { commune: "Lo Barnechea" } });

    expect(await titlesMatching(["barnechea"])).toEqual(["Casa familiar"]);
    expect(await titlesMatching(["vitacura"])).toEqual([]);
  });
});

describe("filtros combinados", () => {
  const titlesFor = async (filters: Parameters<typeof repository.countPublished>[0]) =>
    (await repository.findPublishedSummaries({ filters, skip: 0, take: 50 })).map((property) => property.title).sort();

  beforeEach(async () => {
    await createProperty({
      title: "Depto Las Condes 3D",
      operation: "SALE",
      propertyType: "APARTMENT",
      price: "395000",
      bedrooms: 3,
      bathrooms: 2,
      usableAreaSquareMeters: "98",
      commune: "Las Condes",
    });
    await createProperty({
      title: "Depto Las Condes 1D",
      operation: "SALE",
      propertyType: "APARTMENT",
      price: "180000",
      bedrooms: 1,
      bathrooms: 1,
      usableAreaSquareMeters: "40",
      commune: "Las Condes",
    });
    await createProperty({
      title: "Casa Ñuñoa arriendo",
      operation: "RENT",
      propertyType: "HOUSE",
      price: "1400",
      bedrooms: 4,
      bathrooms: 3,
      usableAreaSquareMeters: "150",
      commune: "Ñuñoa",
    });
    await createProperty({
      title: "Terreno Concón",
      operation: "SALE",
      propertyType: "LAND",
      price: "210000",
      commune: "Concón",
      city: "Concón",
      region: "Región de Valparaíso",
    });
    await createProperty({ title: "Borrador Las Condes", commune: "Las Condes", bedrooms: 3, isPublished: false });
  });

  it("el trigger calcula los slugs de ubicación", async () => {
    const records = await prismaClient.property.findMany({
      where: { title: "Terreno Concón" },
      select: { communeSlug: true, citySlug: true, regionSlug: true },
    });

    expect(records).toEqual([{ communeSlug: "concon", citySlug: "concon", regionSlug: "region-de-valparaiso" }]);
  });

  it("combina operación, comuna y dormitorios mínimos (ejemplo de la spec)", async () => {
    expect(await titlesFor({ operation: "SALE", communeSlug: "las-condes", minBedrooms: 3 })).toEqual([
      "Depto Las Condes 3D",
    ]);
  });

  it("filtra por tipo, rango de precio, baños y superficie útil mínima", async () => {
    expect(await titlesFor({ propertyType: "APARTMENT" })).toEqual(["Depto Las Condes 1D", "Depto Las Condes 3D"]);
    expect(await titlesFor({ minPrice: 200000, maxPrice: 400000 })).toEqual(["Depto Las Condes 3D", "Terreno Concón"]);
    expect(await titlesFor({ minBathrooms: 2 })).toEqual(["Casa Ñuñoa arriendo", "Depto Las Condes 3D"]);
    expect(await titlesFor({ minUsableArea: 90 })).toEqual(["Casa Ñuñoa arriendo", "Depto Las Condes 3D"]);
  });

  it("filtra por comuna, ciudad y región usando slugs sin tildes", async () => {
    expect(await titlesFor({ communeSlug: "nunoa" })).toEqual(["Casa Ñuñoa arriendo"]);
    expect(await titlesFor({ citySlug: "concon" })).toEqual(["Terreno Concón"]);
    expect(await titlesFor({ regionSlug: "region-metropolitana" })).toEqual([
      "Casa Ñuñoa arriendo",
      "Depto Las Condes 1D",
      "Depto Las Condes 3D",
    ]);
  });

  it("los mínimos excluyen propiedades sin ese dato y nunca muestra borradores", async () => {
    expect(await titlesFor({ minBedrooms: 1 })).not.toContain("Terreno Concón");
    expect(await repository.countPublished({ communeSlug: "las-condes" })).toBe(2);
  });

  it("combina filtros con la búsqueda", async () => {
    expect(await titlesFor({ searchTerms: ["depto"], minPrice: 300000 })).toEqual(["Depto Las Condes 3D"]);
  });

  it("lista las ubicaciones con propiedades publicadas, sin repetir y en orden alfabético", async () => {
    await createProperty({ title: "Solo borrador", commune: "Temuco", city: "Temuco", region: "Región de La Araucanía", isPublished: false });

    const locations = await repository.findPublishedLocations();

    expect(locations.communes).toEqual([
      { slug: "concon", name: "Concón" },
      { slug: "las-condes", name: "Las Condes" },
      { slug: "nunoa", name: "Ñuñoa" },
    ]);
    expect(locations.cities).toEqual([
      { slug: "concon", name: "Concón" },
      { slug: "santiago", name: "Santiago" },
    ]);
    expect(locations.regions.map((region) => region.slug)).toEqual(["region-de-valparaiso", "region-metropolitana"]);
  });
});
