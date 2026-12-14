// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  formatResultsSummary,
  PropertyCatalog,
  UPDATING_RESULTS_MESSAGE,
} from "@/components/properties/property-catalog";
import { buildPropertySummary } from "@/test/fixtures/property-fixtures";
import { renderWithQueryClient } from "@/test/render-with-query-client";
import type { PropertyListResponse } from "@/types/property-api";

const navigationState = vi.hoisted(() => ({ searchParams: new URLSearchParams(), push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => navigationState.searchParams,
  useRouter: () => ({ push: navigationState.push }),
}));

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function listResponse(totalItems: number, page = 1, itemsOnPage = Math.min(12, totalItems)): PropertyListResponse {
  return {
    data: Array.from({ length: itemsOnPage }, (_, index) =>
      buildPropertySummary({
        id: `00000000-0000-7000-8000-${String(index + 1).padStart(12, "0")}`,
        title: `Propiedad ${index + 1}`,
      }),
    ),
    pagination: { page, pageSize: 12, totalItems, totalPages: Math.ceil(totalItems / 12) },
  };
}

const LOCATIONS_RESPONSE_BODY = {
  data: {
    communes: [
      { slug: "las-condes", name: "Las Condes" },
      { slug: "nunoa", name: "Ñuñoa" },
    ],
    cities: [{ slug: "santiago", name: "Santiago" }],
    regions: [{ slug: "region-metropolitana", name: "Región Metropolitana" }],
  },
};

/**
 * Simula la API: GET /api/properties/locations siempre responde la misma lista y cada
 * GET /api/properties toma la siguiente respuesta de la cola (una promesa pendiente
 * simula una petición que no termina).
 */
