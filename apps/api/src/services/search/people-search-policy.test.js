import test from 'node:test';
import assert from 'node:assert/strict';
import { isRestrictedPeopleSearchQuery } from './people-search-policy.js';

test('people search allows ordinary public-profile queries', () => {
  assert.equal(isRestrictedPeopleSearchQuery('Amina Yusuf public profile'), false);
  assert.equal(isRestrictedPeopleSearchQuery('Mayor of Ibadan official biography'), false);
  assert.equal(isRestrictedPeopleSearchQuery('@public_handle'), false);
});

test('people search blocks private contact details, sensitive identifiers, and whereabouts', () => {
  for (const query of [
    'Amina Yusuf home address',
    'Amina Yusuf personal email',
    'Amina Yusuf WhatsApp number',
    'Amina Yusuf current location',
    'where does Amina Yusuf live',
    'Amina Yusuf BVN',
    'Amina Yusuf medical records',
    'amina@example.com',
    '+234 801 234 5678',
  ]) {
    assert.equal(isRestrictedPeopleSearchQuery(query), true, query);
  }
});
