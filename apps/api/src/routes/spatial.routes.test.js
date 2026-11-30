import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import test from 'node:test';
import { registerSpatialRoutes } from './spatial.routes.js';

async function withServer(run) {
  const app = express();
  app.use(express.json());
  registerSpatialRoutes(app, {
    requireAuth: (_req, _res, next) => next(),
    limitProvider: (_req, _res, next) => next(),
    wrap: handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next),
    sendError: (res, status, code, message, details) => res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } }),
  });
  app.use((error, _req, res, _next) => res.status(500).json({ error: { message: error.message } }));
  const server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  try {
    await run(server.address().port);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

function postJson(port, path, body) {
  return new Promise((resolve, reject) => {
    const request = http.request({
      hostname: '127.0.0.1', port, path, method: 'POST',
      headers: { 'content-type': 'application/json' },
    }, response => {
      let data = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { data += chunk; });
      response.on('end', () => resolve({ status: response.statusCode, body: JSON.parse(data) }));
    });
    request.on('error', reject);
    request.end(JSON.stringify(body));
  });
}

test('spatial layout proxies authenticated requests to Python and returns its layout', async () => {
  const originalFetch = globalThis.fetch;
  const originalUrl = process.env.INTELLIGENCE_SERVICE_URL;
  const originalKey = process.env.INTELLIGENCE_SERVICE_KEY;
  process.env.INTELLIGENCE_SERVICE_URL = 'https://intelligence.example.org/';
  process.env.INTELLIGENCE_SERVICE_KEY = 'test-only-engine-key';
  let upstream;
  globalThis.fetch = async (url, options) => {
    upstream = { url, options };
    return new Response(JSON.stringify({ nodes: [{ id: 'question', x: 1, y: 2, z: 3 }], scene: { vertices: [] } }), {
      status: 200, headers: { 'content-type': 'application/json' },
    });
  };
  try {
    await withServer(async port => {
      const response = await postJson(port, '/api/v1/spatial/layout', {
        nodes: [{ id: 'question', kind: 'intent' }], links: [],
      });
      assert.equal(response.status, 200);
      assert.equal(response.body.data.nodes[0].x, 1);
      assert.equal(upstream.url, 'https://intelligence.example.org/v1/layout');
      assert.equal(upstream.options.headers['X-ADVERSE-ENGINE-KEY'], 'test-only-engine-key');
    });
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.INTELLIGENCE_SERVICE_URL;
    else process.env.INTELLIGENCE_SERVICE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.INTELLIGENCE_SERVICE_KEY;
    else process.env.INTELLIGENCE_SERVICE_KEY = originalKey;
  }
});

test('spatial layout rejects invalid node data before calling Python', async () => {
  const originalUrl = process.env.INTELLIGENCE_SERVICE_URL;
  const originalKey = process.env.INTELLIGENCE_SERVICE_KEY;
  process.env.INTELLIGENCE_SERVICE_URL = 'https://intelligence.example.org';
  process.env.INTELLIGENCE_SERVICE_KEY = 'test-only-engine-key';
  try {
    await withServer(async port => {
      const response = await postJson(port, '/api/v1/spatial/layout', { nodes: [], links: [] });
      assert.equal(response.status, 400);
      assert.equal(response.body.error.code, 'INVALID_3D_MAP');
    });
  } finally {
    if (originalUrl === undefined) delete process.env.INTELLIGENCE_SERVICE_URL;
    else process.env.INTELLIGENCE_SERVICE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.INTELLIGENCE_SERVICE_KEY;
    else process.env.INTELLIGENCE_SERVICE_KEY = originalKey;
  }
});
