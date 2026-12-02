import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';

import { APP_CONFIG, ROUTES } from '@/config/app';

export function AuthBrandPanel() {
  return (
    <aside
      aria-label="EVSafeInfra platform identity"
      className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-primary p-10 text-primary-foreground lg:flex xl:p-12"
    >
      {/* Subtle architectural line grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(250 249 246 / 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgb(250 249 246 / 0.25) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage:
            'radial-gradient(ellipse 90% 80% at 30% 45%, #000 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 80% at 30% 45%, #000 35%, transparent 100%)',
        }}
      />

      {/* Top Brand Header */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <Link
          to={ROUTES.root}
          className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M14 2.25L24.25 6.75V13.85C24.25 19.72 19.87 24.46 14 25.75C8.13 24.46 3.75 19.72 3.75 13.85V6.75L14 2.25Z"
              stroke="currentColor"
              strokeOpacity="0.9"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M11.25 8.5V11.25M16.75 8.5V11.25"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M9.5 11.25H18.5V13.5C18.5 15.9853 16.4853 18 14 18C11.5147 18 9.5 15.9853 9.5 13.5V11.25Z"
              fill="currentColor"
              fillOpacity="0.95"
            />
            <path
              d="M14 18V22"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">
            {APP_CONFIG.name}
          </span>
        </Link>

        <Link
          to={ROUTES.root}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Home</span>
        </Link>
      </div>

      {/* Middle Headline + Restrained EV Infrastructure Diagram */}
      <div className="relative z-10 my-auto py-10">
        <p className="font-mono text-[11px] uppercase tracking-widest text-primary-foreground/75">
          {APP_CONFIG.tagline}
        </p>

        <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight">
          Charging infrastructure. Connected. Protected.
        </h2>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/80">
          Manage your vehicles, charging activity, and infrastructure
          interactions through a platform designed with security at its core.
        </p>

        {/* Restrained Architectural Charger & Trust Node Schematic */}
        <div className="mt-8 rounded-lg border border-primary-foreground/15 bg-black/15 p-5">
          <div className="mb-3 flex items-center justify-between text-[11px] font-mono text-primary-foreground/75">
            <span>INFRASTRUCTURE ACCESS BOUNDARY</span>
            <span className="inline-flex items-center gap-1">
              <Lock className="size-3" aria-hidden="true" />
              <span>TLS / RBAC</span>
            </span>
          </div>

          <svg
            viewBox="0 0 420 130"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-auto w-full"
            role="img"
            aria-label="Abstract EV charging node connected to verified identity and station control"
          >
            {/* Base Line */}
            <line
              x1="16"
              y1="106"
              x2="404"
              y2="106"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1.2"
            />

            {/* Charger Outline */}
            <rect
              x="28"
              y="26"
              width="48"
              height="80"
              rx="6"
              stroke="currentColor"
              strokeOpacity="0.85"
              strokeWidth="1.5"
            />
            <rect
              x="38"
              y="38"
              width="28"
              height="20"
              rx="3"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeOpacity="0.45"
            />
            <circle cx="52" cy="76" r="5" fill="#10b981" fillOpacity="0.9" />

            {/* Energy & Data Conduit */}
            <path
              d="M76 66H172"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path
              d="M224 66H318"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Identity / Security Gate Node */}
            <rect
              x="172"
              y="40"
              width="52"
              height="52"
              rx="8"
              fill="currentColor"
              fillOpacity="0.1"
              stroke="currentColor"
              strokeOpacity="0.7"
              strokeWidth="1.4"
            />
            <path
              d="M198 52L208 56.5V64C208 70.2 203.7 75.3 198 76.8C192.3 75.3 188 70.2 188 64V56.5L198 52Z"
              stroke="#6ee7b7"
              strokeWidth="1.4"
              fill="#10b981"
              fillOpacity="0.2"
            />

            {/* Control Node */}
            <rect
              x="318"
              y="32"
              width="74"
              height="74"
              rx="7"
              stroke="currentColor"
              strokeOpacity="0.7"
              strokeWidth="1.4"
            />
            <line
              x1="330"
              y1="52"
              x2="380"
              y2="52"
              stroke="currentColor"
              strokeOpacity="0.55"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <line
              x1="330"
              y1="66"
              x2="372"
              y2="66"
              stroke="currentColor"
              strokeOpacity="0.4"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <line
              x1="330"
              y1="80"
              x2="364"
              y2="80"
              stroke="#6ee7b7"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-primary-foreground/15 pt-3 text-[11px] font-mono text-primary-foreground/75">
            <span>01. Station Node</span>
            <span className="text-center">02. Verified Gate</span>
            <span className="text-right">03. Control Plane</span>
          </div>
        </div>
      </div>

      {/* Bottom Security Note */}
      <div className="relative z-10 flex items-center gap-2 border-t border-primary-foreground/15 pt-5 text-xs text-primary-foreground/75">
        <ShieldCheck className="size-4 shrink-0 text-[#6ee7b7]" aria-hidden="true" />
        <span>
          Role-scoped session architecture for EV owners and infrastructure
          operators.
        </span>
      </div>
    </aside>
  );
}

