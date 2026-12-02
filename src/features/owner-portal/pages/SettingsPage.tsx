import { Settings } from 'lucide-react';

import { EmptyState } from '@/components/common/EmptyState';
import { PageContainer } from '@/features/owner-portal/components/PageContainer';

export function SettingsPage() {
  return (
    <PageContainer
      title="Settings"
      description="Manage your EVSafeInfra account preferences."
    >
      <EmptyState
        icon={<Settings className="size-4" aria-hidden="true" />}
        title="Account preferences placeholder"
        description="Notification preferences, security controls, and session settings will be configured here in an upcoming phase."
      />
    </PageContainer>
  );
}

