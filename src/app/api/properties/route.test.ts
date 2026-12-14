import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PropertyListResponse } from "@/types/property-api";

const { listPublishedProperties } = vi.hoisted(() => ({ listPublishedProperties: vi.fn() }));

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/app/api/properties/public-property-service-instance", () => ({
  publicPropertyService: { listPublishedProperties, getPublishedProperty: vi.fn(), getPublishedLocations: vi.fn() },
}));

const { GET } = await import("@/app/api/properties/route");

function requestFor(query: string): NextRequest {
  return new NextRequest(`http://localhost/api/properties${query}`);
}

const EMPTY_LIST: PropertyListResponse = {
  data: [],
  pagination: { page: 1, pageSize: 12, totalItems: 0, totalPages: 0 },
};

describe("GET /api/properties", () => {
  beforeEach(() => {
    listPublishedProperties.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("responde 200 con el listado y usa la paginación por defecto", async () => {
    listPublishedProperties.mockResolvedValue(EMPTY_LIST);

    const response = await GET(requestFor(""));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(EMPTY_LIST);
    expect(listPublishedProperties).toHaveBeenCalledWith({ page: 1, pageSize: 12 });
  });

  it("pasa page y pageSize validados al servicio", async () => {
    listPublishedProperties.mockResolvedValue(EMPTY_LIST);

    await GET(requestFor("?page=2&pageSize=6"));

    expect(listPublishedProperties).toHaveBeenCalledWith({ page: 2, pageSize: 6 });
  });

  it("responde 400 con el formato de error común si los parámetros no son válidos", async () => {
    const response = await GET(requestFor("?pageSize=1000"));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ message: "pageSize no puede ser mayor que 50.", status: 400 });
    expect(listPublishedProperties).not.toHaveBeenCalled();
  });

  it("responde 500 sin exponer detalles internos si el servicio falla", async () => {
    listPublishedProperties.mockRejectedValue(new Error("connect ECONNREFUSED 127.0.0.1:5432"));

    const response = await GET(requestFor(""));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.status).toBe(500);
    expect(JSON.stringify(body)).not.toContain("ECONNREFUSED");
  });
});
