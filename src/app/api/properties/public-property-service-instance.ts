import "server-only";
import { createPrismaPublicPropertyRepository } from "@/repositories/public-property-repository";
import { createPublicPropertyService } from "@/services/public-property-service";

/** Composición de dependencias para las rutas públicas de propiedades. */
export const publicPropertyService = createPublicPropertyService(createPrismaPublicPropertyRepository());
