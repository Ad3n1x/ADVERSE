import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyDnsLookupError, dnsProviderStatus, extractCertificateNames, normalizeAssessmentDomain, readBoundedText } from './digital-risk-assessment.js';

test('normalizes public domains and strips a leading www label', () => {
  assert.equal(normalizeAssessmentDomain('https://www.example.com/security'), 'example.com');
  assert.equal(normalizeAssessmentDomain('example.com'), 'example.com');
});

test('rejects IP addresses, local names, custom ports and credentials', () => {
  for (const value of ['127.0.0.1', 'localhost', 'service.local', 'example.com:8443', 'https://user:pass@example.com']) {
    assert.throws(() => normalizeAssessmentDomain(value));
  }
});

test('distinguishes a DNS record with no data from an unavailable lookup', () => {
  assert.equal(classifyDnsLookupError(Object.assign(new Error('no data'), { code: 'ENODATA' })), 'no-data');
  assert.equal(classifyDnsLookupError(Object.assign(new Error('not found'), { code: 'ENOTFOUND' })), 'no-data');
  assert.equal(classifyDnsLookupError(Object.assign(new Error('server failure'), { code: 'ESERVFAIL' })), 'unavailable');
  assert.equal(classifyDnsLookupError(new Error('lookup timed out')), 'unavailable');
});

test('DNS provider status distinguishes complete, partial, and unavailable checks', () => {
  assert.equal(dnsProviderStatus(0), 'complete');
  assert.equal(dnsProviderStatus(1), 'partial');
  assert.equal(dnsProviderStatus(4), 'unavailable');
});

test('reads provider responses within a byte limit and rejects oversized streams', async () => {
  const response = text => new Response(text, { headers: { 'content-type': 'text/plain' } });
  assert.equal(await readBoundedText(response('small response'), 32, 'test provider'), 'small response');
  await assert.rejects(readBoundedText(response('this response is too large'), 8, 'test provider'), /safe size limit/);
  await assert.rejects(readBoundedText(new Response('too large', { headers: { 'content-length': '9' } }), 8, 'test provider'), /safe size limit/);
});

test('extracts only certificate names within the requested domain', () => {
  const names = extractCertificateNames([
    { name_value: '*.example.com\napi.example.com\nexample.com' },
    { name_value: 'unrelated.example.net\nadmin.example.com' },
  ], 'example.com');
  assert.deepEqual(names, ['admin.example.com', 'api.example.com', 'example.com']);
});
