function intelligenceBaseUrl() {
  const value = String(process.env.INTELLIGENCE_SERVICE_URL || '').trim();
  if (!value) return '';
  return /^https?:\/\//i.test(value) ? value.replace(/\/$/, '') : 'http://' + value.replace(/\/$/, '');
}

/**
 * Ask the optional Python service to review public search results.
 * A Python outage never blocks the normal research flow.
 */
export async function analyzeSourcesWithPython(query, sources) {
  const baseUrl = intelligenceBaseUrl();
  const serviceKey = String(process.env.INTELLIGENCE_SERVICE_KEY || '').trim();
  if (!baseUrl || !serviceKey || !Array.isArray(sources) || !sources.length) return null;

  const safeSources = sources.slice(0, 24).map((source, index) => ({
    id: String(source.url || source.id || index).slice(0, 2048),
    url: String(source.url || '').slice(0, 2048),
    title: String(source.title || '').slice(0, 500),
    excerpt: String(source.excerpt || '').slice(0, 2000),
    publisher: String(source.publisher || '').slice(0, 240),
    publishedAt: source.publishedAt ? String(source.publishedAt).slice(0, 40) : null,
  })).filter(source => source.url);

  if (!safeSources.length) return null;

  try {
    const response = await fetch(baseUrl + '/v1/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-ADVERSE-ENGINE-KEY': serviceKey,
      },
      body: JSON.stringify({ query: String(query || '').slice(0, 500), sources: safeSources }),
      signal: AbortSignal.timeout(90000),
    });
    if (!response.ok) {
      console.warn('ADVERSE Python source review returned HTTP ' + response.status);
      return null;
    }
    return await response.json();
  } catch (error) {
    console.warn('ADVERSE Python source review unavailable:', String(error?.message || error).slice(0, 160));
    return null;
  }
}
