import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.ts';
import jwt from 'jsonwebtoken';

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const accessToken = req.headers.authorization?.split(' ')[1];
  if (!accessToken) {
    return res.status(401).json({ error: 'Access token missing' });
  }

  try {
    const decoded = jwt.verify(accessToken, env.JWT_ACCESS_SECRET) as {
      userId: string;
      institutionId: string;
      role: string;
    };
    req.tenantId = decoded.institutionId;
    req.userId = decoded.userId;
    next();
  } catch (err) {
    req.log?.warn({ err }, 'invalid or expired access token');
    return res.status(401).json({ error: 'Invalid access token' });
  }
};
