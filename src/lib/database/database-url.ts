export class MissingDatabaseUrlError extends Error {
  constructor() {
    super("La variable de entorno DATABASE_URL no está definida. Revisa tu archivo .env (ver .env.example).");
    this.name = "MissingDatabaseUrlError";
  }
}

export class InvalidDatabaseUrlError extends Error {
  constructor() {
    super("DATABASE_URL debe ser una URL de PostgreSQL (postgresql://...).");
    this.name = "InvalidDatabaseUrlError";
  }
}

const POSTGRES_PROTOCOLS = new Set(["postgres:", "postgresql:"]);

/**
 * Obtiene y valida la cadena de conexión de PostgreSQL desde las variables de entorno.
 * Los mensajes de error nunca incluyen el valor recibido, para no filtrar credenciales.
 */
export function getDatabaseUrl(environment: Record<string, string | undefined>): string {
  const databaseUrl = environment.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new MissingDatabaseUrlError();
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(databaseUrl);
  } catch {
    throw new InvalidDatabaseUrlError();
  }
  if (!POSTGRES_PROTOCOLS.has(parsedUrl.protocol)) {
    throw new InvalidDatabaseUrlError();
  }

  return databaseUrl;
}
