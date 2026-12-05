import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, CircleHelp, FileSearch, Fingerprint, Globe2, Radar, ShieldCheck, Workflow } from 'lucide-react';
const DigitalRiskScene3D = lazy(() => import('./DigitalRiskScene3D'));
const ResearchScene3D = lazy(() => import('./ResearchScene3D'));
import './research-direction.css';

type Props = { onSignIn: () => void; onCreateAccount: () => void };

const capabilities = [
  { icon: Globe2, title: 'Map a public footprint', text: 'Review DNS and Certificate Transparency observations to understand which public records and hostnames were returned at assessment time.' },
  { icon: Radar, title: 'Review threat leads', text: 'When a threat-intelligence provider is configured, inspect its report, date and status. Provider results are leads to verify—not confirmed incidents.' },
  { icon: ShieldCheck, title: 'Monitor only verified domains', text: 'Confirm domain control with a DNS record or hosted file before recurring monitoring is enabled. Control verification is not proof of legal ownership.' },
  { icon: FileSearch, title: 'Keep evidence attached', text: 'Review the source, retrieval time, provider coverage and limitations behind each observation before deciding what it means.' },
  { icon: BookOpen, title: 'Communicate next steps', text: 'Organize findings into clear, human-reviewed reports that explain what was observed and what still needs confirmation.' },
  { icon: Workflow, title: 'Investigate broader questions', text: 'Use ADVERSE’s intent-first research workspace for multi-step public-source investigations beyond the digital-risk starting point.' },
];

const coverageSources = [
  { title: 'Public DNS', detail: 'A · AAAA · MX · NS', status: 'Assessment lookup' },
  { title: 'Certificate records', detail: 'Names observed in public CT logs', status: 'Assessment lookup' },
  { title: 'Threat intelligence', detail: 'URLhaus, when configured', status: 'Optional provider' },
];

