import type { Request, Response, NextFunction } from 'express';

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

  const status = isHttpError(err) && err.status ? err.status : 500;
  const message =
    status !== 500 && isHttpError(err) ? err.message : 'Internal server error';

  res.status(status).json({ error: message });
}
