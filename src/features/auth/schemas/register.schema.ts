import { z } from 'zod';

export const PASSWORD_RULES = {
  minLength: 8,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
  hasNumber: /[0-9]/,
  hasSpecial: /[^A-Za-z0-9]/,
} as const;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Full name is required.')
      .min(2, 'Full name must be at least 2 characters.')
      .max(100, 'Full name must be 100 characters or fewer.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .email('Please enter a valid email address.'),
    password: z
      .string()
      .min(
        PASSWORD_RULES.minLength,
        `Password must be at least ${PASSWORD_RULES.minLength} characters.`,
      )
      .regex(
        PASSWORD_RULES.hasUppercase,
        'Password must include at least one uppercase letter.',
      )
      .regex(
        PASSWORD_RULES.hasLowercase,
        'Password must include at least one lowercase letter.',
      )
      .regex(
        PASSWORD_RULES.hasNumber,
        'Password must include at least one number.',
      )
      .regex(
        PASSWORD_RULES.hasSpecial,
        'Password must include at least one special character.',
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    acceptTerms: z.boolean().refine((checked) => checked === true, {
      message: 'You must agree to the Terms of Service and Privacy Policy.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

