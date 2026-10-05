import {
  OpenAPIRegistry,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  institutionSchema as sharedInstitutionSchema,
  institutionSettingsSchema as sharedInstitutionSettingsSchema,
  updateInstitutionNameSchema as sharedUpdateInstitutionNameSchema,
  updateInstitutionSettingsSchema as sharedUpdateInstitutionSettingsSchema,
  updateSubdomainSchema as sharedUpdateSubdomainSchema,
  deleteInstitutionSchema as sharedDeleteInstitutionSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);

export const institutionsRegistry = new OpenAPIRegistry();

const authSecurity = [{ bearerAuth: [] }];

const institutionSchema = z
  .object(sharedInstitutionSchema.shape)
  .openapi('Institution', {
    example: {
      id: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
      name: 'Northwind Academy',
      subdomain: 'northwind',
      logoUrl: 'https://storage.marker.edu/logos/northwind/logo.png',
      createdAt: '2026-08-01T00:00:00.000Z',
      updatedAt: '2026-08-01T00:00:00.000Z',
    },
  });

const institutionResponseSchema = z
  .object({
    message: z.string(),
    data: institutionSchema,
  })
  .openapi('InstitutionResponse', {
    example: {
      message: 'Institution fetched successfully',
      data: {
        id: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
        name: 'Northwind Academy',
        subdomain: 'northwind',
        logoUrl: 'https://storage.marker.edu/logos/northwind/logo.png',
        createdAt: '2026-08-01T00:00:00.000Z',
        updatedAt: '2026-08-01T00:00:00.000Z',
      },
    },
  });

const uploadLogoResponseSchema = z
  .object({
    message: z.string(),
    data: z.object({
      logoUrl: z.string(),
    }),
  })
  .openapi('UploadLogoResponse', {
    example: {
      message: 'Institution logo uploaded successfully',
      data: {
        logoUrl:
          'https://storage.marker.edu/logos/d6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f/logo.png',
      },
    },
  });

const deleteLogoResponseSchema = z
  .object({
    message: z.string(),
  })
  .openapi('DeleteLogoResponse', {
    example: {
      message: 'Institution logo deleted successfully',
    },
  });

const updateSubdomainRequestSchema = z
  .object(sharedUpdateSubdomainSchema.shape)
  .openapi('UpdateSubdomainRequest', {
    example: {
      newSubdomain: 'northwind-new',
      currentPassword: 'AdminPassword123!',
    },
  });

const updateSubdomainResponseSchema = z
  .object({
    message: z.string(),
    data: z.object({
      oldSubdomain: z.string(),
      newSubdomain: z.string(),
    }),
  })
  .openapi('UpdateSubdomainResponse', {
    example: {
      message:
        'Institution subdomain updated successfully. All active sessions have been revoked. Please sign in with the new subdomain.',
      data: {
        oldSubdomain: 'northwind',
        newSubdomain: 'northwind-new',
      },
    },
  });

const deleteInstitutionRequestSchema = z
  .object(sharedDeleteInstitutionSchema.shape)
  .openapi('DeleteInstitutionRequest', {
    example: {
      password: 'AdminPassword123!',
      confirmationSubdomain: 'northwind',
    },
  });

const deleteInstitutionResponseSchema = z
  .object({
    message: z.string(),
  })
  .openapi('DeleteInstitutionResponse', {
    example: {
      message: 'Institution deleted successfully',
    },
  });

const institutionSettingsSchema = z
  .object(sharedInstitutionSettingsSchema.shape)
  .openapi('InstitutionSettings', {
    example: {
      id: 'c82701ff-3e54-469a-a82a-96942ad21074',
      institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
      generateSchoolId: true,
      schoolIdPattern: '{yearPrefix}{seq}',
      schoolIdSequence: 42,
      schoolIdZeroPad: 4,
      passwordPattern: 'ChangeMe123!',
      allowUserPasswordChange: false,
      createdAt: '2026-08-01T00:00:00.000Z',
      updatedAt: '2026-08-01T00:00:00.000Z',
    },
  });

const updateInstitutionSettingsSchema = z
  .object(sharedUpdateInstitutionSettingsSchema.shape)
  .openapi('UpdateInstitutionSettingsRequest', {
    example: {
      generateSchoolId: true,
      schoolIdPattern: '{yearPrefix}{seq}',
      schoolIdZeroPad: 4,
      passwordPattern: 'ChangeMe123!',
      allowUserPasswordChange: true,
    },
  });

const updateInstitutionNameSchema = z
  .object(sharedUpdateInstitutionNameSchema.shape)
  .openapi('UpdateInstitutionNameRequest', {
    example: {
      name: 'Northwind Institute of Technology',
    },
  });

const settingsResponseSchema = z
  .object({
    message: z.string(),
    data: institutionSettingsSchema,
  })
  .openapi('InstitutionSettingsResponse', {
    example: {
      message: 'Institution settings fetched successfully',
      data: {
        id: 'c82701ff-3e54-469a-a82a-96942ad21074',
        institutionId: 'd6f6f2a1-11f7-4b0a-8f16-8c3d7f3d2d6f',
        generateSchoolId: true,
        schoolIdPattern: '{yearPrefix}{seq}',
        schoolIdSequence: 42,
        schoolIdZeroPad: 4,
        passwordPattern: 'ChangeMe123!',
        allowUserPasswordChange: false,
        createdAt: '2026-08-01T00:00:00.000Z',
        updatedAt: '2026-08-01T00:00:00.000Z',
      },
    },
  });

