import dns from 'node:dns/promises';
import net from 'node:net';
import { domainToASCII } from 'node:url';

const USER_AGENT = 'ADVERSE-Digital-Risk/1.0 (+https://adverse-web.onrender.com)';
const MAX_CERTIFICATE_RESPONSE = 2_000_000;

export function normalizeAssessmentDomain(input) {
  const value = String(input || '').trim();
  if (!value || value.length > 2048 || /\s/.test(value)) {
    throw new Error('Enter a valid public domain name.');
  }

  let parsed;
  try {
    parsed = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : 'https://' + value);
  } catch {
    throw new Error('Enter a valid public domain name.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.port) {
    throw new Error('Enter a public domain without credentials or a custom port.');
  }

  const ascii = domainToASCII(parsed.hostname.toLowerCase().replace(/\.$/, ''));
  const domain = ascii.replace(/^www\./, '');
  if (!domain || domain.length > 253 || net.isIP(domain) || !domain.includes('.') ||
      domain === 'localhost' || domain.endsWith('.localhost') || domain.endsWith('.local') ||
      domain.endsWith('.internal')) {
    throw new Error('Enter a registered public domain name, not an IP address or local hostname.');
  }

  const labels = domain.split('.');
  if (labels.some(label => !label || label.length > 63 ||
      !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label))) {
    throw new Error('The domain name contains an invalid label.');
  }
  return domain;
}

export function extractCertificateNames(records, domain) {
  const suffix = '.' + domain.toLowerCase();
  const names = new Set();
  for (const record of Array.isArray(records) ? records : []) {
    for (const raw of String(record?.name_value || '').split(/\r?\n/)) {
      const name = raw.trim().toLowerCase().replace(/^\*\./, '');
      if (!name || name.length > 253 || (name !== domain && !name.endsWith(suffix))) continue;
      names.add(name);
    }
  }
  return [...names].sort().slice(0, 60);
}

function withTimeout(promise, milliseconds, label) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(label + ' timed out')), milliseconds);
    timer.unref?.();
    promise.then(
      value => { clearTimeout(timer); resolve(value); },
      error => { clearTimeout(timer); reject(error); },
    );
  });
}

async function lookupDns(domain) {
  const types = [
    ['A', () => dns.resolve4(domain)],
    ['AAAA', () => dns.resolve6(domain)],
    ['MX', () => dns.resolveMx(domain)],
    ['NS', () => dns.resolveNs(domain)],
  ];
  const settled = await Promise.all(types.map(async ([type, lookup]) => {
    try {
      const records = await withTimeout(lookup(), 4500, type);
      return [type, records.slice(0, 20).map(record =>
        typeof record === 'string' ? record : type === 'MX'
          ? { exchange: record.exchange, priority: record.priority }
          : String(record),
      )];
    } catch (error) {
      const code = String(error?.code || '');
      if (['ENODATA', 'ENOTFOUND', 'ENODOMAIN', 'ENONAME'].includes(code)) return [type, []];
      return [type, []];
    }
  }));
  return Object.fromEntries(settled);
}

async function fetchCertificateTransparency(domain) {
  const url = new URL('https://crt.sh/');
  url.search = new URLSearchParams({ q: '%.' + domain, output: 'json' }).toString();
  const response = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': USER_AGENT },
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw new Error('Certificate Transparency returned HTTP ' + response.status);
  const body = await response.text();
  if (body.length > MAX_CERTIFICATE_RESPONSE) throw new Error('Certificate Transparency response exceeded the safe size limit.');
  let records;
  try { records = JSON.parse(body); } catch { throw new Error('Certificate Transparency returned an unreadable response.'); }
  const names = extractCertificateNames(records, domain);
  return { names, recordCount: Array.isArray(records) ? records.length : 0 };
}

