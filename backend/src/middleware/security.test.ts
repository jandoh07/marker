import express from 'express';
import cors from 'cors';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  createAuthRateLimiter,
  createCorsOptions,
  isAllowedCorsOrigin,
} from './security.ts';

describe('isAllowedCorsOrigin', () => {
  it('allows localhost style origins in development', () => {
    expect(
      isAllowedCorsOrigin('http://localhost:3000', {
        rootDomain: 'marker.test',
        nodeEnv: 'development',
      }),
    ).toBe(true);
  });

  it('allows the root domain and subdomains over https in production', () => {
    expect(
      isAllowedCorsOrigin('https://marker.test', {
        rootDomain: 'marker.test',
        nodeEnv: 'production',
      }),
    ).toBe(true);

    expect(
      isAllowedCorsOrigin('https://northwind.marker.test', {
        rootDomain: 'marker.test',
        nodeEnv: 'production',
      }),
    ).toBe(true);
  });

  it('rejects non-https origins outside development', () => {
    expect(
      isAllowedCorsOrigin('http://northwind.marker.test', {
        rootDomain: 'marker.test',
        nodeEnv: 'production',
      }),
    ).toBe(false);
  });
});

describe('security middleware', () => {
  it('sets the expected CORS headers for an allowed tenant origin', async () => {
    const app = express();

    app.use(
      cors(
        createCorsOptions({ rootDomain: 'marker.test', nodeEnv: 'production' }),
      ),
    );
    app.get('/ping', (_req, res) => {
      res.status(200).json({ ok: true });
    });

    const response = await request(app)
      .get('/ping')
      .set('Origin', 'https://northwind.marker.test');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe(
      'https://northwind.marker.test',
    );
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });

  it('rate limits auth requests after the configured threshold', async () => {
    const app = express();

    app.use('/api/auth', createAuthRateLimiter({ windowMs: 60_000, limit: 2 }));
    app.get('/api/auth/ping', (_req, res) => {
      res.status(200).json({ ok: true });
    });

    const first = await request(app).get('/api/auth/ping');
    const second = await request(app).get('/api/auth/ping');
    const third = await request(app).get('/api/auth/ping');

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
  });
});

describe('isAllowedCorsOrigin - Hacker & Edge Cases', () => {
  const prodEnv = {
    rootDomain: 'marker.test',
    nodeEnv: 'production' as const,
  };

  it('rejects the "null" origin (iframe sandbox escape attempt)', () => {
    expect(isAllowedCorsOrigin('null', prodEnv)).toBe(false);
  });

  it('rejects domains that append to the root domain (suffix attack)', () => {
    expect(isAllowedCorsOrigin('https://marker.test.evil.com', prodEnv)).toBe(
      false,
    );
  });

  it('rejects domains that prepend to the root domain (prefix attack)', () => {
    expect(isAllowedCorsOrigin('https://notmarker.test', prodEnv)).toBe(false);
  });

  it('rejects attempts to hide the target domain in the URL path or query', () => {
    expect(isAllowedCorsOrigin('https://evil.com/marker.test', prodEnv)).toBe(
      false,
    );
    expect(
      isAllowedCorsOrigin('https://evil.com?domain=marker.test', prodEnv),
    ).toBe(false);
  });

  it('rejects attempts to use the target domain as basic auth credentials', () => {
    expect(isAllowedCorsOrigin('https://marker.test@evil.com', prodEnv)).toBe(
      false,
    );
  });

  it('rejects non-standard ports acting as a bypass (if not handled by new URL)', () => {
    expect(
      isAllowedCorsOrigin('https://evil.com:443?.marker.test', prodEnv),
    ).toBe(false);
  });

  it('rejects trailing dots (FQDN bypass attempt)', () => {
    expect(isAllowedCorsOrigin('https://marker.test.', prodEnv)).toBe(false);
    expect(isAllowedCorsOrigin('https://northwind.marker.test.', prodEnv)).toBe(
      false,
    );
  });

  it('enforces strict single-level subdomains based on the current regex', () => {
    expect(
      isAllowedCorsOrigin('https://dev.northwind.marker.test', prodEnv),
    ).toBe(false);
  });

  it('rejects malicious payload masquerading as a dev localhost (dev environment only)', () => {
    const devEnv = {
      rootDomain: 'marker.test',
      nodeEnv: 'development' as const,
    };
    expect(isAllowedCorsOrigin('http://evil-localhost:3000', devEnv)).toBe(
      false,
    );
    expect(isAllowedCorsOrigin('http://evillocalhost:3000', devEnv)).toBe(
      false,
    );
  });
});
