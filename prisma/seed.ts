/**
 * Seed de desarrollo. Ejecutar con `npm run db:seed` (equivale a `prisma db seed`).
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { getDatabaseUrl } from "../src/lib/database/database-url";
import { seedDatabase } from "./seed/seed-database";

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("El seed contiene datos de demostración y no debe ejecutarse en producción.");
  }

  const prismaClient = new PrismaClient({
    adapter: new PrismaPg({ connectionString: getDatabaseUrl(process.env) }),
  });

  try {
    const summary = await seedDatabase(prismaClient);
    console.log(
      `Seed completado: ${summary.featureCount} características, ${summary.propertyCount} propiedades y ${summary.imageCount} imágenes.`,
    );
  } finally {
    await prismaClient.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Error al ejecutar el seed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
