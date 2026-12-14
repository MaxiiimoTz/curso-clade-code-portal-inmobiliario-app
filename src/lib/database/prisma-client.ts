import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getDatabaseUrl } from "@/lib/database/database-url";

// En desarrollo la recarga en caliente reevalúa los módulos; se reutiliza una
// única instancia para no abrir un pool de conexiones nuevo en cada cambio.
const globalForPrisma = globalThis as unknown as { prismaClient?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({ connectionString: getDatabaseUrl(process.env) });
  return new PrismaClient({ adapter });
}

/**
 * Devuelve el cliente de Prisma compartido. Se crea de forma diferida para que
 * importar este módulo no requiera `DATABASE_URL` (por ejemplo, durante el build).
 *
 * Solo debe usarse desde la capa de persistencia (`src/repositories`).
 */
export function getPrismaClient(): PrismaClient {
  globalForPrisma.prismaClient ??= createPrismaClient();
  return globalForPrisma.prismaClient;
}
