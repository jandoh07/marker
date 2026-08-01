import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { registerSchema as sharedRegisterSchema } from '@marker/shared';

extendZodWithOpenApi(z);

export const registerSchema = sharedRegisterSchema;

export const registerRequestSchema = z
  .object({
    institutionName: sharedRegisterSchema.shape.institutionName,
    subdomain: sharedRegisterSchema.shape.subdomain,
    firstName: sharedRegisterSchema.shape.firstName,
    lastName: sharedRegisterSchema.shape.lastName,
    email: sharedRegisterSchema.shape.email,
    password: sharedRegisterSchema.shape.password,
  })
  .openapi('RegisterRequest', {
  description: 'Payload for creating a new institution and admin account',
  example: {
    institutionName: 'Northwind Academy',
    subdomain: 'northwind',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'admin@school.edu',
    password: 'securepassword123',
  },
});

export const loginSchema = z
  .object({
    identifier: z
      .string({ message: 'Identifier is required.' })
      .min(1, 'Identifier cannot be empty.'),
    password: z
      .string({ message: 'Password is required.' })
      .min(1, 'Password cannot be empty.'),
  })
  .openapi('LoginRequest', {
    description: 'Payload for user authentication',
    example: {
      identifier: 'admin@school.edu',
      password: 'securepassword123',
    },
  });

export const userSchema = z
  .object({
    id: z.uuid(),
    email: z.email().nullable(),
    schoolId: z.string().nullable(),
    firstName: z.string(),
    lastName: z.string(),
    role: z.enum(['ADMIN', 'LECTURER', 'STUDENT']),
    institutionId: z.uuid(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .openapi('AuthUser', {
    example: {
      id: 'a3b6a8df-6e2a-4d7f-b8e8-3a4e1b3a9c2a',
      email: 'admin@school.edu',
      schoolId: null,
      firstName: 'Ada',
      lastName: 'Lovelace',
      role: 'ADMIN',
      institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
      createdAt: '2026-07-29T12:00:00.000Z',
      updatedAt: '2026-07-29T12:00:00.000Z',
    },
  });

export const institutionSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    subdomain: z.string(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .openapi('InstitutionSummary', {
    example: {
      id: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
      name: 'Northwind Academy',
      subdomain: 'northwind',
      createdAt: '2026-07-29T12:00:00.000Z',
      updatedAt: '2026-07-29T12:00:00.000Z',
    },
  });

export const loginResponseSchema = z
  .object({
    message: z.literal('Login successful'),
    user: userSchema,
    accessToken: z.string(),
  })
  .openapi('LoginResponse', {
    example: {
      message: 'Login successful',
      user: {
        id: 'a3b6a8df-6e2a-4d7f-b8e8-3a4e1b3a9c2a',
        email: 'admin@school.edu',
        schoolId: null,
        firstName: 'Ada',
        lastName: 'Lovelace',
        role: 'ADMIN',
        institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
        createdAt: '2026-07-29T12:00:00.000Z',
        updatedAt: '2026-07-29T12:00:00.000Z',
      },
      accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    },
  });

export const registerResponseSchema = z
  .object({
    message: z.literal('Institution and admin account registered successfully'),
    data: z.object({
      institution: institutionSchema,
      user: userSchema,
      rawRefreshToken: z.string(),
    }),
  })
  .openapi('RegisterResponse', {
    example: {
      message: 'Institution and admin account registered successfully',
      data: {
        institution: {
          id: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
          name: 'Northwind Academy',
          subdomain: 'northwind',
          createdAt: '2026-07-29T12:00:00.000Z',
          updatedAt: '2026-07-29T12:00:00.000Z',
        },
        user: {
          id: 'a3b6a8df-6e2a-4d7f-b8e8-3a4e1b3a9c2a',
          email: 'admin@school.edu',
          schoolId: null,
          firstName: 'Ada',
          lastName: 'Lovelace',
          role: 'ADMIN',
          institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
          createdAt: '2026-07-29T12:00:00.000Z',
          updatedAt: '2026-07-29T12:00:00.000Z',
        },
        rawRefreshToken: '7c0e7e6b4d3b4cb7a8f1d6e0f4d8a5e6...',
      },
    },
  });

export const refreshTokenRequestSchema = z
  .object({
    refreshToken: z.string().min(1).optional(),
  })
  .openapi('RefreshTokenRequest', {
    example: {
      refreshToken: '7c0e7e6b4d3b4cb7a8f1d6e0f4d8a5e6...',
    },
  });

export const refreshTokenResponseSchema = z
  .object({
    message: z.literal('Token refreshed successfully'),
    accessToken: z.string(),
  })
  .openapi('RefreshTokenResponse', {
    example: {
      message: 'Token refreshed successfully',
      accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    },
  });

export const currentUserResponseSchema = z
  .object({
    user: userSchema,
  })
  .openapi('CurrentUserResponse', {
    example: {
      user: {
        id: 'a3b6a8df-6e2a-4d7f-b8e8-3a4e1b3a9c2a',
        email: 'admin@school.edu',
        schoolId: null,
        firstName: 'Ada',
        lastName: 'Lovelace',
        role: 'ADMIN',
        institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
        createdAt: '2026-07-29T12:00:00.000Z',
        updatedAt: '2026-07-29T12:00:00.000Z',
      },
    },
  });

export const logoutResponseSchema = z
  .object({
    message: z.literal('Logged out successfully'),
  })
  .openapi('LogoutResponse', {
    example: {
      message: 'Logged out successfully',
    },
  });

export const changePasswordResponseSchema = z
  .object({
    message: z.literal('Password changed successfully. Please log in again.'),
  })
  .openapi('ChangePasswordResponse', {
    example: {
      message: 'Password changed successfully. Please log in again.',
    },
  });

// export const registerSchema = z
//   .object({
//     institutionName: z
//       .string({ message: 'Institution name is required.' })
//       .min(2, 'Institution name must be at least 2 characters.'),
//     subdomain: z
//       .string({ message: 'Subdomain is required.' })
//       .min(2, 'Subdomain must be at least 2 characters.')
//       .regex(
//         /^[a-z0-9-]+$/,
//         'Subdomain can only contain lowercase letters, numbers, and hyphens.',
//       ),
//     firstName: z
//       .string({ message: 'First name is required.' })
//       .min(1, 'First name cannot be empty.'),
//     lastName: z
//       .string({ message: 'Last name is required.' })
//       .min(1, 'Last name cannot be empty.'),
//     email: z.email('Invalid email address.'),
//     password: z
//       .string({ message: 'Password is required.' })
//       .min(8, 'Password must be at least 8 characters long.'),
//   })
//   .openapi('RegisterRequest', {
//     description: 'Payload for creating a new institution and admin account',
//     example: {
//       institutionName: 'Northwind Academy',
//       subdomain: 'northwind',
//       firstName: 'Ada',
//       lastName: 'Lovelace',
//       email: 'admin@school.edu',
//       password: 'securepassword123',
//     },
//   });

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ message: 'Current password is required.' })
      .min(1, 'Current password cannot be empty.'),
    newPassword: z
      .string({ message: 'New password is required.' })
      .min(8, 'New password must be at least 8 characters long.'),
  })
  .openapi('ChangePasswordRequest', {
    description: 'Payload for updating the authenticated user password',
    example: {
      currentPassword: 'oldpassword123',
      newPassword: 'newsecurepassword123',
    },
  });

export type LoginInput = z.infer<typeof loginSchema>;
// export type RegisterInput = z.infer<typeof registerSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
