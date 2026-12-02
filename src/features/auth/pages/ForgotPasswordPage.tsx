import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';

export function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter the email address associated with your account. We’ll guide you through the next steps to regain access."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}

