import type { NextFunction, Request, Response } from 'express';

export const requireLecturer = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (req.role !== 'LECTURER' && req.role !== 'ADMIN') {
    return res.status(403).json({
      error: 'Forbidden: lecturer access required',
    });
  }

  next();
};
