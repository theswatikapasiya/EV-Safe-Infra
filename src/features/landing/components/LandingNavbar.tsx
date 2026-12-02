import * as React from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { cn } from '@/utils/cn';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';

const NAV_LINKS = [
  { label: 'Platform', href: '#platform' },
  { label: 'Infrastructure', href: '#infrastructure' },
  { label: 'Security', href: '#security' },
  { label: 'How It Works', href: '#how-it-works' },
] as const;

export function LandingNavbar() {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-colors duration-200',
        scrolled
          ? 'border-b border-border bg-background/90 shadow-xs backdrop-blur-md'
          : 'border-b border-transparent bg-background/80 backdrop-blur-sm',
      )}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <a
          href="#top"
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          aria-label="EVSafeInfra home"
        >
          <BrandLogo />
        </a>

        {/* Desktop navigation links */}
        <div className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-secondary-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Button asChild variant="ghost" size="sm">
            <Link to={ROUTES.login}>Login</Link>
          </Button>
          <Button asChild size="sm">
            <Link to={ROUTES.register}>Get Started</Link>
          </Button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-panel"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:bg-muted md:hidden"
        >
          {mobileOpen ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <Menu className="size-4" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div
          id="mobile-navigation-panel"
          className="border-t border-border bg-surface px-4 py-4 shadow-sm md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            <Button asChild variant="outline" className="w-full">
              <Link to={ROUTES.login} onClick={handleNavClick}>
                Login
              </Link>
            </Button>
            <Button asChild className="w-full">
              <Link to={ROUTES.register} onClick={handleNavClick}>
                Get Started
              </Link>
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  );
}

