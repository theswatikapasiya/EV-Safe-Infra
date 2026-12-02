import * as React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BatteryCharging,
  Building2,
  Car,
  PlugZap,
  ReceiptText,
  UserCheck,
} from 'lucide-react';

import { cn } from '@/utils/cn';
import { Badge } from '@/components/ui/badge';

interface EcosystemEntity {
  id: string;
  label: string;
  layer: 'Identity & Mobility' | 'Physical Infrastructure' | 'Telemetry & Settlement';
  summary: string;
  connectsTo: string[];
  signals: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const ECOSYSTEM_ENTITIES: EcosystemEntity[] = [
  {
    id: 'owners',
    label: 'EV Owners',
    layer: 'Identity & Mobility',
    summary:
      'Verified drivers and fleet accounts authorized to initiate sessions and access billing records.',
    connectsTo: ['vehicles', 'transactions'],
    signals: ['Account Identity', 'Role Permissions', 'Payment Profile'],
    icon: UserCheck,
  },
  {
    id: 'vehicles',
    label: 'Vehicles',
    layer: 'Identity & Mobility',
    summary:
      'Registered electric vehicles linked to owner profiles with connector compatibility and verification state.',
    connectsTo: ['owners', 'chargers', 'sessions'],
    signals: ['VIN / Vehicle ID', 'Connector Spec', 'Verification State'],
    icon: Car,
  },
  {
    id: 'stations',
    label: 'Charging Stations',
    layer: 'Physical Infrastructure',
    summary:
      'Physical site hubs grouping multiple chargers, power capacity limits, and local network gateways.',
    connectsTo: ['chargers', 'energy'],
    signals: ['Site Topology', 'Gateway Health', 'Grid Allocation'],
    icon: Building2,
  },
  {
    id: 'chargers',
    label: 'Chargers',
    layer: 'Physical Infrastructure',
    summary:
      'Individual AC/DC charging units reporting availability, connector lock state, and firmware posture.',
    connectsTo: ['stations', 'vehicles', 'sessions'],
    signals: ['Port Availability', 'Connector Status', 'Control Channel'],
    icon: PlugZap,
  },
  {
    id: 'sessions',
    label: 'Charging Sessions',
    layer: 'Telemetry & Settlement',
    summary:
      'Authorized end-to-end charging events tracking start, active delivery, completion, and anomalies.',
    connectsTo: ['vehicles', 'chargers', 'energy', 'transactions'],
    signals: ['Lifecycle State', 'Duration & Queue', 'Session Audit Log'],
    icon: Activity,
  },
  {
    id: 'energy',
    label: 'Energy',
    layer: 'Telemetry & Settlement',
    summary:
      'Metered electrical delivery across stations and sessions for load balancing and usage accountability.',
    connectsTo: ['stations', 'sessions', 'transactions'],
    signals: ['kW Power Draw', 'Metered kWh', 'Utilization Curve'],
    icon: BatteryCharging,
  },
  {
    id: 'transactions',
    label: 'Transactions',
    layer: 'Telemetry & Settlement',
    summary:
      'Verifiable settlement records tying energy delivered to session authorization and billing receipts.',
    connectsTo: ['owners', 'sessions', 'energy'],
    signals: ['Tariff Calculation', 'Integrity Record', 'Billing Receipt'],
    icon: ReceiptText,
  },
];

const LAYERS = [
  'Identity & Mobility',
  'Physical Infrastructure',
  'Telemetry & Settlement',
] as const;

export function InfrastructureSection() {
  const [selectedId, setSelectedId] = React.useState<string>('sessions');
  const activeEntity =
    ECOSYSTEM_ENTITIES.find((item) => item.id === selectedId) ??
    ECOSYSTEM_ENTITIES[4];

  return (
    <section
      id="infrastructure"
      className="border-b border-border bg-surface py-16 sm:py-20 lg:py-24"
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
            Connected Ecosystem
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            One infrastructure. Complete visibility.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-secondary-foreground">
            From charging stations and connected vehicles to energy delivery and
            operational activity, EVSafeInfra brings infrastructure management
            into a single operational view.
          </p>
        </motion.div>

        {/* Interactive Layered Architecture Matrix */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left: 3 Architectural Layers */}
          <div className="space-y-4 lg:col-span-7">
            {LAYERS.map((layer, layerIndex) => {
              const entities = ECOSYSTEM_ENTITIES.filter(
                (entity) => entity.layer === layer,
              );

              return (
                <div
                  key={layer}
                  className="rounded-lg border border-border bg-background p-4 sm:p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-muted-foreground">
                      0{layerIndex + 1} // {layer.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                    {entities.map((entity) => {
                      const Icon = entity.icon;
                      const isSelected = entity.id === activeEntity.id;
                      const isConnected = activeEntity.connectsTo.includes(
                        entity.id,
                      );

                      return (
                        <button
                          key={entity.id}
                          type="button"
                          onClick={() => setSelectedId(entity.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            'group flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2.5 text-left transition-all duration-150',
                            isSelected
                              ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                              : isConnected
                                ? 'border-primary/45 bg-accent-subtle text-foreground'
                                : 'border-border bg-surface text-foreground hover:border-border-strong hover:bg-muted/60',
                          )}
                        >
                          <Icon
                            className={cn(
                              'size-4 shrink-0',
                              isSelected
                                ? 'text-primary-foreground'
                                : isConnected
                                  ? 'text-primary'
                                  : 'text-muted-foreground group-hover:text-foreground',
                            )}
                          />
                          <span className="truncate text-sm font-medium">
                            {entity.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Live Entity Relationship Inspector */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-background p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    ENTITY RELATIONSHIP VIEW
                  </span>
                  <Badge variant="secondary">{activeEntity.layer}</Badge>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                    <activeEntity.icon className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">
                      {activeEntity.label}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Select any node on the left to inspect dependencies
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-secondary-foreground">
                  {activeEntity.summary}
                </p>

                <div className="mt-6 space-y-4">
                  <div>
                    <p className="text-label uppercase tracking-wider text-muted-foreground">
                      Direct System Dependencies
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {activeEntity.connectsTo.map((targetId) => {
                        const target = ECOSYSTEM_ENTITIES.find(
                          (item) => item.id === targetId,
                        );
                        if (!target) return null;

                        return (
                          <button
                            key={target.id}
                            type="button"
                            onClick={() => setSelectedId(target.id)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                          >
                            <span
                              className="size-1.5 rounded-full bg-primary"
                              aria-hidden="true"
                            />
                            {target.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-label uppercase tracking-wider text-muted-foreground">
                      Tracked Operational Signals
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {activeEntity.signals.map((signal) => (
                        <li
                          key={signal}
                          className="flex items-center justify-between rounded-sm border border-border bg-surface px-3 py-1.5 text-xs"
                        >
                          <span className="font-medium text-foreground">
                            {signal}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            Tracked
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-border pt-3 text-caption">
                Unified data model linking mobility, physical chargers, and
                settlement integrity.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

