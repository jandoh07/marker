import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.ts';
import { CacheService } from '../lib/cache.ts';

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

  const tenantId = await CacheService.get(subdomain);

  if (tenantId) {
    req.tenantId = tenantId;
    req.tenantSubdomain = subdomain;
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

  await CacheService.set(subdomain, institution.id);
  req.tenantId = institution.id;
  req.tenantSubdomain = subdomain;

  next();
};
