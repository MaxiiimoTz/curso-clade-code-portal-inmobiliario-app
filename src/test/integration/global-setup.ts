import { execSync } from "node:child_process";
import { config as loadEnvironmentFile } from "dotenv";
import { Client } from "pg";
import { getTestDatabaseUrl } from "./test-database";

async function createDatabaseIfMissing(testDatabaseUrl: string): Promise<void> {
  const maintenanceUrl = new URL(testDatabaseUrl);
  const testDatabaseName = maintenanceUrl.pathname.replace(/^\//, "");
  maintenanceUrl.pathname = "/postgres";
  maintenanceUrl.search = "";

  const maintenanceClient = new Client({ connectionString: maintenanceUrl.toString() });
  await maintenanceClient.connect();
  try {
    const existingDatabase = await maintenanceClient.query("SELECT 1 FROM pg_database WHERE datname = $1", [
      testDatabaseName,
    ]);
    if (existingDatabase.rowCount === 0) {
      const quotedDatabaseName = `"${testDatabaseName.replaceAll('"', '""')}"`;
      await maintenanceClient.query(`CREATE DATABASE ${quotedDatabaseName}`);
    }
  } finally {
    await maintenanceClient.end();
  }
}

/**
 * Prepara la base de datos de pruebas antes de la suite de integración:
 * la crea si no existe y aplica las migraciones pendientes. Los datos se
 * limpian en cada prueba (truncateDomainTables), nunca se elimina la base.
 */
export default async function setupIntegrationDatabase(): Promise<void> {
  loadEnvironmentFile({ quiet: true });
  const testDatabaseUrl = getTestDatabaseUrl(process.env);

  await createDatabaseIfMissing(testDatabaseUrl);
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
  });
}
