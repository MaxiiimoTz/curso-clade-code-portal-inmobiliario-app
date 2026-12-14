import type { PrismaClient } from "../../src/generated/prisma/client";
import { SEED_FEATURE_NAMES, SEED_PROPERTIES, type SeedFeatureName, type SeedProperty } from "./seed-data";

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export type SeedSummary = {
  featureCount: number;
  propertyCount: number;
};

type SeedOptions = {
  /** Fecha de referencia para calcular `createdAt` (inyectable en pruebas). */
  now?: Date;
};

async function upsertFeatures(prismaClient: PrismaClient): Promise<Map<SeedFeatureName, string>> {
  const featureIdsByName = new Map<SeedFeatureName, string>();
  for (const featureName of SEED_FEATURE_NAMES) {
    const feature = await prismaClient.feature.upsert({
      where: { name: featureName },
      create: { name: featureName },
      update: {},
    });
    featureIdsByName.set(featureName, feature.id);
  }
  return featureIdsByName;
}

function toPropertyColumns(seedProperty: SeedProperty, now: Date) {
  return {
    id: seedProperty.id,
    title: seedProperty.title,
    description: seedProperty.description,
    operation: seedProperty.operation,
    propertyType: seedProperty.propertyType,
    price: seedProperty.price,
    currency: "USD" as const,
    usableAreaSquareMeters: seedProperty.usableAreaSquareMeters,
    totalAreaSquareMeters: seedProperty.totalAreaSquareMeters,
    bedrooms: seedProperty.bedrooms,
    bathrooms: seedProperty.bathrooms,
    parkingSpaces: seedProperty.parkingSpaces,
    ageInYears: seedProperty.ageInYears,
    address: seedProperty.address,
    commune: seedProperty.commune,
    city: seedProperty.city,
    region: seedProperty.region,
    isPublished: seedProperty.isPublished,
    isFeatured: seedProperty.isFeatured,
    createdAt: new Date(now.getTime() - seedProperty.listedDaysAgo * MILLISECONDS_PER_DAY),
  };
}

/**
 * Carga los datos de desarrollo. Es idempotente: las características se
 * identifican por nombre y las propiedades por su id fijo, por lo que volver a
 * ejecutarlo actualiza los registros existentes en lugar de duplicarlos.
 * No elimina datos que no pertenezcan al seed.
 */
export async function seedDatabase(prismaClient: PrismaClient, options: SeedOptions = {}): Promise<SeedSummary> {
  const now = options.now ?? new Date();
  const featureIdsByName = await upsertFeatures(prismaClient);

  for (const seedProperty of SEED_PROPERTIES) {
    const propertyColumns = toPropertyColumns(seedProperty, now);
    const propertyFeatures = seedProperty.featureNames.map((featureName) => ({
      feature: { connect: { id: featureIdsByName.get(featureName) } },
    }));

    await prismaClient.property.upsert({
      where: { id: seedProperty.id },
      create: { ...propertyColumns, features: { create: propertyFeatures } },
      update: { ...propertyColumns, features: { deleteMany: {}, create: propertyFeatures } },
    });
  }

  return { featureCount: SEED_FEATURE_NAMES.length, propertyCount: SEED_PROPERTIES.length };
}
