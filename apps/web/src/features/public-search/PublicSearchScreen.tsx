import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, CircleAlert, ExternalLink, Fingerprint, Globe2, LoaderCircle, LockKeyhole, Network, Radar, Search, ShieldCheck, Sparkles, Users, X } from 'lucide-react';
import { request } from '../../lib/api';
import './research-direction.css';
import './safety-landing.css';
import './public-search-workbench.css';

type Props = { onSignIn: () => void; onCreateAccount: () => void };
type SearchMode = 'web' | 'people' | 'images' | 'videos';
type PublicResult = {
  title: string;
  url: string;
  excerpt?: string;
  publisher?: string;
  provider?: string;
  providers?: string[];
  publishedAt?: string | null;
  retrievedAt?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  license?: string;
};
type SearchResponse = {
  data: PublicResult[];
  meta?: { notice?: string; failedProviders?: { provider: string; error: string }[]; resultCount?: number; successfulSearches?: number; failedSearches?: number };
};

const ResearchScene3D = lazy(() => import('./ResearchScene3D'));
const examples = ['Ada Lovelace public biography', 'UNICEF annual report 2024', 'Public reporting on a named event'];
const searchModes: { id: SearchMode; label: string; icon: typeof Globe2 }[] = [
  { id: 'web', label: 'Web', icon: Globe2 },
  { id: 'people', label: 'People', icon: Users },
  { id: 'images', label: 'Images', icon: Fingerprint },
  { id: 'videos', label: 'Videos', icon: Radar },
];

function ResearchScenePreview() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const host = hostRef.current;
    if (!host || ready) return;
    if (!('IntersectionObserver' in window)) { setReady(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: '140px' });
    observer.observe(host);
    return () => observer.disconnect();
  }, [ready]);
  return <div className="public-scene-frame" ref={hostRef}>
    <div className="safety-visual-label"><span><span className="landing-live-dot"/> INTERACTIVE RESEARCH MAP</span><span>DRAG · ZOOM · SELECT</span></div>
    {ready ? <Suspense fallback={<div className="public-scene-loading" role="status"><LoaderCircle size={17}/> Preparing the interactive map…</div>}><ResearchScene3D/></Suspense> : <div className="public-scene-loading"><Network size={22}/><span>Interactive source map loads as you explore</span></div>}
    <p className="safety-visual-note">Illustrative map. Connections shown here are not findings about your search.</p>
  </div>;
}

