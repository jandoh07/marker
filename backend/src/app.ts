import express, { type Express } from 'express';
import cors from 'cors';
import { requestLogger } from './middleware/request-logger.ts';
import { errorHandler } from './middleware/error-handler.ts';
import { logger } from './lib/logger.ts';
import { authRouter } from './modules/auth/auth.routes.ts';
import { studentsRouter } from './modules/students/students.routes.ts';
import { lecturersRouter } from './modules/lecturers/lecturers.routes.ts';
import { coursesRouter } from './modules/courses/courses.routes.ts';
import { academicTermsRouter } from './modules/academic-terms/academic-terms.routes.ts';
import { courseOfferingsRouter } from './modules/course-offerings/course-offerings.routes.ts';
import { institutionsRouter } from './modules/institutions/institutions.routes.ts';
import { globalQuizzesRouter } from './modules/quizzes/quizzes.routes.ts';
import { globalAssignmentsRouter } from './modules/assignments/assignments.routes.ts';
import { swaggerRouter } from './lib/swagger.ts';

import { env } from './config/env.ts';
import { prisma } from './lib/prisma.ts';
import cookieParser from 'cookie-parser';
import {
  createAuthRateLimiter,
  createCorsOptions,
} from './middleware/security.ts';

const app: Express = express();

app.set('trust proxy', 1);
app.use(requestLogger);
app.use(
  cors(
    createCorsOptions({ rootDomain: env.ROOT_DOMAIN, nodeEnv: env.NODE_ENV }),
  ),
);
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', createAuthRateLimiter());
app.use('/api/auth', authRouter);
app.use('/api/students', studentsRouter);
app.use('/api/lecturers', lecturersRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/academic-terms', academicTermsRouter);
app.use('/api/course-offerings', courseOfferingsRouter);
app.use('/api/institutions', institutionsRouter);
app.use('/api/quizzes', globalQuizzesRouter);
app.use('/api/assignments', globalAssignmentsRouter);

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});
app.use('/api-docs', swaggerRouter);

app.use(errorHandler);

process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'uncaught exception');
  process.exit(1);
});
process.on('unhandledRejection', (reason) => {
  logger.fatal({ reason }, 'unhandled rejection');
  process.exit(1);
});

async function bootstrap() {
  try {
    await prisma.$connect();
    logger.info('📦 Successfully connected to PostgreSQL database');

    app.listen(env.PORT, () => {
      logger.info(`🚀 Server is running on port ${env.PORT}`);
    });
  } catch (error) {
    logger.fatal({ error }, '❌ Failed to connect to the database. Exiting...');
    process.exit(1);
  }
}

bootstrap();
