import { Link, Navigate, Route } from 'react-router-dom';

import { ROUTES } from '@/config/app';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { OperatorPortalLayout } from '@/features/operator-portal/components/OperatorPortalLayout';
import {
  OperatorProfilePage,
  OperatorSettingsPage,
} from '@/features/operator-portal/pages/OperatorAccountPages';
import { OperatorActivityPage } from '@/features/operator-portal/pages/OperatorActivityPage';
import { OperatorChargersPage } from '@/features/operator-portal/pages/OperatorChargersPage';
import { OperatorMaintenancePage } from '@/features/operator-portal/pages/OperatorMaintenancePage';
import { OperatorOverviewPage } from '@/features/operator-portal/pages/OperatorOverviewPage';
import { OperatorQueuePage } from '@/features/operator-portal/pages/OperatorQueuePage';
import { OperatorSessionsPage } from '@/features/operator-portal/pages/OperatorSessionsPage';
import { OperatorStationDetailsPage } from '@/features/operator-portal/pages/OperatorStationDetailsPage';
import { OperatorStationsPage } from '@/features/operator-portal/pages/OperatorStationsPage';

function OperatorNotFoundPage() {
  return (
    <EmptyState
      title="Operator route not found"
      description="This Station Operator Command Centre path is not registered."
      action={
        <Button asChild size="sm" variant="outline">
          <Link to={ROUTES.operator.overview}>Return to Operator Overview</Link>
        </Button>
      }
    />
  );
}

export const operatorPortalRoutes = (
  <Route
    path={ROUTES.operator.root}
    element={
      <ProtectedRoute allowedRoles={['STATION_OPERATOR']}>
        <OperatorPortalLayout />
      </ProtectedRoute>
    }
  >
    <Route index element={<Navigate to={ROUTES.operator.overview} replace />} />
    <Route path="overview" element={<OperatorOverviewPage />} />
    <Route path="stations" element={<OperatorStationsPage />} />
    <Route path="stations/:stationId" element={<OperatorStationDetailsPage />} />
    <Route path="chargers" element={<OperatorChargersPage />} />
    <Route path="sessions" element={<OperatorSessionsPage />} />
    <Route path="queue" element={<OperatorQueuePage />} />
    <Route path="maintenance" element={<OperatorMaintenancePage />} />
    <Route path="activity" element={<OperatorActivityPage />} />
    <Route path="profile" element={<OperatorProfilePage />} />
    <Route path="settings" element={<OperatorSettingsPage />} />
    <Route path="*" element={<OperatorNotFoundPage />} />
  </Route>
);

