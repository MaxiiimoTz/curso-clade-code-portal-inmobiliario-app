import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getDatabaseUrl } from "@/lib/database/database-url";

const TEST_DATABASE_SUFFIX = "_test";

/**
 * URL de la base de datos de pruebas de integración.
 *
 * Usa TEST_DATABASE_URL si está definida; si no, deriva `<base>_test` desde DATABASE_URL.
 * Se niega a devolver una base cuyo nombre no termine en `_test`, para no borrar
 * nunca datos de desarrollo.
 */
export function getTestDatabaseUrl(environment: Record<string, string | undefined>): string {
  const explicitTestUrl = environment.TEST_DATABASE_URL?.trim();
  const testUrl = new URL(explicitTestUrl || getDatabaseUrl(environment));

  if (!explicitTestUrl) {
    const databaseName = testUrl.pathname.replace(/^\//, "");
    testUrl.pathname = `/${databaseName}${TEST_DATABASE_SUFFIX}`;
  }

  const testDatabaseName = testUrl.pathname.replace(/^\//, "");
  if (!testDatabaseName.endsWith(TEST_DATABASE_SUFFIX)) {
    throw new Error(`La base de datos de pruebas debe terminar en "${TEST_DATABASE_SUFFIX}".`);
  }
  return testUrl.toString();
}

export function createTestPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({ connectionString: getTestDatabaseUrl(process.env) });
  return new PrismaClient({ adapter });
}

/** Vacía todas las tablas de dominio (conserva el historial de migraciones). */
export async function truncateDomainTables(prismaClient: PrismaClient): Promise<void> {
  await prismaClient.$executeRawUnsafe(
    'TRUNCATE TABLE "inquiries", "favorites", "property_features", "features", "property_images", "properties", "users" CASCADE',
  );
}
