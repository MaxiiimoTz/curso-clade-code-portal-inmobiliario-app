// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeroSearchForm } from "@/components/home/hero-search-form";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("HeroSearchForm", () => {
  beforeEach(() => {
    push.mockReset();
  });

  it("tiene campos con etiquetas accesibles", () => {
    render(<HeroSearchForm />);

    expect(screen.getByRole("search", { name: "Buscar propiedades" })).toBeInTheDocument();
    expect(screen.getByLabelText("¿Dónde buscas?")).toBeInTheDocument();
    expect(screen.getByLabelText("Operación")).toBeInTheDocument();
  });

  it("navega al catálogo con la búsqueda y la operación en la URL", async () => {
    const user = userEvent.setup();
    render(<HeroSearchForm />);

    await user.type(screen.getByLabelText("¿Dónde buscas?"), "  Providencia ");
    await user.selectOptions(screen.getByLabelText("Operación"), "Arrendar");
    await user.click(screen.getByRole("button", { name: "Buscar" }));

    expect(push).toHaveBeenCalledWith("/properties?search=Providencia&operation=RENT");
  });

  it("navega al catálogo completo si se envía vacío (también con Enter)", async () => {
    const user = userEvent.setup();
    render(<HeroSearchForm />);

    await user.type(screen.getByLabelText("¿Dónde buscas?"), "{Enter}");

    expect(push).toHaveBeenCalledWith("/properties");
  });
});
