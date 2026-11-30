import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createHealthRouter } from './health.routes.js';

const originalEnv = {
  NODE_ENV: process.env.NODE_ENV,
  JWT_SECRET: process.env.JWT_SECRET,
};

let server;
let baseUrl;
let databaseReady = true;
let connectionState = 1;

test.before(async () => {
  process.env.NODE_ENV = 'production';
  process.env.JWT_SECRET = 'test-only-secret';
  const app = express();
  app.use('/api/v1', createHealthRouter({
    isDb: () => databaseReady,
    mongoose: { connection: { get readyState() { return connectionState; } } },
  }));
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  if (originalEnv.NODE_ENV === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalEnv.NODE_ENV;
  if (originalEnv.JWT_SECRET === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalEnv.JWT_SECRET;
});

test('readiness returns 200 when production database and session secret are available', async () => {
  databaseReady = true;
  connectionState = 1;
  process.env.JWT_SECRET = 'test-only-secret';
  const response = await fetch(`${baseUrl}/api/v1/ready`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.checks.database, 'ok');
  assert.equal(body.checks.sessionSecret, 'configured');
});

test('readiness fails closed when the database disconnects', async () => {
  databaseReady = false;
  connectionState = 0;
  try {
    const response = await fetch(`${baseUrl}/api/v1/ready`);
    const body = await response.json();
    assert.equal(response.status, 503);
    assert.equal(body.ok, false);
    assert.equal(body.checks.database, 'unavailable');
    assert.doesNotMatch(JSON.stringify(body), /test-only-secret/);
  } finally {
    databaseReady = true;
    connectionState = 1;
  }
});

test('liveness remains available during a database outage so the platform does not restart-loop', async () => {
  databaseReady = false;
  connectionState = 0;
  try {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
  } finally {
    databaseReady = true;
    connectionState = 1;
  }
});

test('readiness fails closed when the production session secret is missing', async () => {
  delete process.env.JWT_SECRET;
  try {
    const response = await fetch(`${baseUrl}/api/v1/ready`);
    const body = await response.json();
    assert.equal(response.status, 503);
    assert.equal(body.ok, false);
    assert.equal(body.checks.sessionSecret, 'missing');
  } finally {
    process.env.JWT_SECRET = 'test-only-secret';
  }
});
