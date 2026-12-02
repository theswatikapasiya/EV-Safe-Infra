import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import { ROUTES } from '@/config/app';
import { Button } from '@/components/ui/button';
import { PageContainer } from '@/features/owner-portal/components/PageContainer';
import { VehicleRegistrationWizard } from '@/features/owner-portal/vehicles/components/wizard/VehicleRegistrationWizard';

export function RegisterVehiclePage() {
  return (
    <PageContainer
      title="Register a Vehicle"
      description="Add your electric vehicle to EVSafeInfra."
      actions={
        <Button asChild variant="outline" size="sm">
          <Link to={ROUTES.app.vehicles}>
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to My Vehicles</span>
          </Link>
        </Button>
      }
    >
      <VehicleRegistrationWizard />
    </PageContainer>
  );
}
