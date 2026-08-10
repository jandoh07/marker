declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      userId?: string;
      role?: string;
    }
  }
}

export {};
