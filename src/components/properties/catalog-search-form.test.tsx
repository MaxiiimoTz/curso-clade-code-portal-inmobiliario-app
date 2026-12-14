// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CatalogSearchForm } from "@/components/properties/catalog-search-form";

const SEARCH_LABEL = "Buscar por título, comuna, ciudad, región o descripción";

describe("CatalogSearchForm", () => {
  it("es un formulario de búsqueda accesible con el valor actual", () => {
    render(<CatalogSearchForm currentSearch="providencia" clearSearchHref="/properties" onSearch={vi.fn()} />);

    expect(screen.getByRole("search", { name: "Buscar en el catálogo" })).toBeInTheDocument();
    expect(screen.getByLabelText(SEARCH_LABEL)).toHaveValue("providencia");
    expect(screen.getByLabelText(SEARCH_LABEL)).toHaveAttribute("maxLength", "100");
  });

  it("envía el texto escrito", async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();
    render(<CatalogSearchForm currentSearch="" clearSearchHref="/properties" onSearch={onSearch} />);

    await user.type(screen.getByLabelText(SEARCH_LABEL), "viña del mar{Enter}");

    expect(onSearch).toHaveBeenCalledWith("viña del mar");
  });

  it("muestra el enlace para limpiar solo si hay una búsqueda", () => {
    const { rerender } = render(
      <CatalogSearchForm currentSearch="" clearSearchHref="/properties?operation=SALE" onSearch={vi.fn()} />,
    );
    expect(screen.queryByRole("link", { name: "Limpiar búsqueda" })).toBeNull();

    rerender(
      <CatalogSearchForm currentSearch="nunoa" clearSearchHref="/properties?operation=SALE" onSearch={vi.fn()} />,
    );
    expect(screen.getByRole("link", { name: "Limpiar búsqueda" })).toHaveAttribute(
      "href",
      "/properties?operation=SALE",
    );
  });

  it("actualiza el campo cuando cambia la búsqueda de la URL", () => {
    const { rerender } = render(
      <CatalogSearchForm currentSearch="nunoa" clearSearchHref="/properties" onSearch={vi.fn()} />,
    );

    rerender(<CatalogSearchForm currentSearch="" clearSearchHref="/properties" onSearch={vi.fn()} />);

    expect(screen.getByLabelText(SEARCH_LABEL)).toHaveValue("");
  });
});
