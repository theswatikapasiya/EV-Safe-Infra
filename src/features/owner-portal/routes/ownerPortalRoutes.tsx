import { Link, Navigate, Route } from 'react-router-dom';

import { ROUTES } from '@/config/app';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { OwnerPortalLayout } from '@/features/owner-portal/components/OwnerPortalLayout';
import { PageContainer } from '@/features/owner-portal/components/PageContainer';
import { BillingPage } from '@/features/owner-portal/pages/BillingPage';
import { DashboardPage } from '@/features/owner-portal/pages/DashboardPage';
import { ProfilePage } from '@/features/owner-portal/pages/ProfilePage';
import { ReceiptsPage } from '@/features/owner-portal/pages/ReceiptsPage';
import { RegisterVehiclePage } from '@/features/owner-portal/pages/RegisterVehiclePage';
import { SessionsPage } from '@/features/owner-portal/pages/SessionsPage';
import { SettingsPage } from '@/features/owner-portal/pages/SettingsPage';
import { StationDetailsPage } from '@/features/owner-portal/pages/StationDetailsPage';
import { StationsPage } from '@/features/owner-portal/pages/StationsPage';
import { VehiclesPage } from '@/features/owner-portal/pages/VehiclesPage';

function PortalNotFoundPage() {
  return (
    <PageContainer
      title="Page Not Found"
      description="The requested EV Owner Portal page does not exist."
    >
      <EmptyState
        title="Portal route not found"
        description="Check the URL or return to your Owner Portal overview."
        action={
          <Button asChild variant="outline" size="sm">
            <Link to={ROUTES.app.dashboard}>Return to Overview</Link>
          </Button>
        }
      />
    </PageContainer>
  );
}

export const ownerPortalRoutes = (
  <Route
    path={ROUTES.app.root}
    element={
      <ProtectedRoute allowedRoles={['EV_OWNER']}>
        <OwnerPortalLayout />
      </ProtectedRoute>
    }
  >
    <Route index element={<Navigate to={ROUTES.app.dashboard} replace />} />
    <Route path="dashboard" element={<DashboardPage />} />
    <Route path="vehicles" element={<VehiclesPage />} />
    <Route path="vehicles/register" element={<RegisterVehiclePage />} />
    <Route path="stations" element={<StationsPage />} />
    <Route path="stations/:stationId" element={<StationDetailsPage />} />
    <Route path="sessions" element={<SessionsPage />} />
    <Route path="billing" element={<BillingPage />} />
    <Route path="receipts" element={<ReceiptsPage />} />
    <Route path="profile" element={<ProfilePage />} />
    <Route path="settings" element={<SettingsPage />} />
    <Route path="*" element={<PortalNotFoundPage />} />
  </Route>
);

