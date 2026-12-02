import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface PlatformPillar {
  index: string;
  title: string;
  description: string;
  capabilities: string[];
}

const PLATFORM_PILLARS: PlatformPillar[] = [
  {
    index: '01',
    title: 'Charging Operations',
    description:
      'Manage vehicles, charging stations, charger availability, sessions, queues, and charging activity from a unified operational platform.',
    capabilities: [
      'Vehicle management',
      'Station management',
      'Charger availability',
      'Charging session lifecycle',
      'Queue management',
      'Operational visibility',
    ],
  },
  {
    index: '02',
    title: 'Infrastructure Intelligence',
    description:
      'Gain visibility into infrastructure activity, energy delivery, charging utilization, and operational events.',
    capabilities: [
      'Infrastructure monitoring',
      'Charger status',
      'Charging analytics',
      'Energy monitoring',
      'Session insights',
      'Operational reporting',
    ],
  },
  {
    index: '03',
    title: 'Security & Trust',
    description:
      'Security is integrated into the infrastructure management lifecycle, helping identify suspicious activity and protect critical operations.',
    capabilities: [
      'Access control',
      'Security monitoring',
      'Threat detection',
      'Security event management',
      'Incident investigation',
      'Transaction integrity',
    ],
  },
];

export function PlatformOverview() {
  return (
    <section
      id="platform"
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
            Platform Architecture
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Everything your charging infrastructure needs.
          </h2>
        </motion.div>

        {/* Editorial Specification Rows (no generic 3-card wall) */}
        <div className="mt-10 divide-y divide-border border-y border-border">
          {PLATFORM_PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.index}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="grid gap-6 py-8 sm:py-10 lg:grid-cols-12 lg:gap-10"
            >
              {/* Index + Title + Description */}
              <div className="lg:col-span-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-semibold text-primary">
                    {pillar.index}
                  </span>
                  <h3 className="text-xl font-semibold tracking-tight text-foreground">
                    {pillar.title}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-secondary-foreground sm:text-[15px]">
                  {pillar.description}
                </p>
              </div>

              {/* Structured Capability Spec Grid */}
              <div className="lg:col-span-7">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {pillar.capabilities.map((capability) => (
                    <div
                      key={capability}
                      className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3.5 py-2.5"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-accent-subtle text-primary">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {capability}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

