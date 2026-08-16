import type { Request, Response, NextFunction } from 'express';
import { Prisma } from '../generated/prisma/client.ts';

interface HttpError extends Error {
  status?: number;
}

function isHttpError(err: unknown): err is HttpError {
  return err instanceof Error;
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) {
  req.log.error({ err }, 'unhandled error');

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = err.meta?.target as string[] | string | undefined;
      const field = Array.isArray(target) ? target.join(', ') : target;
      return res.status(409).json({
        error: `A record with this ${field || 'value'} already exists.`,
      });
    }
  }

  const status = isHttpError(err) && err.status ? err.status : 500;
  const message =
    status !== 500 && isHttpError(err) ? err.message : 'Internal server error';

  res.status(status).json({ error: message });
}
