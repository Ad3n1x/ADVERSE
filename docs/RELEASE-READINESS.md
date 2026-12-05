# ADVERSE release readiness record

**Release posture:** Deployed beta / controlled testing. Phases 4–10 are implemented and deployed; the latest automated release checks are green. A broad public launch is **not** cleared because durable off-site backup retention, live alert-email delivery, a full resilience exercise, safe Atlas network restriction, and an independent security review still require owner-controlled configuration or external verification. The encrypted production backup and isolated local restore drill passed on 2026-11-30.

**Record updated:** 2026-11-21  
**Repository:** https://github.com/Ad3n1x/ADVERSE  
**Production web:** https://adverse-web.onrender.com/  
**Production API:** https://adverse-api-7yim.onrender.com/  
**Latest source commit:** `3c831c1b395828463996ee8452559a1870c99816` — Complete ADVERSE research and production hardening

**Render frontend deployment:** `dep-dc0keed9el5s73edm3c0` — confirmed `live` on commit `3c831c1b395828463996ee8452559a1870c99816`.  
**Render API deployment:** `dep-dc0kecrrjlhs73a1rsc0` — confirmed `live` on commit `3c831c1b395828463996ee8452559a1870c99816`.  
**CI:** [Run 44879870566 — successful, including post-deploy API check](https://github.com/Ad3n1x/ADVERSE/actions/runs/44879870566)  
**Quality gates:** [Run 44879870551 — successful](https://github.com/Ad3n1x/ADVERSE/actions/runs/44879870551)  
**Security:** [Run 44879870573 — successful](https://github.com/Ad3n1x/ADVERSE/actions/runs/44879870573), including CodeQL and the production dependency audit.

## What this record means

This record summarizes repository changes and observed deployment/test evidence. It is not an AI-provider certificate, endorsement, security audit, or guarantee of correctness. No AI provider has independently reviewed or certified ADVERSE through this document.

## Latest product milestone — deployed on Render

The primary `/experience` workspace now includes the public-event 3D globe, the evidence/claim constellation, on-demand public destination checks with redirect history, and cross-domain alternative-source candidates. Saved evidence capacity is 24 sources per workspace, with existing review state preserved on refresh. The globe uses attributed USGS earthquake and NASA EONET natural-event feeds plus public STAC metadata; it has a usable event-list fallback when WebGL is unavailable. These additions are bounded public-source research tools, not truth verification or personal tracking.

The backup workflow now uses streaming authenticated AES-256-GCM encryption and an isolated restore job. Brevo alert state distinguishes API acceptance from inbox delivery. These code-level changes do not mean a production backup/restore drill or real inbox delivery has been verified.

## Phases 4–10 — implemented and deployed

| Phase | Capability | Current state |
|---|---|---|
| 4 — Source triage | Owner-scoped review status, analyst notes, filters and counts for saved sources | Implemented; API tests pass |
| 5 — Claim ledger | Claims linked to sources in the same workspace as supporting, challenging or contextual evidence; human assessment and rationale | Implemented; owner/source validation tests pass |
| 6 — Research dossier | JSON and Markdown export with source metadata, notes, claims, limitations and a SHA-256 digest for the JSON payload | Implemented; browser export test passes. The digest is not a digital signature or trusted timestamp |
| 7 — Coverage and gaps | Counts, distinct hostnames, providers, provider spread and missing metadata indicators | Implemented; browser test passes; no automated credibility score |
| 8 — Source chronology | Separate publication, retrieval, workspace-save and recorded link-check times | Implemented; browser test passes |
| 9 — Run history | Owner-scoped recent run records, deduplication and a bounded history | Implemented; API and browser checks pass |
| 10 — Verification and usability | Browser coverage for the experience, triage, claims, export, coverage, chronology, run history, geospatial workflows and responsive layout | Implemented; 13 Playwright tests completed, with 12 passing on the first attempt and the geospatial test passing on its automatic retry; investigate the remaining timing flake |

The 3D relationship graph runtime was also stabilized by pinning Three.js to `0.187.0`, forcing one dependency version through npm overrides, and enabling Vite module deduplication. The geospatial browser test now explicitly fails if the previously observed `intersectsFrustum` renderer exception returns.

## Verified on the latest commit

- Render frontend deployment `dep-dc0keed9el5s73edm3c0` and API deployment `dep-dc0kecrrjlhs73a1rsc0` are both marked `live` on commit `3c831c1b395828463996ee8452559a1870c99816`.
- The API liveness/readiness, public-search contract, deployed fallback frontend and CORS checks passed after the new Render deployment.
- API syntax and regression tests passed, including the additional cross-account test for private evidence, alert actions and domain-monitoring assets.
- Frontend TypeScript type-check and production build passed.
- Playwright: 12 tests passed on the first attempt; the geospatial integration test exceeded its 30-second limit once, then passed on retry. The overall CI workflow passed, but the test remains a timing-flake follow-up.
- Quality-gate workflow passed.
- CodeQL and the production dependency audit passed.

These automated checks provide evidence for the tested code paths. They are not a complete production certification, a live provider-availability guarantee, or an independent penetration test.

## Release gates still open

| Gate | Status | What is needed to close it |
|---|---|---|
| Deployment and health | **Passed** | Continue reviewing Render events/logs and readiness after changes |
| Phase 4–10 functionality | **Implemented; latest checks passed** | Keep the same tests green on future commits and test with representative real research workspaces |
| Authorization coverage | **Expanded; automated tests passed** | Independent review of every private resource family, tenant boundary, admin path and direct-object reference |
| MongoDB backup | **Passed — 2026-11-30** | GitHub Actions run [46524624402](https://github.com/Ad3n1x/ADVERSE/actions/runs/46524624402) completed successfully. Both the production dump/encryption/artifact job and the isolated MongoDB restore/collection-and-document verification job passed. The encrypted artifact is 7,298,578 bytes and is retained until 2027-02-28. |
| Restore and off-site recovery | **Isolated restore passed; durable off-site recovery remains open** | The 2026-11-30 workflow restored the encrypted archive into a temporary MongoDB 8.0 service, verified collections and documents, and cleaned up the temporary database. Establish and test a separate protected off-site backup destination; the GitHub artifact expires after 90 days and is not a durable independent backup service. |
| Brevo alert email | **Provider-acceptance tracking added; live inbox delivery not verified** | The UI now distinguishes Brevo API acceptance from recipient delivery and stores the provider message ID. Configure production sender/recipient settings, trigger a real archive-change alert, and confirm delivery at an approved inbox |
| Scheduled monitoring | **Workflow configured; continuing reliability not certified** | Confirm current scheduled workflow runs and delivery outcomes over time, including failure and retry handling |
| Operational resilience | **Partial / not completed** | Run controlled provider-timeout, rate-limit, database-disconnect, process-restart and recovery tests; document impact and recovery results |
| Atlas network access | **Needs production mapping** | Connected Atlas project shows a broad `0.0.0.0/0` access-list entry. The live Render service has no confirmed static egress address in the inspected configuration, and the production connection URI was not independently matched to this Atlas project. Confirm the actual production cluster and stable egress before narrowing the allowlist; changing it blindly could disconnect production |
| Independent security review | **Not performed** | Have an independent reviewer assess the deployed application, threat model, authorization boundaries, data handling and operational configuration before broad launch |

## Operational notes

### Backup workflow

The guarded workflow is `.github/workflows/database-backup.yml`. It is opt-in. Keep the MongoDB URI and encryption passphrase in GitHub Actions secrets only; never commit or paste them into chat or logs. The encryption passphrase must also be recoverable from a separate secure location. After enabling the workflow, verify a successful encrypted backup and isolated restore before treating recovery as operational.

See [docs/OPERATIONS.md](OPERATIONS.md) for the runbook.

### Alert delivery

The API integrates with Brevo and has automated tests for successful/rejected API responses and missing configuration. Production delivery is not complete until an approved test recipient confirms a real message. Keep the Brevo key, sender and recipient settings in the appropriate secret/configuration stores.

### Network access

Do not narrow the Atlas access list until the production database cluster and Render egress are conclusively mapped. Production availability takes priority over an unverified allowlist edit; plan a controlled network change with rollback.

## Known product boundaries

- ADVERSE is an evidence-led public-source research workspace, not a truth detector or a guarantee that a reachable URL is safe, genuine or reliable.
- A source/entity match is a research lead, not proof that the source supports a claim.
- User assessments such as “supported” or “conflicting” remain human review labels, not automated verification.
- Only monitor websites and systems the user owns or is explicitly authorized to monitor.
- Keep API keys, database credentials, session secrets, scheduler secrets and email credentials in secret stores, not source code, commits or issue reports.

## Release decision

**Current recommendation: deployed beta / controlled testing.** Phases 4–10 are implemented and live, and the latest build, API, browser, quality and automated security workflows passed. Broad production readiness remains blocked on the operational and independent-review gates above.

Do not describe ADVERSE as certified by an AI provider unless an independent certification has actually been issued. A truthful description is: **“Built with AI-assisted engineering; verification evidence is published in the repository.”**

## Reproducible evidence

1. [CI — run 44879870566](https://github.com/Ad3n1x/ADVERSE/actions/runs/44879870566)
2. [Quality gates — run 44879870551](https://github.com/Ad3n1x/ADVERSE/actions/runs/44879870551)
3. [CodeQL and dependency audit — run 44879870573](https://github.com/Ad3n1x/ADVERSE/actions/runs/44879870573)
4. [Operations runbook](OPERATIONS.md)
5. [Backup workflow](../.github/workflows/database-backup.yml)
6. [Render API service](https://dashboard.render.com/web/srv-dbbqbq2fngtc73a716b0)

## 2026-11-30 follow-up — Python Intelligence and 3D integration

The current implementation already connects the persistent Experience research worker to Python review: `apps/api/src/services/research/experience-research-worker.js` calls `analyzeSourcesWithPython`, stores the bounded review in each workspace's `researchRuns[].pythonReview`, and the Past searches panel presents the review summary. This is an optional analysis layer; a Python outage does not stop source discovery. The review is advisory and does not verify claims.

The Experience 3D source constellation now requests server-computed node positions from the authenticated `POST /api/v1/spatial/layout` endpoint. It uses the Python layout when available and retains the local graph layout as a fallback. The run-history panel also exposes possible duplicate pages, entity candidates, and claim leads for human review.

The Render service-to-service credentials have been configured with a newly rotated shared secret and the Python service URL. Both Render services were asked to redeploy to apply those settings. This record must not mark the live connection as verified until both deployments are live and a real authenticated `/v1/analyze` and `/v1/layout` request has succeeded.

### Remaining owner-controlled release gates

- **Production backup and isolated restore:** the guarded workflow requires the repository owner's production MongoDB backup URI, encryption passphrase, and opt-in Actions variable. Those secret values cannot be read or safely invented by an implementation task. A successful isolated restore with representative data remains mandatory.
- **Durable off-site retention:** GitHub Actions artifacts are temporary. Configure and verify a separate protected backup destination before broad launch.
- **Brevo delivery:** code-level provider acceptance is not proof of inbox delivery. Confirm the approved sender and recipient, trigger a real test alert, and verify receipt.
- **Atlas network access:** do not change the allowlist until the production cluster and stable Render egress are conclusively mapped. The available service configuration does not establish a safe allowlist.
- **Independent security review:** automation is not a substitute for a separate reviewer examining the deployed threat model, authorization boundaries, and production configuration.
- **Operational resilience:** controlled timeout, provider rate-limit, database disconnect, process restart, and recovery exercises still need recorded results.

The release posture remains **deployed beta / controlled testing** until those external gates have evidence. Passing source tests and successful Render deployments do not close them.


## 2026-11-30 verified operations update

- **Encrypted database backup + isolated restore:** [GitHub Actions run 46524624402](https://github.com/Ad3n1x/ADVERSE/actions/runs/46524624402) completed with `success`. The backup job created the encrypted production database archive and uploaded artifact `adverse-mongodb-encrypted-backup-46524624402` (7,298,578 bytes; expires 2027-02-28). The restore-test job decrypted it, restored into an ephemeral MongoDB 8.0 service under a unique test database name, verified non-empty collections and documents, then dropped the temporary database. This closes the production backup execution and isolated restore gate for this run; it does not close durable off-site retention.
- **Scheduled monitoring:** the scheduled monitoring workflow completed successfully on 2026-11-30 at 13:19 UTC ([run 46427249764](https://github.com/Ad3n1x/ADVERSE/actions/runs/46427249764)); the production monitor also completed successfully at 11:42 UTC ([run 46411786775](https://github.com/Ad3n1x/ADVERSE/actions/runs/46411786775)). These are successful scheduled executions, not proof of inbox delivery.
- **Render API:** the latest API deployment `dep-dc6vc4h5efls73cevc40` completed successfully at 2026-11-30 22:19 UTC. Startup logs show the API syntax check passed for all 119 JavaScript source files, MongoDB connected, and the service became live.
- **Still open:** durable off-site backup destination; real Brevo archive-change email receipt; Atlas allowlist tightening after stable Render egress and the production database mapping are confirmed; independent security review; and controlled resilience exercises. Do not change the Atlas allowlist blindly: the inspected Atlas project currently contains `0.0.0.0/0`, while the inspected Render API and Python services do not expose a confirmed static egress address.
