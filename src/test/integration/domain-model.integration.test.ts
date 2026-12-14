import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { createTestPrismaClient, truncateDomainTables } from "@/test/integration/test-database";

const prismaClient = createTestPrismaClient();

const UUID_VERSION_7_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

let uniqueSequence = 0;
function nextUniqueSuffix(): number {
  uniqueSequence += 1;
  return uniqueSequence;
}

function buildPropertyData(overrides: Partial<Prisma.PropertyCreateInput> = {}): Prisma.PropertyCreateInput {
  return {
    title: "Departamento 3D2B en Las Condes",
    description: "Luminoso departamento cerca del metro.",
    operation: "SALE",
    propertyType: "APARTMENT",
    price: "250000.00",
    usableAreaSquareMeters: "95.50",
    totalAreaSquareMeters: "110.00",
    bedrooms: 3,
    bathrooms: 2,
    parkingSpaces: 1,
    ageInYears: 5,
    address: "Av. Apoquindo 3000",
    commune: "Las Condes",
    city: "Santiago",
    region: "Región Metropolitana",
    ...overrides,
  };
}

function createUser(overrides: Partial<Prisma.UserCreateInput> = {}) {
  return prismaClient.user.create({
    data: {
      email: `usuario${nextUniqueSuffix()}@example.com`,
      passwordHash: "hash-de-prueba",
      name: "Usuario de prueba",
      ...overrides,
    },
  });
}

function createProperty(overrides: Partial<Prisma.PropertyCreateInput> = {}) {
  return prismaClient.property.create({ data: buildPropertyData(overrides) });
}

function createImage(propertyId: string, overrides: Partial<Prisma.PropertyImageUncheckedCreateInput> = {}) {
  const suffix = nextUniqueSuffix();
  return prismaClient.propertyImage.create({
    data: {
      propertyId,
      url: `https://res.cloudinary.com/demo/image/upload/propiedad-${suffix}.jpg`,
      publicId: `portal/propiedad-${suffix}`,
      ...overrides,
    },
  });
}

beforeEach(async () => {
  await truncateDomainTables(prismaClient);
});

afterAll(async () => {
  await prismaClient.$disconnect();
});

describe("valores por defecto", () => {
  it("crea usuarios con rol USER, activos y con UUID v7", async () => {
    const user = await createUser();

    expect(user.role).toBe("USER");
    expect(user.isActive).toBe(true);
    expect(user.id).toMatch(UUID_VERSION_7_PATTERN);
    expect(user.createdAt).toBeInstanceOf(Date);
  });

  it("crea propiedades no publicadas, no destacadas y en USD", async () => {
    const property = await createProperty();

    expect(property.isPublished).toBe(false);
    expect(property.isFeatured).toBe(false);
    expect(property.currency).toBe("USD");
    expect(property.price.toString()).toBe("250000");
    expect(property.usableAreaSquareMeters?.toString()).toBe("95.5");
  });

  it("permite omitir campos que no corresponden al tipo de propiedad (terreno)", async () => {
    const land = await createProperty({
      propertyType: "LAND",
      usableAreaSquareMeters: null,
      bedrooms: null,
      bathrooms: null,
      parkingSpaces: null,
      ageInYears: null,
    });

    expect(land.bedrooms).toBeNull();
    expect(land.usableAreaSquareMeters).toBeNull();
  });
});

describe("relaciones", () => {
  it("relaciona propiedad con imágenes, características, favoritos y consultas", async () => {
    const user = await createUser();
    const property = await createProperty();
    const swimmingPool = await prismaClient.feature.create({ data: { name: "Piscina" } });
    const gym = await prismaClient.feature.create({ data: { name: "Gimnasio" } });

    await createImage(property.id, { position: 0, isMain: true });
    await createImage(property.id, { position: 1 });
    await prismaClient.propertyFeature.createMany({
      data: [
        { propertyId: property.id, featureId: swimmingPool.id },
        { propertyId: property.id, featureId: gym.id },
      ],
    });
    await prismaClient.favorite.create({ data: { userId: user.id, propertyId: property.id } });
    await prismaClient.inquiry.create({
      data: {
        propertyId: property.id,
        propertyTitle: property.title,
        userId: user.id,
        name: "Ana",
        email: "ana@example.com",
        message: "¿Sigue disponible?",
      },
    });

    const propertyWithRelations = await prismaClient.property.findUniqueOrThrow({
      where: { id: property.id },
      include: {
        images: { orderBy: { position: "asc" } },
        features: { include: { feature: true } },
        favorites: true,
        inquiries: true,
      },
    });

    expect(propertyWithRelations.images.map((image) => image.isMain)).toEqual([true, false]);
    expect(propertyWithRelations.features.map((propertyFeature) => propertyFeature.feature.name).sort()).toEqual([
      "Gimnasio",
      "Piscina",
    ]);
    expect(propertyWithRelations.favorites).toHaveLength(1);
    expect(propertyWithRelations.inquiries[0]?.userId).toBe(user.id);
  });

  it("una característica puede pertenecer a varias propiedades", async () => {
    const quincho = await prismaClient.feature.create({ data: { name: "Quincho" } });
    const firstProperty = await createProperty();
    const secondProperty = await createProperty({ title: "Casa en Ñuñoa", propertyType: "HOUSE" });

    await prismaClient.propertyFeature.createMany({
      data: [
        { propertyId: firstProperty.id, featureId: quincho.id },
        { propertyId: secondProperty.id, featureId: quincho.id },
      ],
    });

    const featureUsageCount = await prismaClient.propertyFeature.count({ where: { featureId: quincho.id } });
    expect(featureUsageCount).toBe(2);
  });

  it("permite consultas de visitantes sin usuario", async () => {
    const property = await createProperty();

    const inquiry = await prismaClient.inquiry.create({
      data: {
        propertyId: property.id,
        propertyTitle: property.title,
        name: "Visitante",
        email: "visitante@example.com",
        message: "Me interesa",
      },
    });

    expect(inquiry.userId).toBeNull();
    expect(inquiry.phone).toBeNull();
  });
});

