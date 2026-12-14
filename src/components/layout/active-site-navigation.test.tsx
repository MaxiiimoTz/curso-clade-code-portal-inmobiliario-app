// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ActiveSiteNavigation } from "@/components/layout/active-site-navigation";

const navigationState = vi.hoisted(() => ({
  pathname: "/",
  searchParams: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => navigationState.pathname,
  useSearchParams: () => navigationState.searchParams,
}));

describe("ActiveSiteNavigation", () => {
  beforeEach(() => {
    navigationState.pathname = "/";
    navigationState.searchParams = new URLSearchParams();
  });

  it("marca Inicio en la página principal", () => {
    render(<ActiveSiteNavigation />);
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("aria-current", "page");
  });

  it("marca Comprar cuando la URL filtra por venta", () => {
    navigationState.pathname = "/properties";
    navigationState.searchParams = new URLSearchParams("operation=SALE&bedrooms=3");

    render(<ActiveSiteNavigation />);

    expect(screen.getByRole("link", { name: "Comprar" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Inicio" })).not.toHaveAttribute("aria-current");
  });
});
