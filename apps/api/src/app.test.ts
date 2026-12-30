import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./db/client.js', () => ({ sql: vi.fn(async () => [{ '?column?': 1 }]) }));
vi.mock('./lib/redis.js', () => ({ redis: { ping: vi.fn(async () => 'PONG') } }));

process.env.DATABASE_URL ??= 'postgresql://u:p@localhost:5432/db';
process.env.REDIS_URL ??= 'redis://localhost:6379';
process.env.JWT_ACCESS_SECRET ??= 'test-access-secret-0123456789abcdef0123456789';
process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret-0123456789abcdef012345678';
process.env.NODE_ENV = 'test';

const { createApp } = await import('./app.js');

describe('API de base', () => {
  it('GET /health renvoie ok quand les services répondent', async () => {
    const res = await request(createApp()).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.services).toEqual({ database: 'up', postgis: 'up', redis: 'up' });
  });

  it('renvoie une 404 JSON pour une route inconnue', async () => {
    const res = await request(createApp()).get('/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('route_not_found');
    expect(res.body.error.message).toContain('GET /nope');
  });
});
