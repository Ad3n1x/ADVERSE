# ADVERSE — Digital Risk Intelligence Strategy

**Decision:** Position ADVERSE as an evidence-led digital risk intelligence platform. Enter the market through passive external digital-footprint assessment for Nigerian SMEs and managed service providers (MSPs), then expand only after customer validation.

## Product definition

ADVERSE helps an organisation understand what public internet signals reveal about its digital footprint, identify credible threat leads, review the underlying evidence, and decide what to do next.

**Core promise:** Discover external digital risk. Verify the evidence. Know what to do next.

This is not a general-purpose search engine, a people-finding service, a penetration-testing product, or a promise of complete internet coverage. The existing research, source-review, provenance, graph, archive and 3D capabilities remain supporting intelligence workflows rather than competing product identities.

## Beachhead customer

Start with Nigerian IT service providers/MSPs and small cybersecurity consultancies that support multiple small and mid-sized organisations. They are a more practical initial distribution channel than selling individually to banks or large enterprises.

Validate the customer profile through 10–15 interviews before committing to a full commercial launch. Treat all pricing as a hypothesis until buyers demonstrate willingness to pay.

## Initial problem

Small organisations often lack a clear, affordable view of their public-facing digital footprint and do not have a dedicated team to interpret scattered security signals. ADVERSE should reduce the effort required to inventory public domain signals, identify relevant threat reports, distinguish leads from confirmed findings, and communicate next steps.

## MVP capabilities

1. **Domain ownership and scope:** require domain-control verification before enabling recurring monitoring. A DNS TXT or hosted-file challenge confirms control of the domain, not legal ownership or authority over third-party infrastructure.
2. **Passive domain intelligence:** collect public DNS and Certificate Transparency observations. Do not perform port scans, exploit checks, private-network requests or intrusive crawling.
3. **Threat reputation:** integrate reputable threat-intelligence sources when the required credentials and terms permit. Display provider coverage and stale/unavailable states explicitly.
4. **Evidence-backed findings:** every finding includes source, retrieval time, severity rationale, confidence/limitations and a direct source link.
5. **Monitoring and alerts:** reuse the existing authorised asset-monitoring scheduler, event history and alert infrastructure after the customer validates the value.
6. **Human-reviewed reports:** explain what was observed, what it does and does not establish, and suggested defensive next steps.

## Explicit exclusions for the first release

- People search, personal profiling, doxxing or identity resolution.
- Leaked-credential lookup for arbitrary individuals or bulk email enumeration.
- Dark-web scraping or private-group collection.
- Active scanning, exploitation, credential testing or access to systems without documented authorisation.
- Automated takedowns, account actions or external changes.
- Unqualified risk scores or claims that a domain is safe because no provider returned a match.

## Product architecture

- React + TypeScript remains the primary web client.
- Express + MongoDB remains the authenticated application API and persistence layer.
- Python intelligence service remains a bounded specialist service; do not move all product logic into Python.
- Keep domain assessment in isolated service modules with strict input validation, rate limits, provider timeouts, response-size limits and source provenance.
- Keep secrets server-side. Provider outages must not make the whole assessment fail.
- Preserve the current investigation/evidence model and authorised monitoring workflow.

## Commercial hypotheses to validate

- MSPs/consultancies may pay for a multi-client view, repeatable evidence reports and scheduled monitoring.
- SMEs may pay a modest monthly amount when a concrete, verified finding is demonstrated.
- A free assessment can support acquisition, but recurring monitoring, report history and team workflows should be the paid value.
- Do not publish fixed price tiers until pilot interviews establish a credible willingness-to-pay range.

## 90-day validation gates

**Weeks 1–3 — discovery:** interview 10–15 MSPs, consultants and SME technology owners. Ask about recent impersonation, exposed assets, credential incidents, existing tools, current workflows and budget. Do not lead with a proposed solution.

**Weeks 4–6 — prototype:** support one verified domain, passive DNS and certificate observations, a clearly labelled threat-intelligence connector, and evidence-linked findings. Test provider failure and false-positive handling.

**Weeks 7–10 — pilot:** run with 3–5 organisations using domains they control. Record actionable discoveries, time saved, false positives, repeat usage and support burden.

**Weeks 11–13 — decision:** continue only if at least two pilots identify a useful finding or workflow improvement and at least two buyers agree to a paid pilot or provide a credible procurement path. Otherwise narrow the use case or test a managed-service model.

## Success measures

- Time from domain submission to first useful finding.
- Percentage of findings that a customer marks relevant after review.
- False-positive and duplicate rate.
- Provider availability and data freshness.
- Number of domains with verified control.
- Repeat weekly use and alert acknowledgement.
- Pilot conversion and willingness to pay.
- Cost per monitored domain and gross margin.

## Risks and controls

- **Privacy:** public availability does not automatically remove data-protection obligations. Minimise personal data, avoid individual profiling, document purpose and retention, support deletion, and obtain legal review for Nigeria's NDPA and any other applicable jurisdiction.
- **Data licensing:** confirm source terms, attribution and redistribution rights before commercialising each feed.
- **Coverage:** clearly state what each source checked. No-result is not a clean bill of health.
- **Security:** enforce authentication, tenant isolation, domain-control checks for recurring monitoring, SSRF protections, bounded requests and audit trails.
- **Market fit:** market-size reports are directional and vary by analyst definition. Customer interviews and paid pilots outrank top-down forecasts.

## Strategic boundary

ADVERSE's long-term ambition can remain a broader internet intelligence layer. The commercial entry point is deliberately narrower: digital risk intelligence for organisations that need understandable, evidence-backed visibility into their external digital footprint.
