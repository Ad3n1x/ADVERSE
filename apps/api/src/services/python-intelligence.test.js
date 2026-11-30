import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeSourcesWithPython } from './python-intelligence.js';

const originalFetch = globalThis.fetch;
const originalUrl = process.env.INTELLIGENCE_SERVICE_URL;
const originalKey = process.env.INTELLIGENCE_SERVICE_KEY;

test('Python review skips cleanly when service configuration is missing', async () => {
  delete process.env.INTELLIGENCE_SERVICE_URL;
  delete process.env.INTELLIGENCE_SERVICE_KEY;
  try {
    assert.equal(await analyzeSourcesWithPython('test query', [{ url: 'https://example.org' }]), null);
  } finally {
    if (originalUrl === undefined) delete process.env.INTELLIGENCE_SERVICE_URL;
    else process.env.INTELLIGENCE_SERVICE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.INTELLIGENCE_SERVICE_KEY;
    else process.env.INTELLIGENCE_SERVICE_KEY = originalKey;
  }
});

test('Python review sends bounded public source metadata with service authentication', async () => {
  process.env.INTELLIGENCE_SERVICE_URL = 'https://intelligence.example.org/';
  process.env.INTELLIGENCE_SERVICE_KEY = 'test-only-engine-key';
  let captured;
  globalThis.fetch = async (url, options) => {
    captured = { url, options };
    return new Response(JSON.stringify({ summary: { shortSummary: 'Two sources reviewed.' }, rankedSources: [] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  try {
    const sources = [
      { id: 'source-1', url: 'https://example.org/report', title: 'Report', excerpt: 'Public excerpt', publisher: 'Example' },
      { id: 'source-2', url: 'https://example.net/news', title: 'News', excerpt: 'Another excerpt' },
      { id: 'source-3', title: 'No URL source' },
    ];
    const result = await analyzeSourcesWithPython('research question', sources);
    assert.equal(result.summary.shortSummary, 'Two sources reviewed.');
    assert.equal(captured.url, 'https://intelligence.example.org/v1/analyze');
    assert.equal(captured.options.headers['X-ADVERSE-ENGINE-KEY'], 'test-only-engine-key');
    const body = JSON.parse(captured.options.body);
    assert.equal(body.query, 'research question');
    assert.equal(body.sources.length, 2);
    assert.equal(body.sources[0].url, 'https://example.org/report');
    assert.equal(body.sources[0].excerpt, 'Public excerpt');
    assert.equal(body.sources[1].url, 'https://example.net/news');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.INTELLIGENCE_SERVICE_URL;
    else process.env.INTELLIGENCE_SERVICE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.INTELLIGENCE_SERVICE_KEY;
    else process.env.INTELLIGENCE_SERVICE_KEY = originalKey;
  }
});

test('Python review degrades to null when the service returns an error', async () => {
  process.env.INTELLIGENCE_SERVICE_URL = 'https://intelligence.example.org';
  process.env.INTELLIGENCE_SERVICE_KEY = 'test-only-engine-key';
  globalThis.fetch = async () => new Response('unavailable', { status: 503 });
  try {
    assert.equal(await analyzeSourcesWithPython('research question', [{ url: 'https://example.org' }]), null);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.INTELLIGENCE_SERVICE_URL;
    else process.env.INTELLIGENCE_SERVICE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.INTELLIGENCE_SERVICE_KEY;
    else process.env.INTELLIGENCE_SERVICE_KEY = originalKey;
  }
});
