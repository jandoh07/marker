import express, { type Express } from 'express';
import cors from 'cors';
import { requestLogger } from './middleware/request-logger.ts';
import { errorHandler } from './middleware/error-handler.ts';
import { logger } from './lib/logger.ts';
import { authRouter } from './modules/auth/auth.routes.ts';
import { swaggerRouter } from './lib/swagger.ts';
import { env } from './config/env.ts';
import { prisma } from './lib/prisma.ts';
import cookieParser from 'cookie-parser';

const app: Express = express();

app.use(requestLogger);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      try {
        const url = new URL(origin);

        const isDevelopmentOrigin =
          url.hostname === 'localhost' || url.hostname === 'marker.test';

        const isProductionOrigin =
          url.protocol === 'https:' &&
          (url.hostname === env.ROOT_DOMAIN ||
            url.hostname.endsWith(`.${env.ROOT_DOMAIN}`));

        if (isDevelopmentOrigin || isProductionOrigin) {
          return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
      } catch {
        return callback(new Error('Invalid origin'));
      }
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRouter);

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
