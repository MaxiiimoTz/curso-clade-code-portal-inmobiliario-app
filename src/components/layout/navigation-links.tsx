import Link from "next/link";
import { cn } from "@/lib/class-names";
import type { NavigationItem } from "@/lib/navigation";

type NavigationLinksProps = {
  items: readonly NavigationItem[];
  activeHref: string | null;
  orientation: "horizontal" | "vertical";
  onNavigate?: () => void;
};

export function NavigationLinks({ items, activeHref, orientation, onNavigate }: NavigationLinksProps) {
  const isVertical = orientation === "vertical";

  return (
    <ul className={cn("flex", isVertical ? "flex-col gap-1" : "items-center gap-1 lg:gap-2")}>
      {items.map((item) => {
        const isActive = item.href === activeHref;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "block rounded-md px-3 py-2 text-sm font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                isVertical && "px-4 py-3 text-base",
                item.isCallToAction
                  ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                  : "text-muted-foreground hover:bg-primary-soft hover:text-foreground",
                isVertical && item.isCallToAction && "mt-2 text-center",
                !item.isCallToAction && isActive && "bg-primary-soft text-primary",
                !isVertical && item.isCallToAction && "ml-2",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
