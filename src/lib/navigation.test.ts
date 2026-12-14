import { describe, expect, it } from "vitest";
import { getActiveNavigationHref, PUBLIC_NAVIGATION_ITEMS } from "@/lib/navigation";

describe("PUBLIC_NAVIGATION_ITEMS", () => {
  it("contiene la navegación pública inicial en orden", () => {
    expect(PUBLIC_NAVIGATION_ITEMS.map((item) => item.label)).toEqual([
      "Inicio",
      "Propiedades",
      "Comprar",
      "Arrendar",
      "Ingresar",
    ]);
  });

  it("filtra Comprar por venta y Arrendar por arriendo", () => {
    const hrefsByLabel = Object.fromEntries(PUBLIC_NAVIGATION_ITEMS.map((item) => [item.label, item.href]));
    expect(hrefsByLabel.Comprar).toBe("/properties?operation=SALE");
    expect(hrefsByLabel.Arrendar).toBe("/properties?operation=RENT");
  });
});

describe("getActiveNavigationHref", () => {
  const activeHrefFor = (pathname: string, operation: string | null = null) =>
    getActiveNavigationHref(PUBLIC_NAVIGATION_ITEMS, pathname, operation);

  it("marca Inicio solo en la raíz", () => {
    expect(activeHrefFor("/")).toBe("/");
  });

  it("marca Propiedades en el catálogo sin operación", () => {
    expect(activeHrefFor("/properties")).toBe("/properties");
  });

  it("marca Comprar y Arrendar según la operación", () => {
    expect(activeHrefFor("/properties", "SALE")).toBe("/properties?operation=SALE");
    expect(activeHrefFor("/properties", "RENT")).toBe("/properties?operation=RENT");
  });

  it("trata una operación desconocida como catálogo general", () => {
    expect(activeHrefFor("/properties", "INVALID")).toBe("/properties");
  });

  it("marca Propiedades en el detalle de una propiedad", () => {
    expect(activeHrefFor("/properties/abc-123")).toBe("/properties");
    expect(activeHrefFor("/properties/abc-123", "SALE")).toBe("/properties");
  });

  it("marca Ingresar en /login", () => {
    expect(activeHrefFor("/login")).toBe("/login");
  });

  it("no marca ningún enlace en rutas fuera de la navegación", () => {
    expect(activeHrefFor("/account")).toBeNull();
    expect(activeHrefFor("/propertiesx")).toBeNull();
  });
});
