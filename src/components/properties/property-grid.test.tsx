// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PropertyGrid, PropertyGridSkeleton } from "@/components/properties/property-grid";
import { buildPropertySummary } from "@/test/fixtures/property-fixtures";

const PROPERTIES = [
  buildPropertySummary({ id: "00000000-0000-7000-8000-000000000001", title: "Primera" }),
  buildPropertySummary({ id: "00000000-0000-7000-8000-000000000002", title: "Segunda" }),
  buildPropertySummary({ id: "00000000-0000-7000-8000-000000000003", title: "Tercera" }),
];

function getGridList() {
  return screen.getAllByRole("list").find((list) => list.tagName === "UL" && list.classList.contains("grid"));
}

describe("PropertyGrid", () => {
  it("renderiza una tarjeta por propiedad, en orden, como lista", () => {
    render(<PropertyGrid properties={PROPERTIES} />);

    const titles = screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
    expect(titles).toEqual(["Primera", "Segunda", "Tercera"]);
    expect(getGridList()?.children).toHaveLength(3);
  });

  it("usa 1 columna en móvil, 2 en tablet y 3 en escritorio por defecto", () => {
    render(<PropertyGrid properties={PROPERTIES} />);

    expect(getGridList()).toHaveClass("grid-cols-1", "sm:grid-cols-2", "lg:grid-cols-3");
    expect(getGridList()).not.toHaveClass("xl:grid-cols-4");
  });

  it("permite hasta 4 columnas en pantallas anchas", () => {
    render(<PropertyGrid properties={PROPERTIES} layout="wide" />);

    expect(getGridList()).toHaveClass("xl:grid-cols-4");
  });

  it("junto a una barra lateral usa 3 columnas solo en pantallas anchas", () => {
    render(<PropertyGrid properties={PROPERTIES} layout="withSidebar" />);

    expect(getGridList()).toHaveClass("sm:grid-cols-2", "xl:grid-cols-3");
    expect(getGridList()).not.toHaveClass("lg:grid-cols-3");
  });
});

describe("PropertyGridSkeleton", () => {
  it("anuncia la carga y muestra la cantidad indicada de marcadores", () => {
    const { container } = render(<PropertyGridSkeleton itemCount={4} />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando propiedades…");
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(4);
  });
});
