// @vitest-environment jsdom
import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import { buildPropertyListResponse } from "@/test/fixtures/property-fixtures";
import { renderWithQueryClient } from "@/test/render-with-query-client";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("HomePage", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(
        async () =>
          new Response(JSON.stringify(buildPropertyListResponse([])), {
            headers: { "Content-Type": "application/json" },
          }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("muestra hero con buscador, secciones de propiedades y llamadas a la acción", () => {
    renderWithQueryClient(<HomePage />);

    expect(screen.getByRole("heading", { level: 1, name: "Encuentra tu próximo hogar" })).toBeInTheDocument();
    expect(screen.getByRole("search", { name: "Buscar propiedades" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual([
      "Propiedades destacadas",
      "Propiedades en venta",
      "Propiedades en arriendo",
      "Siguientes pasos",
    ]);

    const callToActions = screen.getByRole("region", { name: "Siguientes pasos" });
    expect(within(callToActions).getByRole("link", { name: "Ver propiedades" })).toHaveAttribute("href", "/properties");
    expect(within(callToActions).getByRole("link", { name: "Ingresar o crear cuenta" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("solicita destacadas, venta y arriendo a la API REST", () => {
    renderWithQueryClient(<HomePage />);

    const requestedPaths = vi.mocked(fetch).mock.calls.map(([path]) => path);
    expect(requestedPaths).toEqual(
      expect.arrayContaining([
        "/api/properties?featured=true&pageSize=6",
        "/api/properties?operation=SALE&pageSize=3",
        "/api/properties?operation=RENT&pageSize=3",
      ]),
    );
  });
});
