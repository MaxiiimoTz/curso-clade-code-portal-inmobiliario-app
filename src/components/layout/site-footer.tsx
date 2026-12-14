import { cacheLife } from "next/cache";
import Link from "next/link";
import { BRAND_NAME, BrandLogo } from "@/components/layout/brand-logo";
import { PUBLIC_NAVIGATION_ITEMS } from "@/lib/navigation";

const EXPLORE_LINKS = PUBLIC_NAVIGATION_ITEMS.filter((item) => item.pathname === "/properties");
const ACCOUNT_LINKS = PUBLIC_NAVIGATION_ITEMS.filter((item) => item.isCallToAction);

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

type FooterLinkGroupProps = {
  title: string;
  links: typeof PUBLIC_NAVIGATION_ITEMS;
};

function FooterLinkGroup({ title, links }: FooterLinkGroupProps) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function SiteFooter() {
  const currentYear = await getCurrentYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="sm:col-span-2">
          <BrandLogo />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Encuentra casas, departamentos, oficinas y terrenos en venta y arriendo en todo Chile.
          </p>
        </div>
        <nav aria-label="Explorar propiedades">
          <FooterLinkGroup title="Explorar" links={EXPLORE_LINKS} />
        </nav>
        <nav aria-label="Cuenta">
          <FooterLinkGroup title="Cuenta" links={ACCOUNT_LINKS} />
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto w-full max-w-7xl px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
          © {currentYear} {BRAND_NAME}. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
