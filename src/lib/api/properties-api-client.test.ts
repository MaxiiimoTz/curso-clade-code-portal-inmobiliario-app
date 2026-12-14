import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiRequestError, NETWORK_ERROR_MESSAGE } from "@/lib/api/http-client";
import { buildPropertyListPath, fetchPropertyList } from "@/lib/api/properties-api-client";

function mockFetchResponse(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("buildPropertyListPath", () => {
  it("devuelve la ruta base sin parámetros", () => {
    expect(buildPropertyListPath({})).toBe("/api/properties");
  });

  it("incluye solo los parámetros indicados", () => {
    expect(buildPropertyListPath({ operation: "SALE", pageSize: 3 })).toBe("/api/properties?operation=SALE&pageSize=3");
    expect(buildPropertyListPath({ featured: true, page: 2 })).toBe("/api/properties?featured=true&page=2");
    expect(buildPropertyListPath({ featured: false })).toBe("/api/properties?featured=false");
    expect(buildPropertyListPath({ search: "viña del mar", page: 1 })).toBe(
      "/api/properties?search=vi%C3%B1a+del+mar&page=1",
    );
    expect(buildPropertyListPath({ search: "" })).toBe("/api/properties");
  });

  it("incluye los filtros con los nombres del plan", () => {
    expect(
      buildPropertyListPath({
        search: "jardin",
        operation: "SALE",
        propertyType: "HOUSE",
        minPrice: 100,
        maxPrice: 900,
        minBedrooms: 3,
        minBathrooms: 2,
        minUsableArea: 80,
        communeSlug: "las-condes",
        citySlug: "santiago",
        regionSlug: "region-metropolitana",
        page: 2,
        pageSize: 12,
      }),
    ).toBe(
      "/api/properties?search=jardin&operation=SALE&type=HOUSE&minPrice=100&maxPrice=900&bedrooms=3&bathrooms=2&minUsableArea=80&commune=las-condes&city=santiago&region=region-metropolitana&page=2&pageSize=12",
    );
  });
});

describe("fetchPropertyList", () => {
  it("consulta la API REST y devuelve el listado", async () => {
    const responseBody = { data: [], pagination: { page: 1, pageSize: 6, totalItems: 0, totalPages: 0 } };
    const fetchMock = mockFetchResponse(responseBody);

    await expect(fetchPropertyList({ featured: true, pageSize: 6 })).resolves.toEqual(responseBody);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/properties?featured=true&pageSize=6",
      expect.objectContaining({ headers: expect.objectContaining({ Accept: "application/json" }) }),
    );
  });

  it("lanza ApiRequestError con el mensaje y estado de la API ante un error", async () => {
    mockFetchResponse({ message: "pageSize no puede ser mayor que 50.", status: 400 }, 400);

    const request = fetchPropertyList({ pageSize: 500 });

    await expect(request).rejects.toBeInstanceOf(ApiRequestError);
    await expect(request).rejects.toMatchObject({ status: 400, message: "pageSize no puede ser mayor que 50." });
  });

  it("usa un mensaje genérico si la respuesta de error no tiene el formato esperado", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502 })));

    await expect(fetchPropertyList({})).rejects.toMatchObject({
      status: 502,
      message: "Ocurrió un error inesperado. Inténtalo nuevamente más tarde.",
    });
  });

  it("informa un error de red con estado 0", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(fetchPropertyList({})).rejects.toMatchObject({ status: 0, message: NETWORK_ERROR_MESSAGE });
  });

  it("propaga la cancelación de la petición sin convertirla en error de red", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("Aborted", "AbortError")));

    await expect(fetchPropertyList({})).rejects.toMatchObject({ name: "AbortError" });
  });
});
