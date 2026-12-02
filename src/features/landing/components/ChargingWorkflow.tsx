import * as React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CarFront,
  CheckCircle2,
  KeyRound,
  Plug,
  Receipt,
  Zap,
} from 'lucide-react';

interface WorkflowStage {
  step: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    step: '01',
    title: 'Vehicle Arrival',
    description: 'Driver approaches an available bay or enters the station queue.',
    icon: CarFront,
  },
  {
    step: '02',
    title: 'Authentication',
    description: 'Account credentials and authorization tokens are validated.',
    icon: KeyRound,
  },
  {
    step: '03',
    title: 'Vehicle Verification',
    description: 'Registered vehicle profile and connector compatibility are confirmed.',
    icon: BadgeCheck,
  },
  {
    step: '04',
    title: 'Charger Assignment',
    description: 'An available charger port is allocated and unlocked for connection.',
    icon: Plug,
  },
  {
    step: '05',
    title: 'Charging Session',
    description: 'Controlled power delivery begins under active session state tracking.',
    icon: Zap,
  },
  {
    step: '06',
    title: 'Energy Monitoring',
    description: 'Real-time kW load and metered kWh consumption are observed.',
    icon: Activity,
  },
  {
    step: '07',
    title: 'Session Completion',
    description: 'Power delivery ramps down safely and the connector is released.',
    icon: CheckCircle2,
  },
  {
    step: '08',
    title: 'Billing & Receipt',
    description: 'Verified energy totals generate a traceable transaction record.',
    icon: Receipt,
  },
];

export function ChargingWorkflow() {
  return (
    <section className="border-b border-border bg-surface py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35 }}
          className="max-w-2xl"
        >
          <p className="text-label uppercase tracking-wider text-primary">
            End-to-End Lifecycle
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Charging operations, without the blind spots.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-secondary-foreground">
            Manage the complete charging journey—from vehicle verification and
            charger assignment to energy delivery, session completion, and
            billing.
          </p>
        </motion.div>

        {/* Horizontal 4x2 connected operational rail on desktop, clean vertical list on mobile */}
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STAGES.map((stage, index) => {
            const Icon = stage.icon;
            const isLast = index === WORKFLOW_STAGES.length - 1;

            return (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.3, delay: index * 0.035 }}
                className="relative flex flex-col justify-between rounded-lg border border-border bg-background p-4 transition-colors hover:border-border-strong"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex size-8 items-center justify-center rounded-md border border-border bg-surface text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-medium text-muted-foreground">
                        {stage.step}
                      </span>
                      {!isLast ? (
                        <ArrowRight
                          className="hidden size-3.5 text-muted-foreground lg:inline-block"
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                  </div>

                  <h3 className="mt-3.5 text-sm font-semibold text-foreground">
                    {stage.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {stage.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

