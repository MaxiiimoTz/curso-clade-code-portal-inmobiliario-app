import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** Base común: iconos decorativos de trazo, ocultos para lectores de pantalla. */
function OutlineIcon({ children, ...svgProps }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...svgProps}
    >
      {children}
    </svg>
  );
}

export function HouseIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M10 21v-6h4v6" />
    </OutlineIcon>
  );
}

export function BedIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M3 18V7" />
      <path d="M3 14h18v4" />
      <path d="M21 14v-2a3 3 0 0 0-3-3h-7v5" />
      <circle cx="7" cy="11" r="1.5" />
    </OutlineIcon>
  );
}

export function BathIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3Z" />
      <path d="M6 12V6a2 2 0 0 1 3.5-1.3" />
      <path d="M7 19l-1 2M17 19l1 2" />
    </OutlineIcon>
  );
}

export function AreaIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <rect x="4" y="4" width="16" height="16" rx="1.5" />
      <path d="M4 9h3M4 14h3M9 4v3M14 4v3" />
    </OutlineIcon>
  );
}

export function LocationIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </OutlineIcon>
  );
}
