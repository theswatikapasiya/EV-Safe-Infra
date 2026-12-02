import * as React from 'react';
import { motion } from 'framer-motion';
import {
  FileCheck2,
  KeyRound,
  Radar,
  Shield,
} from 'lucide-react';

interface SecurityDomain {
  title: string;
  description: string;
  objective: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SECURITY_DOMAINS: SecurityDomain[] = [
  {
    title: 'Identity & Access',
    description: 'Authentication, authorization, and role-based access.',
    objective: 'Scoped operator, owner, and station permissions',
    icon: KeyRound,
  },
  {
    title: 'Infrastructure Protection',
    description:
      'Monitoring infrastructure activity and suspicious interactions.',
    objective: 'Boundary visibility across charger and API channels',
    icon: Shield,
  },
  {
    title: 'Detection & Response',
    description: 'Security events, investigation, and response workflows.',
    objective: 'Structured triage from alert signal to containment',
    icon: Radar,
  },
  {
    title: 'Transaction Integrity',
    description: 'Traceable charging transactions and integrity verification.',
    objective: 'Auditability linking metered delivery to billing state',
    icon: FileCheck2,
  },
];

const BOUNDARY_LAYERS = [
  'Vehicle & Driver Identity Boundary',
  'Charger & Station Command Boundary',
  'Operator & Control Plane Boundary',
  'Energy & Transaction Ledger Boundary',
] as const;

export function SecuritySection() {
  return (
    <section
      id="security"
      data-theme="command"
      className="border-b border-border bg-background py-16 text-foreground sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Security Philosophy + Trust Boundary Diagram */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
              Security-First Architecture
            </p>
            <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Security isn’t an add-on. It’s part of the infrastructure.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-secondary-foreground sm:text-base">
              Connected charging infrastructure introduces new trust boundaries
              between vehicles, charging stations, operators, applications, and
              transactions. EVSafeInfra is designed with security visibility and
              protection integrated into these interactions.
            </p>

            {/* Concentric / Layered Trust Boundary Schematic */}
            <div className="mt-8 rounded-lg border border-border bg-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  TRUST BOUNDARY MODEL
                </span>
                <span className="font-mono text-[11px] text-primary">
                  Design Architecture
                </span>
              </div>

              <div className="space-y-2">
                {BOUNDARY_LAYERS.map((layer, index) => (
                  <div
                    key={layer}
                    className="flex items-center justify-between rounded-md border border-border bg-background/80 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-primary">
                        L{index + 1}
                      </span>
                      <span className="text-xs font-medium text-foreground sm:text-sm">
                        {layer}
                      </span>
                    </div>
                    <span className="size-2 rounded-full bg-primary/80" />
                  </div>
                ))}
              </div>

              <p className="mt-3.5 text-xs text-muted-foreground">
                Each boundary enforces explicit authorization checks and emits
                structured telemetry for operational review.
              </p>
            </div>
          </motion.div>

          {/* Right: 4 Architectural Security Capabilities */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {SECURITY_DOMAINS.map((domain, index) => {
              const Icon = domain.icon;
              return (
                <motion.div
                  key={domain.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  className="flex flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-colors hover:border-border-strong"
                >
                  <div>
                    <div className="flex size-9 items-center justify-center rounded-md border border-border bg-muted text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-foreground">
                      {domain.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-secondary-foreground">
                      {domain.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-border pt-3">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {domain.objective}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

