import { describe, expect, it } from "vitest";
import {
  formatPropertyPrice,
  formatShortLocation,
  PROPERTY_OPERATION_LABELS,
  PROPERTY_TYPE_LABELS,
} from "@/lib/formatters/property-formatters";
import { PROPERTY_OPERATIONS, PROPERTY_TYPES } from "@/types/property";

describe("formatPropertyPrice", () => {
  it("formatea precios de venta en USD con separador de miles chileno", () => {
    expect(formatPropertyPrice(395_000, "USD", "SALE")).toBe("US$395.000");
    expect(formatPropertyPrice(1_250_000, "USD", "SALE")).toBe("US$1.250.000");
  });

  it("agrega /mes a los arriendos y redondea decimales", () => {
    expect(formatPropertyPrice(750, "USD", "RENT")).toBe("US$750 /mes");
    expect(formatPropertyPrice(1_649.6, "USD", "RENT")).toBe("US$1.650 /mes");
  });
});

describe("formatShortLocation", () => {
  it("muestra comuna y ciudad", () => {
    expect(formatShortLocation("Las Condes", "Santiago")).toBe("Las Condes, Santiago");
  });

  it("muestra solo la comuna cuando coincide con la ciudad", () => {
    expect(formatShortLocation("Concepción", "Concepción")).toBe("Concepción");
    expect(formatShortLocation("Santiago", "santiago")).toBe("Santiago");
  });
});

describe("etiquetas", () => {
  it("tienen una etiqueta en español para cada operación y tipo", () => {
    for (const operation of PROPERTY_OPERATIONS) {
      expect(PROPERTY_OPERATION_LABELS[operation]).toBeTruthy();
    }
    for (const propertyType of PROPERTY_TYPES) {
      expect(PROPERTY_TYPE_LABELS[propertyType]).toBeTruthy();
    }
    expect(PROPERTY_OPERATION_LABELS.RENT).toBe("Arriendo");
  });
});
