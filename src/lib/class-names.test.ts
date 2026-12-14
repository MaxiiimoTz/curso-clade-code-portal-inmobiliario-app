import { describe, expect, it } from "vitest";
import { cn } from "@/lib/class-names";

describe("cn", () => {
  it("combina clases simples", () => {
    expect(cn("flex", "items-center")).toBe("flex items-center");
  });

  it("omite valores falsos y condicionales desactivados", () => {
    const isActive = false;
    expect(cn("base", isActive && "active", null, undefined, { hidden: false })).toBe("base");
  });

  it("resuelve conflictos de Tailwind dejando la última clase", () => {
    expect(cn("p-2 text-sm", "p-4")).toBe("text-sm p-4");
  });
});
