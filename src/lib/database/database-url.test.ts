import { describe, expect, it } from "vitest";
import { getDatabaseUrl, InvalidDatabaseUrlError, MissingDatabaseUrlError } from "@/lib/database/database-url";

describe("getDatabaseUrl", () => {
  it("devuelve la URL cuando es una conexión PostgreSQL válida", () => {
    const databaseUrl = "postgresql://user:secret@localhost:5432/portal_inmobiliario?schema=public";
    expect(getDatabaseUrl({ DATABASE_URL: databaseUrl })).toBe(databaseUrl);
  });

  it("acepta el esquema corto postgres://", () => {
    expect(getDatabaseUrl({ DATABASE_URL: "postgres://localhost/db" })).toBe("postgres://localhost/db");
  });

  it("falla si DATABASE_URL no está definida o está vacía", () => {
    expect(() => getDatabaseUrl({})).toThrow(MissingDatabaseUrlError);
    expect(() => getDatabaseUrl({ DATABASE_URL: "   " })).toThrow(MissingDatabaseUrlError);
  });

  it("falla si la URL no es de PostgreSQL", () => {
    expect(() => getDatabaseUrl({ DATABASE_URL: "mysql://localhost/db" })).toThrow(InvalidDatabaseUrlError);
    expect(() => getDatabaseUrl({ DATABASE_URL: "no-es-una-url" })).toThrow(InvalidDatabaseUrlError);
  });

  it("no incluye la cadena de conexión en el mensaje de error", () => {
    const databaseUrl = "mysql://user:super-secret@localhost/db";
    expect(() => getDatabaseUrl({ DATABASE_URL: databaseUrl })).toThrow(
      expect.not.objectContaining({ message: expect.stringContaining("super-secret") }),
    );
  });
});
