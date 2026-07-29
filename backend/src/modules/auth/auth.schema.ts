import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z
    .string({ message: 'Identifier is required.' })
    .min(1, 'Identifier cannot be empty.'),
  password: z
    .string({ message: 'Password is required.' })
    .min(1, 'Password cannot be empty.'),
});

export type LoginInput = z.infer<typeof loginSchema>;
