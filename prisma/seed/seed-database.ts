import type { PrismaClient } from "../../src/generated/prisma/client";
import {
  buildSeedPhotoUrl,
  SEED_FEATURE_NAMES,
  SEED_PROPERTIES,
  type SeedFeatureName,
  type SeedProperty,
} from "./seed-data";

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Prefijo del publicId de las imágenes del seed. Identifica las imágenes externas de
 * demostración (no existen en Cloudinary) para poder reemplazarlas sin tocar las demás.
 */
export const SEED_IMAGE_PUBLIC_ID_PREFIX = "seed/";

export type SeedSummary = {
  featureCount: number;
  propertyCount: number;
  imageCount: number;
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

/** Galería de una propiedad del seed: la primera foto es la principal. */
export function buildSeedPropertyImages(seedProperty: SeedProperty) {
  return seedProperty.photos.map((photoId, position) => ({
    url: buildSeedPhotoUrl(photoId),
    publicId: `${SEED_IMAGE_PUBLIC_ID_PREFIX}${seedProperty.id}/${position}`,
    position,
    isMain: position === 0,
  }));
}

/**
 * Carga los datos de desarrollo. Es idempotente: las características se
 * identifican por nombre y las propiedades por su id fijo, por lo que volver a
 * ejecutarlo actualiza los registros existentes en lugar de duplicarlos.
 * Las imágenes del seed se reemplazan; no elimina datos que no pertenezcan al seed
 * (por ejemplo, imágenes subidas por el administrador).
 */
export async function seedDatabase(prismaClient: PrismaClient, options: SeedOptions = {}): Promise<SeedSummary> {
  const now = options.now ?? new Date();
  const featureIdsByName = await upsertFeatures(prismaClient);

  for (const seedProperty of SEED_PROPERTIES) {
    const propertyColumns = toPropertyColumns(seedProperty, now);
    const propertyFeatures = seedProperty.featureNames.map((featureName) => ({
      feature: { connect: { id: featureIdsByName.get(featureName) } },
    }));

    const propertyImages = buildSeedPropertyImages(seedProperty);

    await prismaClient.property.upsert({
      where: { id: seedProperty.id },
      create: {
        ...propertyColumns,
        features: { create: propertyFeatures },
        images: { create: propertyImages },
      },
      update: {
        ...propertyColumns,
        features: { deleteMany: {}, create: propertyFeatures },
        images: {
          deleteMany: { publicId: { startsWith: SEED_IMAGE_PUBLIC_ID_PREFIX } },
          create: propertyImages,
        },
      },
    });
  }

  const imageCount = SEED_PROPERTIES.reduce((total, seedProperty) => total + seedProperty.photos.length, 0);
  return { featureCount: SEED_FEATURE_NAMES.length, propertyCount: SEED_PROPERTIES.length, imageCount };
}
