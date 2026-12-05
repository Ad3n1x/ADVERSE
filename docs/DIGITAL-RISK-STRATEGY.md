# ADVERSE — Digital Safety & Risk Intelligence Strategy

**Decision (5 December 2026):** Rebuild the public product around a free, minimal, self-serve security checkup for people and small teams in Nigeria. Keep passive domain intelligence as a deeper, evidence-led tool for people responsible for a website or business domain—not as the only product and not as an MSP-first bet.

This is a source-informed product hypothesis. Interviews are not currently available, so validation must use privacy-conscious self-serve behavior, task testing and opt-in repeat usage. Do not treat those signals as proof of willingness to pay.

## Product definition

ADVERSE helps people take practical steps to protect their digital work, understand what public domain signals can reveal, and know what to do next—without requiring specialist knowledge or an expensive security suite to begin.

**Core promise:** Start with a useful action. Understand the evidence. Stay in control.

The first interaction is a public, no-account security starter kit. It is a guidance and reminder tool, not a scanner, security certification, compliance assessment or replacement for IT support. Deeper domain assessment and verified monitoring remain available inside the private workspace.

## Who it is for

A broad, self-serve audience: sole traders, freelancers, creators, small teams, nonprofits and people responsible for a website or business domain. Keep the first-use flow consistent; do not introduce role selection, enterprise setup, multi-tenant administration or an MSP-only console before evidence warrants those features.

## Why now

The Nigerian NCC CSIRT/ngCERT advisory dated 5 December 2026 highlights phishing, credential theft, ransomware, business email compromise and unpatched systems. Recommended actions include MFA, patching, least privilege, awareness, encryption and offline backups. The 2026 GIZ/SMEDAN MSME digital-transformation blueprint identifies cost, connectivity and trust as adoption barriers. INTERPOL's 2026 report supports the broader regional threat context but is not a Nigerian SME incident-rate estimate.

Research source details and caveats are recorded in [RESEARCH-NIGERIA-DIGITAL-TOOLS-2026.md](RESEARCH-NIGERIA-DIGITAL-TOOLS-2026.md).

## Product workflow

1. **Start without an account:** open the five-step security checkup and use it on a phone or desktop.
2. **Make one change at a time:** follow short instructions for MFA, password/access hygiene, updates, backups and payment-change verification.
3. **Keep a private reminder:** save completion state in the current browser only; clearly label it self-reported.
4. **Go deeper if relevant:** a domain owner can create a private workspace, assess bounded public DNS/certificate signals and review optional configured threat-intelligence reports.
5. **Monitor only with authorization:** recurring monitoring begins only after a domain-control challenge. Verification demonstrates control of a domain setting, not legal ownership or permission over related systems.
6. **Decide and act:** explain evidence and possible next steps; the user remains responsible for changes and incident reporting.

## MVP scope

### Public security starter kit

- Five practical fundamentals based on ngCERT advice and common fraud-resilience needs: MFA; unique passwords and limited access; software/device updates; isolated backups and recovery testing; independent confirmation of unusual payment instructions.
- Optional domain-owner guidance for SPF, DKIM and DMARC. Warn users to inventory legitimate sending services and seek provider help before changing DNS.
- Expandable plain-language steps, completion reminders and reset control.
- Browser-local persistence only. No login, server write or analytics payload containing domains, checklist state or free-text security details.
- Official ngCERT advisory link and guidance to use its official response channel for confirmed incidents.

### Private domain intelligence

- Passive DNS and Certificate Transparency evidence, plus optional URLhaus when configured, permitted and currently reliable.
- Provider status, timestamp, source record, confidence and coverage limitations displayed beside findings.
- Owner-verified recurring monitoring with explicit scope and pause/remove controls.
- Clear differentiation between public observation, threat lead, verified finding and unknown.

### Supporting research

Keep ADVERSE's source provenance, evidence, objective-led research and interactive 3D capabilities available as supporting tools. They should not crowd out the core safety checkup or be presented as essential to it.

## Out of scope

- Claiming users are safe because a checklist is complete or no provider matched.
- Automated security configuration, DNS changes, payment actions or incident submissions.
- Active port/vulnerability scanning, exploitation, credential testing or private-network requests.
- People search, personal profiling, doxxing, arbitrary credential lookups or dark-web scraping.
- Legal advice, regulatory compliance certification or breach notification service.
- Paid product recommendations until local availability, current pricing, privacy and suitability are verified.
- MSP-only multi-client control planes before there is product-use evidence for the need.

## Product and privacy principles

- **Action over alarm:** every risk statement should lead to a bounded, understandable action.
- **Local-first and low friction:** a useful first step does not depend on a login, paid software or a persistent internet connection.
- **Self-report is not verification:** completion checkmarks are the user's own record, never an ADVERSE control test.
- **Evidence before conclusion:** domain observations link to source context; provider outages and coverage gaps remain visible.
- **Authorization first:** monitor only assets the user controls or is explicitly authorized to manage.
- **Data minimization:** store no checklist detail server-side by default; avoid analytics that expose users' domains or security posture.
- **Accessible by default:** mobile-first, keyboard-operable, reduced-motion support, text alternative to 3D, and no critical content hidden in animation.
- **No unqualified compliance claims:** route regulatory questions to NDPC's official materials and qualified professionals.

## Validation without interviews

1. Create deterministic browser tests for each task, including a new visitor, returning visitor, storage disabled, mobile viewport, keyboard navigation and reduced motion.
2. Add opt-in one-question feedback (e.g. “Was this step clear?”) without requiring contact details or security-sensitive free text.
3. If aggregate analytics are used, track only coarse events (checkup opened, instruction expanded, completion toggled, return visit) with explicit privacy disclosure and short retention. Never capture raw domains, individual checklist items or typed content by default.
4. Compare aggregate task completion and return behavior across small UI variants; do not equate clicks with successful security changes or comprehension.
5. For passive assessment, test provider outages and accuracy with synthetic fixtures and owner-authorized domains. Publish limitations and verify live provider configuration before advertising coverage.
6. Keep a dated research and decision log. Only add features when they address observed confusion, repeated task failure, or clear voluntary usage demand.

**Go/no-go for the public starter kit:** no registration needed; user can understand and complete a step without the 3D scene; browser persistence works or fails gracefully; no checklist state is transmitted; official sources and safety caveats are correct; mobile and accessibility checks pass.

## Success measures

- Checkup start-to-first-action completion, measured only in privacy-preserving aggregate form.
- Instruction expand and step completion rates as usability signals, not security outcomes.
- Voluntary “clear/useful” responses and returning users.
- Error rates and performance on low-bandwidth/mobile test conditions.
- Source attribution/link correctness and guidance comprehension test results.
- For the deeper domain workflow: provider availability, fresh evidence, owner-verified monitors, relevant findings after human review, false-positive reports and monitor retention.
- Cost of operation and support burden before introducing paid features.

## Current implementation boundary

The codebase already has an authenticated passive domain-assessment component, DNS and Certificate Transparency observations, optional URLhaus leads, evidence provenance and domain-control-verified monitoring. These are bounded capabilities; production provider reliability and recurring-monitor delivery require runtime verification. The new public checklist is guidance with browser-local self-report state, not an extension of the scan engine.

Continue using React + TypeScript for the web client and the existing Express/MongoDB API for authenticated workspace workflows. Do not route checklist state through the API. Keep provider secrets server-side, enforce rate limits and timeouts, and preserve SSRF/authorization protections.
