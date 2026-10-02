import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  changePasswordResponseSchema,
  changePasswordSchema,
  currentUserResponseSchema,
  loginResponseSchema,
  loginRequestSchema,
  logoutResponseSchema,
  refreshTokenResponseSchema,
  registerResponseSchema,
  registerRequestSchema,
  sessionListResponseSchema,
  revokeSessionResponseSchema,
  revokeOtherSessionsResponseSchema,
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
          schema: loginRequestSchema,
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
    'Change the authenticated user password and revoke active sessions. If the caller is not an Admin, self-service password changes must be enabled in institution settings.',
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
    403: {
      description:
        'Forbidden — Password changes are disabled by your institution',
    },
  },
});

authRegistry.registerPath({
  method: 'get',
  path: '/api/auth/sessions',
  tags: ['Authentication'],
  description:
    'List all active and recent sessions for the authenticated user, identifying the current device',
  summary: 'List user sessions',
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: 'Active and recent sessions retrieved',
      content: {
        'application/json': {
          schema: sessionListResponseSchema,
        },
      },
    },
    401: {
      description: 'Access token missing or invalid',
    },
  },
});

authRegistry.registerPath({
  method: 'delete',
  path: '/api/auth/sessions/{sessionId}',
  tags: ['Authentication'],
  description:
    'Revoke a specific user session. The active current session cannot be revoked via this endpoint (use /api/auth/logout instead).',
  summary: 'Revoke specific session',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({
      sessionId: z.uuid(),
    }),
  },
  responses: {
    200: {
      description: 'Session revoked successfully',
      content: {
        'application/json': {
          schema: revokeSessionResponseSchema,
        },
      },
    },
    400: {
      description: 'Cannot revoke current active session',
    },
    401: {
      description: 'Access token missing or invalid',
    },
    404: {
      description: 'Session not found',
    },
  },
});

authRegistry.registerPath({
  method: 'post',
  path: '/api/auth/sessions/revoke-others',
  tags: ['Authentication'],
  description:
    'Revoke all other active sessions belonging to the user except for the current session',
  summary: 'Revoke all other sessions',
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: 'All other sessions revoked successfully',
      content: {
        'application/json': {
          schema: revokeOtherSessionsResponseSchema,
        },
      },
    },
    400: {
      description: 'Current session cannot be identified',
    },
    401: {
      description: 'Access token missing or invalid',
    },
  },
});

