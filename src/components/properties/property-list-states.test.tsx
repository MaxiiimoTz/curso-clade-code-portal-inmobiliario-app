// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PropertyListEmpty, PropertyListError } from "@/components/properties/property-list-states";

describe("PropertyListError", () => {
  it("anuncia el error y ejecuta el reintento", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<PropertyListError message="Sin conexión." onRetry={onRetry} isRetrying={false} />);

    expect(screen.getByRole("alert")).toHaveTextContent("No pudimos cargar las propiedades. Sin conexión.");
    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("deshabilita el botón mientras reintenta", () => {
    render(<PropertyListError message="Error." onRetry={vi.fn()} isRetrying />);

    expect(screen.getByRole("button", { name: "Reintentando…" })).toBeDisabled();
  });
});

describe("PropertyListEmpty", () => {
  it("muestra el mensaje y una acción opcional", () => {
    render(
      <PropertyListEmpty message="Sin resultados.">
        <a href="/properties">Ver todas</a>
      </PropertyListEmpty>,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Sin resultados.");
    expect(screen.getByRole("link", { name: "Ver todas" })).toBeInTheDocument();
  });
});
