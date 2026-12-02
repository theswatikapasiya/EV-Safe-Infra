import * as React from 'react';
import {
  ChevronDown,
  Info,
  Lock,
  RefreshCw,
  ShieldAlert,
  Zap,
} from 'lucide-react';

import { APP_CONFIG } from '@/config/app';
import { env } from '@/config/env';
import { useTheme } from '@/hooks/useTheme';
import { formatCurrency, formatEnergyKwh, formatUtcTimestamp } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const COLOR_SWATCHES = [
  { label: 'Primary', token: 'bg-primary', text: 'text-primary-foreground' },
  { label: 'Secondary', token: 'bg-secondary', text: 'text-secondary-text' },
  { label: 'Background', token: 'bg-background border border-border', text: 'text-foreground' },
  { label: 'Surface', token: 'bg-surface border border-border', text: 'text-foreground' },
  { label: 'Muted', token: 'bg-muted border border-border', text: 'text-muted-foreground' },
  { label: 'Success', token: 'bg-success', text: 'text-success-foreground' },
  { label: 'Warning', token: 'bg-warning', text: 'text-warning-foreground' },
  { label: 'Destructive', token: 'bg-destructive', text: 'text-destructive-foreground' },
  { label: 'Info', token: 'bg-info', text: 'text-info-foreground' },
] as const;

