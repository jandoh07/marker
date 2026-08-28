import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth.ts';
import { requireLecturer } from '../../middleware/require-lecturer.ts';
import { requireOffering } from '../../middleware/require-offering.ts';

import {
  listResourcesController,
  generatePresignedUrlController,
  uploadResourceController,
  updateResourceController,
  deleteResourceController,
} from './course-resources.controller.ts';

export const courseResourcesRouter = Router({ mergeParams: true });

courseResourcesRouter.use(requireAuth);
courseResourcesRouter.use(requireOffering);

courseResourcesRouter.get('/', listResourcesController);
courseResourcesRouter.post('/presigned-url', requireLecturer, generatePresignedUrlController);
courseResourcesRouter.post('/', requireLecturer, uploadResourceController);
courseResourcesRouter.patch('/:id', requireLecturer, updateResourceController);
courseResourcesRouter.delete('/:id', requireLecturer, deleteResourceController);