export default function PublicSearchScreen({ onSignIn, onCreateAccount }: Props) {
 return <main className="adverse-landing">
  <header className="landing-nav">
   <a className="landing-brand" href="/" aria-label="ADVERSE home"><span className="landing-mark"><Fingerprint size={21}/></span><span>ADVERSE<small>DIGITAL RISK INTELLIGENCE</small></span></a>
   <nav aria-label="Main navigation"><a href="#workflow">How it works</a><a href="#coverage">Coverage</a><a href="#boundaries">Safety & limits</a><button className="landing-nav-login" onClick={onSignIn}>Sign in <ArrowRight size={15}/></button></nav>
  </header>

  <section className="landing-hero landing-risk-hero">
   <div className="landing-hero-copy">
    <span className="landing-kicker"><span className="landing-live-dot"/> PASSIVE · EVIDENCE-LED · HUMAN-REVIEWED</span>
    <h1>Understand your public footprint.<br/><em>Know what deserves attention.</em></h1>
    <p className="landing-lede">ADVERSE helps organisations review public-facing domain signals, follow threat-intelligence leads and see what the evidence does—and does not—show.</p>
    <div className="landing-actions"><button className="landing-primary" onClick={onCreateAccount}>Start a domain assessment <ArrowRight size={17}/></button><button className="landing-secondary" onClick={onSignIn}>Sign in</button></div>
    <p className="landing-access-note"><ShieldCheck size={14}/> Assessments are in the private workspace. Verify control before recurring monitoring.</p>
   </div>

   <section className="landing-preview landing-risk-preview" aria-label="Interactive ADVERSE digital-risk model">
    <Suspense fallback={<div className="digital-risk-scene-loading" role="status">Loading interactive 3D model…</div>}><DigitalRiskScene3D/></Suspense>
   </section>
  </section>

  <section className="landing-proof-strip risk-proof-strip" aria-label="Product principles">
   <div><ShieldCheck size={17}/><span><b>Authorization first</b><small>Control check before recurring monitoring</small></span></div>
   <div><FileSearch size={17}/><span><b>Evidence linked</b><small>Review sources, timestamps and limits</small></span></div>
   <div><CircleHelp size={17}/><span><b>No-result ≠ no risk</b><small>Provider coverage and gaps stay visible</small></span></div>
  </section>

  <section className="landing-signal-coverage" id="coverage" aria-labelledby="coverage-title">
   <div className="landing-signal-heading"><div><span className="landing-kicker">BOUNDED PUBLIC SOURCES</span><h2 id="coverage-title">Know what was—and wasn’t—checked.</h2></div><p>Each assessment shows provider status. Coverage depends on public records, provider configuration and service availability.</p></div>
   <div className="landing-signal-grid">{coverageSources.map((source, index)=><article key={source.title}><span className="landing-signal-number">0{index+1}</span><div><strong>{source.title}</strong><p>{source.detail}</p><small>{source.status}</small></div><span className={'landing-signal-mark'+(index===2?' is-optional':'')}>{index===2?'OPTIONAL':'PASSIVE'}</span></article>)}</div>
   <p className="landing-signal-note">No port scanning, exploitation or private-network access. A provider returning no match is not a clean bill of health.</p>
  </section>

  <section className="landing-capabilities" id="capabilities">
   <div className="landing-section-heading"><span className="landing-kicker">A DEFENSIVE STARTING POINT</span><h2>Useful signals. No false certainty.</h2><p>ADVERSE brings public observations together for review. It does not claim to find every exposure or automatically decide what is safe.</p></div>
   <div className="landing-capability-grid">{capabilities.map(({icon:Icon,title,text}, index)=><article className={'landing-capability'+(index < 3 ? ' is-risk-capability' : ' is-support-capability')} key={title}><span className="landing-capability-icon"><Icon size={19}/></span><h3>{title}</h3><p>{text}</p><span className="landing-access-tag"><Check size={12}/>{index < 3 ? 'Digital-risk workflow' : 'Supporting workspace capability'}</span></article>)}</div>
  </section>

  <section className="landing-workflow" id="workflow"><div><span className="landing-kicker">A CONTROLLED WORKFLOW</span><h2>From domain to defensible next step.</h2><p>Start with a domain you are authorized to assess. Review bounded public-source observations, then decide what to do with the evidence.</p><button className="landing-primary" onClick={onCreateAccount}>Open a private workspace <ArrowRight size={16}/></button></div><ol>
   <li><b>01</b><span><strong>Assess public signals</strong><small>Review DNS, certificate records and configured threat-intelligence coverage.</small></span></li>
   <li><b>02</b><span><strong>Verify control for monitoring</strong><small>Use a DNS TXT record or hosted-file challenge before recurring checks begin.</small></span></li>
   <li><b>03</b><span><strong>Review and decide</strong><small>Inspect the source, freshness, uncertainty and suggested defensive next steps. External actions remain yours.</small></span></li>
  </ol><p className="landing-market-fit">Focused on Nigerian SMEs, managed service providers and small cybersecurity consultancies. Multi-client team administration is not yet included.</p></section>

  <section className="landing-supporting" aria-labelledby="landing-support-title">
   <div className="landing-support-copy"><span className="landing-kicker">BEYOND THE BEACHHEAD</span><h2 id="landing-support-title">A workspace for the questions that come next.</h2><p>When your work needs broader context, ADVERSE can turn a research objective into bounded searches, source review and an evidence-linked investigation. The 3D view is a navigation aid; connections are not proof.</p><ul><li><Check size={14}/> Preserve original source links</li><li><Check size={14}/> Separate leads from reviewed findings</li><li><Check size={14}/> Keep uncertainty and coverage gaps visible</li></ul><button className="landing-secondary" onClick={onCreateAccount}>Explore the research workspace <ArrowRight size={15}/></button></div>
   <div className="landing-preview landing-preview-immersive landing-support-scene" aria-label="Illustrative research relationship map">
    <div className="preview-top"><span><span className="preview-dot"/> RESEARCH CONTEXT MAP</span><span>ILLUSTRATIVE</span></div>
    <div className="landing-scene-caption"><b>Follow a lead.</b><span>Return to the sources.</span></div>
    <DeferredResearchScene/>
    <div className="preview-footer"><span><span className="preview-dot"/> NAVIGATION AID</span><span>Links are not proof of truth or causation</span></div>
   </div>
  </section>

  <section className="landing-boundaries" id="boundaries"><ShieldCheck size={19}/><div><b>Public data still requires care.</b><p>ADVERSE uses passive public-source observations and is not a vulnerability scanner, truth detector or exhaustive internet index. Domain control does not establish legal ownership or authority over third-party systems. A missing result is not proof of safety. Verify important findings against the original provider and use only domains you own or are explicitly authorized to monitor.</p></div></section>
  <footer className="landing-footer"><a className="landing-brand" href="/"><span className="landing-mark"><Fingerprint size={18}/></span><span>ADVERSE<small>DIGITAL RISK INTELLIGENCE</small></span></a><span>Built by <a href="https://github.com/Ad3n1x" target="_blank" rel="noreferrer">AD3N1X</a></span></footer>
 </main>;
}

function DeferredResearchScene() {
 const hostRef = useRef<HTMLDivElement>(null);
 const [nearViewport, setNearViewport] = useState(false);
 useEffect(() => {
  const host = hostRef.current;
  if (!host) return;
  if (typeof IntersectionObserver === 'undefined') {
   setNearViewport(true);
   return;
  }
  const observer = new IntersectionObserver(entries => {
   if (entries.some(entry => entry.isIntersecting)) {
    setNearViewport(true);
    observer.disconnect();
   }
  }, { rootMargin: '220px 0px' });
  observer.observe(host);
  return () => observer.disconnect();
 }, []);
 return <div ref={hostRef} className="deferred-research-scene">
  {nearViewport ? <Suspense fallback={<div className="deferred-scene-placeholder" role="status">Preparing the research relationship map…</div>}><ResearchScene3D/></Suspense> : <div className="deferred-scene-placeholder">Research map loads as you explore this section.</div>}
 </div>;
}
