import { ArrowLeft, FileText } from 'lucide-react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';

import { ROUTES } from '@/config/app';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ForbiddenPage } from '@/features/auth/pages/ForbiddenPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { UnauthorizedPage } from '@/features/auth/pages/UnauthorizedPage';
import { adminPortalRoutes } from '@/features/admin-portal/routes/adminPortalRoutes';
import { FoundationPreviewPage } from '@/features/foundation/FoundationPreviewPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { operatorPortalRoutes } from '@/features/operator-portal/routes/operatorPortalRoutes';
import { ownerPortalRoutes } from '@/features/owner-portal/routes/ownerPortalRoutes';
import { FoundationShell } from '@/layouts/FoundationShell';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';

function LegalPlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <EmptyState
          icon={<FileText className="size-4" aria-hidden="true" />}
          title={title}
          description="This placeholder destination reserves the route for legal documentation. No legal policy text has been published in this phase."
          action={
            <Button asChild variant="outline" size="sm">
              <Link to={ROUTES.register}>
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Back to Registration</span>
              </Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <EmptyState
      title="Route not found"
      description="This route has not been registered in the application."
      action={
        <Button asChild variant="outline" size="sm">
          <Link to={ROUTES.root}>Return to Home</Link>
        </Button>
      }
    />
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.root} element={<LandingPage />} />

        {/* Authentication & Access Status Routes */}
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path={ROUTES.register} element={<RegisterPage />} />
        <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
        <Route path={ROUTES.unauthorized} element={<UnauthorizedPage />} />
        <Route path={ROUTES.forbidden} element={<ForbiddenPage />} />
        <Route
          path={ROUTES.getStarted}
          element={<Navigate to={ROUTES.register} replace />}
        />

        {/* Role-Based Portals */}
        {ownerPortalRoutes}
        {operatorPortalRoutes}
        {adminPortalRoutes}

        {/* Legal Placeholder Routes */}
        <Route
          path={ROUTES.terms}
          element={<LegalPlaceholderPage title="Terms of Service (Placeholder)" />}
        />
        <Route
          path={ROUTES.privacy}
          element={<LegalPlaceholderPage title="Privacy Policy (Placeholder)" />}
        />

        {/* Foundation Preview */}
        <Route
          path={ROUTES.designSystem}
          element={
            <FoundationShell>
              <FoundationPreviewPage />
            </FoundationShell>
          }
        />

        <Route
          path={ROUTES.notFound}
          element={
            <FoundationShell>
              <NotFoundPage />
            </FoundationShell>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
