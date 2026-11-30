import { useEffect, useState } from 'react';
import { History, RefreshCw } from 'lucide-react';
import { request } from '../../lib/api';
import type { ExperienceResearchRun } from './experience-types';

export default function ExperienceRunHistoryPanel({ workspaceId, refreshKey }: { workspaceId: string; refreshKey: number }) {
  const [runs, setRuns] = useState<ExperienceResearchRun[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    request<{ data: ExperienceResearchRun[] }>('/experience/workspaces/' + encodeURIComponent(workspaceId) + '/runs')
      .then(response => { if (!cancelled) setRuns(Array.isArray(response.data) ? response.data : []); })
      .catch(() => { if (!cancelled) setRuns([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [workspaceId, refreshKey]);
  return (
    <section className="experience-run-history" aria-labelledby="experience-run-history-title">
      <div className="experience-extension-heading">
        <div><span className="experience-section-label"><History size={13} /> PAST SEARCHES</span><h3 id="experience-run-history-title">Past searches</h3></div>
        <span>{runs.length} saved · Last 20 saved</span>
      </div>
      {loading && <p className="experience-extension-muted">Loading research history…</p>}
      {!loading && !runs.length && <p className="experience-extension-empty">A search record will appear after discovery completes.</p>}
      {runs.slice(0, 8).map(run => (
        <article className="experience-run-row" key={run.runId}>
          <div>
            <strong>{run.query}</strong>
            <span>{new Date(run.recordedAt).toLocaleString()} · {run.plannerKind.toUpperCase()}</span>
            {run.pythonReview?.summary?.shortSummary && <small>{run.pythonReview.summary.shortSummary}</small>}
            {run.pythonReview && (
              <details className="experience-python-review">
                <summary>Python review · {run.pythonReview.possibleDuplicates?.length || 0} possible duplicates · {run.pythonReview.entityCandidates?.length || 0} names · {run.pythonReview.claimCandidates?.length || 0} claim leads</summary>
                {run.pythonReview.summary?.notice && <p>{run.pythonReview.summary.notice}</p>}
                {(run.pythonReview.possibleDuplicates || []).length > 0 && (
                  <div><strong>Possible duplicate pages</strong>{run.pythonReview.possibleDuplicates!.slice(0, 5).map(pair => <p key={pair.firstId + pair.secondId}>{pair.reason} · {Math.round(pair.similarity * 100)}% similarity</p>)}</div>
                )}
                {(run.pythonReview.entityCandidates || []).length > 0 && (
                  <div><strong>Names to review</strong><ul>{run.pythonReview.entityCandidates!.slice(0, 8).map((item, index) => <li key={item.name + index}>{item.name} · {item.type}</li>)}</ul></div>
                )}
                {(run.pythonReview.claimCandidates || []).length > 0 && (
                  <div><strong>Claim leads to review</strong><ul>{run.pythonReview.claimCandidates!.slice(0, 8).map((item, index) => <li key={item.text + index}>{item.text}</li>)}</ul></div>
                )}
                <small>Automated analysis suggestions only. They do not establish that a source, person, entity, or claim is accurate.</small>
              </details>
            )}
          </div>
          <div className="experience-run-count"><strong>{run.sourceCount}</strong><span>SOURCES</span></div>
          <div className="experience-run-count"><strong>{run.successfulSearches}</strong><span>SEARCHES WORKED</span></div>
          <span className="experience-run-providers">{run.providerNames.length ? run.providerNames.join(' · ') : 'Provider details unavailable'}</span>
        </article>
      ))}
      <p className="experience-extension-caveat"><RefreshCw size={11} /> These records show what ADVERSE returned at the time; they do not guarantee identical results on a later run.</p>
    </section>
  );
}
