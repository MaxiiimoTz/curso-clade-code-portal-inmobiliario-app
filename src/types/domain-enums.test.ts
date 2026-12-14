import { describe, expect, expectTypeOf, it } from "vitest";
import * as DatabaseEnums from "@/generated/prisma/enums";
import {
  CURRENCIES,
  isPropertyOperation,
  isPropertyType,
  PROPERTY_OPERATIONS,
  PROPERTY_TYPES,
  type Currency,
  type PropertyOperation,
  type PropertyType,
} from "@/types/property";
import { USER_ROLES, type UserRole } from "@/types/user";

describe("tipos de dominio sincronizados con el esquema de base de datos", () => {
  it("las operaciones coinciden con el enum PropertyOperation", () => {
    expect([...PROPERTY_OPERATIONS]).toEqual(Object.values(DatabaseEnums.PropertyOperation));
    expectTypeOf<PropertyOperation>().toEqualTypeOf<DatabaseEnums.PropertyOperation>();
  });

  it("los tipos de propiedad coinciden con el enum PropertyType", () => {
    expect([...PROPERTY_TYPES]).toEqual(Object.values(DatabaseEnums.PropertyType));
    expectTypeOf<PropertyType>().toEqualTypeOf<DatabaseEnums.PropertyType>();
  });

  it("las monedas coinciden con el enum Currency y soportan USD", () => {
    expect([...CURRENCIES]).toEqual(Object.values(DatabaseEnums.Currency));
    expect(CURRENCIES).toContain("USD");
    expectTypeOf<Currency>().toEqualTypeOf<DatabaseEnums.Currency>();
  });

  it("los roles coinciden con el enum UserRole", () => {
    expect([...USER_ROLES]).toEqual(Object.values(DatabaseEnums.UserRole));
    expectTypeOf<UserRole>().toEqualTypeOf<DatabaseEnums.UserRole>();
  });
});

describe("guardas de tipo", () => {
  it("isPropertyOperation acepta solo operaciones válidas", () => {
    expect(isPropertyOperation("SALE")).toBe(true);
    expect(isPropertyOperation("RENT")).toBe(true);
    expect(isPropertyOperation("sale")).toBe(false);
    expect(isPropertyOperation(undefined)).toBe(false);
  });

  it("isPropertyType acepta solo tipos válidos", () => {
    expect(isPropertyType("APARTMENT")).toBe(true);
    expect(isPropertyType("CASTLE")).toBe(false);
    expect(isPropertyType(42)).toBe(false);
  });
});
