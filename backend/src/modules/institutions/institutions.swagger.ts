import {
  OpenAPIRegistry,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  institutionSettingsSchema as sharedInstitutionSettingsSchema,
  updateInstitutionSettingsSchema as sharedUpdateInstitutionSettingsSchema,
} from '@marker/shared';

extendZodWithOpenApi(z);

export const institutionsRegistry = new OpenAPIRegistry();

const authSecurity = [{ bearerAuth: [] }];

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
