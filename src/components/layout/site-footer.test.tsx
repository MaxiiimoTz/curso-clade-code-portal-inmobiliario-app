// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteFooter } from "@/components/layout/site-footer";

vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
}));

describe("SiteFooter", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("muestra los enlaces de exploración y de cuenta", async () => {
    render(await SiteFooter());

    const exploreNavigation = screen.getByRole("navigation", { name: "Explorar propiedades" });
    expect(within(exploreNavigation).getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Propiedades",
      "Comprar",
      "Arrendar",
    ]);

    const accountNavigation = screen.getByRole("navigation", { name: "Cuenta" });
    expect(within(accountNavigation).getByRole("link", { name: "Ingresar" })).toHaveAttribute("href", "/login");
  });

  it("muestra el año actual en el aviso de derechos", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-03-01T12:00:00Z"));

    render(await SiteFooter());

    expect(screen.getByText(/© 2027 Portal Inmobiliario/)).toBeInTheDocument();
  });
});
