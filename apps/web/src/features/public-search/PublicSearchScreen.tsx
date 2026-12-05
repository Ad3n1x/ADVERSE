import { ArrowDown, ArrowRight, Check, Fingerprint, Globe2, LockKeyhole, Radar, ShieldCheck } from 'lucide-react';
import SecurityStarterKit from './SecurityStarterKit';
import DigitalRiskStory from './DigitalRiskStory';
import './research-direction.css';
import './safety-landing.css';

type Props = { onSignIn: () => void; onCreateAccount: () => void };

export default function PublicSearchScreen({ onSignIn, onCreateAccount }: Props) {
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });

  return <main className="adverse-landing adverse-safety-landing">
    <header className="landing-nav">
      <a className="landing-brand" href="/" aria-label="ADVERSE home"><span className="landing-mark"><Fingerprint size={21}/></span><span>ADVERSE<small>SAFER DIGITAL WORK</small></span></a>
      <nav aria-label="Main navigation"><a href="#security-basics">Security checkup</a><a href="#domain-signals">Website signals</a><button className="landing-nav-login" onClick={onSignIn}>Sign in <ArrowRight size={15}/></button></nav>
    </header>

    <section className="landing-hero landing-risk-hero safety-hero">
      <div className="landing-hero-copy">
        <span className="landing-kicker"><span className="landing-live-dot"/> PRACTICAL · NO-COST · START HERE</span>
        <h1>Make your online work<br/><em>harder to disrupt.</em></h1>
        <p className="landing-lede">A clear, simple security checkup for people and small teams. Take useful steps to protect accounts, payments and important files—without buying a security suite or learning specialist jargon.</p>
        <div className="landing-actions"><button className="landing-primary" onClick={() => scrollTo('security-basics')}>Start the free checkup <ArrowDown size={16}/></button><button className="landing-secondary" onClick={() => scrollTo('risk-story')}>Explore the 3D story <ArrowRight size={15}/></button></div>
        <p className="landing-access-note"><LockKeyhole size={14}/> No account needed. Your checklist progress stays in this browser.</p>
      </div>
      <section className="landing-preview landing-risk-preview safety-visual" aria-label="Preview of the ADVERSE scroll-driven 3D story">
        <div className="safety-visual-label"><span><span className="landing-live-dot"/> ADVERSE DOMAIN STORY</span><span>SCROLL-DRIVEN 3D</span></div>
        <p className="safety-visual-caption">Follow the signal—from scope to a human decision.</p>
        <button className="safety-hero-universe" type="button" onClick={() => scrollTo('risk-story')} aria-label="Scroll to explore the interactive 3D story">
          <span className="safety-hero-universe-ring ring-one"/><span className="safety-hero-universe-ring ring-two"/><span className="safety-hero-globe"><i/><b>ADVERSE</b><small>DOMAIN SIGNALS</small></span>
          <span className="safety-hero-chip chip-one">PUBLIC DNS</span><span className="safety-hero-chip chip-two">EVIDENCE</span><span className="safety-hero-chip chip-three">MONITORING</span><span className="safety-hero-chip chip-four">HUMAN REVIEW</span>
          <span className="safety-hero-cta">Scroll to enter the 3D story <ArrowDown size={13}/></span>
        </button>
        <p className="safety-visual-note">The real interactive Three.js scene unfolds below as you scroll. The illustration is not live domain data.</p>
      </section>
    </section>

    <section className="landing-proof-strip risk-proof-strip safety-proof-strip" aria-label="How the checkup works">
      <div><ShieldCheck size={17}/><span><b>Use what you have</b><small>Begin with settings already on your accounts and devices</small></span></div>
      <div><Check size={17}/><span><b>One step at a time</b><small>Plain-language instructions; no risk score</small></span></div>
      <div><LockKeyhole size={17}/><span><b>Your progress stays local</b><small>Checklist state is saved only in this browser</small></span></div>
    </section>

    <DigitalRiskStory />

    <SecurityStarterKit />

    <section className="safety-domain" id="domain-signals" aria-labelledby="safety-domain-title">
      <div className="safety-domain-icon"><Globe2 size={20}/></div>
      <div className="safety-domain-copy">
        <span className="landing-kicker">FOR WEBSITE AND DOMAIN OWNERS</span>
        <h2 id="safety-domain-title">Want to understand what your public domain reveals?</h2>
        <p>ADVERSE can review public DNS and certificate records and, when configured, optional threat-intelligence leads. It shows the evidence and coverage limits—without actively scanning or probing systems.</p>
        <div className="safety-domain-points"><span><Check size={13}/> Source-linked observations</span><span><Check size={13}/> Provider status shown</span><span><Check size={13}/> Verify control before monitoring</span></div>
      </div>
      <div className="safety-domain-actions"><button className="landing-primary" onClick={onCreateAccount}>Open a private workspace <ArrowRight size={15}/></button><small>Sign-in required · assess only domains you own or are authorized to manage</small></div>
    </section>

    <section className="safety-principles" aria-label="ADVERSE product principles">
      <article><Radar size={18}/><b>Signals, not verdicts</b><p>A DNS or threat-feed observation is a lead to review, not proof that a system is compromised or secure.</p></article>
      <article><ShieldCheck size={18}/><b>Scope matters</b><p>Recurring monitoring requires a domain-control check. It does not prove legal ownership or permission over third-party systems.</p></article>
      <article><LockKeyhole size={18}/><b>People stay in control</b><p>ADVERSE does not silently change settings, send messages, file reports or take action on your behalf.</p></article>
    </section>

    <footer className="landing-footer"><a className="landing-brand" href="/"><span className="landing-mark"><Fingerprint size={18}/></span><span>ADVERSE<small>SAFER DIGITAL WORK</small></span></a><span>Built by <a href="https://github.com/Ad3n1x" target="_blank" rel="noreferrer">AD3N1X</a> · <a href="/about.html">About</a> · <a href="/faq.html">FAQ</a></span></footer>
  </main>;
}
