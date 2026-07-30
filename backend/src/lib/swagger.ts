import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import swaggerUi from 'swagger-ui-express';
import { Router } from 'express';
import { authRegistry } from '../modules/auth/auth.swagger.ts';
import { env } from '../config/env.ts';

const servers = [
  {
    url: `http://ug.localhost:${env.PORT}`,
    description: 'Sample Tenant Local Development',
  },
  {
    url: `http://localhost:${env.PORT}`,
    description: 'No tenant Local Development',
  },
];

if (env.API_URL) {
  servers.push({
    url: env.API_URL,
    description: 'Production Server',
  });
}

export const swaggerRouter = Router();

const generator = new OpenApiGeneratorV3([...authRegistry.definitions]);
const openApiDocument = generator.generateDocument({
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'Marker LMS API',
    description: 'API documentation for marker lms backend system.',
  },
  servers: servers,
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
