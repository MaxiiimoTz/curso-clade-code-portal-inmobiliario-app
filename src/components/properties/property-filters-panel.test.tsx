// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PropertyFiltersPanel, readFiltersFromForm } from "@/components/properties/property-filters-panel";
import type { PropertyFilters } from "@/lib/property-filters";
import type { PropertyLocations } from "@/types/property-api";

const LOCATIONS: PropertyLocations = {
  communes: [
    { slug: "las-condes", name: "Las Condes" },
    { slug: "nunoa", name: "Ñuñoa" },
  ],
  cities: [{ slug: "santiago", name: "Santiago" }],
  regions: [{ slug: "region-metropolitana", name: "Región Metropolitana" }],
};

function renderPanel(
  overrides: Partial<{
    filters: PropertyFilters;
    activeFilterCount: number;
    locations: PropertyLocations | undefined;
    onApply: (filters: PropertyFilters) => void;
  }> = {},
) {
  return render(
    <PropertyFiltersPanel
      filters={overrides.filters ?? {}}
      activeFilterCount={overrides.activeFilterCount ?? 0}
      locations={"locations" in overrides ? overrides.locations : LOCATIONS}
      clearFiltersHref="/properties?search=jardin"
      onApply={overrides.onApply ?? vi.fn()}
    />,
  );
}

describe("PropertyFiltersPanel", () => {
  it("tiene un campo con etiqueta para cada filtro de la spec", () => {
    renderPanel();

    for (const label of [
      "Operación",
      "Tipo de propiedad",
      "Mínimo",
      "Máximo",
      "Dormitorios",
      "Baños",
      "Superficie útil mínima (m²)",
      "Región",
      "Ciudad",
      "Comuna",
    ]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    expect(screen.getByRole("group", { name: "Precio (USD)" })).toBeInTheDocument();
  });

  it("muestra los filtros actuales", () => {
    renderPanel({
      filters: { operation: "RENT", propertyType: "APARTMENT", maxPrice: 1000, minBedrooms: 2, communeSlug: "nunoa" },
      activeFilterCount: 4,
    });

    expect(screen.getByLabelText("Operación")).toHaveValue("RENT");
    expect(screen.getByLabelText("Tipo de propiedad")).toHaveValue("APARTMENT");
    expect(screen.getByLabelText("Máximo")).toHaveValue(1000);
    expect(screen.getByLabelText("Dormitorios")).toHaveValue("2");
    expect(screen.getByLabelText("Comuna")).toHaveDisplayValue("Ñuñoa");
    expect(screen.getByRole("link", { name: "Limpiar filtros" })).toHaveAttribute("href", "/properties?search=jardin");
  });

  it("aplica los filtros elegidos e ignora los campos vacíos", async () => {
    const onApply = vi.fn();
    const user = userEvent.setup();
    renderPanel({ onApply });

    await user.selectOptions(screen.getByLabelText("Operación"), "Venta");
    await user.selectOptions(screen.getByLabelText("Baños"), "2 o más");
    await user.type(screen.getByLabelText("Mínimo"), "100000");
    await user.type(screen.getByLabelText("Superficie útil mínima (m²)"), "80");
    await user.selectOptions(screen.getByLabelText("Región"), "Región Metropolitana");
    await user.click(screen.getByRole("button", { name: "Aplicar filtros" }));

    expect(onApply).toHaveBeenCalledWith({
      operation: "SALE",
      minPrice: 100000,
      minBathrooms: 2,
      minUsableArea: 80,
      regionSlug: "region-metropolitana",
    });
  });

  it("deshabilita las ubicaciones mientras cargan sin perder la selección actual", () => {
    renderPanel({ locations: undefined, filters: { communeSlug: "las-condes" } });

    expect(screen.getByLabelText("Comuna")).toBeDisabled();
    expect(screen.getByLabelText("Comuna")).toHaveValue("las-condes");
    expect(screen.getByLabelText("Región")).toHaveDisplayValue("Cargando…");
  });

  it("en móvil se despliega con un botón que indica la cantidad de filtros", async () => {
    const user = userEvent.setup();
    renderPanel({ filters: { propertyType: "HOUSE", minBedrooms: 4 }, activeFilterCount: 2 });

    const toggleButton = screen.getByRole("button", { name: /Filtros \(2\)/ });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("form", { name: "Filtrar propiedades" })).toHaveClass("hidden", "lg:flex");

    await user.click(toggleButton);

    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("form", { name: "Filtrar propiedades" })).toHaveClass("flex");
  });
});

describe("readFiltersFromForm", () => {
  it("aplica las mismas reglas que la URL", () => {
    const formData = new FormData();
    formData.set("type", "OFFICE");
    formData.set("minPrice", "500");
    formData.set("maxPrice", "100");
    formData.set("bedrooms", "");
    formData.set("commune", "las-condes");

    expect(readFiltersFromForm(formData)).toEqual({ propertyType: "OFFICE", minPrice: 500, communeSlug: "las-condes" });
  });
});
