import * as React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { ROUTES } from '@/config/app';
import {
  getDefaultRouteForRole,
  isPathAllowedForRole,
} from '@/config/roles';
import { useAuth } from '@/hooks/useAuth';
import { authService, type AuthUserSummary } from '@/services/auth/auth.service';
import { ApiError } from '@/types/api';
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/login.schema';
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function resolvePostAuthDestination(
  authenticatedUser: AuthUserSummary,
  fromPath?: string,
): string {
  if (fromPath && isPathAllowedForRole(fromPath, authenticatedUser.role)) {
    return fromPath;
  }
  return getDefaultRouteForRole(authenticatedUser.role);
}

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthenticatedUser, isAuthenticated, user } = useAuth();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const fromPathname = (location.state as { from?: { pathname?: string } } | null)
    ?.from?.pathname;

  React.useEffect(() => {
    if (isAuthenticated && user) {
      navigate(resolvePostAuthDestination(user, fromPathname), { replace: true });
    }
  }, [isAuthenticated, user, navigate, fromPathname]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);

    try {
      const authenticatedUser = await authService.login(values);
      setAuthenticatedUser(authenticatedUser);
      navigate(resolvePostAuthDestination(authenticatedUser, fromPathname), {
        replace: true,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError(
          'Unable to process sign-in request. Please verify your inputs and try again.',
        );
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {submitError ? (
        <AuthFeedbackBanner
          tone="error"
          title="Sign in failed"
          message={submitError}
        />
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="login-email" required>
          Email address
        </Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'login-email-error' : undefined}
          disabled={isSubmitting}
          {...register('email')}
        />
        {errors.email ? (
          <p id="login-email-error" className="text-xs text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="login-password" required>
            Password
          </Label>
          <Link
            to={ROUTES.forgotPassword}
            className="text-xs font-medium text-primary transition-colors hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          placeholder="Enter your password"
          invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'login-password-error' : undefined}
          disabled={isSubmitting}
          {...register('password')}
        />
        {errors.password ? (
          <p id="login-password-error" className="text-xs text-destructive">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-2 pt-0.5">
        <Controller
          name="rememberMe"
          control={control}
          render={({ field }) => (
            <Checkbox
              id="login-remember"
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              disabled={isSubmitting}
            />
          )}
        />
        <Label
          htmlFor="login-remember"
          className="cursor-pointer font-normal text-secondary-foreground"
        >
          Remember me on this device
        </Label>
      </div>

      <Button
        type="submit"
        className="w-full"
        loading={isSubmitting}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Signing in...' : 'Sign In'}
      </Button>

      <div className="border-t border-border pt-4 text-center text-xs text-secondary-foreground">
        <p>
          Don’t have an account?{' '}
          <Link
            to={ROUTES.register}
            className="font-medium text-primary transition-colors hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </form>
  );
}
