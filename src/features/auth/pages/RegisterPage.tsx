import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { RegisterForm } from '@/features/auth/components/RegisterForm';

export function RegisterPage() {
  return (
    <AuthLayout
      title="Create your EVSafeInfra account"
      subtitle="Get started with smarter and more secure EV charging."
    >
      <RegisterForm />
    </AuthLayout>
  );
}

