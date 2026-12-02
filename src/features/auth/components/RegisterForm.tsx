import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { ROUTES } from '@/config/app';
import { getDefaultRouteForRole } from '@/config/roles';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth/auth.service';
import { ApiError } from '@/types/api';
import {
  registerSchema,
  type RegisterFormValues,
} from '@/features/auth/schemas/register.schema';
import { AuthFeedbackBanner } from '@/features/auth/components/AuthFeedbackBanner';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { PasswordStrength } from '@/features/auth/components/PasswordStrength';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function RegisterForm() {
  const navigate = useNavigate();
  const { setAuthenticatedUser, isAuthenticated, user } = useAuth();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const {
    register,
    control,
    watch,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const passwordValue = watch('password');

  React.useEffect(() => {
    if (dirtyFields.confirmPassword) {
      void trigger('confirmPassword');
    }
  }, [passwordValue, dirtyFields.confirmPassword, trigger]);

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null);

    try {
      const createdUser = await authService.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        acceptTerms: values.acceptTerms,
      });
      setAuthenticatedUser(createdUser);
      navigate(getDefaultRouteForRole(createdUser.role), { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError(
          'Unable to create account right now. Please check your entries and try again.',
        );
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {submitError ? (
        <AuthFeedbackBanner
          tone="error"
          title="Registration failed"
          message={submitError}
        />
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="register-name" required>
          Full name
        </Label>
        <Input
          id="register-name"
          type="text"
          autoComplete="name"
          placeholder="Jordan Taylor"
          invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? 'register-name-error' : undefined}
          disabled={isSubmitting}
          {...register('fullName')}
        />
        {errors.fullName ? (
          <p id="register-name-error" className="text-xs text-destructive">
            {errors.fullName.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-email" required>
          Email address
        </Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'register-email-error' : undefined}
          disabled={isSubmitting}
          {...register('email')}
        />
        {errors.email ? (
          <p id="register-email-error" className="text-xs text-destructive">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-password" required>
          Password
        </Label>
        <PasswordInput
          id="register-password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? 'register-password-error' : undefined
          }
          disabled={isSubmitting}
          {...register('password')}
        />
        {errors.password ? (
          <p id="register-password-error" className="text-xs text-destructive">
            {errors.password.message}
          </p>
        ) : null}
        <PasswordStrength password={passwordValue} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="register-confirm-password" required>
          Confirm password
        </Label>
        <PasswordInput
          id="register-confirm-password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          invalid={Boolean(errors.confirmPassword)}
          aria-describedby={
            errors.confirmPassword
              ? 'register-confirm-password-error'
              : undefined
          }
          disabled={isSubmitting}
          {...register('confirmPassword')}
        />
        {errors.confirmPassword ? (
          <p
            id="register-confirm-password-error"
            className="text-xs text-destructive"
          >
            {errors.confirmPassword.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5 pt-0.5">
        <div className="flex items-start gap-2.5">
          <Controller
            name="acceptTerms"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="register-terms"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                invalid={Boolean(errors.acceptTerms)}
                disabled={isSubmitting}
                className="mt-0.5"
              />
            )}
          />
          <Label
            htmlFor="register-terms"
            className="cursor-pointer font-normal leading-relaxed text-secondary-foreground"
          >
            I agree to the{' '}
            <Link
              to={ROUTES.terms}
              className="font-medium text-primary hover:underline"
            >
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              to={ROUTES.privacy}
              className="font-medium text-primary hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </Label>
        </div>
        {errors.acceptTerms ? (
          <p className="text-xs text-destructive">
            {errors.acceptTerms.message}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        className="w-full"
        loading={isSubmitting}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Creating account...' : 'Create Account'}
      </Button>

      <p className="border-t border-border pt-4 text-center text-xs text-secondary-foreground">
        Already have an account?{' '}
        <Link
          to={ROUTES.login}
          className="font-medium text-primary transition-colors hover:underline"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}
