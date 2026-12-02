import * as React from 'react';
import { motion } from 'framer-motion';
import { Cable, Eye, KeyRound, ShieldCheck } from 'lucide-react';

interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Connect',
    description:
      'Bring vehicles, stations, chargers, and operators into the platform.',
    icon: Cable,
  },
  {
    number: '02',
    title: 'Authenticate',
    description:
      'Verify identities and control access to infrastructure and operations.',
    icon: KeyRound,
  },
  {
    number: '03',
    title: 'Monitor',
    description:
      'Observe charging activity, infrastructure status, transactions, and security events.',
    icon: Eye,
  },
  {
    number: '04',
    title: 'Protect',
    description:
      'Identify suspicious activity, investigate incidents, and maintain operational integrity.',
    icon: ShieldCheck,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-b border-border bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35 }}
          className="max-w-2xl"
        >
          <p className="text-label uppercase tracking-wider text-primary">
            Operational Progression
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            From connected infrastructure to trusted operations.
          </h2>
        </motion.div>

        {/* Visual Horizontal Timeline on Desktop / Vertical Timeline on Mobile */}
        <div className="relative mt-12">
          {/* Desktop horizontal connector */}
          <div
            aria-hidden="true"
            className="absolute top-6 right-8 left-8 hidden h-px bg-border lg:block"
          />

          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.li
                  key={step.number}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                  className="relative flex flex-col"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative z-10 flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-primary shadow-xs">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-semibold tracking-wider text-muted-foreground">
                      STEP {step.number}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-secondary-foreground">
                    {step.description}
                  </p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

