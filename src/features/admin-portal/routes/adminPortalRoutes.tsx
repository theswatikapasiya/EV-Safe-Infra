import { Link, Navigate, Route } from 'react-router-dom';

import { ROUTES } from '@/config/app';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
import { AdminPortalLayout } from '@/features/admin-portal/components/AdminPortalLayout';
import { AdminAuditLogsPage } from '@/features/admin-portal/pages/AdminAuditLogsPage';
import { AdminChargersPage } from '@/features/admin-portal/pages/AdminChargersPage';
import { AdminOverviewPage } from '@/features/admin-portal/pages/AdminOverviewPage';
import { AdminSecurityEventsPage } from '@/features/admin-portal/pages/AdminSecurityEventsPage';
import { AdminSecurityFindingsPage } from '@/features/admin-portal/pages/AdminSecurityFindingsPage';
import { AdminSecurityIncidentsPage } from '@/features/admin-portal/pages/AdminSecurityIncidentsPage';
import { AdminSecurityOverviewPage } from '@/features/admin-portal/pages/AdminSecurityOverviewPage';
import { AdminSessionsPage } from '@/features/admin-portal/pages/AdminSessionsPage';
import { AdminSettingsPage } from '@/features/admin-portal/pages/AdminSettingsPage';
import { AdminStationsPage } from '@/features/admin-portal/pages/AdminStationsPage';
import { AdminSystemHealthPage } from '@/features/admin-portal/pages/AdminSystemHealthPage';
import { AdminUsersPage } from '@/features/admin-portal/pages/AdminUsersPage';
import { AttackLabCategoriesPage } from '@/features/admin-portal/pages/AttackLabCategoriesPage';
import { AttackLabExecutionsPage } from '@/features/admin-portal/pages/AttackLabExecutionsPage';
import { AttackLabFindingsPage } from '@/features/admin-portal/pages/AttackLabFindingsPage';
import { AttackLabOverviewPage } from '@/features/admin-portal/pages/AttackLabOverviewPage';
import { AttackLabReportsPage } from '@/features/admin-portal/pages/AttackLabReportsPage';
import { AttackLabTestCasesPage } from '@/features/admin-portal/pages/AttackLabTestCasesPage';

function AdminNotFoundPage() {
  return (
    <EmptyState
      title="Admin route not found"
      description="This Administrator & Security Command Centre path is not registered."
      action={
        <Button asChild size="sm" variant="outline">
          <Link to={ROUTES.admin.overview}>Return to Admin Overview</Link>
        </Button>
      }
    />
  );
}

export const adminPortalRoutes = (
  <Route
    path={ROUTES.admin.root}
    element={
      <ProtectedRoute allowedRoles={['ADMIN']}>
        <AdminPortalLayout />
      </ProtectedRoute>
    }
  >
    <Route index element={<Navigate to={ROUTES.admin.overview} replace />} />
    <Route path="overview" element={<AdminOverviewPage />} />
    <Route path="users" element={<AdminUsersPage />} />
    <Route path="stations" element={<AdminStationsPage />} />
    <Route path="chargers" element={<AdminChargersPage />} />
    <Route path="sessions" element={<AdminSessionsPage />} />
    <Route path="security" element={<AdminSecurityOverviewPage />} />
    <Route path="security/events" element={<AdminSecurityEventsPage />} />
    <Route path="security/findings" element={<AdminSecurityFindingsPage />} />
    <Route path="security/incidents" element={<AdminSecurityIncidentsPage />} />
    <Route path="security/attack-lab" element={<AttackLabOverviewPage />} />
    <Route path="security/attack-lab/categories" element={<AttackLabCategoriesPage />} />
    <Route path="security/attack-lab/test-cases" element={<AttackLabTestCasesPage />} />
    <Route path="security/attack-lab/executions" element={<AttackLabExecutionsPage />} />
    <Route path="security/attack-lab/findings" element={<AttackLabFindingsPage />} />
    <Route path="security/attack-lab/reports" element={<AttackLabReportsPage />} />
    <Route path="audit-logs" element={<AdminAuditLogsPage />} />
    <Route path="system-health" element={<AdminSystemHealthPage />} />
    <Route path="settings" element={<AdminSettingsPage />} />
    <Route path="*" element={<AdminNotFoundPage />} />
  </Route>
);

