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
    expect(propertyListQuerySchema.parse({ page: "2", parametroDesconocido: "valor" })).toEqual({
      page: 2,
      pageSize: DEFAULT_PAGE_SIZE,
    });
  });

  it("acepta search recortando espacios", () => {
    expect(propertyListQuerySchema.parse({ search: "  providencia  " }).search).toBe("providencia");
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

  it("acepta todos los filtros del plan", () => {
    expect(
      propertyListQuerySchema.parse({
        type: "HOUSE",
        minPrice: "100000",
        maxPrice: "500000",
        bedrooms: "3",
        bathrooms: "2",
        minUsableArea: "80.5",
        commune: "las-condes",
        city: "santiago",
        region: "region-metropolitana",
      }),
    ).toMatchObject({
      type: "HOUSE",
      minPrice: 100000,
      maxPrice: 500000,
      bedrooms: 3,
      bathrooms: 2,
      minUsableArea: 80.5,
      commune: "las-condes",
      city: "santiago",
      region: "region-metropolitana",
    });
  });

  it.each([
    [{ type: "CASTLE" }, "type debe ser uno de: HOUSE, APARTMENT, LAND, OFFICE, COMMERCIAL, OTHER."],
    [{ minPrice: "-1" }, "minPrice no puede ser negativo."],
    [{ maxPrice: "abc" }, "maxPrice debe ser un número."],
    [{ minPrice: "500", maxPrice: "100" }, "minPrice no puede ser mayor que maxPrice."],
    [{ bedrooms: "2.5" }, "bedrooms debe ser un número entero."],
    [{ bathrooms: "21" }, "bathrooms no puede ser mayor que 20."],
    [{ minUsableArea: "-5" }, "minUsableArea no puede ser negativo."],
    [{ commune: "Las Condes" }, "commune debe ser un identificador como \"las-condes\"."],
    [{ region: "a".repeat(101) }, "region es demasiado largo."],
    [{ search: "a".repeat(101) }, "search no puede tener más de 100 caracteres."],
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
