import { describe, expect, it } from "vitest";
import { MAX_SEARCH_TERMS, normalizeSearchText, toSearchTerms } from "@/lib/search-text";

describe("normalizeSearchText", () => {
  it("quita tildes y la ñ, y pasa a minúsculas", () => {
    expect(normalizeSearchText("Ñuñoa")).toBe("nunoa");
    expect(normalizeSearchText("CONCEPCIÓN")).toBe("concepcion");
    expect(normalizeSearchText("Región de Valparaíso")).toBe("region de valparaiso");
  });

  it("reemplaza signos y espacios repetidos por un solo espacio", () => {
    expect(normalizeSearchText("  O'Higgins,   Viña del Mar  ")).toBe("o higgins vina del mar");
    expect(normalizeSearchText("3D-2B")).toBe("3d 2b");
  });

  it("elimina comodines de SQL como % y _", () => {
    expect(normalizeSearchText("%_%")).toBe("");
    expect(normalizeSearchText("las_condes%")).toBe("las condes");
  });
});

describe("toSearchTerms", () => {
  it("separa en palabras normalizadas sin repetir", () => {
    expect(toSearchTerms("Casa  Vitacura casa")).toEqual(["casa", "vitacura"]);
  });

  it("devuelve una lista vacía si no queda texto útil", () => {
    expect(toSearchTerms("   ")).toEqual([]);
    expect(toSearchTerms("¿?!")).toEqual([]);
  });

  it("limita la cantidad de palabras", () => {
    const manyWords = Array.from({ length: 20 }, (_, index) => `palabra${index}`).join(" ");
    expect(toSearchTerms(manyWords)).toHaveLength(MAX_SEARCH_TERMS);
  });
});
