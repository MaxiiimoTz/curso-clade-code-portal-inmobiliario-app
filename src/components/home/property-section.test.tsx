// @vitest-environment jsdom
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PropertySection } from "@/components/home/property-section";
import { buildPropertyListResponse, buildPropertySummary } from "@/test/fixtures/property-fixtures";
import { renderWithQueryClient } from "@/test/render-with-query-client";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function renderSection() {
  return renderWithQueryClient(
    <PropertySection
      headingId="rent-title"
      title="Propiedades en arriendo"
      description="Las más recientes."
      listParams={{ operation: "RENT", pageSize: 3 }}
      viewAllHref="/properties?operation=RENT"
      viewAllLabel="Ver todas en arriendo"
      emptyMessage="No hay propiedades en arriendo por ahora."
    />,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("PropertySection", () => {
  it("muestra el encabezado, el enlace a ver todas y el estado de carga", () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => undefined)));

    renderSection();

    expect(screen.getByRole("region", { name: "Propiedades en arriendo" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver todas en arriendo/ })).toHaveAttribute(
      "href",
      "/properties?operation=RENT",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Cargando propiedades…");
  });

  it("consulta la API con los parámetros de la sección y muestra las tarjetas", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse(
        buildPropertyListResponse([
          buildPropertySummary({ id: "00000000-0000-7000-8000-000000000016", title: "Departamento en Providencia", operation: "RENT", price: 750 }),
          buildPropertySummary({ id: "00000000-0000-7000-8000-000000000022", title: "Casa en Reñaca", operation: "RENT", price: 1_900 }),
        ]),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    renderSection();

    expect(await screen.findByRole("link", { name: "Departamento en Providencia" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Casa en Reñaca" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledWith("/api/properties?operation=RENT&pageSize=3", expect.anything());
  });

  it("muestra el mensaje vacío si no hay propiedades", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(buildPropertyListResponse([]))));

    renderSection();

    expect(await screen.findByText("No hay propiedades en arriendo por ahora.")).toBeInTheDocument();
  });

  it("muestra el error y permite reintentar", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ message: "Servicio no disponible.", status: 500 }, 500))
      .mockResolvedValueOnce(jsonResponse(buildPropertyListResponse([buildPropertySummary({ title: "Casa en Reñaca" })])));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderSection();

    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos cargar las propiedades. Servicio no disponible.");
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    await waitFor(() => expect(screen.getByRole("link", { name: "Casa en Reñaca" })).toBeInTheDocument());
    expect(screen.queryByRole("alert")).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
