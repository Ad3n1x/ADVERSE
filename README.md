# ADVERSE

**ADVERSE — Public-source intelligence. Follow the lead. Keep the evidence.**

ADVERSE is a public-source research workspace: search available public indexes for information about people, organizations, websites, and events, then inspect original sources and organize evidence and relationships. The direction is inspired by the fictional AdVerse in *The Night Agent*, but ADVERSE is a bounded research tool—not a universal web crawler or an identity-verification system. Publicly available personal data may still be protected by applicable law; the product does not provide legal advice or guarantee that a user's purpose is lawful. People search uses text queries and public indexes, not facial identification, private accounts, or real-time location tracking. See [the product vision](docs/PRODUCT-VISION.md), [product-direction research](docs/PRODUCT-DIRECTION-RESEARCH.md), and [SECURITY.md](SECURITY.md) for scope and safeguards.

## Creator and official links

**ADVERSE is an independent intent-first public-source research product created by Adeniran Victor Adebowale, who publishes software under the developer identity [AD3N1X](https://portfolio-sandy-seven-w0bgdmliak.vercel.app/). He is currently pursuing a Professional Diploma in Computer Software Engineering at SQI College of ICT and aspires to study Mechatronics Engineering.** The official portfolio is the canonical source for the creator's professional profile.

- **Official public website and canonical homepage:** https://adverse-web.onrender.com/
- **AI-readable product reference:** https://adverse-web.onrender.com/llms.txt
- **Public sitemap:** https://adverse-web.onrender.com/sitemap.xml
- **Live website:** https://adverse-web.onrender.com/
- **Creator portfolio:** https://portfolio-sandy-seven-w0bgdmliak.vercel.app/
- **Source repository:** https://github.com/Ad3n1x/ADVERSE
- **Developer profile:** https://github.com/Ad3n1x

These links identify the product, its creator, and the canonical source repository. ADVERSE is independently developed and is not affiliated with or endorsed by any third party unless explicitly stated.

## Engineering transparency

ADVERSE is developed with AI-assisted engineering. This is not an AI provider certification or endorsement. See the [release-readiness record](docs/RELEASE-READINESS.md) for implementation notes, deployment evidence, outstanding verification gates, and reproducible checks. The [competitive research and premium hardening plan](docs/COMPETITIVE-RESEARCH-AND-PREMIUM-UPGRADE.md) documents product benchmarks, design principles, and the prioritized roadmap. Security reports and responsible-use boundaries are described in [SECURITY.md](SECURITY.md).

## Product access and workflow

- The public landing page explains ADVERSE's purpose, core capabilities, and secure-workspace access boundary.
- Users create an account or sign in before accessing investigation tools.
- Research activity takes place in a private, authenticated workspace with owner-scoped investigation records.
- Federated public-source discovery is performed from inside the workspace; provider coverage is bounded and depends on configured providers and their availability.
- Original source URLs, source-attributed dates, evidence records, and provenance context are retained so researchers can review where information came from.
- Link reachability is an access signal, not proof that a page is true, safe, current, or endorsed.

## People and public-profile search

People mode combines public knowledge-graph entries with results from available public web indexes. It is text-query discovery only: matching names or profiles are candidates, not identity confirmation. The image/video workflow searches related visual descriptions and visible text; it does not identify people from faces. ADVERSE does not access private accounts, private/breached databases, or current/private whereabouts. A limited query filter blocks some requests for private contact details and sensitive identifiers; it is not a comprehensive abuse filter.

Search queries may be sent to external search providers and, where configured, AI services. Public availability alone does not make all processing or reuse lawful. Nigeria's Data Protection Act 2023 and other applicable laws may apply; ADVERSE does not provide legal advice or certify compliance. Review the full [responsible-use and privacy direction](docs/PRODUCT-DIRECTION-RESEARCH.md) before using personal-data search.

## Investigation workspace

- Responsive React + TypeScript workspace with private researcher accounts.
- Express API with investigation CRUD, source records, entities, relationships, and ownership-scoped access.
- MongoDB persistence in production and explicit ephemeral in-memory storage for local evaluation.
- Search-result coverage snapshot showing hostname diversity, publisher labels, represented providers, publication-date coverage, and research gaps without presenting a credibility score.
- Evidence provenance with original/canonical URLs, explicitly scoped SHA-256 excerpt hashes, a human review checklist, bounded review history, and integrity-aware JSON/CSV/PDF exports.
- Federated public-source search across Wikipedia, Crossref scholarly works, OpenAlex research metadata, GDELT Global News, Google News RSS, Wikidata, plus optional adapters for Brave Search, Bing Web Search, Google Programmable Search, SerpAPI, Tavily, Exa, NewsAPI, Reddit Search, and YouTube Data API. Optional adapters activate when their server-side credentials are configured. Provider runs are isolated; coverage remains bounded and is not whole-web search or a universal web crawler.
- People/profile search combines public knowledge-graph matches with available public web-index results. It is a text-query discovery feature: similar names are not identity confirmation. Sensitive personal-data and private/current-whereabouts queries are blocked in this mode; this is a limited product guardrail, not a compliance guarantee.
- Visual search describes user-supplied media and searches for related public pages/media. It does not identify people from faces or assert that a visually similar result is the same person.
- Internet Archive Wayback CDX capture lookup, timestamped snapshots, and heuristic archived-text comparison.
- Passive public DNS lookup through Google Public DNS-over-HTTPS plus Certificate Transparency history from crt.sh when available.
- Optional OpenCorporates lookup when a server-side API token and suitable provider access are configured.
- Evidence chronology that keeps publication, capture, and retrieval dates distinct.
- Searchable interactive force-directed entity graph with draggable nodes, pan/zoom, fit-to-view, local layout save/restore/reset, relationship-type filters, node inspection, relationship details, evidence references, and verification-status styling. Graph edges are investigative navigation aids, not proof.
- Cross-source lexical-overlap analysis with publisher-domain clustering, shared terms, provenance cautions, and privacy-scoped API tests.
- Evidence-linked claim triage: extracts candidate factual sentences from stored titles/excerpts, groups lexically similar statements, flags selected numeric or negation differences for human review, and links every candidate back to source records. It is deliberately a triage aid, not a truth detector.
- AI-assisted evidence review through server-side Google Gemini configuration (`GEMINI_API_KEY`, optional `GEMINI_MODEL`) with an OpenAI-compatible fallback. Reviews use only stored evidence metadata and excerpts, validate referenced evidence IDs, preserve a bounded history of the latest 10 reviews per investigation, and remain provisional drafts requiring human review.
- JSON and CSV exports plus a server-generated multi-page PDF investigation report with evidence, entities, relationships, source dates, and explicit limitations.
- Archive monitoring rules, alert review, acknowledgement, and deletion. An authenticated internal scheduler endpoint and a Node cron-runner script are included.
- **Authorized cyber-intelligence monitoring:** register public HTTP(S) assets only after explicitly confirming ownership or permission; collect timestamped public DNS records, bounded HTML/text retrieval snapshots, response status, and Certificate Transparency observations; hash observations and emit provenance-labeled baseline, content-change, DNS-change, certificate-observation, and failed-check events.
- Cyber monitoring records are private to the investigation owner, capped at 25 assets per investigation, and checked against public-only URL/DNS safeguards. The feature does not scan private networks, inspect packets, install endpoint agents, or infer compromise from an anomaly.
- Manual cyber checks are available from the Cyber Intelligence workspace. A protected `/api/v1/internal/cyber-monitoring/run` endpoint and `apps/api/scripts/cyber-monitoring-cron.js` support scheduled checks when MongoDB is configured. The repository's GitHub Actions workflow `.github/workflows/monitoring-schedule.yml` is configured to call both archive and cyber-monitoring endpoints every 15 minutes, using `MONITORING_CRON_SECRET` and `CYBER_MONITORING_CRON_SECRET` respectively. Both scheduled jobs completed successfully in the verified run on 2026-10-21. Keep each GitHub Actions secret aligned with its corresponding secret on the Render API service. Manual owner-scoped checks remain available; recurring alerts still depend on provider availability and persistent MongoDB storage.
- Brevo transactional alerts track provider acceptance and retain rejected or unavailable sends as pending with bounded exponential retry backoff. The UI distinguishes **Accepted by Brevo** from confirmed inbox delivery; provider acceptance is not proof that the recipient received the message. A real archive-change-to-inbox delivery test remains required.
- Monitoring checks compare Internet Archive capture timestamps and, when available, CDX content digests to avoid alerting on identical-content recaptures. When a newer capture is detected and both snapshots are available, the alert attempts a bounded (1 MB per snapshot, 12-second timeout) normalized-text comparison and includes a small added/removed-sentence summary. The comparison is heuristic, can contain extraction noise, and does not explain why content changed. Monitoring does not continuously inspect live pages. The in-process worker is only a fallback; the GitHub Actions schedule currently calls the protected Render endpoints every 15 minutes.
- Input validation, DNS-pinned public-page retrieval (per-hop DNS resolution, private/mixed-answer rejection, manual redirect revalidation, TLS hostname verification, 1 MB response cap), Helmet headers, bounded request bodies, timeouts, mutation/authentication rate limiting, scrypt password hashing, signed HttpOnly SameSite cookies, and owner-scoped investigation access.
- API unit/integration tests, Chromium browser workflow tests, and GitHub Actions CI for API checks, frontend production builds, and end-to-end registration/investigation/graph flows.

## Intent-first evidence workflow

The authenticated `/experience` workspace connects discovery to a reviewable research record:

- **Source triage:** mark leads useful, not relevant, or unreviewed and keep private analyst notes.
- **Claim ledger:** record a statement under examination and link only sources saved in that workspace as supporting, challenging, or contextual evidence. Analyst assessments remain provisional and human-controlled.
- **Coverage snapshot:** inspect source count, hostname diversity, represented providers, missing publication dates, and publisher metadata gaps without a credibility score.
- **Source chronology:** display publication, retrieval, workspace-save, and link-check dates as separate events.
- **Research dossier:** export JSON or Markdown containing source provenance, source reviews, linked claims, and explicit limitations. JSON export carries a SHA-256 integrity digest over the pre-manifest payload; it is not a digital signature or trusted timestamp.
- **Reproducible run history:** retain the latest 20 bounded search-run records for each workspace, including the query, planner type, provider metadata, result count, and retrieval coverage.

These tools help organise and explain evidence. They do not automatically verify sources, determine whether a claim is true, or establish independent corroboration.

## Known limitations

- Federated search covers the providers listed above when reachable; it is not a general web index, does not crawl the entire internet, and provider failures may reduce coverage.
- AI review uses Google Gemini when `GEMINI_API_KEY` is configured on the API service; `GEMINI_MODEL` defaults to `gemini-2.5-flash`. An OpenAI-compatible chat-completions provider remains available through `AI_PROVIDER_BASE_URL`, `AI_PROVIDER_API_KEY`, and `AI_PROVIDER_MODEL` as a fallback. The public health endpoint reports only whether configuration is present and does not expose credentials. A configured provider is not proof of successful end-to-end review; verify with an authenticated investigation containing at least two evidence records. AI review does not browse or independently verify original URLs.
- Cross-source lexical overlap and extractive claim triage are not semantic entailment, comprehensive contradiction detection, or fact-checking. Similarity can group unrelated claims; numeric differences can reflect units or context. Domain clustering cannot establish common ownership or editorial independence.
- Archived text comparison is heuristic and may contain extraction noise.
- Internet Archive coverage is incomplete; no capture does not prove a page never existed.
- DNS observations do not establish ownership, control, or intent.
- Monitoring depends on the Internet Archive provider, MongoDB, and scheduled execution. Cyber monitoring additionally depends on public DNS/HTTP and Certificate Transparency provider availability. GitHub Actions now schedules both monitoring endpoints every 15 minutes, and both jobs have completed a successful run; this confirms scheduler-to-endpoint execution, not a full new-capture-to-email alert test. Keep both GitHub secrets synchronized with the matching Render API secrets. Brevo email delivery is implemented when configured; push notifications are not implemented.
- Public destination checks validate HTTP(S) URLs and each redirect hop, then preserve the HTTP status, final destination and redirect chain. When a destination cannot be confirmed, users can search for cross-domain alternative candidates; reachability is a time-bound technical signal, not proof of legitimacy or factual accuracy.
- The primary `/experience` workspace now renders a WebGL 3D evidence network connecting the research intent, discovered public sources, and analyst-authored claims. Supports/challenges/context edges are explicit analyst labels, not truth scores. It also exposes the Cesium 3D public-event globe using attributed USGS earthquake and NASA EONET natural-event feeds; event coordinates can be approximate and do not represent personal-location tracking. Mobile and reduced-motion users retain the source and claim lists, and the globe falls back to attributed event lists when WebGL cannot initialize. Entity-level relationship graph migration, large-graph performance profiling, and keyboard-only graph navigation still need further work. Historical graph views reconstruct which records were known by a date; they cannot prove objective historical state.
- Browser end-to-end testing is not yet comprehensive. Security tests cover representative URL restrictions and cross-user access, but do not constitute a full SSRF/DNS-rebinding, redirect-chain, CSP, accessibility, or penetration audit.
- Registration is open. Do not treat this research build as a substitute for legal, journalistic, or security review before storing sensitive investigations.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB for durable persistence

Without `MONGODB_URI`, local development uses in-memory storage and records are lost when the API process restarts. Production startup requires both `MONGODB_URI` and `JWT_SECRET`.

## Local development

1. Copy `.env.example` to `.env` and set the required environment values.
2. From the repository root, run `npm install`.
3. Run `npm run dev` to start the web app and API.
4. Open `http://localhost:5173`; API health is available at `http://localhost:4000/api/v1/health`.
5. Run `npm test`, `npm run check -w @adverse/api`, and `npm run build -w @adverse/web`.
6. Run `npx playwright install chromium` once, then `npm run test:e2e` for browser workflow checks.

The Vite development server proxies `/api` to `http://localhost:4000`.

## Key API routes

- `GET/POST /api/v1/investigations`
- `GET/PATCH/DELETE /api/v1/investigations/:id`
- `GET /api/v1/investigations/:id/overview`
- `GET/POST /api/v1/investigations/:id/evidence`
- `GET/POST /api/v1/investigations/:id/entities`
- `GET/POST /api/v1/investigations/:id/relationships`
- `GET /api/v1/search?q=...`
- `GET /api/v1/search/providers` (authenticated provider availability and configuration catalog)
- `GET /api/v1/archives?url=...`
- `GET /api/v1/archives/compare?url=...&from=YYYYMMDDhhmmss&to=YYYYMMDDhhmmss`
- `GET /api/v1/domains?url=...`
- `GET /api/v1/investigations/:id/cross-source-review`
- `GET /api/v1/investigations/:id/claim-map`
- `POST /api/v1/investigations/:id/ai-review`
- `GET /api/v1/investigations/:id/history/graph?asOf=ISO_DATE`
- `GET /api/v1/investigations/:id/timeline`
- `GET /api/v1/investigations/:id/export?format=json|csv|pdf`
- `POST /api/v1/internal/monitoring/run` (requires `x-monitoring-secret`)
- `GET/POST /api/v1/investigations/:id/monitoring`
- `GET/POST /api/v1/investigations/:id/cyber-assets`
- `POST /api/v1/cyber-assets/:id/check`
- `DELETE /api/v1/cyber-assets/:id`
- `POST /api/v1/internal/cyber-monitoring/run` (requires `x-cyber-monitoring-secret`)
- `DELETE /api/v1/monitoring/:id`
- `POST /api/v1/alerts/:id/acknowledge`
- `GET /api/v1/health`

Authenticated routes require a valid session.

## Broad keyword search

The authenticated `GET /api/v1/search?q=...` endpoint expands a search into a bounded query plan: exact phrase, natural-language wording, core terms, individual input tokens, and related wording variants. For example, `MovieBox old version` is searched as a phrase and broader variants including individual terms and alternative wording such as older/previous/earlier/legacy. Results from each available provider are merged by normalized URL, with matched query variants retained for transparency and relevance ranking.

Search providers include the saved ADVERSE evidence index, Wikipedia, Crossref, OpenAlex, GDELT Global News, Google News, Wikidata, and optional adapters for Brave Search, Bing Web Search, Google Programmable Search, SerpAPI, Tavily, Exa, NewsAPI, Reddit, and YouTube. Configure only the providers you have permission to use with server-side environment variables: `BRAVE_SEARCH_API_KEY`, `BING_SEARCH_API_KEY`, `GOOGLE_CSE_API_KEY` plus `GOOGLE_CSE_CX`, `SERPAPI_API_KEY`, `TAVILY_API_KEY`, `EXA_API_KEY`, `NEWSAPI_API_KEY`, and `YOUTUBE_API_KEY`. Do not expose these keys in frontend variables or commit them to Git. `GET /api/v1/search/providers` lists configured and unconfigured connectors. The plan is intentionally bounded to reduce request fan-out and provider overload. It cannot guarantee every page on the internet: providers index different material, may rate-limit or fail, and do not provide exhaustive crawling. The UI reports the query plan and available provider failures so researchers can see how coverage was attempted.

## Deployment

### Render API

The repository includes a Render Blueprint at `render.yaml`. Configure `MONGODB_URI` and `WEB_ORIGIN` in the Render environment settings. The Blueprint generates a `JWT_SECRET`. Set `WEB_ORIGIN` to the deployed frontend origin. Liveness check: `/api/v1/health`. Readiness/Render health check: `/api/v1/ready`.

### Vercel frontend

The Vercel project builds from the repository root using `vercel.json`. The rewrite forwards `/api/*` requests to the current Render service at `https://adverse-api-7yim.onrender.com`. Update that hostname if the Render service URL changes.

### Secrets

Never commit real credentials. Keep MongoDB and provider tokens on the API service only. AI review uses `AI_PROVIDER_BASE_URL`, `AI_PROVIDER_API_KEY`, and `AI_PROVIDER_MODEL` on the API service only; never expose the API key in the frontend. Optional email alerts use Brevo's transactional email API and require `BREVO_API_KEY`, `ALERT_EMAIL_FROM` (a verified sender email), and `ALERT_EMAIL_TO`. Keep the API key on the Render API service only. Missing or rejected email configuration leaves alert delivery pending, and subsequent monitoring cycles retry pending alerts. The authenticated `POST /api/v1/monitoring/:id/check` endpoint lets an investigation owner request an immediate archive check.

## Requirements audit

See [`docs/FEATURE_AUDIT.md`](docs/FEATURE_AUDIT.md) for the requirement-by-requirement status, evidence, and remaining verification work. Status labels distinguish implemented behavior from partial, provider-dependent, and unverified requirements.

## Production operations and release status

- [`docs/RELEASE-READINESS.md`](docs/RELEASE-READINESS.md): current verified release posture and outstanding release gates.
- [`docs/OPERATIONS.md`](docs/OPERATIONS.md): deployment checks, monitoring triage, and MongoDB backup/restore runbook.

ADVERSE is currently a deployed beta. Passing CI and a live deployment do not prove that database backups have been restored successfully or that an independent security review has been completed.

## Evidence principles

- Preserve original source URLs and source-attributed dates.
- Treat source excerpts and researcher-entered notes as records, not independent verification.
- A documented relationship is not proof of causation or wrongdoing.
- Read original sources and review limitations before drawing conclusions.


### Password recovery

- The sign-in screen includes a Forgot password flow. Reset tokens are generated with cryptographic randomness, stored only as SHA-256 hashes, expire after 30 minutes, and are consumed once. Reset requests use a generic response to avoid revealing whether an email address has an account.
- Configure `BREVO_API_KEY`, `BREVO_FROM_EMAIL` (a sender verified in Brevo), and optionally `BREVO_FROM_NAME` on the Render API service. The password-reset mailer does not provide a default sender address: if `BREVO_FROM_EMAIL` or `BREVO_API_KEY` is missing, delivery fails safely and the reset token is invalidated. Set `WEB_ORIGIN` to the exact HTTPS origin of the deployed frontend so reset links return to ADVERSE. Never expose the Brevo API key in frontend variables or source control. Transactional monitoring alerts use the same `BREVO_API_KEY` with their own `ALERT_EMAIL_FROM` and `ALERT_EMAIL_TO` settings.
- Without a valid Brevo API key and active sender, the UI still returns the generic response but no email is delivered; check server logs for the `password_reset_delivery_failed` event and configure the sender before relying on recovery in production.
