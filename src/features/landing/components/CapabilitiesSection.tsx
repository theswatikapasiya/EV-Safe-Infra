import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  FileCheck,
  FlaskConical,
  HardDrive,
  Receipt,
  ShieldAlert,
  Siren,
  Timer,
  UserCheck,
} from 'lucide-react';

export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      className="border-b border-border bg-surface py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-label uppercase tracking-wider text-primary">
              Key Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Built for operators, drivers, and security teams.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            Modular capabilities organized across operations, telemetry, and
            security assurance.
          </p>
        </motion.div>

        {/* Editorial Asymmetric Layout (varied span blocks, not 10 uniform cards) */}
        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          {/* Anchor Editorial Block 1: Infrastructure & Sessions */}
          <div className="flex flex-col justify-between rounded-lg border border-border bg-background p-6 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2.5 text-primary">
                <HardDrive className="size-4" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                  Core Infrastructure Control
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold text-foreground">
                Charging Infrastructure Management &amp; Station Monitoring
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-foreground">
                Centralize site topology, charger health, port availability, and
                session lifecycles from initial vehicle check-in to final
                settlement.
              </p>
            </div>

            <div className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <UserCheck
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Vehicle Verification
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Confirm registered vehicles before session authorization.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Timer
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Session Lifecycle Management
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Track active states, queues, and controlled terminations.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Anchor Editorial Block 2: Energy, Billing & Analytics */}
          <div className="flex flex-col justify-between rounded-lg border border-border bg-background p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2.5 text-primary">
                <Receipt className="size-4" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                  Metering &amp; Intelligence
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold text-foreground">
                Energy &amp; Billing
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary-foreground">
                Connect metered kWh delivery directly to tariff rules, billing
                records, and station-level performance analysis.
              </p>
            </div>

            <div className="mt-6 space-y-3 border-t border-border pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Activity className="size-4 text-primary" aria-hidden="true" />
                  Station &amp; Charger Monitoring
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  Telemetry
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <BarChart3 className="size-4 text-primary" aria-hidden="true" />
                  Infrastructure Analytics
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  Utilization
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Tier: 4 Tight Security & Integrity Specification Columns */}
          <div className="grid divide-y divide-border overflow-hidden rounded-lg border border-border bg-background sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:col-span-12 lg:grid-cols-4">
            <div className="p-5">
              <ShieldAlert
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <h3 className="mt-3 text-sm font-semibold text-foreground">
                Security Event Monitoring
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Observe anomalous protocol behavior, failed access attempts, and
                station-level security signals.
              </p>
            </div>

            <div className="p-5">
              <FlaskConical
                className="size-4 text-primary"
                aria-hidden="true"
              />
              <h3 className="mt-3 text-sm font-semibold text-foreground">
                Controlled Security Testing
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Evaluate defensive posture and detection rules in isolated,
                authorized validation workflows.
              </p>
            </div>

            <div className="p-5">
              <Siren className="size-4 text-primary" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-foreground">
                Incident Management
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Track security findings through structured triage, escalation,
                and resolution states.
              </p>
            </div>

            <div className="p-5">
              <FileCheck className="size-4 text-primary" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-foreground">
                Audit &amp; Transaction Integrity
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Maintain verifiable audit trails across charging sessions,
                operator actions, and billing records.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

