import { Check, Circle } from 'lucide-react';

import { PASSWORD_RULES } from '@/features/auth/schemas/register.schema';
import { cn } from '@/utils/cn';

export type StrengthLevel = 'Weak' | 'Fair' | 'Strong';

interface PasswordEvaluation {
  level: StrengthLevel;
  filledSegments: 1 | 2 | 3;
  checks: {
    label: string;
    met: boolean;
  }[];
}

export function evaluatePasswordStrength(password: string): PasswordEvaluation {
  const checks = [
    {
      label: `At least ${PASSWORD_RULES.minLength} characters`,
      met: password.length >= PASSWORD_RULES.minLength,
    },
    {
      label: 'Uppercase letter (A–Z)',
      met: PASSWORD_RULES.hasUppercase.test(password),
    },
    {
      label: 'Lowercase letter (a–z)',
      met: PASSWORD_RULES.hasLowercase.test(password),
    },
    {
      label: 'Number (0–9)',
      met: PASSWORD_RULES.hasNumber.test(password),
    },
    {
      label: 'Special character (!@#$…)',
      met: PASSWORD_RULES.hasSpecial.test(password),
    },
  ];

  const metCount = checks.filter((item) => item.met).length;

  if (metCount === 5) {
    return { level: 'Strong', filledSegments: 3, checks };
  }
  if (metCount >= 3 && password.length >= PASSWORD_RULES.minLength) {
    return { level: 'Fair', filledSegments: 2, checks };
  }
  return { level: 'Weak', filledSegments: 1, checks };
}

export interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) {
    return null;
  }

  const evaluation = evaluatePasswordStrength(password);

  const toneClass =
    evaluation.level === 'Strong'
      ? 'bg-success'
      : evaluation.level === 'Fair'
        ? 'bg-warning'
        : 'bg-destructive';

  const labelToneClass =
    evaluation.level === 'Strong'
      ? 'text-success'
      : evaluation.level === 'Fair'
        ? 'text-warning'
        : 'text-destructive';

  return (
    <div
      className="mt-2.5 rounded-md border border-border bg-muted/45 p-3"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-secondary-foreground">
          Password strength
        </span>
        <span className={cn('text-xs font-semibold', labelToneClass)}>
          {evaluation.level}
        </span>
      </div>

      {/* Segmented Indicator */}
      <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((segment) => (
          <div
            key={segment}
            className={cn(
              'h-1.5 rounded-full transition-colors duration-150',
              segment <= evaluation.filledSegments ? toneClass : 'bg-border',
            )}
          />
        ))}
      </div>

      {/* Requirement Checklist */}
      <ul className="mt-2.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
        {evaluation.checks.map((item) => (
          <li
            key={item.label}
            className={cn(
              'flex items-center gap-1.5 text-[11px]',
              item.met ? 'text-success' : 'text-muted-foreground',
            )}
          >
            {item.met ? (
              <Check className="size-3 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="size-2.5 shrink-0" aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

