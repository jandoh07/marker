import express, { type Express } from 'express';
import cors from 'cors';
import { requestLogger } from './middleware/request-logger.ts';
import { errorHandler } from './middleware/error-handler.ts';
import { logger } from './lib/logger.ts';
import { authRouter } from './modules/auth/auth.routes.ts';
import { swaggerRouter } from './lib/swagger.ts';
import { env } from './config/env.ts';

const app: Express = express();

const allowedOrigins =
  env.FRONTEND_URLS.length > 0
    ? env.FRONTEND_URLS
    : env.NODE_ENV === 'development'
      ? ['http://localhost:5173']
      : [];

app.use(requestLogger);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  }),
);
app.use(express.json());

app.use('/api/auth', authRouter);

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

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});
