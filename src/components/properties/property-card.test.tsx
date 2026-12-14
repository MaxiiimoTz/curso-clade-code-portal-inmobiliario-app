// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getPropertyHighlights, PropertyCard } from "@/components/properties/property-card";
import { buildPropertySummary } from "@/test/fixtures/property-fixtures";

const CLOUDINARY_IMAGE = {
  id: "imagen",
  url: "https://res.cloudinary.com/demo/casa.jpg",
  position: 0,
  isMain: true,
};

describe("PropertyCard", () => {
  it("muestra precio, tipo, título enlazado al detalle, operación y ubicación", () => {
    render(<PropertyCard property={buildPropertySummary()} />);

    expect(screen.getByText("US$395.000")).toBeInTheDocument();
    expect(screen.getByText("Departamento")).toBeInTheDocument();
    expect(screen.getByText("Venta")).toBeInTheDocument();
    expect(screen.getByText("Las Condes, Santiago")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Departamento 3D2B con vista en Las Condes" })).toHaveAttribute(
      "href",
      "/properties/00000000-0000-7000-8000-000000000001",
    );
  });

  it("muestra dormitorios, baños y superficie útil", () => {
    render(<PropertyCard property={buildPropertySummary({ bedrooms: 3, bathrooms: 1, usableAreaSquareMeters: 95.5 })} />);

    const highlights = screen.getByRole("list", { name: "Características principales" });
    expect(within(highlights).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "3 dormitorios",
      "1 baño",
      "95,5 m² útiles",
    ]);
  });

  it("omite los datos que no corresponden, como en un terreno", () => {
    render(
      <PropertyCard
        property={buildPropertySummary({
          propertyType: "LAND",
          bedrooms: null,
          bathrooms: null,
          usableAreaSquareMeters: null,
        })}
      />,
    );

    expect(screen.getByText("Terreno")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Características principales" })).toBeNull();
  });

  it("muestra el precio mensual y la etiqueta de arriendo", () => {
    render(<PropertyCard property={buildPropertySummary({ operation: "RENT", price: 750 })} />);

    expect(screen.getByText("US$750 /mes")).toBeInTheDocument();
    expect(screen.getByText("Arriendo")).toBeInTheDocument();
  });

  it("usa la imagen principal con texto alternativo descriptivo, o un marcador si no hay imagen", () => {
    const { rerender } = render(<PropertyCard property={buildPropertySummary()} />);
    expect(screen.queryByRole("img")).toBeNull();

    rerender(<PropertyCard property={buildPropertySummary({ mainImage: CLOUDINARY_IMAGE })} />);
    expect(
      screen.getByRole("img", { name: "Departamento: Departamento 3D2B con vista en Las Condes" }),
    ).toBeInTheDocument();
  });

  it("muestra solo la comuna cuando coincide con la ciudad", () => {
    render(<PropertyCard property={buildPropertySummary({ commune: "Concepción", city: "Concepción" })} />);

    expect(screen.getByText("Concepción")).toBeInTheDocument();
  });
});

describe("getPropertyHighlights", () => {
  it("presenta un estudio cuando hay 0 dormitorios", () => {
    const labels = getPropertyHighlights(buildPropertySummary({ bedrooms: 0 })).map((highlight) => highlight.label);
    expect(labels[0]).toBe("Estudio");
  });

  it("devuelve una lista vacía si no hay datos", () => {
    expect(
      getPropertyHighlights(buildPropertySummary({ bedrooms: null, bathrooms: null, usableAreaSquareMeters: null })),
    ).toEqual([]);
  });
});
