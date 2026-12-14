import { describe, expect, it } from "vitest";
import { isLocationSlug, slugifyLocation } from "@/lib/location-slug";
import {
  appendPropertyFilters,
  countActiveFilters,
  parsePropertyFilters,
  removePropertyFilters,
} from "@/lib/property-filters";

describe("slugifyLocation", () => {
  it("genera slugs como la función slugify_location de PostgreSQL", () => {
    expect(slugifyLocation("Las Condes")).toBe("las-condes");
    expect(slugifyLocation("Ñuñoa")).toBe("nunoa");
    expect(slugifyLocation("Región del Biobío")).toBe("region-del-biobio");
    expect(slugifyLocation("Viña del Mar")).toBe("vina-del-mar");
  });

  it("valida el formato de un slug", () => {
    expect(isLocationSlug("las-condes")).toBe(true);
    expect(isLocationSlug("Las Condes")).toBe(false);
    expect(isLocationSlug("las--condes")).toBe(false);
    expect(isLocationSlug("-las")).toBe(false);
    expect(isLocationSlug("a".repeat(101))).toBe(false);
    expect(isLocationSlug(undefined)).toBe(false);
  });
});

describe("parsePropertyFilters", () => {
  it("lee todos los filtros de la URL (ejemplo de la spec)", () => {
    expect(parsePropertyFilters(new URLSearchParams("operation=SALE&commune=las-condes&bedrooms=3"))).toEqual({
      operation: "SALE",
      communeSlug: "las-condes",
      minBedrooms: 3,
    });

    expect(
      parsePropertyFilters(
        new URLSearchParams(
          "type=HOUSE&minPrice=100000&maxPrice=500000.5&bathrooms=2&minUsableArea=80.5&city=santiago&region=region-metropolitana",
        ),
      ),
    ).toEqual({
      propertyType: "HOUSE",
      minPrice: 100000,
      maxPrice: 500000.5,
      minBathrooms: 2,
      minUsableArea: 80.5,
      citySlug: "santiago",
      regionSlug: "region-metropolitana",
    });
  });

  it.each([
    "operation=sale",
    "type=CASTLE",
    "minPrice=-1",
    "minPrice=abc",
    "maxPrice=",
    "bedrooms=2.5",
    "bedrooms=99",
    "bathrooms=-1",
    "minUsableArea=0",
    "commune=Las%20Condes",
    "region=<script>",
  ])("ignora el valor no válido %s", (query) => {
    expect(parsePropertyFilters(new URLSearchParams(query))).toEqual({});
  });

  it("trata 0 dormitorios o baños como sin filtro", () => {
    expect(parsePropertyFilters(new URLSearchParams("bedrooms=0&bathrooms=0"))).toEqual({});
  });

  it("descarta un precio máximo menor que el mínimo", () => {
    expect(parsePropertyFilters(new URLSearchParams("minPrice=500&maxPrice=100"))).toEqual({ minPrice: 500 });
  });
});

describe("appendPropertyFilters y removePropertyFilters", () => {
  it("escribe los filtros con los nombres de la URL en un orden estable", () => {
    const searchParams = new URLSearchParams("search=jardin");
    appendPropertyFilters(searchParams, { communeSlug: "nunoa", minBedrooms: 2, operation: "RENT" });

    expect(searchParams.toString()).toBe("search=jardin&operation=RENT&bedrooms=2&commune=nunoa");
  });

  it("quita solo los parámetros de filtro", () => {
    const searchParams = new URLSearchParams("search=jardin&type=HOUSE&page=2&region=region-metropolitana");
    removePropertyFilters(searchParams);

    expect(searchParams.toString()).toBe("search=jardin&page=2");
  });
});

describe("countActiveFilters", () => {
  it("cuenta los filtros definidos sin contar la operación", () => {
    expect(countActiveFilters({})).toBe(0);
    expect(countActiveFilters({ operation: "SALE" })).toBe(0);
    expect(countActiveFilters({ operation: "SALE", propertyType: "HOUSE", minPrice: 0, communeSlug: "nunoa" })).toBe(3);
  });
});
