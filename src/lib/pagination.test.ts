import { describe, expect, it } from "vitest";
import { getPaginationItems, type PaginationItem } from "@/lib/pagination";

function describeItems(items: PaginationItem[]): string {
  return items.map((item) => (item.type === "page" ? String(item.page) : "…")).join(" ");
}

describe("getPaginationItems", () => {
  it("no muestra páginas si no hay resultados y una sola si hay una página", () => {
    expect(getPaginationItems(1, 0)).toEqual([]);
    expect(describeItems(getPaginationItems(1, 1))).toBe("1");
  });

  it("muestra todas las páginas cuando son pocas", () => {
    expect(describeItems(getPaginationItems(1, 2))).toBe("1 2");
    expect(describeItems(getPaginationItems(3, 5))).toBe("1 2 3 4 5");
  });

  it("usa puntos suspensivos para los saltos grandes", () => {
    expect(describeItems(getPaginationItems(5, 10))).toBe("1 … 4 5 6 … 10");
    expect(describeItems(getPaginationItems(1, 10))).toBe("1 2 … 10");
    expect(describeItems(getPaginationItems(10, 10))).toBe("1 … 9 10");
  });

  it("muestra el número en lugar de … cuando solo falta una página", () => {
    expect(describeItems(getPaginationItems(4, 10))).toBe("1 2 3 4 5 … 10");
  });

  it("genera claves únicas para los puntos suspensivos", () => {
    const ellipsisKeys = getPaginationItems(5, 10)
      .filter((item) => item.type === "ellipsis")
      .map((item) => (item.type === "ellipsis" ? item.key : ""));
    expect(new Set(ellipsisKeys).size).toBe(2);
  });
});
