import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.ts';

export const tenantCache = new Map<string, string>();

export const resolveTenant = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const host = req.headers.host || '';
  const hostParts = host.split(':')[0].split('.');
  let subdomain = '';

  if (host.includes('localhost') || host.includes('127.0.0.1')) {
    if (hostParts.length > 1 && hostParts[0] !== 'localhost') {
      subdomain = hostParts[0];
    }
  } else if (hostParts.length >= 3) {
    subdomain = hostParts[0];
  }

  if (!subdomain) {
    res
      .status(400)
      .json({ error: 'Tenant subdomain missing from request host.' });
    return;
  }

  if (tenantCache.has(subdomain)) {
    req.tenantId = tenantCache.get(subdomain)!;
    return next();
  }

  const institution = await prisma.institution.findFirst({
    where: { subdomain },
  });

  if (!institution) {
    req.log.warn({ subdomain }, 'tenant not found for subdomain');
    return res.status(404).json({ error: 'Tenant not found' });
  }

  tenantCache.set(subdomain, institution.id);
  req.tenantId = institution.id;
  next();
};
