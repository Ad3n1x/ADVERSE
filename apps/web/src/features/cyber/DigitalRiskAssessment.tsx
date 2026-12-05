import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, CircleHelp, Globe2, Radar, Search, ShieldCheck } from 'lucide-react';
import { request } from '../../lib/api';
import './digital-risk.css';

type ProviderStatus = { name: string; status: 'complete' | 'partial' | 'unavailable' | 'not_configured'; note?: string };
type RiskFinding = {
  id: string;
  type: string;
  severity: 'info' | 'low' | 'medium' | 'high';
  title: string;
  summary: string;
  details?: { id?: string; A?: string[]; AAAA?: string[]; MX?: Array<{ exchange: string; priority: number }>; NS?: string[]; hostnames?: string[]; certificateRecordsReturned?: number; url?: string; threat?: string; dateAdded?: string; status?: string };
  severityRationale?: string;
  confidence?: string;
  source: string;
  sourceUrl?: string;
};
type Assessment = {
  id?: string;
  domain: string;
  assessedAt: string;
  findings: RiskFinding[];
  providers: ProviderStatus[];
  coverage: string;
  limitations: string[];
};

export default function DigitalRiskAssessment() {
  const [domain, setDomain] = useState('');
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<Assessment[]>([]);
  const [historyBusy, setHistoryBusy] = useState('');

  async function loadHistory() {
    try {
      const response = await request<{ data: Assessment[] }>('/digital-risk/assessments');
      setHistory(response.data || []);
    } catch {
      // Assessment itself remains usable if history storage is temporarily unavailable.
    }
  }

  useEffect(() => { void loadHistory(); }, []);

  async function openSavedAssessment(id: string) {
    setHistoryBusy(id);
    setError('');
    try {
      const response = await request<{ data: Assessment }>('/digital-risk/assessments/' + encodeURIComponent(id));
      setAssessment(response.data);
      setDomain(response.data.domain);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Saved assessment could not be opened.');
    } finally {
      setHistoryBusy('');
    }
  }

  async function deleteSavedAssessment(id: string) {
    setHistoryBusy(id);
    try {
      await request('/digital-risk/assessments/' + encodeURIComponent(id), { method: 'DELETE' });
      setHistory(items => items.filter(item => item.id !== id));
      setAssessment(current => current?.id === id ? null : current);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Saved assessment could not be deleted.');
    } finally {
      setHistoryBusy('');
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!domain.trim()) return;
    setLoading(true);
    setError('');
    try {
      const response = await request<{ data: Assessment }>('/digital-risk/assess', {
        method: 'POST',
        body: JSON.stringify({ domain: domain.trim() }),
      });
      setAssessment(response.data);
      void loadHistory();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The assessment could not be completed.');
      setAssessment(null);
    } finally {
      setLoading(false);
    }
  }

  const highFindings = assessment?.findings.filter(item => item.severity === 'high').length || 0;
  const hostnames = assessment?.findings.find(item => item.id === 'certificate-hostnames')?.details?.hostnames || [];

  return (
    <section className="digital-risk-card" aria-labelledby="digital-risk-title">
      <div className="digital-risk-heading">
        <div>
          <span className="digital-risk-eyebrow"><Radar size={13} /> DIGITAL RISK INTELLIGENCE</span>
          <h2 id="digital-risk-title">Check your public digital footprint</h2>
          <p>Start with a domain. ADVERSE checks public DNS, certificate records and configured threat-intelligence sources.</p>
        </div>
        <span className="digital-risk-mark"><ShieldCheck size={22} /></span>
      </div>

      <form className="digital-risk-form" onSubmit={submit}>
        <label className="digital-risk-domain">
          <span>Organisation domain</span>
          <input
            value={domain}
            onChange={event => setDomain(event.target.value)}
            placeholder="yourcompany.com"
            autoComplete="url"
            maxLength={2048}
            required
          />
        </label>
        <button type="submit" disabled={loading || !domain.trim()}>
          <Search size={15} /> {loading ? 'Assessing…' : 'Assess domain'}
        </button>
      </form>
      <p className="digital-risk-scope"><ShieldCheck size={13} /> Passive public-source checks only. No port scanning, exploitation or private-network access.</p>

      {history.length > 0 && (
        <div className="digital-risk-history">
          <div className="digital-risk-history-heading"><strong>Saved assessments</strong><span>Private to your account · latest 50</span></div>
          <div className="digital-risk-history-list">
            {history.map(item => (
              <div className="digital-risk-history-item" key={item.id || item.assessedAt}>
                <button type="button" className="digital-risk-history-open" onClick={() => item.id && openSavedAssessment(item.id)} disabled={!item.id || historyBusy === item.id}>
                  <span><strong>{item.domain}</strong><small>{new Date(item.assessedAt).toLocaleString()}</small></span>
                  <span>{item.findings.length} finding(s)</span>
                </button>
                {item.id && <button type="button" className="digital-risk-history-delete" aria-label={'Delete assessment for ' + item.domain} onClick={() => deleteSavedAssessment(item.id!)} disabled={historyBusy === item.id}>Delete</button>}
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <p className="digital-risk-error" role="alert">{error}</p>}

      {assessment && (
        <div className="digital-risk-results" aria-live="polite">
          <div className="digital-risk-result-top">
            <div><span>ASSESSMENT TARGET</span><strong>{assessment.domain}</strong><small>Checked {new Date(assessment.assessedAt).toLocaleString()}</small></div>
            <span className={highFindings ? 'digital-risk-status status-warning' : 'digital-risk-status'}>{highFindings ? highFindings + ' high-priority lead(s)' : 'No high-priority leads returned'}</span>
          </div>
          <div className="digital-risk-stats">
            <div><span>FINDINGS</span><strong>{assessment.findings.length}</strong></div>
            <div><span>HOSTNAMES</span><strong>{hostnames.length}</strong></div>
            <div><span>PROVIDERS RESPONDING</span><strong>{assessment.providers.filter(item => ['complete', 'partial'].includes(item.status)).length}/{assessment.providers.length}</strong></div>
          </div>
          <div className="digital-risk-providers">
            {assessment.providers.map(provider => <span key={provider.name} data-state={provider.status}>
              {provider.status === 'complete' ? <CheckCircle2 size={12} /> : provider.status === 'not_configured' ? <CircleHelp size={12} /> : <AlertTriangle size={12} />}
              {provider.name}: {provider.status.replaceAll('_', ' ')}
              {provider.note && <small>{provider.note}</small>}
            </span>)}
          </div>
          <div className="digital-risk-finding-list">
            {assessment.findings.length ? assessment.findings.map(finding => (
              <article key={finding.id} className="digital-risk-finding">
                <div className="digital-risk-finding-icon">{finding.severity === 'high' ? <AlertTriangle size={16} /> : <Globe2 size={16} />}</div>
                <div className="digital-risk-finding-copy">
                  <div className="digital-risk-finding-title"><strong>{finding.title}</strong><span data-severity={finding.severity}>{finding.severity}</span></div>
                  <p>{finding.summary}</p>
                  {finding.details?.hostnames && <div className="digital-risk-hostnames">{finding.details.hostnames.slice(0, 12).map(name => <code key={name}>{name}</code>)}{finding.details.hostnames.length > 12 && <small>+{finding.details.hostnames.length - 12} more</small>}</div>}
                  {finding.details?.url && <p><code>{finding.details.url}</code></p>}
                  {finding.details?.dateAdded && <p>Provider report added: {finding.details.dateAdded}{finding.details.status ? ' · URL status: ' + finding.details.status : ''}</p>}
                  {finding.severityRationale && <p><strong>Why this priority:</strong> {finding.severityRationale}</p>}
                  {finding.confidence && <p><strong>Evidence status:</strong> {finding.confidence}</p>}
                  {finding.sourceUrl ? <a href={finding.sourceUrl} target="_blank" rel="noreferrer">{finding.source} record <ArrowUpRight size={12} /></a> : <small className="digital-risk-source">Source: {finding.source}</small>}
                </div>
              </article>
            )) : <div className="digital-risk-empty">No findings were returned by the available sources. This is not a clean security bill of health.</div>}
          </div>
          <div className="digital-risk-limitations">
            <strong>Coverage and limitations</strong>
            <p>{assessment.coverage}</p>
            <ul>{assessment.limitations.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
      )}
    </section>
  );
}
