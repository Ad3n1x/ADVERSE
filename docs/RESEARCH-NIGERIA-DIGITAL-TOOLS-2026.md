# ADVERSE product direction — Nigeria, December 2026

**Decision:** Reorient ADVERSE around a low-friction, self-serve digital-safety checkup for people and small teams, with a deeper passive domain assessment for users responsible for websites and business domains. The core job is to turn credible security guidance into a small number of understandable actions—without requiring a paid security stack, a specialist, an account, or an interview with the product team.

This is a product hypothesis informed by current public sources, not proof of demand, willingness to pay, market size, or product effectiveness. ADVERSE has no customer-interview access at this stage; discovery should use privacy-conscious self-serve behavior and task-completion evidence instead.

## What the current evidence supports

### 1. Immediate defensive priorities are basic controls, not a new security dashboard

The Nigerian Communications Commission's Computer Security Incident Response Team (CSIRT), publishing an ngCERT advisory dated **5 December 2026**, describes phishing, credential harvesting, ransomware, business email compromise and exploitation of unpatched systems. It names poor identity and access management, absent multi-factor authentication, inadequate patching and low awareness as common weaknesses. Its mitigations include MFA, patching, least privilege, awareness, encryption and secure offline backups.

**Product implication:** Lead with actions people can take in accounts, devices and everyday payment processes. Do not imply that ADVERSE itself deploys those controls or detects all threats.

