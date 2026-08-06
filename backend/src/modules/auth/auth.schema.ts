import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  institutionSchema as sharedInstitutionSchema,
  loginSchema as sharedLoginSchema,
  registerSchema as sharedRegisterSchema,
  userSchema as sharedUserSchema,
} from '@marker/shared';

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

export const loginSchema = sharedLoginSchema;

export const loginRequestSchema = z
  .object(sharedLoginSchema.shape)
  .openapi('LoginRequest', {
    description: 'Payload for user authentication',
    example: {
      identifier: 'admin@school.edu',
      password: 'securepassword123',
    },
  });

export const userSchema = z.object(sharedUserSchema.shape).openapi('AuthUser', {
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
  .object(sharedInstitutionSchema.shape)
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
    institution: institutionSchema,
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
      institution: {
        id: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
        name: 'Northwind Academy',
        subdomain: 'northwind',
        createdAt: '2026-07-29T12:00:00.000Z',
        updatedAt: '2026-07-29T12:00:00.000Z',
      },
    },
  });

export const registerResponseSchema = z
  .object({
    message: z.literal('Institution and admin account registered successfully'),
    user: userSchema,
    institution: institutionSchema,
  })
  .openapi('RegisterResponse', {
    example: {
      message: 'Institution and admin account registered successfully',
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
      institution: {
        id: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
        name: 'Northwind Academy',
        subdomain: 'northwind',
        createdAt: '2026-07-29T12:00:00.000Z',
        updatedAt: '2026-07-29T12:00:00.000Z',
      },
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
    institution: institutionSchema,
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
      institution: {
        id: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
        name: 'Northwind Academy',
        subdomain: 'northwind',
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
