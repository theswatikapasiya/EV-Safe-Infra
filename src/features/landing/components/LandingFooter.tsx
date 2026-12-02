import { Link } from 'react-router-dom';

import { APP_CONFIG, ROUTES } from '@/config/app';
import { BrandLogo } from '@/components/common/BrandLogo';

const FOOTER_COLUMNS = [
  {
    heading: 'Platform',
    links: [
      { label: 'Charging Operations', href: '#platform' },
      { label: 'Infrastructure Monitoring', href: '#infrastructure' },
      { label: 'Security Operations', href: '#security' },
      { label: 'Transaction Integrity', href: '#capabilities' },
    ],
  },
  {
    heading: 'Product',
    links: [
      { label: 'EV Owner Portal', href: '#preview' },
      { label: 'Station Command Centre', href: '#preview' },
    ],
  },
  {
    heading: 'Project',
    links: [
      { label: 'About EVSafeInfra', href: '#top' },
      { label: 'Technology', href: '#how-it-works' },
      { label: 'Contact', href: ROUTES.register, isRoute: true },
    ],
  },
] as const;

export function LandingFooter() {
  return (
    <footer className="bg-background py-12 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex items-center">
              <BrandLogo />
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-secondary-foreground">
              {APP_CONFIG.tagline}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {APP_CONFIG.fullName}
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading}>
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  {column.heading}
                </p>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {'isRoute' in link && link.isRoute ? (
                        <Link
                          to={link.href}
                          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>EVSafeInfra Platform Foundation</span>
          <Link
            to={ROUTES.designSystem}
            className="transition-colors hover:text-foreground"
          >
            Design System Tokens
          </Link>
        </div>
      </div>
    </footer>
  );
}