async function lookupUrlhaus(domain) {
  const apiKey = String(process.env.URLHAUS_AUTH_KEY || '').trim();
  if (!apiKey) return { status: 'not_configured', matches: [] };
  const response = await fetch('https://urlhaus-api.abuse.ch/v1/host/', {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      'auth-key': apiKey,
      'user-agent': USER_AGENT,
      accept: 'application/json',
    },
    body: new URLSearchParams({ host: domain }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('URLhaus returned HTTP ' + response.status);
  const payload = await response.json();
  if (payload.query_status === 'no_results') return { status: 'complete', matches: [] };
  if (payload.query_status !== 'ok') throw new Error('URLhaus returned status ' + String(payload.query_status || 'unknown'));
  const matches = (Array.isArray(payload.urls) ? payload.urls : []).slice(0, 20).map(item => ({
    url: String(item.url || ''),
    threat: String(item.threat || 'unknown'),
    dateAdded: String(item.date_added || ''),
    status: String(item.url_status || 'unknown'),
  })).filter(item => {
    try {
      const hostname = new URL(item.url).hostname.toLowerCase();
      return hostname === domain || hostname.endsWith('.' + domain);
    } catch { return false; }
  });
  return { status: 'complete', matches };
}

export async function assessPublicDomain(input) {
  const domain = normalizeAssessmentDomain(input);
  const assessedAt = new Date().toISOString();
  const [dnsResult, certificateResult, threatResult] = await Promise.allSettled([
    lookupDns(domain),
    fetchCertificateTransparency(domain),
    lookupUrlhaus(domain),
  ]);

  const findings = [];
  const providers = [];
  if (dnsResult.status === 'fulfilled') {
    const records = dnsResult.value;
    const addressCount = (records.A || []).length + (records.AAAA || []).length;
    const mailCount = (records.MX || []).length;
    const nsCount = (records.NS || []).length;
    providers.push({ name: 'Public DNS', status: 'complete' });
    if (addressCount || mailCount || nsCount) {
      findings.push({
        id: 'dns-records', type: 'asset-inventory', severity: 'info',
        title: 'Public DNS records discovered',
        summary: addressCount + ' address record(s), ' + mailCount + ' mail exchanger(s), and ' + nsCount + ' name server(s) were returned.',
        details: records, source: 'Google Public DNS is not used for this lookup; records are resolved through the configured DNS resolver.',
        sourceUrl: 'https://dns.google/',
      });
    }
  } else {
    providers.push({ name: 'Public DNS', status: 'unavailable' });
  }

  if (certificateResult.status === 'fulfilled') {
    const { names, recordCount } = certificateResult.value;
    providers.push({ name: 'Certificate Transparency', status: 'complete' });
    if (names.length) {
      findings.push({
        id: 'certificate-hostnames', type: 'attack-surface-context', severity: 'info',
        title: 'Public certificate records reveal hostnames',
        summary: names.length + ' distinct hostname(s) were found in the returned certificate records. This is inventory context, not evidence of a vulnerability.',
        details: { hostnames: names, certificateRecordsReturned: recordCount },
        source: 'Certificate Transparency via crt.sh',
        sourceUrl: 'https://crt.sh/?q=%25.' + encodeURIComponent(domain),
      });
    }
  } else {
    providers.push({ name: 'Certificate Transparency', status: 'unavailable' });
  }

  if (threatResult.status === 'fulfilled') {
    providers.push({ name: 'URLhaus', status: threatResult.value.status });
    for (const [index, match] of threatResult.value.matches.entries()) {
      findings.push({
        id: 'urlhaus-' + index, type: 'threat-intelligence', severity: 'high',
        title: 'Known malicious URL associated with this domain',
        summary: 'URLhaus lists a URL on this domain as ' + match.threat + '. Verify the original record before taking action.',
        details: match, source: 'URLhaus',
        sourceUrl: 'https://urlhaus.abuse.ch/browse/',
      });
    }
    if (threatResult.value.status === 'complete' && threatResult.value.matches.length === 0) {
      findings.push({
        id: 'urlhaus-no-match', type: 'threat-intelligence', severity: 'info',
        title: 'No matching URLhaus report returned',
        summary: 'The configured URLhaus lookup returned no matching reports. This does not establish that the domain is safe.',
        source: 'URLhaus', sourceUrl: 'https://urlhaus.abuse.ch/',
      });
    }
  } else {
    providers.push({ name: 'URLhaus', status: 'unavailable' });
  }

  const successfulProviders = providers.filter(provider => ['complete', 'not_configured'].includes(provider.status)).length;
  return {
    domain,
    assessedAt,
    findings,
    providers,
    coverage: successfulProviders + ' of ' + providers.length + ' provider checks completed or explicitly not configured.',
    limitations: [
      'This is passive public-source intelligence, not a penetration test or vulnerability scan.',
      'Certificate hostnames and DNS records are inventory clues, not proof of compromise.',
      'A provider returning no match is not proof that a domain is safe or free of exposure.',
      'URLhaus reputation lookup requires the optional URLHAUS_AUTH_KEY server setting.',
      'Only domains you own or are authorised to assess should be added to ongoing monitoring.',
    ],
  };
}
