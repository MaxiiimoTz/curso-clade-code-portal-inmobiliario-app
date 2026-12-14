import { describe, expect, it } from "vitest";
import { getTestDatabaseUrl } from "@/test/integration/test-database";

describe("getTestDatabaseUrl", () => {
  it("deriva <base>_test desde DATABASE_URL conservando credenciales y parámetros", () => {
    const testUrl = getTestDatabaseUrl({
      DATABASE_URL: "postgresql://postgres:secret@localhost:5432/portal_inmobiliario?schema=public",
    });
    expect(testUrl).toBe("postgresql://postgres:secret@localhost:5432/portal_inmobiliario_test?schema=public");
  });

  it("usa TEST_DATABASE_URL cuando está definida", () => {
    const testUrl = getTestDatabaseUrl({
      DATABASE_URL: "postgresql://localhost/portal_inmobiliario",
      TEST_DATABASE_URL: "postgresql://localhost/otra_base_test",
    });
    expect(testUrl).toBe("postgresql://localhost/otra_base_test");
  });

  it("rechaza una TEST_DATABASE_URL que no termina en _test", () => {
    expect(() =>
      getTestDatabaseUrl({ TEST_DATABASE_URL: "postgresql://localhost/portal_inmobiliario" }),
    ).toThrow(/_test/);
  });
});