export function FoundationPreviewPage() {
  const { theme } = useTheme();
  const [sampleInput, setSampleInput] = React.useState('OCPP-2.0.1-STN-042');
  const [simulatingLoad, setSimulatingLoad] = React.useState(false);

  const handleToggleLoading = () => {
    setSimulatingLoad(true);
    window.setTimeout(() => setSimulatingLoad(false), 900);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Phase 1 — Temporary Foundation Verification"
        title={APP_CONFIG.name}
        description={`${APP_CONFIG.fullName} · ${APP_CONFIG.tagline}`}
        actions={
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="sm">
                  <Info className="size-3.5" aria-hidden="true" />
                  <span>API Target</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                Configured FastAPI base: {env.VITE_API_BASE_URL}
              </TooltipContent>
            </Tooltip>

            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Lock className="size-3.5" aria-hidden="true" />
                  <span>Inspect Dialog</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Design System Dialog Primitive</DialogTitle>
                  <DialogDescription>
                    Accessible modal container built on Radix Dialog with keyboard
                    escape, focus trapping, and surface elevation tokens.
                  </DialogDescription>
                </DialogHeader>
                <div className="mt-4 rounded-md border border-border bg-muted p-3 text-secondary">
                  Active portal token set:{' '}
                  <span className="font-mono font-medium text-foreground">
                    data-theme=&quot;{theme}&quot;
                  </span>
                </div>
                <DialogFooter>
                  <Button variant="outline" size="sm">
                    Secondary Action
                  </Button>
                  <Button size="sm">Confirm</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </>
        }
      />

      {/* Section 1: Color Tokens & Typography */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Color System &amp; Portal Tokens</CardTitle>
            <CardDescription>
              Active theme:{' '}
              <span className="font-medium text-foreground">
                {theme === 'owner'
                  ? 'EV Owner Portal (Forest Green & Warm White)'
                  : 'Command Centre (Dark Navy, Charcoal & Cyan)'}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {COLOR_SWATCHES.map((swatch) => (
              <div
                key={swatch.label}
                className="flex flex-col overflow-hidden rounded-md border border-border"
              >
                <div
                  className={`flex h-11 items-end px-2.5 py-1.5 text-xs font-medium ${swatch.token} ${swatch.text}`}
                >
                  {swatch.label}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Typography Hierarchy</CardTitle>
            <CardDescription>
              Inter UI sans paired with JetBrains Mono tabular metrics.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
              <span className="text-display">Display Heading</span>
              <span className="text-caption font-mono">text-display</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
              <span className="text-page-heading">Page Heading</span>
              <span className="text-caption font-mono">text-page-heading</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
              <span className="text-section-heading">Section Heading</span>
              <span className="text-caption font-mono">text-section-heading</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
              <span className="text-body">
                Body text for primary operational descriptions.
              </span>
              <span className="text-caption font-mono">text-body</span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
              <span className="text-secondary">
                Secondary text for supporting metadata and context.
              </span>
              <span className="text-caption font-mono">text-secondary</span>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-metric text-base font-semibold">
                {formatEnergyKwh(148.75)} · {formatCurrency(52.4)}
              </span>
              <span className="text-caption font-mono">text-metric</span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 2: Buttons, Badges, Inputs & Controls */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Buttons, Badges &amp; Interactive Controls</CardTitle>
            <CardDescription>
              Consistent focus rings, hover feedback, loading states, and status
              badges.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <p className="text-label text-muted-foreground">Button Variants</p>
              <div className="flex flex-wrap items-center gap-2">
                <Button>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-label text-muted-foreground">
                Sizes &amp; States
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm">Small</Button>
                <Button size="default">Default</Button>
                <Button size="lg">Large</Button>
                <Button disabled>Disabled</Button>
                <Button loading={simulatingLoad} onClick={handleToggleLoading}>
                  {simulatingLoad ? 'Syncing...' : 'Test Loading'}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <span>Actions</span>
                      <ChevronDown className="size-3.5" aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Foundation Menu</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <Zap className="size-3.5" aria-hidden="true" />
                      <span>Inspect Telemetry</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <ShieldAlert className="size-3.5" aria-hidden="true" />
                      <span>Review Security Rule</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <p className="text-label text-muted-foreground">
                Semantic Badges &amp; Status Indicators
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <StatusBadge status="operational" />
                <StatusBadge status="degraded" />
                <StatusBadge status="critical" />
                <StatusBadge status="maintenance" />
                <StatusBadge status="info" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Form Input States</CardTitle>
            <CardDescription>
              Accessible labels, validation error styling, and disabled inputs.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="station-identifier" required>
                Charger Identifier
              </Label>
              <Input
                id="station-identifier"
                value={sampleInput}
                onChange={(event) => setSampleInput(event.target.value)}
                placeholder="Enter station identifier..."
              />
              <p className="text-caption">
                Pre-configured for React Hook Form &amp; Zod integration.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="invalid-input">Validation Error State</Label>
                <Input
                  id="invalid-input"
                  invalid
                  defaultValue="INVALID-ENDPOINT"
                  aria-describedby="invalid-input-msg"
                />
                <p id="invalid-input-msg" className="text-xs text-destructive">
                  Endpoint failed schema validation.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="disabled-input">Read-Only / Disabled</Label>
                <Input
                  id="disabled-input"
                  disabled
                  defaultValue="TLS-1.3 Enforced"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="text-caption">
            <span>Validation schema layer ready</span>
            <span className="font-mono">src/schemas/</span>
          </CardFooter>
        </Card>
      </section>

      {/* Section 3: Tabs, Table Foundation & System States */}
      <section className="space-y-4">
        <Tabs defaultValue="table">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-section-heading text-foreground">
                Structural Primitives &amp; Feedback States
              </h2>
              <p className="text-secondary text-muted-foreground">
                Reusable table foundation, skeleton, loading, empty, and error
                patterns.
              </p>
            </div>
            <TabsList>
              <TabsTrigger value="table">Table Foundation</TabsTrigger>
              <TabsTrigger value="states">System States</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="table">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Foundation Module</TableHead>
                  <TableHead>Layer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Verified</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-mono text-xs">
                    src/styles/tokens.css
                  </TableCell>
                  <TableCell className="text-secondary">Design System</TableCell>
                  <TableCell>
                    <StatusBadge status="operational" label="Ready" />
                  </TableCell>
                  <TableCell className="text-metric text-xs text-muted-foreground">
                    {formatUtcTimestamp('2026-12-01T00:00:00Z')}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-xs">
                    src/services/http.ts
                  </TableCell>
                  <TableCell className="text-secondary">FastAPI Client</TableCell>
                  <TableCell>
                    <StatusBadge status="info" label="Configured" />
                  </TableCell>
                  <TableCell className="text-metric text-xs text-muted-foreground">
                    {formatUtcTimestamp('2026-12-01T00:00:00Z')}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-xs">
                    src/app/router.tsx
                  </TableCell>
                  <TableCell className="text-secondary">Routing</TableCell>
                  <TableCell>
                    <StatusBadge status="operational" label="Mounted" />
                  </TableCell>
                  <TableCell className="text-metric text-xs text-muted-foreground">
                    {formatUtcTimestamp('2026-12-01T00:00:00Z')}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="states">
            <div className="grid gap-4 md:grid-cols-2">
              <LoadingState variant="skeleton" rows={3} />
              <LoadingState label="Awaiting backend telemetry stream..." />
              <EmptyState
                title="No active filter results"
                description="Empty state pattern for tables, logs, and station lists before data arrives."
                action={
                  <Button variant="outline" size="sm">
                    <RefreshCw className="size-3.5" aria-hidden="true" />
                    Reset Filters
                  </Button>
                }
              />
              <ErrorState
                title="Service connection check"
                description="Error boundary and API failure state with deterministic retry hook."
                onRetry={handleToggleLoading}
              />
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

