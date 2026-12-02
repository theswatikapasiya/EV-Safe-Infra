import { motion } from 'framer-motion';
import {
  ArrowRight,
  Lock,
  Radio,
  ShieldCheck,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const TOPOLOGY_NODES = [
  {
    id: 'vehicle',
    label: 'Connected EV',
    detail: 'Identity verified · ISO 15118 profile',
    icon: Zap,
  },
  {
    id: 'station',
    label: 'Charging Station',
    detail: 'OCPP endpoint · Load & thermal telemetry',
    icon: Radio,
  },
  {
    id: 'security',
    label: 'Security Boundary',
    detail: 'Role-gated commands · Event inspection',
    icon: ShieldCheck,
  },
] as const;

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-border bg-background"
    >
      {/* Subtle architectural grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--border-default) 1px, transparent 1px), linear-gradient(to bottom, var(--border-default) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage:
            'radial-gradient(ellipse 80% 70% at 50% 25%, #000 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 25%, #000 35%, transparent 100%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        {/* Top copy block */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 shadow-xs">
            <span
              className="size-1.5 rounded-full bg-primary"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-secondary-foreground">
              Secure EV Charging Infrastructure &amp; Operations
            </span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.1]">
            Intelligent EV Charging Infrastructure.{' '}
            <span className="text-primary">Secured by Design.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-secondary-foreground sm:text-[17px]">
            Manage charging infrastructure, monitor operations, and protect
            connected mobility systems through a unified platform built with
            security at its core.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <a href="#platform">
                <span>Explore the Platform</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              <a href="#security">
                <Lock className="size-4" aria-hidden="true" />
                <span>Discover Security</span>
              </a>
            </Button>
          </div>
        </motion.div>

        {/* Integrated Architectural Infrastructure Schematic */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.2, 0, 0, 1] }}
          className="mt-12 sm:mt-14"
        >
          <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
            {/* Schematic Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/60 px-4 py-2.5 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-foreground">
                  EVSAFEINFRA // ARCHITECTURE OVERVIEW
                </span>
              </div>
              <Badge variant="outline" className="font-mono text-[11px]">
                Illustrative System Schematic
              </Badge>
            </div>

            {/* Interactive / Responsive Topology Canvas */}
            <div className="grid items-center gap-6 p-5 sm:p-7 lg:grid-cols-12">
              {/* Left & Center: Vector EV + Charger + Network Conduit */}
              <div className="lg:col-span-8">
                <div className="rounded-lg border border-border bg-background/70 p-4 sm:p-6">
                  <svg
                    viewBox="0 0 680 250"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-auto w-full"
                    role="img"
                    aria-label="Illustrative EV charging infrastructure schematic connecting an electric vehicle, charging station, security boundary, and central operations"
                  >
                    {/* Subtle Grid Floor */}
                    <line
                      x1="20"
                      y1="195"
                      x2="660"
                      y2="195"
                      className="stroke-border"
                      strokeWidth="1.5"
                    />

                    {/* EV Silhouette */}
                    <g>
                      <path
                        d="M54 166C54 156 60 144 74 140L110 120C120 114 134 111 152 111H198C216 111 232 117 244 127L266 142C276 145 282 153 282 164V176C282 180 278 183 273 183H256M208 183H126M78 183H61C57 183 54 180 54 176V166Z"
                        className="fill-surface stroke-foreground"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      {/* EV Cabin Window */}
                      <path
                        d="M118 139L138 122H196C208 122 220 126 232 136L238 139H118Z"
                        className="fill-primary/10 stroke-border-strong"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      {/* Wheels */}
                      <circle
                        cx="102"
                        cy="183"
                        r="16"
                        className="fill-surface stroke-foreground"
                        strokeWidth="1.8"
                      />
                      <circle cx="102" cy="183" r="6" className="fill-primary/25" />
                      <circle
                        cx="232"
                        cy="183"
                        r="16"
                        className="fill-surface stroke-foreground"
                        strokeWidth="1.8"
                      />
                      <circle cx="232" cy="183" r="6" className="fill-primary/25" />

                      {/* Vehicle Tag */}
                      <rect
                        x="60"
                        y="64"
                        width="136"
                        height="30"
                        rx="6"
                        className="fill-surface stroke-border"
                      />
                      <circle cx="75" cy="79" r="3.5" className="fill-success" />
                      <text
                        x="86"
                        y="83"
                        className="fill-foreground font-mono text-[11px]"
                      >
                        EV-NODE // VERIFIED
                      </text>
                      <line
                        x1="128"
                        y1="94"
                        x2="128"
                        y2="111"
                        className="stroke-border-strong"
                        strokeDasharray="3 3"
                      />
                    </g>

                    {/* Charging Cable Connection (EV -> Station) */}
                    <path
                      d="M282 158C304 158 310 176 332 176C348 176 352 152 366 152"
                      className="stroke-primary"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <motion.circle
                      r="4"
                      className="fill-primary"
                      initial={{ cx: 282, cy: 158, opacity: 0.4 }}
                      animate={{
                        cx: [282, 316, 344, 366],
                        cy: [158, 174, 168, 152],
                        opacity: [0.4, 1, 1, 0.4],
                      }}
                      transition={{
                        duration: 2.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />

                    {/* Charging Station Pedestal */}
                    <g>
                      <rect
                        x="366"
                        y="76"
                        width="72"
                        height="119"
                        rx="8"
                        className="fill-surface stroke-foreground"
                        strokeWidth="1.8"
                      />
                      <rect
                        x="378"
                        y="92"
                        width="48"
                        height="34"
                        rx="4"
                        className="fill-primary/10 stroke-primary/40"
                        strokeWidth="1.2"
                      />
                      <text
                        x="402"
                        y="108"
                        textAnchor="middle"
                        className="fill-primary font-mono text-[9px] font-semibold"
                      >
                        DC-FAST
                      </text>
                      <text
                        x="402"
                        y="120"
                        textAnchor="middle"
                        className="fill-muted-foreground font-mono text-[8px]"
                      >
                        PORT A
                      </text>
                      <circle cx="402" cy="146" r="6" className="fill-success/20 stroke-success" />
                      <circle cx="402" cy="146" r="2.5" className="fill-success" />
                      <rect
                        x="386"
                        y="165"
                        width="32"
                        height="16"
                        rx="3"
                        className="fill-muted stroke-border"
                      />
                    </g>

                    {/* Station -> Trust Boundary -> Control Plane Link */}
                    <line
                      x1="438"
                      y1="135"
                      x2="516"
                      y2="135"
                      className="stroke-border-strong"
                      strokeWidth="1.8"
                      strokeDasharray="4 4"
                    />
                    <motion.circle
                      cy="135"
                      r="3.5"
                      className="fill-accent"
                      initial={{ cx: 438, opacity: 0.4 }}
                      animate={{ cx: [438, 516], opacity: [0.4, 1, 0.4] }}
                      transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    />

                    {/* Security Boundary Shield Gate */}
                    <g>
                      <rect
                        x="460"
                        y="112"
                        width="34"
                        height="46"
                        rx="6"
                        className="fill-surface stroke-primary"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M477 123L485 126.5V132.5C485 137.5 481.6 141.6 477 142.8C472.4 141.6 469 137.5 469 132.5V126.5L477 123Z"
                        className="fill-primary/15 stroke-primary"
                        strokeWidth="1.3"
                      />
                      <text
                        x="477"
                        y="174"
                        textAnchor="middle"
                        className="fill-muted-foreground font-mono text-[9px]"
                      >
                        TLS / RBAC
                      </text>
                    </g>

                    {/* Operations & Security Control Node */}
                    <g>
                      <rect
                        x="516"
                        y="58"
                        width="138"
                        height="137"
                        rx="8"
                        className="fill-surface stroke-border-strong"
                        strokeWidth="1.6"
                      />
                      <rect
                        x="516"
                        y="58"
                        width="138"
                        height="28"
                        rx="8"
                        className="fill-muted"
                      />
                      <text
                        x="530"
                        y="76"
                        className="fill-foreground font-mono text-[10px] font-semibold"
                      >
                        CONTROL PLANE
                      </text>

                      {/* Sub-layers inside Control Plane */}
                      <rect
                        x="528"
                        y="96"
                        width="114"
                        height="24"
                        rx="4"
                        className="fill-background stroke-border"
                      />
                      <text
                        x="536"
                        y="112"
                        className="fill-foreground font-mono text-[9.5px]"
                      >
                        Session Lifecycle
                      </text>

                      <rect
                        x="528"
                        y="126"
                        width="114"
                        height="24"
                        rx="4"
                        className="fill-background stroke-border"
                      />
                      <text
                        x="536"
                        y="142"
                        className="fill-foreground font-mono text-[9.5px]"
                      >
                        Energy &amp; Billing
                      </text>

                      <rect
                        x="528"
                        y="156"
                        width="114"
                        height="24"
                        rx="4"
                        className="fill-primary/10 stroke-primary/35"
                      />
                      <text
                        x="536"
                        y="172"
                        className="fill-primary font-mono text-[9.5px] font-medium"
                      >
                        Security Telemetry
                      </text>
                    </g>
                  </svg>
                </div>
              </div>

              {/* Right Column: Integrated Architecture Layers */}
              <div className="space-y-3 lg:col-span-4">
                <p className="text-label uppercase tracking-wider text-muted-foreground">
                  Unified Control Layers
                </p>
                {TOPOLOGY_NODES.map((node) => {
                  const Icon = node.icon;
                  return (
                    <div
                      key={node.id}
                      className="flex items-start gap-3 rounded-lg border border-border bg-background/70 p-3.5 transition-colors hover:border-border-strong"
                    >
                      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          {node.label}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {node.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

