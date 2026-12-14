import { describe, expect, it } from "vitest";
import {
  buildCatalogFiltersHref,
  buildCatalogPageHref,
  buildCatalogSearchHref,
  getCatalogTitle,
  parseCatalogParams,
} from "@/lib/property-catalog-params";

describe("parseCatalogParams", () => {
  it("usa la página 1 y sin operación por defecto", () => {
    expect(parseCatalogParams(new URLSearchParams())).toEqual({ page: 1, filters: {} });
  });

  it("lee la página y la operación válidas", () => {
    expect(parseCatalogParams(new URLSearchParams("page=3&operation=RENT"))).toEqual({
      page: 3,
      filters: { operation: "RENT" },
    });
  });

  it.each(["0", "-2", "1.5", "abc", "", "99999999999999999999"])("ignora la página no válida %s", (rawPage) => {
    expect(parseCatalogParams(new URLSearchParams({ page: rawPage })).page).toBe(1);
  });

  it("lee la búsqueda recortando y unificando espacios", () => {
    expect(parseCatalogParams(new URLSearchParams("search=%20%20las%20%20condes%20")).search).toBe("las condes");
  });

  it("omite una búsqueda vacía y recorta las demasiado largas", () => {
    expect(parseCatalogParams(new URLSearchParams("search=%20%20"))).toEqual({ page: 1, filters: {} });
    expect(parseCatalogParams(new URLSearchParams({ search: "a".repeat(150) })).search).toHaveLength(100);
  });

  it("ignora una operación no válida", () => {
    expect(parseCatalogParams(new URLSearchParams("operation=sale"))).toEqual({ page: 1, filters: {} });
  });

  it("lee los filtros de la URL", () => {
    expect(parseCatalogParams(new URLSearchParams("commune=las-condes&bedrooms=3")).filters).toEqual({
      communeSlug: "las-condes",
      minBedrooms: 3,
    });
  });
});

describe("buildCatalogPageHref", () => {
  it("conserva los demás parámetros al cambiar de página", () => {
    expect(buildCatalogPageHref(new URLSearchParams("operation=SALE&search=providencia"), 2)).toBe(
      "/properties?operation=SALE&search=providencia&page=2",
    );
  });

  it("quita el parámetro page para la primera página", () => {
    expect(buildCatalogPageHref(new URLSearchParams("operation=RENT&page=3"), 1)).toBe("/properties?operation=RENT");
    expect(buildCatalogPageHref(new URLSearchParams("page=3"), 1)).toBe("/properties");
  });
});

describe("buildCatalogSearchHref", () => {
  it("agrega la búsqueda, conserva la operación y vuelve a la primera página", () => {
    expect(buildCatalogSearchHref(new URLSearchParams("operation=RENT&page=3"), "  las condes ")).toBe(
      "/properties?operation=RENT&search=las+condes",
    );
  });

  it("quita la búsqueda cuando el texto está vacío", () => {
    expect(buildCatalogSearchHref(new URLSearchParams("search=nunoa&operation=SALE"), "   ")).toBe(
      "/properties?operation=SALE",
    );
    expect(buildCatalogSearchHref(new URLSearchParams("search=nunoa"), "")).toBe("/properties");
  });
});

describe("buildCatalogFiltersHref", () => {
  it("reemplaza los filtros, conserva la búsqueda y vuelve a la primera página", () => {
    expect(
      buildCatalogFiltersHref(new URLSearchParams("search=jardin&type=LAND&page=3"), {
        operation: "SALE",
        communeSlug: "vitacura",
      }),
    ).toBe("/properties?search=jardin&operation=SALE&commune=vitacura");
  });

  it("sin filtros los quita todos", () => {
    expect(buildCatalogFiltersHref(new URLSearchParams("type=LAND&bedrooms=2&operation=RENT"), {})).toBe("/properties");
  });
});

describe("getCatalogTitle", () => {
  it("adapta el título a la operación", () => {
    expect(getCatalogTitle(undefined)).toBe("Propiedades");
    expect(getCatalogTitle("SALE")).toBe("Propiedades en venta");
    expect(getCatalogTitle("RENT")).toBe("Propiedades en arriendo");
  });
});
