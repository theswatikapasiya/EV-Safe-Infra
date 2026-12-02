import * as React from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';

import { ROUTES } from '@/config/app';
import {
  authService,
  type AuthDemoResponse,
} from '@/services/auth/auth.service';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/features/auth/schemas/forgot-password.schema';
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function ForgotPasswordForm() {
  const [demoResult, setDemoResult] = React.useState<AuthDemoResponse | null>(
    null,
  );
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setSubmitError(null);
    setDemoResult(null);

    try {
      const response = await authService.requestPasswordReset(values);
      setDemoResult(response);
    } catch {
      setSubmitError(
        'Unable to process reset request. Please check your email address and try again.',
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {demoResult ? (
        <AuthFeedbackBanner
          tone="demo"
          title={demoResult.title}
          message={demoResult.message}
        />
      ) : null}

      {submitError ? (
        <AuthFeedbackBanner
          tone="error"
          title="Request failed"
          message={submitError}
        />
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="forgot-email" required>
          Email address
        </Label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'forgot-email-error' : undefined}
          disabled={isSubmitting}
          {...register('email')}
        />
        {errors.email ? (
          <p id="forgot-email-error" className="text-xs text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        className="w-full"
        loading={isSubmitting}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Preparing instructions...' : 'Send Reset Instructions'}
      </Button>

      <div className="border-t border-border pt-4 text-center">
        <Link
          to={ROUTES.login}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </form>
  );
}

