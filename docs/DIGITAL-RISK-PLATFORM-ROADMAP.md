# ADVERSE Digital Risk Platform — Build Plan

This document separates shipped capability from the full product target. A successful build is not the same as a validated commercial product.

## Product outcome

ADVERSE helps Nigerian SMEs, IT service providers and small cybersecurity consultancies understand public internet signals about organisations they are authorised to assess, review evidence, and take proportionate defensive action. MSPs should eventually manage multiple client organisations without mixing their data.

## Non-negotiable boundaries

- Passive public-source intelligence by default.
- Domain control must be verified before recurring monitoring.
- No active port scanning, exploitation, credential testing, private-network access, or arbitrary people-finding.
- No individual profiling, doxxing, bulk personal credential lookup, or dark-web scraping.
- Every finding carries source provenance, observation time, confidence/limitations and a review state.
- A missing provider match must never be presented as proof that an organisation is safe.
- Provider secrets stay server-side; provider outages are isolated and visible.
- Tenant ownership and membership are checked on every read, write, export and background job.

## Delivery tracks

### Track A — Assessment and evidence lifecycle

- [x] Authenticated passive domain assessment using public DNS and Certificate Transparency.
- [x] Optional URLhaus host reputation lookup with explicit unconfigured/unavailable states.
- [x] Persist assessment snapshots privately to the signed-in user's account.
- [x] List, reopen and delete saved assessments.
- [ ] Add provider-specific evidence records with stable source IDs, timestamps, retrieval status and deduplication.
- [ ] Add finding review states: new, accepted, dismissed, needs-verification, resolved.
- [ ] Add confidence rationale and duplicate grouping so a provider match is not automatically treated as a confirmed incident.
- [ ] Generate a human-reviewed PDF/CSV report with coverage, evidence links, limitations and remediation guidance.

### Track B — Organisation and authorised asset management

- [ ] Organisation workspaces with explicit membership and owner/admin/analyst/viewer roles.
- [ ] MSP parent workspace with isolated client organisations and client-level access controls.
- [ ] Domain-control challenge via DNS TXT or hosted file, with token expiry, replay protection and audit events.
- [ ] Asset inventory for verified domains and related hostnames, including discovery provenance and customer approval.
- [ ] Re-verification and safe removal flows; verification confirms control of a DNS/HTTP endpoint, not legal ownership.

### Track C — Monitoring and response workflow

- [ ] Scheduled passive re-assessment of verified assets only.
- [ ] Baselines and meaningful diffs for DNS, certificate transparency and reputation signals.
- [ ] Alert deduplication, severity rationale, acknowledgement, assignment and resolution history.
- [ ] Delivery retries and delivery-state visibility for email/in-app alerts.
- [ ] Quiet hours, notification preferences, retention controls and audit trail.
- [ ] Monitoring health and source freshness shown independently from risk findings.

### Track D — Threat intelligence and brand protection

- [ ] Add only reputable, documented and commercially permitted threat feeds.
- [ ] Domain and brand impersonation leads based on explainable similarity and public evidence.
- [ ] Phishing and malicious URL observations with source links and first/last-seen times.
- [ ] CVE/product exposure context only when the customer has supplied or verified the affected technology.
- [ ] No automated takedown or third-party account action.

### Track E — Operational product quality

- [ ] Multi-tenant security tests, permission matrix tests and audit-log coverage.
- [ ] Rate limits, quotas, retention/deletion jobs and abuse controls.
- [ ] Provider health, cost-per-assessment and monitoring cost visibility.
- [ ] Accessible responsive dashboard, saved filters and evidence-first detail views.
- [ ] Pilot instrumentation: time to first useful finding, customer relevance, false-positive rate, repeat use and cost per monitored domain.

## Release gates

1. **Private assessment release:** assessment history is persisted, isolated by user, and deletable. No claims of ongoing monitoring.
2. **Verified-asset release:** organisation/asset ownership and membership checks are tested; recurring checks cannot run before domain verification.
3. **Monitoring release:** scheduled checks, baseline/diff logic, alert lifecycle and delivery status are verified in a production-like environment.
4. **MSP release:** client isolation, roles, audit logs and export permissions pass adversarial access tests.
5. **Pilot release:** 3–5 authorised organisations test the workflow; false positives, actionable findings, repeat use and willingness to pay are measured.

## Commercial validation

The initial channel is Nigerian MSPs and small cybersecurity consultancies. Conduct 10–15 discovery interviews and run 3–5 controlled pilots before publishing pricing or describing the service as a mature commercial security platform. Customer interviews and paid-pilot evidence outrank top-down market-size estimates.
