/**
 * Roles de usuario compartidos por frontend y backend.
 * Deben coincidir con el enum UserRole de prisma/schema.prisma (lo verifica domain-enums.test.ts).
 */
export const USER_ROLES = ["USER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];
