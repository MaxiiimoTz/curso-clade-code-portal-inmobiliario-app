import "server-only";
import { getPrismaClient } from "@/lib/database/prisma-client";

/** Ejecuta una consulta mínima para comprobar que PostgreSQL responde. */
export async function pingDatabase(): Promise<void> {
  await getPrismaClient().$queryRaw`SELECT 1`;
}
