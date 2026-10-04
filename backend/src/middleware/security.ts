import type { CorsOptions } from 'cors';
import rateLimit from 'express-rate-limit';

type SecurityEnvironment = {
  rootDomain: string;
  nodeEnv: 'development' | 'production' | 'test';
};

type RateLimitOptions = Parameters<typeof rateLimit>[0];

const DEFAULT_DEV_HOSTS = [
  'localhost',
  '127.0.0.1',
  'marker.test',
  'sslip.io',
  'nip.io',
] as const;

const DEFAULT_AUTH_RATE_LIMIT_OPTIONS = {
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
} satisfies RateLimitOptions;

export function isAllowedCorsOrigin(
  origin: string | undefined,
  environment: SecurityEnvironment,
) {
  if (!origin) {
    return true;
  }

  try {
    const url = new URL(origin);

    if (url.protocol !== 'https:' && environment.nodeEnv !== 'development') {
      return false;
    }

    const hostname = url.hostname;

    if (environment.nodeEnv === 'development') {
      const isAllowedDevHost = DEFAULT_DEV_HOSTS.some(
        (host) => hostname === host || hostname.endsWith(`.${host}`),
      );

      if (isAllowedDevHost) {
        return true;
      }
    }

    if (hostname === environment.rootDomain) {
      return true;
    }

    const escapedRootDomain = environment.rootDomain.replace(/\./g, '\\.');
    const subdomainPattern = new RegExp(
      `^[a-zA-Z0-9-]+\\.${escapedRootDomain}$`,
    );

    return subdomainPattern.test(hostname);
  } catch {
    return false;
  }
}

export function createCorsOptions(
  environment: SecurityEnvironment,
): CorsOptions {
  return {
    credentials: true,
    origin(origin, callback) {
      const allowed = isAllowedCorsOrigin(
        typeof origin === 'string' ? origin : undefined,
        environment,
      );

      callback(null, allowed);
    },
  };
}

export function createAuthRateLimiter(
  overrides: Partial<RateLimitOptions> = {},
) {
  return rateLimit({
    ...DEFAULT_AUTH_RATE_LIMIT_OPTIONS,
    ...overrides,
  });
}
