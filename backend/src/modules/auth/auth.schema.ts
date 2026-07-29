import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z
    .string({ message: 'Identifier is required.' })
    .min(1, 'Identifier cannot be empty.'),
  password: z
    .string({ message: 'Password is required.' })
    .min(1, 'Password cannot be empty.'),
});

export const registerSchema = z.object({
  institutionName: z
    .string({ message: 'Institution name is required.' })
    .min(2, 'Institution name must be at least 2 characters.'),
  subdomain: z
    .string({ message: 'Subdomain is required.' })
    .min(2, 'Subdomain must be at least 2 characters.')
    .regex(
      /^[a-z0-9-]+$/,
      'Subdomain can only contain lowercase letters, numbers, and hyphens.',
    ),
  firstName: z
    .string({ message: 'First name is required.' })
    .min(1, 'First name cannot be empty.'),
  lastName: z
    .string({ message: 'Last name is required.' })
    .min(1, 'Last name cannot be empty.'),
  email: z.email('Invalid email address.'),
  password: z
    .string({ message: 'Password is required.' })
    .min(8, 'Password must be at least 8 characters long.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string({ message: 'Current password is required.' })
    .min(1, 'Current password cannot be empty.'),
  newPassword: z
    .string({ message: 'New password is required.' })
    .min(8, 'New password must be at least 8 characters long.'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
