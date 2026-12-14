import { describe, expect, it } from "vitest";
import { buildPropertySearchUrl } from "@/lib/property-search-url";

describe("buildPropertySearchUrl", () => {
  it("lleva al catálogo sin parámetros si la búsqueda está vacía", () => {
    expect(buildPropertySearchUrl({})).toBe("/properties");
    expect(buildPropertySearchUrl({ search: "   ", operation: "" })).toBe("/properties");
  });

  it("incluye la búsqueda normalizando espacios", () => {
    expect(buildPropertySearchUrl({ search: "  las   condes " })).toBe("/properties?search=las+condes");
  });

  it("incluye la operación solo si es válida", () => {
    expect(buildPropertySearchUrl({ search: "providencia", operation: "SALE" })).toBe(
      "/properties?search=providencia&operation=SALE",
    );
    expect(buildPropertySearchUrl({ operation: "RENT" })).toBe("/properties?operation=RENT");
    expect(buildPropertySearchUrl({ operation: "OTRA" })).toBe("/properties");
  });

  it("codifica caracteres especiales", () => {
    expect(buildPropertySearchUrl({ search: "Ñuñoa & Providencia" })).toBe(
      "/properties?search=%C3%91u%C3%B1oa+%26+Providencia",
    );
  });
});
