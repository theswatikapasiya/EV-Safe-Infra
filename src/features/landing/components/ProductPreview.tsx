import * as React from 'react';
import { motion } from 'framer-motion';
import { Car, Shield, Terminal, User } from 'lucide-react';

import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ProductPreview() {
  const [activeTab, setActiveTab] = React.useState<'owner' | 'command'>('owner');

  return (
    <section
      id="preview"
      className="border-b border-border bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-2xl">
            <p className="text-label uppercase tracking-wider text-primary">
              Dual-Interface Preview
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Two purpose-built experiences. One platform.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-secondary-foreground sm:text-base">
              Preview how drivers interact with the EV Owner Portal and how
              infrastructure operators monitor stations inside the Station Command
              Centre.
            </p>
          </div>

          <Badge variant="outline" className="w-fit font-mono text-[11px]">
            Sample Interface Preview — Illustrative Data Only
          </Badge>
        </motion.div>

        <Tabs
          value={activeTab}
          onValueChange={(value) =>
            setActiveTab(value === 'command' ? 'command' : 'owner')
          }
          className="mt-8"
        >
          <TabsList className="w-full justify-start sm:w-auto">
            <TabsTrigger value="owner" className="flex-1 gap-2 sm:flex-initial">
              <User className="size-3.5" aria-hidden="true" />
              <span>EV Owner Portal</span>
            </TabsTrigger>
            <TabsTrigger value="command" className="flex-1 gap-2 sm:flex-initial">
              <Terminal className="size-3.5" aria-hidden="true" />
              <span>Station Command Centre</span>
            </TabsTrigger>
          </TabsList>

          {/* EV Owner Portal Illustrative Preview */}
          <TabsContent value="owner" className="mt-4">
            <div
              data-theme="owner"
              className="overflow-hidden rounded-xl border border-border bg-surface text-foreground shadow-sm"
            >
              {/* Mock Window Chrome */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/60 px-4 py-2.5 sm:px-6">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Car className="size-4 text-primary" aria-hidden="true" />
                  <span>EV Owner Portal — Interface Mockup</span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Sample Data · Non-Interactive Preview
                </span>
              </div>

              <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-12">
                {/* Registered Vehicle + Charging Status */}
                <div className="space-y-4 lg:col-span-5">
                  <div className="rounded-lg border border-border bg-background p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-label uppercase tracking-wider text-muted-foreground">
                        Registered Vehicle
                      </span>
                      <StatusBadge status="operational" label="Verified" />
                    </div>
                    <p className="mt-2.5 text-base font-semibold text-foreground">
                      Sample EV Sedan (CCS2)
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      Vehicle ID: VEH-SAMPLE-014
                    </p>
                  </div>

                  <div className="rounded-lg border border-border bg-background p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-label uppercase tracking-wider text-muted-foreground">
                        Charging Status
                      </span>
                      <StatusBadge status="info" label="Session Active (Sample)" />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Assigned Bay
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-medium text-foreground">
                          STN-NORTH · P02
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Energy Consumption
                        </p>
                        <p className="text-metric mt-0.5 text-sm font-semibold text-foreground">
                          24.6 kWh
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Charging Session + Billing Overview */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="rounded-lg border border-border bg-background p-4">
                    <p className="text-label uppercase tracking-wider text-muted-foreground">
                      Recent Charging Session (Sample)
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-md border border-border bg-surface p-3">
                        <p className="text-xs text-muted-foreground">Station</p>
                        <p className="mt-1 text-sm font-medium text-foreground">
                          Metro Hub West
                        </p>
                      </div>
                      <div className="rounded-md border border-border bg-surface p-3">
                        <p className="text-xs text-muted-foreground">
                          Metered Energy
                        </p>
                        <p className="text-metric mt-1 text-sm font-semibold text-foreground">
                          41.2 kWh
                        </p>
                      </div>
                      <div className="rounded-md border border-border bg-surface p-3">
                        <p className="text-xs text-muted-foreground">
                          Session State
                        </p>
                        <p className="mt-1 text-sm font-medium text-success">
                          Completed
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-background p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-label uppercase tracking-wider text-muted-foreground">
                          Billing Overview (Sample)
                        </p>
                        <p className="mt-1 text-sm text-secondary-foreground">
                          Itemized receipt and transaction integrity record.
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          Sample Statement Total
                        </p>
                        <p className="text-metric text-lg font-semibold text-foreground">
                          $18.40
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Station Command Centre Illustrative Preview */}
          <TabsContent value="command" className="mt-4">
            <div
              data-theme="command"
              className="overflow-hidden rounded-xl border border-border bg-surface text-foreground shadow-sm"
            >
              {/* Mock Window Chrome */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/80 px-4 py-2.5 sm:px-6">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Shield className="size-4 text-primary" aria-hidden="true" />
                  <span>Station Command Centre — Interface Mockup</span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Sample Data · Non-Interactive Preview
                </span>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                {/* Summary Strip */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-lg border border-border bg-background p-3.5">
                    <p className="text-xs text-muted-foreground">
                      Stations (Sample)
                    </p>
                    <p className="text-metric mt-1 text-lg font-semibold text-foreground">
                      12 Sites
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3.5">
                    <p className="text-xs text-muted-foreground">
                      Chargers (Sample)
                    </p>
                    <p className="text-metric mt-1 text-lg font-semibold text-foreground">
                      48 Units
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3.5">
                    <p className="text-xs text-muted-foreground">
                      Active Sessions (Sample)
                    </p>
                    <p className="text-metric mt-1 text-lg font-semibold text-primary">
                      19 Active
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3.5">
                    <p className="text-xs text-muted-foreground">
                      Infrastructure Status
                    </p>
                    <div className="mt-1.5">
                      <StatusBadge status="operational" label="Nominal (Sample)" />
                    </div>
                  </div>
                </div>

                {/* Station & Security Event Overview Table */}
                <div className="grid gap-4 lg:grid-cols-12">
                  <div className="rounded-lg border border-border bg-background p-4 lg:col-span-7">
                    <p className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Station &amp; Charger Overview (Sample)
                    </p>
                    <div className="mt-3 divide-y divide-border text-xs">
                      <div className="flex items-center justify-between py-2.5">
                        <span className="font-mono text-foreground">
                          STN-001 · Downtown Hub
                        </span>
                        <span className="text-muted-foreground">
                          4 / 4 Chargers Online
                        </span>
                        <StatusBadge status="operational" label="Healthy" />
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <span className="font-mono text-foreground">
                          STN-004 · Corridor East
                        </span>
                        <span className="text-muted-foreground">
                          3 / 4 Chargers Online
                        </span>
                        <StatusBadge status="maintenance" label="Maintenance" />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-border bg-background p-4 lg:col-span-5">
                    <p className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Security Event Overview (Sample)
                    </p>
                    <div className="mt-3 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between rounded-md border border-border bg-surface px-3 py-2">
                        <span className="text-foreground">
                          Role &amp; Session Audit Check
                        </span>
                        <StatusBadge status="info" label="Logged" />
                      </div>
                      <div className="flex items-center justify-between rounded-md border border-border bg-surface px-3 py-2">
                        <span className="text-foreground">
                          Endpoint Heartbeat Verification
                        </span>
                        <StatusBadge status="operational" label="Verified" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

