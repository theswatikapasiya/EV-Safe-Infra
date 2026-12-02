import * as React from 'react';
import { ShieldCheck, Terminal, Sun } from 'lucide-react';

import { APP_CONFIG } from '@/config/app';
import { useTheme } from '@/hooks/useTheme';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function FoundationShell({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold tracking-tight text-foreground">
                {APP_CONFIG.name}
              </span>
              <Badge variant="outline" className="hidden sm:inline-flex">
                Foundation v0.1
              </Badge>
            </div>
          </div>

          <div
            className="flex items-center gap-1 rounded-md border border-border bg-muted p-0.5"
            role="group"
            aria-label="Design system theme preview"
          >
            <Button
              size="sm"
              variant={theme === 'owner' ? 'default' : 'ghost'}
              onClick={() => setTheme('owner')}
              className="h-7 px-2.5 text-xs"
            >
              <Sun className="size-3.5" aria-hidden="true" />
              <span>Owner Portal</span>
            </Button>
            <Button
              size="sm"
              variant={theme === 'command' ? 'default' : 'ghost'}
              onClick={() => setTheme('command')}
              className="h-7 px-2.5 text-xs"
            >
              <Terminal className="size-3.5" aria-hidden="true" />
              <span>Command Centre</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 text-caption sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>{APP_CONFIG.phase}</span>
          <span>{APP_CONFIG.tagline}</span>
        </div>
      </footer>
    </div>
  );
}

