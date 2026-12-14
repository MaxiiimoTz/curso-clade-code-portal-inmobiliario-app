import { describe, expect, it } from "vitest";
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  propertyIdSchema,
  propertyListQuerySchema,
  searchParamsToObject,
} from "@/schemas/property-query-schemas";

describe("propertyListQuerySchema", () => {
  it("aplica valores por defecto", () => {
    expect(propertyListQuerySchema.parse({})).toEqual({ page: 1, pageSize: DEFAULT_PAGE_SIZE });
  });

  it("convierte page y pageSize desde texto", () => {
    expect(propertyListQuerySchema.parse({ page: "3", pageSize: "20" })).toEqual({ page: 3, pageSize: 20 });
  });

  it("ignora parámetros desconocidos", () => {
    expect(propertyListQuerySchema.parse({ page: "2", search: "providencia" })).toEqual({
      page: 2,
      pageSize: DEFAULT_PAGE_SIZE,
    });
  });

  it("acepta operation y featured", () => {
    expect(propertyListQuerySchema.parse({ operation: "RENT", featured: "true" })).toEqual({
      page: 1,
      pageSize: DEFAULT_PAGE_SIZE,
      operation: "RENT",
      featured: true,
    });
    expect(propertyListQuerySchema.parse({ featured: "false" }).featured).toBe(false);
  });

  it.each([
    [{ operation: "sale" }, "operation debe ser SALE o RENT."],
    [{ featured: "si" }, "featured debe ser true o false."],
    [{ page: "0" }, "page debe ser mayor o igual a 1."],
    [{ page: "1.5" }, "page debe ser un número entero."],
    [{ page: "abc" }, "page debe ser un número."],
    [{ pageSize: "0" }, "pageSize debe ser mayor o igual a 1."],
    [{ pageSize: String(MAX_PAGE_SIZE + 1) }, `pageSize no puede ser mayor que ${MAX_PAGE_SIZE}.`],
  ])("rechaza %o con un mensaje claro", (query, expectedMessage) => {
    const result = propertyListQuerySchema.safeParse(query);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(expectedMessage);
  });
});

describe("propertyIdSchema", () => {
  it("acepta UUID válidos", () => {
    expect(propertyIdSchema.safeParse("00000000-0000-7000-8000-000000000001").success).toBe(true);
  });

  it.each(["no-es-uuid", "123", ""])("rechaza %s", (invalidId) => {
    expect(propertyIdSchema.safeParse(invalidId).success).toBe(false);
  });
});

describe("searchParamsToObject", () => {
  it("convierte los parámetros y conserva solo el primer valor de una clave repetida", () => {
    expect(searchParamsToObject(new URLSearchParams("page=2&page=5&pageSize=10"))).toEqual({
      page: "2",
      pageSize: "10",
    });
  });
});
