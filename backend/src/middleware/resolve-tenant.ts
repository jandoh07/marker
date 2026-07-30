import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.ts';

export const tenantCache = new Map<string, string>();

export const resolveTenant = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const subdomain = req.headers['x-tenant-subdomain'];

  if (typeof subdomain !== 'string' || !subdomain) {
    return res.status(400).json({
      error: 'Tenant subdomain missing from request.',
    });
  }

  if (tenantCache.has(subdomain)) {
    req.tenantId = tenantCache.get(subdomain)!;
    return next();
  }

  const institution = await prisma.institution.findUnique({
    where: { subdomain },
    select: { id: true },
  });

  if (!institution) {
    req.log.warn({ subdomain }, 'tenant not found for subdomain');

    return res.status(404).json({
      error: 'Tenant not found',
    });
  }

  tenantCache.set(subdomain, institution.id);
  req.tenantId = institution.id;

  next();
};