export default function PublicSearchScreen({ onSignIn, onCreateAccount }: Props) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('web');
  const [results, setResults] = useState<PublicResult[]>([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [searchedQuery, setSearchedQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [resultCount, setResultCount] = useState(0);
  const controllerRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLElement>(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  async function searchPublicSources(event?: FormEvent<HTMLFormElement>, example?: string, requestedMode: SearchMode = mode) {
    event?.preventDefault();
    const value = (example ?? query).trim().slice(0, 200);
    if (value.length < 2) {
      setError('Enter at least two characters to search.');
      return;
    }
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setQuery(value);
    setSearchedQuery(value);
    setResults([]);
    setNotice('');
    setError('');
    setResultCount(0);
    setBusy(true);
    window.requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }));
    try {
      const path = requestedMode === 'web'
        ? '/public-search?q=' + encodeURIComponent(value)
        : '/public-search/media?q=' + encodeURIComponent(value) + '&type=' + encodeURIComponent(requestedMode);
      const response = await request<SearchResponse>(path, { signal: controller.signal });
      if (controller.signal.aborted) return;
      setResults(Array.isArray(response.data) ? response.data : []);
      setNotice(response.meta?.notice || '');
      setResultCount(Number(response.meta?.resultCount ?? response.data?.length ?? 0));
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(cause instanceof Error ? cause.message : 'Search could not be completed. Try again.');
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  function cancelSearch() {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setBusy(false);
    setError('Search cancelled.');
  }

  const resultHeading = mode === 'people' ? 'Public people and profile matches' : mode === 'images' ? 'Public image results' : mode === 'videos' ? 'Public video results' : 'Public web results';

  return <main className="adverse-landing adverse-safety-landing adverse-public-research">
    <header className="landing-nav">
      <a className="landing-brand" href="/" aria-label="ADVERSE home"><span className="landing-mark"><Fingerprint size={21}/></span><span>ADVERSE<small>PUBLIC-SOURCE INTELLIGENCE</small></span></a>
      <nav aria-label="Main navigation"><a href="#try-search">Try a search</a><a href="#how-it-works">How it works</a><a href="#responsible-use">Responsible use</a><button className="landing-nav-login" onClick={onSignIn}>Sign in <ArrowRight size={15}/></button></nav>
    </header>

    <section className="landing-hero landing-risk-hero safety-hero">
      <div className="landing-hero-copy">
        <span className="landing-kicker"><span className="landing-live-dot"/> PUBLIC SOURCES · TRACEABLE EVIDENCE</span>
        <h1>Start with a lead.<br/><em>Follow the evidence.</em></h1>
        <p className="landing-lede">Search available public indexes, inspect original sources, and organize source-linked evidence and relationships for human review. A name match is a lead—not identity confirmation.</p>
        <div className="landing-actions"><a className="landing-primary" href="#try-search">Try public search <Search size={16}/></a><button className="landing-secondary" onClick={onCreateAccount}>Open a research workspace <ArrowRight size={16}/></button></div>
        <p className="landing-access-note"><LockKeyhole size={14}/> Search providers may receive your query. Coverage is bounded and results can be wrong.</p>
      </div>
      <section className="landing-preview landing-risk-preview landing-preview-immersive" aria-label="Interactive ADVERSE research graph">
        <ResearchScenePreview/>
      </section>
    </section>

    <section className="public-search-console" id="try-search" aria-labelledby="public-search-title">
      <div className="public-search-heading">
        <span className="landing-kicker"><Radar size={14}/> LIVE PUBLIC-INDEX SEARCH</span>
        <h2 id="public-search-title">Try a search. Inspect the sources.</h2>
        <p>Start with a public name, role, organization, event, or topic. You can search before creating an account.</p>
      </div>
      <div className="public-search-workbench">
        <div className="public-search-modebar" role="group" aria-label="Search type">
          {searchModes.map(item => { const Icon = item.icon; return <button key={item.id} type="button" className={mode === item.id ? 'is-active' : ''} aria-pressed={mode === item.id} onClick={() => { controllerRef.current?.abort(); setBusy(false); setMode(item.id); setResults([]); setNotice(''); setError(''); setSearchedQuery(''); }}><Icon size={15}/>{item.label}</button>; })}
          <span className="public-search-availability"><i/> PUBLIC SEARCH</span>
        </div>
        <form className="public-search-form" onSubmit={event => void searchPublicSources(event)}>
          <Search size={19}/>
          <label className="public-search-sr-only" htmlFor="public-search-query">Search public information</label>
          <input id="public-search-query" value={query} maxLength={200} onChange={event => setQuery(event.target.value)} placeholder={mode === 'people' ? 'Name, public role, organization, or handle…' : 'Search a public name, organization, event, or topic…'} autoComplete="off"/>
          {query && <button className="public-search-clear" type="button" aria-label="Clear search" onClick={() => { controllerRef.current?.abort(); setBusy(false); setQuery(''); setResults([]); setError(''); setSearchedQuery(''); }}><X size={16}/></button>}
          {busy ? <button className="public-search-submit is-busy" type="button" onClick={cancelSearch}><LoaderCircle className="spin" size={16}/> Stop search</button> : <button className="public-search-submit" type="submit"><span>Search</span><ArrowRight size={16}/></button>}
        </form>
        <div className="public-search-examples"><span>TRY:</span>{examples.map(example => <button type="button" key={example} onClick={() => { setMode('web'); void searchPublicSources(undefined, example, 'web'); }}>{example}<ArrowUpRight size={12}/></button>)}</div>
        <p className="public-search-privacy"><LockKeyhole size={13}/> Queries may be sent to external public-search providers. Avoid private contact details, sensitive identifiers, or current whereabouts.</p>
      </div>

      <section className="public-search-results" ref={resultsRef} aria-live="polite" aria-busy={busy}>
        {busy && <div className="public-search-progress" role="status"><span className="public-search-progress-orbit"><i/><i/><i/></span><div><b>Searching available public indexes</b><small>Waiting for source results for “{searchedQuery}”</small></div><span className="public-search-indeterminate"><i/></span></div>}
        {error && <div className="public-search-alert" role="alert"><CircleAlert size={17}/><span>{error}</span></div>}
        {!busy && searchedQuery && !error && <>
          <div className="public-results-heading"><div><span className="landing-kicker"><Sparkles size={13}/> SEARCH COMPLETE</span><h3>{resultHeading}</h3><p>Query: <strong>{searchedQuery}</strong></p></div><span className="public-results-count">{resultCount} {resultCount === 1 ? 'result' : 'results'}</span></div>
          {notice && <p className="public-results-notice"><ShieldCheck size={15}/>{notice}</p>}
          {results.length ? <div className="public-result-grid">{results.map((item, index) => {
            let host = '';
            try { host = new URL(item.url).hostname.replace(/^www\./, ''); } catch { /* API validates result URLs; omit malformed host labels. */ }
            return <article className="public-result-card" key={item.url || item.title} style={{ '--result-index': index } as CSSProperties}>
              <div className="public-result-meta"><span>{item.provider || item.publisher || host || 'Public source'}</span>{item.publishedAt && !Number.isNaN(Date.parse(item.publishedAt)) && <time dateTime={item.publishedAt}>Published {new Date(item.publishedAt).toLocaleDateString()}</time>}</div>
              <h4>{item.title || host || 'Untitled public result'}</h4>
              {item.excerpt && <p>{item.excerpt}</p>}
              {item.imageUrl || item.thumbnailUrl ? <img className="public-result-image" src={item.imageUrl || item.thumbnailUrl} alt="" loading="lazy" referrerPolicy="no-referrer"/> : null}
              <div className="public-result-host">{host || item.url}</div>
              <div className="public-result-actions"><a href={item.url} target="_blank" rel="noopener noreferrer"><span>Inspect original</span><ExternalLink size={13}/></a><button type="button" onClick={onCreateAccount}><span>Save &amp; investigate</span><ArrowRight size={13}/></button></div>
            </article>;
          })}</div> : <div className="public-search-empty"><div className="public-empty-icon"><Search size={20}/></div><h4>No results returned for this query</h4><p>Try a broader phrase, check the spelling, or choose another search type. An empty result does not establish that no public information exists.</p></div>}
          {results.length > 0 && <p className="public-results-footer">These are discovery leads, not verified identities or findings. Open the original sources and review their context before drawing conclusions.</p>}
        </>}
        {!busy && !searchedQuery && !error && <div className="public-search-idle"><span className="public-idle-pulse"><Network size={18}/></span><div><b>Your research starts here</b><small>Search results appear in this workspace for source-by-source review.</small></div><span>NO ACCOUNT REQUIRED</span></div>}
      </section>
    </section>

    <section className="landing-proof-strip risk-proof-strip safety-proof-strip" id="how-it-works" aria-label="How ADVERSE works">
      <div><Search size={17}/><span><b>Search public indexes</b><small>Names, public roles, handles, organizations, and topics</small></span></div>
      <div><ShieldCheck size={17}/><span><b>Inspect the source</b><small>Open original pages and review dates and context</small></span></div>
      <div><Network size={17}/><span><b>Connect evidence</b><small>Build a reviewable map from saved source material</small></span></div>
    </section>

    <section className="safety-principles" aria-label="ADVERSE scope">
      <article><Globe2 size={18}/><b>Public sources only</b><p>Search is bounded by the public indexes ADVERSE can access and their terms. It is not a universal web crawler or access to private accounts.</p></article>
      <article><Fingerprint size={18}/><b>Matches are not identity proof</b><p>A name or profile match can refer to someone else. ADVERSE does not identify a person from a face; visual search finds related public media, not a confirmed identity.</p></article>
      <article><LockKeyhole size={18}/><b>Public does not mean unrestricted</b><p>Personal data can remain protected when it is publicly available. Use a lawful, specific purpose and avoid private contact details, sensitive identifiers, and current whereabouts.</p></article>
    </section>

    <section className="safety-domain" id="responsible-use" aria-labelledby="responsible-use-title">
      <div className="safety-domain-icon"><ShieldCheck size={20}/></div>
      <div className="safety-domain-copy">
        <span className="landing-kicker">RESPONSIBLE RESEARCH</span>
        <h2 id="responsible-use-title">Useful leads, handled carefully.</h2>
        <p>ADVERSE keeps source provenance visible and applies basic limits to people-search queries. Those safeguards do not determine whether a user's purpose or processing is lawful. The Nigeria Data Protection Act and other applicable rules may still apply to publicly sourced personal data.</p>
        <div className="safety-domain-points"><span><ShieldCheck size={13}/> No face-based identification</span><span><Globe2 size={13}/> Original source links</span><span><Network size={13}/> Human review before conclusions</span></div>
      </div>
      <div className="safety-domain-actions"><button className="landing-primary" onClick={onCreateAccount}>Create workspace <ArrowRight size={15}/></button><small>Results are incomplete, time-bound, and may be wrong.</small></div>
    </section>

    <footer className="landing-footer"><a className="landing-brand" href="/"><span className="landing-mark"><Fingerprint size={18}/></span><span>ADVERSE<small>PUBLIC-SOURCE INTELLIGENCE</small></span></a><span>Built by <a href="https://github.com/Ad3n1x" target="_blank" rel="noreferrer">AD3N1X</a> · <a href="/about.html">About</a> · <a href="/faq.html">FAQ</a></span></footer>
  </main>;
}