Source: [ngCERT advisory, 5 Dec 2026](https://csirt.ncc.gov.ng/index.php/resources/security-advisories/420-ngcert-security-advisory-on-escalating-cybersecurity-threats-and-ongoing-attacks-targeting-organisations-in-nigeria)

### 2. Design for cost and connectivity constraints

The GIZ/SMEDAN-commissioned *Blueprint for the Digital Transformation of MSMEs in Nigeria* (published October 2026) reports a multi-state research effort and identifies cost, connectivity and confidence/trust as material adoption barriers. It describes many MSMEs as social-first users and recommends practical, differentiated support and basic digital safety.

**Product implication:** Keep the first tool lightweight, mobile-friendly, useful on a poor connection, free to start, and capable of saving progress locally. Avoid making several new subscriptions or constant broadband a precondition for taking the first protective steps.

Source: [GIZ/SMEDAN Digital Transformation Blueprint (PDF)](https://conference.smedan.gov.ng/resources/msme-digital-transformation-blueprint-nigeria.pdf)

### 3. Threats affect both digital infrastructure and business decisions

INTERPOL's 2026 Africa assessment describes continuing ransomware, BEC, online scams and data-breach threats, drawing on input from 36 African member countries. This is regional threat evidence, not a measured incident rate for every Nigerian small business. The ngCERT advisory is the stronger source for current Nigerian recommended controls.

**Product implication:** Pair website and domain observations with account protection, recovery and payment-verification guidance. A public-domain scan alone cannot protect a social-first seller from account takeover or an employee from a fraudulent payment-change request.

Source: [INTERPOL Africa Cyberthreat Assessment Report 2026](https://www.interpol.int/Media/Documents/Publications/Cybercrime/African-Cyberthreat-Assessment-Report-2026)

### 4. Privacy support must be helpful without claiming compliance

The Nigeria Data Protection Commission's GAID 2025 includes data-security, monitoring and breach-notification requirements. Obligations depend on the facts and the organization's role; a generic checklist is not a compliance determination or legal service.

**Product implication:** Offer plain-language incident-preparation and official-source links, but do not claim an ADVERSE checklist makes someone NDPA-compliant or handles required notifications.

Source: [NDPC Nigeria Data Protection Act GAID 2025](https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf)

## Product to build

### Layer 1 — Public safety starter kit

- Five core actions: turn on MFA for important accounts; avoid password reuse and remove unnecessary access; keep devices and software updated; maintain an isolated/offline backup and test recovery; independently verify unusual payment requests and bank-detail changes.
- Optional domain-owner guidance for SPF, DKIM and DMARC, with a warning to check current mail services before changing DNS.
- Plain-language, incremental instructions; mark steps as a user's own reminder, not an ADVERSE-verified state.
- Store checklist progress in the browser only unless a user explicitly opts into an account-backed feature. Do not transmit checklist choices or domain names for analytics by default.
- Surface the official ngCERT advisory and incident-reporting channel.

### Layer 2 — Passive domain evidence

- Preserve the current bounded DNS and Certificate Transparency assessment and optional URLhaus connector, where configured and permitted.
- Clearly distinguish observed records, provider status, timestamps, threat leads and unknowns.
- Offer recurring monitoring only after domain-control verification, and explain that this is not legal proof of ownership or permission over related infrastructure.
- Keep active scans, exploit checks, credential tests, private-network access, people search and arbitrary leaked-credential lookup out of scope.

### Layer 3 — Guided follow-through

- Convert findings into a few task-oriented next steps, linking to the relevant account, device or provider settings where official documentation exists.
- Let users record their own progress. Do not call this independent verification or a security score.
- Provide incident-readiness references and exportable notes only where evidence and privacy safeguards support them.

## Design rules

- **Minimal first screen:** one clear purpose, one primary action, visible source and privacy boundary.
- **Mobile and low-bandwidth first:** text instructions work without WebGL; illustrations load lazily and are never required to complete the task.
- **Broad audience, narrow interaction:** the same small core workflow should work for a sole trader, freelancer, nonprofit or small organization. No MSP-only setup is required.
- **No false safety:** checklist completion is self-reported; provider no-match is not proof of safety; a domain observation is not an intrusion finding.
- **No fear marketing:** explain a concrete action and its limitation rather than alarming users with unsupported loss statistics.
- **Human control:** do not modify account settings, DNS, email policies, incident reports or payments on a user's behalf.

## Validation without interviews

Use an opt-in, privacy-preserving in-product evaluation:

1. Measure only aggregate funnel events needed to learn whether visitors open the checkup, expand instructions, mark a step, and return. Do not log raw domains, checklist selections, email addresses or sensitive free text in analytics.
2. Use scripted task-based browser checks for representative flows and offer a voluntary one-question “Was this useful?” response; no interview or contact details are required.
3. Test page performance on small viewports, reduced motion, keyboard-only navigation and simulated slow connections.
4. Check comprehension using optional anonymous prompts such as “What does Mark done mean?” and “Does no result mean your site is safe?” Do not infer that click-through equals understanding.
5. For the domain assessment, use synthetic/test domains and opt-in owner-controlled domains; measure provider availability, results with useful supporting evidence, false-positive reports and repeat monitoring only where consent exists.
6. Keep a visible research log with the event schema, retention period, consent, results and decisions. Do not use invasive session replay or third-party behavioral profiling.

**Initial release gate:** the public checkup must work without registration, remain understandable without the 3D scene, save no checklist state to the server, provide accurate official-source links, and pass mobile, keyboard, reduced-motion and storage-unavailable tests. Continue to domain-monitoring expansion only after its coverage, authorization and reliability have been verified.

## Evidence quality and limits

- ngCERT is the authoritative operational source for its own advisory and recommended mitigations; an advisory is not proof of prevalence among all SMEs.
- GIZ/SMEDAN research is locally relevant and recent, but it studies digital adoption barriers, not demand for ADVERSE.
- INTERPOL gives cross-country threat context and uses varied partner data; avoid converting detections into individual SME probabilities.
- Mastercard, vendor blog, analyst market-size, and vendor pricing claims are not used as the principal basis for this product choice.
- There is no evidence here establishing ADVERSE's willingness-to-pay, acquisition cost, or comparative advantage. Those remain unresolved until usage, repeat behavior, and voluntary payment evidence exists.
