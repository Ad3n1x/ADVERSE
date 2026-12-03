import test from 'node:test';
import assert from 'node:assert/strict';
import { registerDigitalRiskRoutes } from './digital-risk.routes.js';

function setup() {
  const routes = new Map();
  const memory = { digitalRiskAssessments: new Map() };
  let sequence = 0;
  const app = {
    get: (path, ...handlers) => routes.set('GET ' + path, handlers),
    post: (path, ...handlers) => routes.set('POST ' + path, handlers),
    delete: (path, ...handlers) => routes.set('DELETE ' + path, handlers),
  };
  registerDigitalRiskRoutes(app, {
    requireAuth: (_req, _res, next) => next(),
    limitProvider: (_req, _res, next) => next(),
    wrap: handler => handler,
    sendError: (res, status, code, message) => res.status(status).json({ error: { code, message } }),
    assessPublicDomain: async domain => ({
      domain: domain.toLowerCase(),
      assessedAt: '2026-12-03T12:00:00.000Z',
      findings: [{ id: 'dns-records', severity: 'info' }],
      providers: [{ name: 'Public DNS', status: 'complete' }],
      coverage: '1 of 1 checks completed.',
      limitations: ['Passive public-source checks only.'],
    }),
    DigitalRiskAssessment: null,
    isDb: () => false,
    memory,
    id: () => 'assessment-' + (++sequence),
  });
  return { routes, memory };
}

async function invoke(routes, key, req) {
  const handlers = routes.get(key);
  assert.ok(handlers, 'route registered: ' + key);
  const handler = handlers[handlers.length - 1];
  const res = {
    statusCode: 200,
    body: undefined,
    ended: false,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    end() { this.ended = true; return this; },
  };
  await handler(req, res);
  return res;
}

test('assessment creation persists a private, retrievable history record', async () => {
  const { routes, memory } = setup();
  const created = await invoke(routes, 'POST /api/v1/digital-risk/assess', {
    user: { id: 'user-a' }, body: { domain: 'Example.com' },
  });
  assert.equal(created.statusCode, 201);
  assert.equal(created.body.data.domain, 'example.com');
  assert.equal(memory.digitalRiskAssessments.size, 1);

  const history = await invoke(routes, 'GET /api/v1/digital-risk/assessments', { user: { id: 'user-a' } });
  assert.equal(history.body.data.length, 1);
  assert.equal(history.body.data[0].id, 'assessment-1');
});

test('assessment history never exposes another account records', async () => {
  const { routes } = setup();
  await invoke(routes, 'POST /api/v1/digital-risk/assess', { user: { id: 'user-a' }, body: { domain: 'example.com' } });
  const history = await invoke(routes, 'GET /api/v1/digital-risk/assessments', { user: { id: 'user-b' } });
  assert.deepEqual(history.body.data, []);

  const detail = await invoke(routes, 'GET /api/v1/digital-risk/assessments/:id', {
    user: { id: 'user-b' }, params: { id: 'assessment-1' },
  });
  assert.equal(detail.statusCode, 404);
});

test('users can delete only their own saved assessments', async () => {
  const { routes, memory } = setup();
  await invoke(routes, 'POST /api/v1/digital-risk/assess', { user: { id: 'user-a' }, body: { domain: 'example.com' } });
  const denied = await invoke(routes, 'DELETE /api/v1/digital-risk/assessments/:id', {
    user: { id: 'user-b' }, params: { id: 'assessment-1' },
  });
  assert.equal(denied.statusCode, 404);
  assert.equal(memory.digitalRiskAssessments.size, 1);

  const deleted = await invoke(routes, 'DELETE /api/v1/digital-risk/assessments/:id', {
    user: { id: 'user-a' }, params: { id: 'assessment-1' },
  });
  assert.equal(deleted.statusCode, 204);
  assert.equal(memory.digitalRiskAssessments.size, 0);
});
