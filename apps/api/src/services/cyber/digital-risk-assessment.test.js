import test from 'node:test';
import assert from 'node:assert/strict';
import { extractCertificateNames, normalizeAssessmentDomain } from './digital-risk-assessment.js';

test('normalizes public domains and strips a leading www label', () => {
  assert.equal(normalizeAssessmentDomain('https://www.example.com/security'), 'example.com');
  assert.equal(normalizeAssessmentDomain('example.com'), 'example.com');
});

test('rejects IP addresses, local names, custom ports and credentials', () => {
  for (const value of ['127.0.0.1', 'localhost', 'service.local', 'example.com:8443', 'https://user:pass@example.com']) {
    assert.throws(() => normalizeAssessmentDomain(value));
  }
});

test('extracts only certificate names within the requested domain', () => {
  const names = extractCertificateNames([
    { name_value: '*.example.com\napi.example.com\nexample.com' },
    { name_value: 'unrelated.example.net\nadmin.example.com' },
  ], 'example.com');
  assert.deepEqual(names, ['admin.example.com', 'api.example.com', 'example.com']);
});