institutionsRegistry.registerPath({
  method: 'get',
  path: '/api/institutions',
  tags: ['Institutions'],
  description:
    'Retrieve current institution details and logo branding based on tenant subdomain',
  summary: 'Get institution details & branding',
  responses: {
    200: {
      description: 'Institution fetched successfully',
      content: {
        'application/json': {
          schema: institutionResponseSchema,
        },
      },
    },
    404: { description: 'Institution not found' },
  },
});

institutionsRegistry.registerPath({
  method: 'delete',
  path: '/api/institutions',
  tags: ['Institutions'],
  description:
    'Permanently delete the institution and all related data (users, courses, quizzes, assignments, files, etc.). Requires admin password and subdomain confirmation (admin only).',
  summary: '[Admin] Delete institution permanently',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: deleteInstitutionRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Institution deleted successfully',
      content: {
        'application/json': {
          schema: deleteInstitutionResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed or subdomain mismatch' },
    401: { description: 'Incorrect password or unauthenticated' },
    403: { description: 'Admin access required' },
    404: { description: 'Institution or user not found' },
  },
});

institutionsRegistry.registerPath({
  method: 'get',
  path: '/api/institutions/export',
  tags: ['Institutions'],
  description:
    'Export all institution data (students, lecturers, courses, enrollments, assignments, quizzes, etc.) as a downloadable ZIP file containing JSON or CSV files (admin only)',
  summary: '[Admin] Export institution data archive',
  security: authSecurity,
  request: {
    query: z.object({
      format: z
        .enum(['json', 'csv'])
        .optional()
        .openapi({
          description: 'Export format: json or csv (defaults to json)',
          example: 'json',
        }),
    }),
  },
  responses: {
    200: {
      description: 'ZIP archive containing institution data',
      content: {
        'application/zip': {
          schema: z.string().openapi({ type: 'string', format: 'binary' }),
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Institution not found' },
  },
});

institutionsRegistry.registerPath({
  method: 'post',
  path: '/api/institutions/logo',
  tags: ['Institutions'],
  description:
    'Upload an image file (PNG, JPEG, WebP, SVG up to 2MB) as the institution logo (admin only)',
  summary: '[Admin] Upload institution logo',
  security: authSecurity,
  request: {
    body: {
      content: {
        'multipart/form-data': {
          schema: z.object({
            file: z
              .string()
              .openapi({ type: 'string', format: 'binary', description: 'Logo image file' }),
          }),
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Institution logo uploaded successfully',
      content: {
        'application/json': {
          schema: uploadLogoResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed or invalid file' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Institution not found' },
  },
});

institutionsRegistry.registerPath({
  method: 'delete',
  path: '/api/institutions/logo',
  tags: ['Institutions'],
  description:
    'Delete the current institution logo from storage and reset logoUrl to null (admin only)',
  summary: '[Admin] Delete institution logo',
  security: authSecurity,
  responses: {
    200: {
      description: 'Institution logo deleted successfully',
      content: {
        'application/json': {
          schema: deleteLogoResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Institution not found' },
  },
});

institutionsRegistry.registerPath({
  method: 'patch',
  path: '/api/institutions/name',
  tags: ['Institutions'],
  description:
    'Update the display name of the institution (admin only).',
  summary: '[Admin] Update institution name',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: updateInstitutionNameSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Institution name updated successfully',
      content: {
        'application/json': {
          schema: institutionResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
    404: { description: 'Institution not found' },
  },
});

institutionsRegistry.registerPath({
  method: 'patch',
  path: '/api/institutions/subdomain',
  tags: ['Institutions'],
  description:
    'Change the institution subdomain. Requires admin password confirmation. Invalidates tenant cache and revokes all active sessions for the institution (admin only).',
  summary: '[Admin] Change institution subdomain',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: updateSubdomainRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Subdomain updated successfully',
      content: {
        'application/json': {
          schema: updateSubdomainResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed or reserved subdomain' },
    401: { description: 'Incorrect password or unauthenticated' },
    403: { description: 'Admin access required' },
    404: { description: 'Institution or user not found' },
    409: { description: 'Subdomain already taken' },
  },
});

institutionsRegistry.registerPath({
  method: 'get',
  path: '/api/institutions/settings',
  tags: ['Institutions'],
  description:
    'Retrieve institution settings including school ID patterns and password change permission',
  summary: 'Get institution settings',
  security: authSecurity,
  responses: {
    200: {
      description: 'Institution settings fetched successfully',
      content: {
        'application/json': {
          schema: settingsResponseSchema,
        },
      },
    },
    401: { description: 'Access token missing or invalid' },
    404: { description: 'Institution settings not found' },
  },
});

institutionsRegistry.registerPath({
  method: 'patch',
  path: '/api/institutions/settings',
  tags: ['Institutions'],
  description:
    'Update institution settings like school ID generation, default password pattern, or allowUserPasswordChange (admin only)',
  summary: '[Admin] Update institution settings',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: updateInstitutionSettingsSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Institution settings updated successfully',
      content: {
        'application/json': {
          schema: settingsResponseSchema,
        },
      },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Access token missing or invalid' },
    403: { description: 'Admin access required' },
  },
});
