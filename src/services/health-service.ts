export type DependencyStatus = "up" | "down";

export type HealthStatus = {
  status: "ok" | "error";
  database: DependencyStatus;
};

type HealthServiceDependencies = {
  pingDatabase: () => Promise<void>;
  logError?: (message: string, error: unknown) => void;
};

/**
 * Comprueba el estado de las dependencias de la aplicación.
 * Los detalles del error se registran en el servidor y nunca se devuelven al cliente.
 */
export async function getHealthStatus({
  pingDatabase,
  logError = console.error,
}: HealthServiceDependencies): Promise<HealthStatus> {
  try {
    await pingDatabase();
    return { status: "ok", database: "up" };
  } catch (error) {
    logError("Health check: no se pudo conectar con PostgreSQL.", error);
    return { status: "error", database: "down" };
  }
}
