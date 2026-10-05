declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      tenantSubdomain?: string;
      userId?: string;
      role?: string;
    }
  }
}

export {};
