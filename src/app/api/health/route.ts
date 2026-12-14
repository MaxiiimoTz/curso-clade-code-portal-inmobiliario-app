import { connection } from "next/server";
import { pingDatabase } from "@/repositories/database-health-repository";
import { getHealthStatus } from "@/services/health-service";

/**
 * GET /api/health — estado de la aplicación y de la conexión con PostgreSQL.
 * 200 si todo responde; 503 si alguna dependencia no está disponible.
 */
export async function GET(): Promise<Response> {
  // Espera una petición real: sin esto, Next intentaría prerenderizar la ruta en el build.
  await connection();

  const healthStatus = await getHealthStatus({ pingDatabase });
  const httpStatus = healthStatus.status === "ok" ? 200 : 503;

  return Response.json(healthStatus, {
    status: httpStatus,
    headers: { "Cache-Control": "no-store" },
  });
}
