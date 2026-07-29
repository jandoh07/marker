import express, { type Express } from 'express';
import { requestLogger } from './middleware/request-logger.ts';
import { errorHandler } from './middleware/error-handler.ts';
import { logger } from './lib/logger.ts';
import { authRouter } from './modules/auth/auth.routes.ts';
import { swaggerRouter } from './lib/swagger.ts';

const app: Express = express();

app.use(requestLogger);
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