function stubFetch(...listResponses: (Response | Promise<Response>)[]) {
  const pendingListResponses = [...listResponses];
  const fetchMock = vi.fn((path: string) => {
    if (path.startsWith("/api/properties/locations")) {
      return Promise.resolve(jsonResponse(LOCATIONS_RESPONSE_BODY));
    }
    return Promise.resolve(pendingListResponses.shift() ?? new Promise<Response>(() => undefined));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function listRequestPaths(fetchMock: ReturnType<typeof stubFetch>): string[] {
  return fetchMock.mock.calls.map(([path]) => path).filter((path) => !path.startsWith("/api/properties/locations"));
}

describe("PropertyCatalog", () => {
  beforeEach(() => {
    navigationState.searchParams = new URLSearchParams();
    navigationState.push.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("muestra el estado de carga mientras consulta la API", () => {
    stubFetch(new Promise<Response>(() => undefined));

    renderWithQueryClient(<PropertyCatalog />);

    expect(screen.getByRole("heading", { level: 1, name: "Propiedades" })).toBeInTheDocument();
    expect(screen.getByText("Cargando propiedades…")).toBeInTheDocument();
  });

  it("consulta la primera página y muestra las propiedades publicadas con su resumen", async () => {
    const fetchMock = stubFetch(jsonResponse(listResponse(24)));

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByText("Mostrando 1–12 de 24 propiedades.")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(12);
    expect(fetchMock).toHaveBeenCalledWith("/api/properties?page=1&pageSize=12", expect.anything());
    expect(screen.getByRole("link", { name: "Página siguiente" })).toHaveAttribute("href", "/properties?page=2");
  });

  it("usa la página y la operación de la URL y conserva los parámetros en la paginación", async () => {
    navigationState.searchParams = new URLSearchParams("operation=SALE&page=2");
    const fetchMock = stubFetch(jsonResponse(listResponse(14, 2, 2)));

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByRole("heading", { level: 1, name: "Propiedades en venta" })).toBeInTheDocument();
    expect(await screen.findByText("Mostrando 13–14 de 14 propiedades.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith("/api/properties?operation=SALE&page=2&pageSize=12", expect.anything());
    expect(screen.getByRole("link", { name: "Página 1" })).toHaveAttribute("href", "/properties?operation=SALE");
    expect(screen.getByRole("link", { name: "Página 2" })).toHaveAttribute("aria-current", "page");
  });

  it("muestra el estado vacío cuando no hay propiedades publicadas", async () => {
    stubFetch(jsonResponse(listResponse(0)));

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByText(/Aún no hay propiedades publicadas/)).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Paginación" })).toBeNull();
  });

  it("ofrece volver a la primera página si la página solicitada no tiene resultados", async () => {
    navigationState.searchParams = new URLSearchParams("page=99");
    stubFetch(jsonResponse({ ...listResponse(24, 99, 0) }));

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByText("Esta página no tiene resultados.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a la primera página" })).toHaveAttribute("href", "/properties");
  });

  it("busca con el texto de la URL y lo muestra en el resumen y el campo", async () => {
    navigationState.searchParams = new URLSearchParams("search=providencia&operation=RENT");
    const fetchMock = stubFetch(jsonResponse(listResponse(1)));

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByText("Mostrando 1–1 de 1 propiedad para “providencia”.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/properties?search=providencia&operation=RENT&page=1&pageSize=12",
      expect.anything(),
    );
    expect(screen.getByRole("searchbox")).toHaveValue("providencia");
    expect(screen.getByRole("link", { name: "Limpiar búsqueda" })).toHaveAttribute("href", "/properties?operation=RENT");
  });

  it("al buscar actualiza la URL conservando la operación y volviendo a la primera página", async () => {
    navigationState.searchParams = new URLSearchParams("operation=SALE&page=2");
    stubFetch(jsonResponse(listResponse(14, 2, 2)));
    const user = userEvent.setup();

    renderWithQueryClient(<PropertyCatalog />);
    await user.type(await screen.findByRole("searchbox"), "vitacura{Enter}");

    expect(navigationState.push).toHaveBeenCalledWith("/properties?operation=SALE&search=vitacura");
  });

  it("sugiere otra búsqueda cuando no hay coincidencias", async () => {
    navigationState.searchParams = new URLSearchParams("search=castillo");
    stubFetch(jsonResponse(listResponse(0)));

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByText(/No encontramos propiedades que coincidan con “castillo”/)).toBeInTheDocument();
    expect(screen.getByText("No encontramos propiedades para “castillo”.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver todas las propiedades" })).toHaveAttribute("href", "/properties");
  });

  it("mientras carga una nueva búsqueda no describe los resultados anteriores", async () => {
    navigationState.searchParams = new URLSearchParams("operation=RENT&page=2");
    stubFetch(jsonResponse(listResponse(10, 2, 0)), new Promise<Response>(() => undefined));

    const { rerender } = renderWithQueryClient(<PropertyCatalog />);
    expect(await screen.findByText("Esta página no tiene resultados.")).toBeInTheDocument();

    navigationState.searchParams = new URLSearchParams("operation=RENT&search=las+condes");
    rerender(<PropertyCatalog />);

    expect(await screen.findByText(UPDATING_RESULTS_MESSAGE)).toBeInTheDocument();
    expect(screen.queryByText("Esta página no tiene resultados.")).toBeNull();
    expect(screen.queryByText(/en total para/)).toBeNull();
  });

  it("muestra el error de la API y permite reintentar", async () => {
    const fetchMock = stubFetch(
      jsonResponse({ message: "Servicio no disponible.", status: 500 }, 500),
      jsonResponse(listResponse(3)),
    );
    const user = userEvent.setup();

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Servicio no disponible.");
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(3));
    expect(listRequestPaths(fetchMock)).toHaveLength(2);
  });

  it("envía los filtros de la URL a la API y los muestra en el panel", async () => {
    navigationState.searchParams = new URLSearchParams("operation=SALE&commune=las-condes&bedrooms=3");
    const fetchMock = stubFetch(jsonResponse(listResponse(1)));

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByText("Mostrando 1–1 de 1 propiedad.")).toBeInTheDocument();
    expect(listRequestPaths(fetchMock)).toEqual([
      "/api/properties?operation=SALE&bedrooms=3&commune=las-condes&page=1&pageSize=12",
    ]);
    expect(screen.getByLabelText("Operación")).toHaveValue("SALE");
    expect(screen.getByLabelText("Dormitorios")).toHaveValue("3");
    await waitFor(() => expect(screen.getByLabelText("Comuna")).toHaveDisplayValue("Las Condes"));
    expect(screen.getByRole("button", { name: /Filtros \(2\)/ })).toBeInTheDocument();
  });

  it("al aplicar filtros actualiza la URL conservando la búsqueda y volviendo a la primera página", async () => {
    navigationState.searchParams = new URLSearchParams("search=jardin&page=2");
    stubFetch(jsonResponse(listResponse(14, 2, 2)));
    const user = userEvent.setup();

    renderWithQueryClient(<PropertyCatalog />);
    await screen.findByText(/Mostrando 13–14/);
    await user.selectOptions(screen.getByLabelText("Tipo de propiedad"), "Casa");
    await user.type(screen.getByLabelText("Máximo"), "500000");
    await user.click(screen.getByRole("button", { name: "Aplicar filtros" }));

    expect(navigationState.push).toHaveBeenCalledWith("/properties?search=jardin&type=HOUSE&maxPrice=500000");
  });

  it("sugiere quitar filtros cuando ninguna propiedad los cumple", async () => {
    navigationState.searchParams = new URLSearchParams("search=casa&type=LAND&minPrice=900000");
    stubFetch(jsonResponse(listResponse(0)));

    renderWithQueryClient(<PropertyCatalog />);

    expect(await screen.findByText(/coincidan con “casa” y los filtros seleccionados/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Quitar filtros" })).toHaveAttribute("href", "/properties?search=casa");
    expect(screen.getByRole("link", { name: "Ver todas las propiedades" })).toHaveAttribute(
      "href",
      "/properties?type=LAND&minPrice=900000",
    );
  });
});

describe("formatResultsSummary", () => {
  it("menciona la búsqueda cuando existe", () => {
    expect(formatResultsSummary({ page: 1, pageSize: 12, totalItems: 3, totalPages: 1 }, "nunoa")).toBe(
      "Mostrando 1–3 de 3 propiedades para “nunoa”.",
    );
    expect(formatResultsSummary({ page: 1, pageSize: 12, totalItems: 0, totalPages: 0 }, "nunoa")).toBe(
      "No encontramos propiedades para “nunoa”.",
    );
  });

  it("describe el rango mostrado y el total", () => {
    expect(formatResultsSummary({ page: 1, pageSize: 12, totalItems: 24, totalPages: 2 })).toBe(
      "Mostrando 1–12 de 24 propiedades.",
    );
    expect(formatResultsSummary({ page: 1, pageSize: 12, totalItems: 1, totalPages: 1 })).toBe(
      "Mostrando 1–1 de 1 propiedad.",
    );
  });

  it("maneja la ausencia de resultados y las páginas fuera de rango", () => {
    expect(formatResultsSummary({ page: 1, pageSize: 12, totalItems: 0, totalPages: 0 })).toBe(
      "No hay propiedades publicadas.",
    );
    expect(formatResultsSummary({ page: 5, pageSize: 12, totalItems: 24, totalPages: 2 })).toBe(
      "24 propiedades en total.",
    );
  });
});
