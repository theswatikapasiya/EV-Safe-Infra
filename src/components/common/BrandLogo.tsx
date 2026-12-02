import { cn } from '@/utils/cn';

export interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
}

/**
 * Custom EVSafeInfra emblem combining:
 * - Architectural hexagonal security shield (infrastructure & protection)
 * - EV connector prongs & central energy conduit (charging & energy)
 */
export function BrandLogo({
  className,
  showWordmark = true,
}: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Shield / Infrastructure Node Perimeter */}
        <path
          d="M14 2.25L24.25 6.75V13.85C24.25 19.72 19.87 24.46 14 25.75C8.13 24.46 3.75 19.72 3.75 13.85V6.75L14 2.25Z"
          className="fill-primary/10 stroke-primary"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Connector Prongs */}
        <path
          d="M11.25 8.5V11.25M16.75 8.5V11.25"
          className="stroke-primary"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Plug Housing */}
        <path
          d="M9.5 11.25H18.5V13.5C18.5 15.9853 16.4853 18 14 18C11.5147 18 9.5 15.9853 9.5 13.5V11.25Z"
          className="fill-primary stroke-primary"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Grounded Energy Conduit */}
        <path
          d="M14 18V22"
          className="stroke-primary"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Inner Signal Indicator */}
        <circle cx="14" cy="14.2" r="1.35" className="fill-primary-foreground" />
      </svg>

      {showWordmark ? (
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          EVSafe<span className="text-primary">Infra</span>
        </span>
      ) : null}
    </span>
  );
}

