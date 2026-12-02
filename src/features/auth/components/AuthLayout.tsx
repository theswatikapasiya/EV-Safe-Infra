import * as React from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AuthBrandPanel } from '@/features/auth/components/AuthBrandPanel';

export interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-background text-foreground lg:grid lg:grid-cols-[minmax(380px,44%)_1fr]">
        {/* Desktop Branding Panel */}
        <AuthBrandPanel />

        {/* Mobile Compact Header */}
        <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 sm:px-6 lg:hidden">
          <Link
            to={ROUTES.root}
            aria-label="EVSafeInfra home"
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <BrandLogo />
          </Link>
          <Link
            to={ROUTES.root}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </header>

        {/* Right Panel — Form Workspace */}
        <main className="flex flex-1 flex-col justify-center px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="mx-auto w-full max-w-[420px]"
          >
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-secondary-foreground">
                {subtitle}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-surface p-6 shadow-xs sm:p-7">
              {children}
            </div>
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
}

