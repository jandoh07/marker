import {
  OpenApiGeneratorV3,
  OpenAPIRegistry,
  extendZodWithOpenApi,
} from '@asteasolutions/zod-to-openapi';
import swaggerUi from 'swagger-ui-express';
import { Router } from 'express';
import { authRegistry } from '../modules/auth/auth.swagger.ts';
import { institutionsRegistry } from '../modules/institutions/institutions.swagger.ts';
import { academicTermsRegistry } from '../modules/academic-terms/academic-terms.swagger.ts';
import { coursesRegistry } from '../modules/courses/courses.swagger.ts';
import { courseOfferingsRegistry } from '../modules/course-offerings/course-offerings.swagger.ts';
import { lecturersRegistry } from '../modules/lecturers/lecturers.swagger.ts';
import { studentsRegistry } from '../modules/students/students.swagger.ts';
import { enrollmentsRegistry } from '../modules/enrollments/enrollments.swagger.ts';
import { courseResourcesRegistry } from '../modules/course-resources/course-resources.swagger.ts';
import { assignmentsRegistry } from '../modules/assignments/assignments.swagger.ts';
import { quizzesRegistry } from '../modules/quizzes/quizzes.swagger.ts';
import { env } from '../config/env.ts';
import { z } from 'zod';

extendZodWithOpenApi(z);

const healthRegistry = new OpenAPIRegistry();
const healthResponseSchema = z
  .object({
    status: z.literal('ok'),
  })
  .openapi('HealthResponse', {
    example: {
      status: 'ok',
    },
  });

healthRegistry.registerPath({
  method: 'get',
  path: '/api/health',
  tags: ['System'],
  summary: 'Health check',
  description:
    'Returns a simple status payload for uptime checks and monitoring.',
  responses: {
    200: {
      description: 'Service is healthy',
      content: {
        'application/json': {
          schema: healthResponseSchema,
        },
      },
    },
  },
});

const servers = [
  {
    url: `http://localhost:${env.PORT}`,
    description: 'Local Development',
  },
];

if (env.API_URL) {
  servers.push({
    url: env.API_URL,
    description: 'Production Server',
  });
}

export const swaggerRouter = Router();

const tags = [
  {
    name: 'System',
    description: 'System health and operational checks',
  },
  {
    name: 'Authentication',
    description: 'User authentication, token lifecycle, and session management',
  },
  {
    name: 'Institutions',
    description: 'Institution settings, branding, subdomain management, and data export',
  },
  {
    name: 'Academic Terms',
    description: 'Academic terms and calendar cycles',
  },
  {
    name: 'Courses',
    description: 'Course catalog and curriculum management',
  },
  {
    name: 'Course Offerings',
    description: 'Course offerings assigned to academic terms and lecturers',
  },
  {
    name: 'Lecturers',
    description: 'Lecturer profiles and faculty management',
  },
  {
    name: 'Students',
    description: 'Student profiles and directory',
  },
  {
    name: 'Enrollments',
    description: 'Student enrollments in course offerings',
  },
  {
    name: 'Course Resources',
    description: 'Course learning materials and documents',
  },
  {
    name: 'Assignments',
    description: 'Coursework assignments and student submissions',
  },
  {
    name: 'Quizzes',
    description: 'Quizzes, question banks, student attempts, and grading',
  },
];

const generator = new OpenApiGeneratorV3([
  ...healthRegistry.definitions,
  ...authRegistry.definitions,
  ...institutionsRegistry.definitions,
  ...academicTermsRegistry.definitions,
  ...coursesRegistry.definitions,
  ...courseOfferingsRegistry.definitions,
  ...lecturersRegistry.definitions,
  ...studentsRegistry.definitions,
  ...enrollmentsRegistry.definitions,
  ...courseResourcesRegistry.definitions,
  ...assignmentsRegistry.definitions,
  ...quizzesRegistry.definitions,
]);
const openApiDocument = generator.generateDocument({
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'Marker LMS API',
    description: 'API documentation for marker lms backend system.',
  },
  servers: servers,
  tags: tags,
});

openApiDocument.components ??= {};
openApiDocument.components.securitySchemes = {
  bearerAuth: {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
  },
};

swaggerRouter.use('/', swaggerUi.serve, swaggerUi.setup(openApiDocument));