describe("restricciones de unicidad", () => {
  it("no permite dos usuarios con el mismo email", async () => {
    await createUser({ email: "repetido@example.com" });

    await expect(createUser({ email: "repetido@example.com" })).rejects.toMatchObject({ code: "P2002" });
  });

  it("no permite el mismo favorito dos veces para un usuario y propiedad", async () => {
    const user = await createUser();
    const property = await createProperty();
    await prismaClient.favorite.create({ data: { userId: user.id, propertyId: property.id } });

    await expect(
      prismaClient.favorite.create({ data: { userId: user.id, propertyId: property.id } }),
    ).rejects.toMatchObject({ code: "P2002" });
  });

  it("permite que distintos usuarios guarden la misma propiedad", async () => {
    const property = await createProperty();
    const firstUser = await createUser();
    const secondUser = await createUser();

    await prismaClient.favorite.createMany({
      data: [
        { userId: firstUser.id, propertyId: property.id },
        { userId: secondUser.id, propertyId: property.id },
      ],
    });

    expect(await prismaClient.favorite.count({ where: { propertyId: property.id } })).toBe(2);
  });

  it("no permite nombres de característica duplicados", async () => {
    await prismaClient.feature.create({ data: { name: "Terraza" } });

    await expect(prismaClient.feature.create({ data: { name: "Terraza" } })).rejects.toMatchObject({
      code: "P2002",
    });
  });

  it("no permite repetir el publicId de Cloudinary", async () => {
    const property = await createProperty();
    await createImage(property.id, { publicId: "portal/imagen-unica" });

    await expect(createImage(property.id, { publicId: "portal/imagen-unica" })).rejects.toMatchObject({
      code: "P2002",
    });
  });

  it("permite solo una imagen principal por propiedad", async () => {
    const property = await createProperty();
    const otherProperty = await createProperty();
    await createImage(property.id, { isMain: true });
    await createImage(property.id, { isMain: false });
    await createImage(otherProperty.id, { isMain: true });

    await expect(createImage(property.id, { isMain: true })).rejects.toMatchObject({ code: "P2002" });
  });
});

describe("restricciones CHECK", () => {
  it("rechaza emails con mayúsculas (deben guardarse normalizados)", async () => {
    await expect(createUser({ email: "Mayusculas@Example.com" })).rejects.toThrow(/users_email_lowercase_check/);
  });

  it("rechaza precios negativos", async () => {
    await expect(createProperty({ price: "-1" })).rejects.toThrow(/properties_price_non_negative_check/);
  });

  it("rechaza superficies cero o negativas y cantidades negativas", async () => {
    await expect(createProperty({ usableAreaSquareMeters: "0" })).rejects.toThrow(
      /properties_usable_area_positive_check/,
    );
    await expect(createProperty({ bedrooms: -1 })).rejects.toThrow(/properties_bedrooms_non_negative_check/);
  });
});

describe("eliminación", () => {
  it("al eliminar una propiedad elimina imágenes, características asociadas y favoritos, y conserva las consultas", async () => {
    const user = await createUser();
    const property = await createProperty();
    const elevator = await prismaClient.feature.create({ data: { name: "Ascensor" } });
    await createImage(property.id, { isMain: true });
    await prismaClient.propertyFeature.create({ data: { propertyId: property.id, featureId: elevator.id } });
    await prismaClient.favorite.create({ data: { userId: user.id, propertyId: property.id } });
    const inquiry = await prismaClient.inquiry.create({
      data: {
        propertyId: property.id,
        propertyTitle: property.title,
        name: "Ana",
        email: "ana@example.com",
        message: "Consulta",
      },
    });

    await prismaClient.property.delete({ where: { id: property.id } });

    expect(await prismaClient.propertyImage.count()).toBe(0);
    expect(await prismaClient.propertyFeature.count()).toBe(0);
    expect(await prismaClient.favorite.count()).toBe(0);
    expect(await prismaClient.feature.count()).toBe(1);

    const preservedInquiry = await prismaClient.inquiry.findUniqueOrThrow({ where: { id: inquiry.id } });
    expect(preservedInquiry.propertyId).toBeNull();
    expect(preservedInquiry.propertyTitle).toBe(property.title);
  });

  it("no permite eliminar una característica en uso", async () => {
    const property = await createProperty();
    const garden = await prismaClient.feature.create({ data: { name: "Jardín" } });
    await prismaClient.propertyFeature.create({ data: { propertyId: property.id, featureId: garden.id } });

    await expect(prismaClient.feature.delete({ where: { id: garden.id } })).rejects.toThrow();
    expect(await prismaClient.feature.count()).toBe(1);
  });

  it("al eliminar un usuario elimina sus favoritos y desvincula sus consultas", async () => {
    const user = await createUser();
    const property = await createProperty();
    await prismaClient.favorite.create({ data: { userId: user.id, propertyId: property.id } });
    const inquiry = await prismaClient.inquiry.create({
      data: {
        propertyId: property.id,
        propertyTitle: property.title,
        userId: user.id,
        name: "Ana",
        email: "ana@example.com",
        message: "Consulta",
      },
    });

    await prismaClient.user.delete({ where: { id: user.id } });

    expect(await prismaClient.favorite.count()).toBe(0);
    const preservedInquiry = await prismaClient.inquiry.findUniqueOrThrow({ where: { id: inquiry.id } });
    expect(preservedInquiry.userId).toBeNull();
  });
});
