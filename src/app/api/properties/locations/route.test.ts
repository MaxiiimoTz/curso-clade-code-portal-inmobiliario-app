import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPublishedLocations } = vi.hoisted(() => ({ getPublishedLocations: vi.fn() }));

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/app/api/properties/public-property-service-instance", () => ({
  publicPropertyService: {
    listPublishedProperties: vi.fn(),
    getPublishedProperty: vi.fn(),
    getPublishedLocations,
  },
}));

const { GET } = await import("@/app/api/properties/locations/route");

describe("GET /api/properties/locations", () => {
  beforeEach(() => {
    getPublishedLocations.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("responde 200 con comunas, ciudades y regiones", async () => {
    const locations = {
      communes: [{ slug: "nunoa", name: "Ñuñoa" }],
      cities: [{ slug: "santiago", name: "Santiago" }],
      regions: [{ slug: "region-metropolitana", name: "Región Metropolitana" }],
    };
    getPublishedLocations.mockResolvedValue(locations);

    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ data: locations });
  });

  it("responde 500 sin exponer detalles internos si el servicio falla", async () => {
    getPublishedLocations.mockRejectedValue(new Error("connect ECONNREFUSED"));

    const response = await GET();

    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain("ECONNREFUSED");
  });
});
