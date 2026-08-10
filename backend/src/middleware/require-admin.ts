import type { NextFunction, Request, Response } from 'express';

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (req.role !== 'ADMIN') {
    return res.status(403).json({
      error: 'Forbidden: admin access required',
    });
  }

  next();
};
