// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SiteNavigation } from "@/components/layout/site-navigation";

const EXPECTED_LINKS = [
  { name: "Inicio", href: "/" },
  { name: "Propiedades", href: "/properties" },
  { name: "Comprar", href: "/properties?operation=SALE" },
  { name: "Arrendar", href: "/properties?operation=RENT" },
  { name: "Ingresar", href: "/login" },
];

function getMainNavigation() {
  return screen.getByRole("navigation", { name: "Navegación principal" });
}

describe("SiteNavigation", () => {
  it("muestra los enlaces de navegación pública con sus rutas", () => {
    render(<SiteNavigation activeHref={null} />);

    const navigation = getMainNavigation();
    for (const expectedLink of EXPECTED_LINKS) {
      expect(within(navigation).getByRole("link", { name: expectedLink.name })).toHaveAttribute(
        "href",
        expectedLink.href,
      );
    }
  });

  it("marca solo el enlace activo con aria-current", () => {
    render(<SiteNavigation activeHref="/properties?operation=RENT" />);

    expect(screen.getByRole("link", { name: "Arrendar" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Comprar" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Propiedades" })).not.toHaveAttribute("aria-current");
  });

  it("abre y cierra el menú móvil con el botón", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation activeHref={null} />);

    const toggleButton = screen.getByRole("button", { name: "Abrir menú" });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("mobile-navigation-menu")).toBeNull();

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    expect(toggleButton).toHaveAccessibleName("Cerrar menú");
    expect(document.getElementById("mobile-navigation-menu")).toBeInTheDocument();

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("mobile-navigation-menu")).toBeNull();
  });

  it("cierra el menú móvil al elegir un enlace", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation activeHref={null} />);

    await user.click(screen.getByRole("button", { name: "Abrir menú" }));
    const mobileMenu = document.getElementById("mobile-navigation-menu");
    expect(mobileMenu).not.toBeNull();

    // jsdom no implementa la navegación entre documentos: se evita la acción por defecto.
    const preventDocumentNavigation = (event: MouseEvent) => event.preventDefault();
    document.addEventListener("click", preventDocumentNavigation);

    await user.click(within(mobileMenu as HTMLElement).getByRole("link", { name: "Comprar" }));
    expect(document.getElementById("mobile-navigation-menu")).toBeNull();

    document.removeEventListener("click", preventDocumentNavigation);
  });

  it("cierra el menú móvil con Escape y devuelve el foco al botón", async () => {
    const user = userEvent.setup();
    render(<SiteNavigation activeHref={null} />);

    const toggleButton = screen.getByRole("button", { name: "Abrir menú" });
    await user.click(toggleButton);
    await user.keyboard("{Escape}");

    expect(document.getElementById("mobile-navigation-menu")).toBeNull();
    expect(toggleButton).toHaveFocus();
  });
});
