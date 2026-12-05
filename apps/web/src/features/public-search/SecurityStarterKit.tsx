import { useMemo, useState } from 'react';
import { Check, ChevronDown, CircleHelp, KeyRound, MailCheck, RefreshCw, Save, ShieldCheck, Smartphone, Unplug, Wrench } from 'lucide-react';
import './security-starter-kit.css';

type Item = {
  id: string;
  title: string;
  intro: string;
  detail: string[];
  icon: typeof ShieldCheck;
  label?: string;
};

const STORAGE_KEY = 'adverse.security-basics.v1';
const items: Item[] = [
  {
    id: 'mfa',
    title: 'Turn on multi-factor sign-in',
    intro: 'Start with email, cloud storage, payment and social accounts.',
    detail: [
      'Open each account’s Security settings and enable an authenticator app, passkey or security key where available.',
      'Save recovery codes somewhere separate from the account. Do not share one-time codes with anyone who contacts you.',
    ],
    icon: Smartphone,
  },
  {
    id: 'passwords',
    title: 'Stop reusing passwords; limit access',
    intro: 'Use a unique password for each important account and remove access people no longer need.',
    detail: [
      'A reputable password manager can create and remember unique passwords; protect its account with multi-factor sign-in.',
      'Review who has administrator access to email, payments, cloud files and business tools. Remove former staff and unused app connections.',
    ],
    icon: KeyRound,
  },
  {
    id: 'updates',
    title: 'Keep devices and apps updated',
    intro: 'Enable automatic security updates on phones, computers, browsers, routers and business apps.',
    detail: [
      'Restart devices when updates require it. Replace devices or software that no longer receive security updates.',
      'Only install apps and browser extensions you need, from their official store or publisher.',
    ],
    icon: Wrench,
  },
  {
    id: 'backup',
    title: 'Back up what you cannot afford to lose',
    intro: 'Keep an encrypted backup separate from your everyday device or account.',
    detail: [
      'Back up essential records regularly. Keep at least one copy offline or otherwise isolated so ransomware cannot reach it.',
      'Try restoring a small file now. A backup is useful only if you can recover from it.',
    ],
    icon: Save,
  },
  {
    id: 'payments',
    title: 'Add a second check for money requests',
    intro: 'Treat urgent payment instructions and bank-detail changes as unverified until confirmed another way.',
    detail: [
      'Call the person using a number you already know—not a number in the new message—to confirm any change to bank details or a payment request.',
      'Agree a simple approval rule with staff for large or unusual transfers. Never rely on email or chat alone for a last-minute change.',
    ],
    icon: MailCheck,
  },
];

const extras: Item[] = [
  {
    id: 'team-devices',
    title: 'If you manage several work devices',
    intro: 'Check built-in device protection and ask qualified IT support about EDR and vulnerability checks.',
    detail: [
      'Ask whether endpoint detection and response (EDR) is appropriate for your devices and who will monitor and respond to its alerts.',
      'For internet-facing business systems, use an authorized IT professional for vulnerability assessment. ADVERSE does not scan devices or test your systems.',
    ],
    icon: ShieldCheck,
    label: 'For teams',
  },
  {
    id: 'email-domain',
    title: 'If you manage a business email domain',
    intro: 'Ask your domain or email provider to help configure SPF, DKIM and DMARC for outgoing mail.',
    detail: [
      'These domain settings help receiving services check whether messages claiming to come from your domain are authorized. Incorrect settings can disrupt legitimate email, so get help from your email provider or a trusted administrator.',
      'Begin with a review of current mail services and a reporting/monitoring mode before enforcing a stricter DMARC policy.',
    ],
    icon: Unplug,
    label: 'For domain owners',
  },
];

function readProgress(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string' && [...items, ...extras].some(item => item.id === id)) : [];
  } catch {
    return [];
  }
}

export default function SecurityStarterKit() {
  const [complete, setComplete] = useState<string[]>(readProgress);
  const [open, setOpen] = useState<string[]>(['mfa']);
  const allItems = useMemo(() => [...items, ...extras], []);
  const doneCount = items.filter(item => complete.includes(item.id)).length;

  function toggleDone(id: string) {
    setComplete(current => {
      const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* The checklist remains usable when browser storage is unavailable. */ }
      return next;
    });
  }

  function toggleOpen(id: string) {
    setOpen(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }

  function reset() {
    setComplete([]);
    try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* Ignore unavailable browser storage. */ }
  }

  return (
    <section className="security-kit" id="security-basics" aria-labelledby="security-kit-title">
      <div className="security-kit-head">
        <div>
          <span className="security-kit-eyebrow"><ShieldCheck size={14}/> FREE · PRIVATE TO THIS DEVICE</span>
          <h2 id="security-kit-title">A practical security checkup.</h2>
          <p>Start with five actions that address common ways accounts get taken over, money gets redirected, and businesses lose access to their data. No paid tools or security background required.</p>
        </div>
        <div className="security-kit-progress" aria-label={`${doneCount} of 5 core actions marked done`}>
          <span>{doneCount}<small>/ 5</small></span><small>CORE STEPS DONE</small>
        </div>
      </div>

      <div className="security-kit-list">
        {allItems.map(item => {
          const Icon = item.icon;
          const isDone = complete.includes(item.id);
          const isOpen = open.includes(item.id);
          const coreIndex = items.findIndex(core => core.id === item.id);
          return (
            <article className={`security-kit-item${isDone ? ' is-done' : ''}${coreIndex < 0 ? ' is-extra' : ''}`} key={item.id}>
              <div className="security-kit-item-main">
                <span className="security-kit-item-icon"><Icon size={17}/></span>
                <button className="security-kit-item-toggle" type="button" aria-expanded={isOpen} onClick={() => toggleOpen(item.id)}>
                  <span>{item.label || `STEP ${String(coreIndex + 1).padStart(2, '0')}`}</span>
                  <strong>{item.title}</strong>
                  <small>{item.intro}</small>
                </button>
                <button className="security-kit-done" type="button" aria-pressed={isDone} onClick={() => toggleDone(item.id)}>
                  <Check size={14}/>{isDone ? 'Done' : 'Mark done'}
                </button>
                <button className="security-kit-expand" type="button" aria-label={`${isOpen ? 'Hide' : 'Show'} instructions for ${item.title}`} aria-expanded={isOpen} onClick={() => toggleOpen(item.id)}><ChevronDown size={16}/></button>
              </div>
              {isOpen && <div className="security-kit-detail"><ul>{item.detail.map(text => <li key={text}>{text}</li>)}</ul></div>}
            </article>
          );
        })}
      </div>

      <div className="security-kit-foot">
        <p><CircleHelp size={14}/> Your progress is saved only in this browser on this device. “Done” is your own reminder—not a security test or certification.</p>
        <button type="button" onClick={reset} disabled={complete.length === 0}><RefreshCw size={13}/> Reset checklist</button>
      </div>
      <p className="security-kit-source">Based on practical controls recommended by <a href="https://csirt.ncc.gov.ng/index.php/resources/security-advisories/420-ngcert-security-advisory-on-escalating-cybersecurity-threats-and-ongoing-attacks-targeting-organisations-in-nigeria" target="_blank" rel="noreferrer">ngCERT’s 5 Dec 2026 advisory</a>. For confirmed incidents, contact ngCERT through its official channels. This checklist is general guidance, not incident response or legal advice.</p>
    </section>
  );
}
