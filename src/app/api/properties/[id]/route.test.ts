import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PropertyDetail } from "@/types/property-api";

const { getPublishedProperty } = vi.hoisted(() => ({ getPublishedProperty: vi.fn() }));

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/app/api/properties/public-property-service-instance", () => ({
  publicPropertyService: { listPublishedProperties: vi.fn(), getPublishedProperty },
}));

const { GET } = await import("@/app/api/properties/[id]/route");

const PROPERTY_ID = "00000000-0000-7000-8000-000000000001";

function callGet(propertyId: string) {
  return GET(new NextRequest(`http://localhost/api/properties/${propertyId}`), {
    params: Promise.resolve({ id: propertyId }),
  });
}

describe("GET /api/properties/{id}", () => {
  beforeEach(() => {
    getPublishedProperty.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("responde 200 con el detalle de la propiedad publicada", async () => {
    const detail = { id: PROPERTY_ID, title: "Casa en Vitacura" } as PropertyDetail;
    getPublishedProperty.mockResolvedValue(detail);

    const response = await callGet(PROPERTY_ID);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ data: detail });
    expect(getPublishedProperty).toHaveBeenCalledWith(PROPERTY_ID);
  });

  it("responde 404 si la propiedad no existe o no está publicada", async () => {
    getPublishedProperty.mockResolvedValue(null);

    const response = await callGet(PROPERTY_ID);

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ message: "Propiedad no encontrada", status: 404 });
  });

  it("responde 400 si el id no es un UUID, sin consultar el servicio", async () => {
    const response = await callGet("no-es-uuid");

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      message: "El identificador de la propiedad no es válido.",
      status: 400,
    });
    expect(getPublishedProperty).not.toHaveBeenCalled();
  });

  it("responde 500 sin exponer detalles internos si el servicio falla", async () => {
    getPublishedProperty.mockRejectedValue(new Error("relation \"properties\" does not exist"));

    const response = await callGet(PROPERTY_ID);
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(JSON.stringify(body)).not.toContain("relation");
  });
});
