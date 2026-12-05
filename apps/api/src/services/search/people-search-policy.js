const RESTRICTED_PEOPLE_QUERY_PATTERNS = [
  /\b(?:home|residential|private)\s+(?:address|location)\b/i,
  /\b(?:current|live|real[\s-]?time)\s+(?:location|whereabouts)\b/i,
  /\b(?:personal|private)\s+(?:email|phone|number|contact)\b/i,
  /\b(?:phone|mobile|whatsapp)\s+(?:number|contact|details)\b/i,
  /\b(?:find|show|get|lookup)\s+(?:their|his|her)\s+(?:home|house|address|private\s+number|personal\s+email)\b/i,
  /\bwhere\s+(?:does|is|can)\s+.{1,100}\s+(?:live|stay|sleep|right\s+now)\b/i,
  /\b(?:medical\s+records?|health\s+records?|diagnosis|bank\s+account|financial\s+account|BVN|NIN|passport\s+number|national\s+ID|passwords?)\b/i,
  /\b(?:doxx?ing|doxxing|stalk(?:ing)?|track\s+(?:their|his|her)\s+location)\b/i,
];

const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const LONG_PHONE_PATTERN = /(?:\+?\d[\d\s().-]{7,}\d)/;

/**
 * People-search guardrail: prevent searches explicitly seeking private contact,
 * sensitive identifiers, or a person's current/private whereabouts. This is a
 * narrow abuse-prevention check, not a legal-compliance determination.
 */
export function isRestrictedPeopleSearchQuery(value) {
  const query = String(value || '').trim();
  if (!query) return false;
  if (EMAIL_PATTERN.test(query) || LONG_PHONE_PATTERN.test(query)) return true;
  return RESTRICTED_PEOPLE_QUERY_PATTERNS.some(pattern => pattern.test(query));
}
