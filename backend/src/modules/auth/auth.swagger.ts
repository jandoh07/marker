import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  changePasswordResponseSchema,
  changePasswordSchema,
  currentUserResponseSchema,
  loginResponseSchema,
  loginSchema,
  logoutResponseSchema,
  refreshTokenRequestSchema,
  refreshTokenResponseSchema,
  registerResponseSchema,
  registerRequestSchema,
} from './auth.schema.ts';

const tenantSubdomainHeaderSchema = z
  .object({
    'x-tenant-subdomain': z.string().min(1),
  })
  .openapi('TenantSubdomainHeader', {
    example: {
      'x-tenant-subdomain': 'ug',
    },
  });

export const authRegistry = new OpenAPIRegistry();

authRegistry.registerPath({
  method: 'post',
  path: '/api/auth/login',
  tags: ['Authentication'],
  description: 'Authenticate a user and return tokens',
  summary: 'User Login',
  request: {
    headers: tenantSubdomainHeaderSchema,
    body: {
      content: {
        'application/json': {
          schema: loginSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Login successful',
      content: {
        'application/json': {
          schema: loginResponseSchema,
        },
      },
    },
    400: {
      description: 'Validation failed or tenant missing',
    },
    401: {
      description: 'Invalid credentials',
    },
    404: {
      description: 'Tenant not found',
    },
  },
});

authRegistry.registerPath({
  method: 'post',
  path: '/api/auth/register',
  tags: ['Authentication'],
  description: 'Create a new institution and its admin account',
  summary: 'Register institution',
  request: {
    body: {
      content: {
        'application/json': {
            schema: registerRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Registration successful',
      content: {
        'application/json': {
          schema: registerResponseSchema,
        },
      },
    },
    400: {
      description: 'Validation failed',
    },
    409: {
      description: 'Subdomain already registered',
    },
  },
});

authRegistry.registerPath({
  method: 'post',
  path: '/api/auth/refresh',
  tags: ['Authentication'],
  description:
    'Rotate the refresh token using the refreshToken cookie or an optional JSON body field',
  summary: 'Refresh access token',
  request: {
    body: {
      required: false,
      content: {
        'application/json': {
          schema: refreshTokenRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Token refreshed successfully',
      content: {
        'application/json': {
          schema: refreshTokenResponseSchema,
        },
      },
    },
    401: {
      description: 'Refresh token missing or invalid',
    },
  },
});

authRegistry.registerPath({
  method: 'get',
  path: '/api/auth/me',
  tags: ['Authentication'],
  description: 'Get the currently authenticated user',
  summary: 'Current user',
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: 'Authenticated user',
      content: {
        'application/json': {
          schema: currentUserResponseSchema,
        },
      },
    },
    401: {
      description: 'Access token missing or invalid',
    },
  },
});

authRegistry.registerPath({
  method: 'post',
  path: '/api/auth/logout',
  tags: ['Authentication'],
  description: 'Revoke the current refresh token and clear the cookie',
  summary: 'Logout user',
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: 'Logged out successfully',
      content: {
        'application/json': {
          schema: logoutResponseSchema,
        },
      },
    },
    401: {
      description: 'Access token missing or invalid',
    },
  },
});

authRegistry.registerPath({
  method: 'patch',
  path: '/api/auth/change-password',
  tags: ['Authentication'],
  description:
    'Change the authenticated user password and revoke active sessions',
  summary: 'Change password',
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: changePasswordSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Password changed successfully',
      content: {
        'application/json': {
          schema: changePasswordResponseSchema,
        },
      },
    },
    400: {
      description: 'Validation failed',
    },
    401: {
      description:
        'Access token missing, invalid, or current password incorrect',
    },
  },
});
