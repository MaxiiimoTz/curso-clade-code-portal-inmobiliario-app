// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pagination } from "@/components/properties/pagination";

const getPageHref = (page: number) => `/properties?page=${page}`;

describe("Pagination", () => {
  it("no se muestra cuando hay una sola página", () => {
    const { container } = render(<Pagination currentPage={1} totalPages={1} getPageHref={getPageHref} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("enlaza cada página y marca la actual con aria-current", () => {
    render(<Pagination currentPage={2} totalPages={3} getPageHref={getPageHref} />);

    expect(screen.getByRole("navigation", { name: "Paginación" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Página 1" })).toHaveAttribute("href", "/properties?page=1");
    expect(screen.getByRole("link", { name: "Página 2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Página 3" })).not.toHaveAttribute("aria-current");
  });

  it("enlaza a la página anterior y siguiente", () => {
    render(<Pagination currentPage={2} totalPages={3} getPageHref={getPageHref} />);

    expect(screen.getByRole("link", { name: "Página anterior" })).toHaveAttribute("href", "/properties?page=1");
    expect(screen.getByRole("link", { name: "Página siguiente" })).toHaveAttribute("href", "/properties?page=3");
  });

  it("deshabilita Anterior en la primera página y Siguiente en la última", () => {
    const { rerender } = render(<Pagination currentPage={1} totalPages={3} getPageHref={getPageHref} />);
    expect(screen.queryByRole("link", { name: "Página anterior" })).toBeNull();
    expect(screen.getByText("‹ Anterior")).toHaveAttribute("aria-disabled", "true");

    rerender(<Pagination currentPage={3} totalPages={3} getPageHref={getPageHref} />);
    expect(screen.queryByRole("link", { name: "Página siguiente" })).toBeNull();
  });

  it("desde una página fuera de rango, Anterior lleva a la última página existente", () => {
    render(<Pagination currentPage={9} totalPages={3} getPageHref={getPageHref} />);

    expect(screen.getByRole("link", { name: "Página anterior" })).toHaveAttribute("href", "/properties?page=3");
  });
});
