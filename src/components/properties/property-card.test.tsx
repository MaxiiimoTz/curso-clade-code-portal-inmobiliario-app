// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PropertyCard } from "@/components/properties/property-card";
import { buildPropertySummary } from "@/test/fixtures/property-fixtures";

describe("PropertyCard", () => {
  it("muestra precio, título enlazado al detalle, operación y ubicación", () => {
    render(<PropertyCard property={buildPropertySummary()} />);

    expect(screen.getByText("US$395.000")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Departamento 3D2B con vista en Las Condes" })).toHaveAttribute(
      "href",
      "/properties/00000000-0000-7000-8000-000000000001",
    );
    expect(screen.getByText("Venta")).toBeInTheDocument();
    expect(screen.getByText("Las Condes, Santiago")).toBeInTheDocument();
  });

  it("muestra el precio mensual en arriendos", () => {
    render(<PropertyCard property={buildPropertySummary({ operation: "RENT", price: 750 })} />);

    expect(screen.getByText("US$750 /mes")).toBeInTheDocument();
    expect(screen.getByText("Arriendo")).toBeInTheDocument();
  });

  it("usa la imagen principal con texto alternativo, o un marcador si no hay imagen", () => {
    const { rerender } = render(<PropertyCard property={buildPropertySummary()} />);
    expect(screen.queryByRole("img")).toBeNull();

    rerender(
      <PropertyCard
        property={buildPropertySummary({
          mainImage: { id: "imagen", url: "https://res.cloudinary.com/demo/casa.jpg", position: 0, isMain: true },
        })}
      />,
    );
    expect(screen.getByRole("img", { name: "Departamento 3D2B con vista en Las Condes" })).toBeInTheDocument();
  });
});
