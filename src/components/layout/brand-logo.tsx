import Link from "next/link";
import { HouseIcon } from "@/components/ui/icons";

export const BRAND_NAME = "Portal Inmobiliario";

export function BrandLogo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 rounded-md text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <HouseIcon className="h-7 w-7 text-primary" strokeWidth={2} />
      <span>{BRAND_NAME}</span>
    </Link>
  );
}
