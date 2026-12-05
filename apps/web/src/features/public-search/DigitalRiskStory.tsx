import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Check, Eye, Fingerprint, Globe2, Radar, ShieldCheck } from 'lucide-react';
import './digital-risk-story.css';

const DigitalRiskScene3D = lazy(() => import('./DigitalRiskScene3D'));

type StoryStep = { id: string; node: string; kicker: string; title: string; body: string; detail: string; icon: typeof Globe2 };
const steps: StoryStep[] = [
  {
    id: 'scope', node: 'domain', kicker: '01 · START WITH SCOPE', title: 'Every useful check starts with permission.',
    body: 'Choose a public domain you manage or have clear authorization to assess. ADVERSE keeps that scope visible before any recurring monitoring is enabled.',
    detail: 'A domain-control challenge confirms the ability to change a DNS record or publish a file. It is not proof of legal ownership or permission over related systems.', icon: Fingerprint,
  },
  {
    id: 'signals', node: 'dns', kicker: '02 · READ THE PUBLIC SIGNALS', title: 'See the small signals around a domain.',
    body: 'Public DNS and certificate records can show names and services associated with a domain. They are clues to review—not a verdict about a website’s security.',
    detail: 'Coverage depends on public records, provider availability and time. A record may be incomplete, stale or unrelated to a current exposure.', icon: Globe2,
  },
  {
    id: 'leads', node: 'threat', kicker: '03 · CHECK THE SOURCE', title: 'A threat-feed match is a lead, not a conclusion.',
    body: 'When an optional provider is configured, its threat reports appear with their source and status so people can check the original context.',
    detail: 'A report can be outdated or mistaken. No match does not mean a domain is safe, and a match is not an independently confirmed incident.', icon: Eye,
  },
  {
    id: 'monitor', node: 'monitoring', kicker: '04 · WATCH WITH AUTHORIZATION', title: 'Keep an eye on changes you are allowed to monitor.',
    body: 'After domain control is verified, recurring public checks can help you notice changes over time and bring the supporting evidence back into view.',
    detail: 'Monitoring is bounded to the verified domain workflow. It is not a vulnerability scan, private-network check or promise to detect every change.', icon: Radar,
  },
  {
    id: 'decide', node: 'decision', kicker: '05 · CHOOSE THE NEXT STEP', title: 'Understand the evidence. Decide what to do.',
    body: 'ADVERSE keeps observations connected to their source, timestamp and coverage limits so a person can decide what matters and take the next step.',
    detail: 'No automatic risk score or external action replaces your judgment. Important findings should be checked against the original source.', icon: ShieldCheck,
  },
];

export default function DigitalRiskStory() {
  const [activeNode, setActiveNode] = useState('domain');
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-risk-story-step]'));
    if (!cards.length) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSceneReady(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const card = entry.target as HTMLElement;
        if (entry.isIntersecting) card.classList.add('is-revealed');
      }
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) {
        const node = (visible.target as HTMLElement).dataset.node;
        if (node) setActiveNode(node);
        setSceneReady(true);
      }
    }, { rootMargin: '-32% 0px -38% 0px', threshold: [0.05, 0.2, 0.45, 0.7] });
    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  function focusStep(node: string) {
    setActiveNode(node);
    setSceneReady(true);
  }

  return <section className="digital-risk-story" id="risk-story" aria-labelledby="risk-story-title">
    <div className="risk-story-intro">
      <span className="landing-kicker"><span className="landing-live-dot"/> A 3D STORY OF A DOMAIN</span>
      <h2 id="risk-story-title">A digital footprint,<br/><em>seen from every side.</em></h2>
      <p>Scroll through how ADVERSE turns public signals into something a person can actually review. The globe is an interactive illustration, not your live scan.</p>
      <a href="#security-basics" className="risk-story-skip">Skip to the practical checkup <ArrowDown size={14}/></a>
    </div>

    <div className="risk-story-layout">
      <div className="risk-story-visual-column">
        <div className="risk-story-sticky" id="risk-story-scene">
          <div className="risk-story-scene-head"><span><i/> ADVERSE · DOMAIN INTELLIGENCE</span><span>STEP {String(steps.findIndex(step => step.node === activeNode) + 1).padStart(2, '0')} / 05</span></div>
          <div className="risk-story-scene-stage">
            <div className="risk-story-scene-glow" aria-hidden="true"/>
            {sceneReady ? <Suspense fallback={<div className="risk-story-loading" role="status">Building the 3D world…</div>}><DigitalRiskScene3D activeNodeId={activeNode}/></Suspense> : <div className="risk-story-scene-teaser" aria-hidden="true"><div className="teaser-orbit orbit-one"/><div className="teaser-orbit orbit-two"/><div className="teaser-globe"><span/></div><i className="teaser-node node-one"/><i className="teaser-node node-two"/><i className="teaser-node node-three"/><i className="teaser-node node-four"/></div>}
          </div>
          <p className="risk-story-scene-caption"><span><span className="risk-story-pulse"/> SCROLL TO MOVE THROUGH THE SIGNALS</span><span>Drag to orbit · Scroll to zoom</span></p>
        </div>
      </div>

      <div className="risk-story-steps" aria-label="Five steps in the ADVERSE domain workflow">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const active = activeNode === step.node;
          return <article className={`risk-story-step${active ? ' is-active' : ''}`} id={`risk-story-${step.id}`} data-risk-story-step data-node={step.node} key={step.id} aria-current={active ? 'step' : undefined}>
            <div className="risk-story-step-index"><span>{String(index + 1).padStart(2, '0')}</span><i/></div>
            <div className="risk-story-step-content">
              <span className="risk-story-step-kicker"><Icon size={13}/>{step.kicker}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              <div className="risk-story-step-detail"><Check size={13}/><span>{step.detail}</span></div>
              <button type="button" className="risk-story-step-focus" onClick={() => focusStep(step.node)} aria-pressed={active}>
                {active ? '3D node selected' : 'Focus this 3D node'} <ArrowRight size={13}/>
              </button>
            </div>
          </article>;
        })}
      </div>
    </div>
  </section>;
}
