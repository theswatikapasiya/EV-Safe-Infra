import { Link } from 'react-router-dom';
import { ArrowRight, Car, CreditCard, MapPin } from 'lucide-react';

import { ROUTES } from '@/config/app';

const QUICK_ACTIONS = [
  {
    label: 'Find a Station',
    description: 'Browse charging stations',
    to: ROUTES.app.stations,
    icon: MapPin,
  },
  {
    label: 'Register Vehicle',
    description: 'Add an electric vehicle',
    to: ROUTES.app.vehiclesRegister,
    icon: Car,
  },
  {
    label: 'View Billing',
    description: 'Review expenses & receipts',
    to: ROUTES.app.billing,
    icon: CreditCard,
  },
] as const;

export function QuickActions() {
  return (
    <section
      aria-label="Quick actions"
      className="rounded-lg border border-border bg-surface p-5 shadow-xs"
    >
      <h2 className="text-section-heading text-foreground">Quick Actions</h2>
      <div className="mt-3 divide-y divide-border rounded-md border border-border bg-background">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-primary">
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    {action.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {action.description}
                  </p>
                </div>
              </div>
              <ArrowRight
                className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

