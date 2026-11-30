# ADVERSE production operations runbook

This runbook is for the deployed beta. It intentionally does not claim a backup, recovery, or security control is complete until it has been verified.

## 1. Check service health

- Website: https://adverse-web.onrender.com/
- API liveness: https://adverse-api-7yim.onrender.com/api/v1/health
- API readiness: https://adverse-api-7yim.onrender.com/api/v1/ready
- Render API service: https://dashboard.render.com/web/srv-dbbqbq2fngtc73a716b0
- GitHub Actions: https://github.com/Ad3n1x/ADVERSE/actions

Liveness means the process responds. Readiness additionally checks production database connectivity and session-secret configuration. Neither proves all third-party providers are healthy.

## 2. Deployment and rollback

1. Check the latest ADVERSE CI run.
2. Confirm the API deployment is live in Render and inspect recent events/logs for startup failures or repeated restarts.
3. Verify health, readiness, and a representative public-search request.
4. If a deployment breaks production, roll back to the last known-good Render deployment and investigate before redeploying.

## 3. Scheduled jobs

- Archive and cyber-monitoring workflows: `.github/workflows/monitoring-schedule.yml`.
- Automated discovery workflow: `.github/workflows/adverse-discovery.yml`.
- Scheduled runs can be delayed. Review actual run results, not just cron configuration.
- Keep scheduler secrets in GitHub Actions/Render secret stores. Never print or paste secret values into issues or chat.

## 4. MongoDB backup and recovery

The guarded workflow is `.github/workflows/database-backup.yml`. It streams the production dump through authenticated AES-256-GCM encryption, verifies decryption, uploads a temporary GitHub Actions artifact, and restores into an isolated MongoDB service.

### Required GitHub configuration

In repository Settings → Secrets and variables → Actions:

- Secret `MONGODB_BACKUP_URI`: the confirmed production MongoDB URI, stored only as a secret.
- Secret `BACKUP_ENCRYPTION_PASSPHRASE`: a unique high-entropy passphrase of at least 20 characters. Store a recovery copy separately; losing it makes backups unrecoverable.
- Variable `ADVERSE_BACKUP_ENABLED=true`: enable only after checking the URI targets the intended production database.

### Independent off-site copy — selected provider: AWS S3

The workflow now supports an independent S3 copy through GitHub OIDC, avoiding long-lived AWS access keys.

1. Create a dedicated private S3 bucket in an AWS account separate from the GitHub account. Block all public access.
2. Enable bucket versioning and default encryption. Configure an S3 lifecycle policy for the retention period required by the business (recommended starting point: retain daily recovery points for 30 days and monthly recovery points for 12 months; confirm this meets legal/operational requirements before applying).
3. Create a dedicated IAM role trusted only by GitHub's OIDC provider for repository `Ad3n1x/ADVERSE` and branch `main`. Restrict its S3 permissions to `s3:PutObject` and `s3:GetObject` for the backup prefix, plus the minimum bucket-list/head permissions needed. Do not grant broad account administration.
4. Add repository secret `AWS_BACKUP_ROLE_ARN` containing that role ARN.
5. Add repository variables `ADVERSE_BACKUP_S3_BUCKET` (bucket name), `ADVERSE_BACKUP_AWS_REGION` (bucket region), and `ADVERSE_S3_BACKUP_ENABLED=true`.
6. Run the backup workflow manually. Confirm the S3 upload and object metadata verification both pass, then perform a separate restore using the S3 object in an isolated database. The workflow continues to keep a 90-day GitHub artifact as a secondary copy.
7. Keep the encryption passphrase outside both the bucket and the same GitHub account. S3 server-side encryption is additional protection, not a replacement for the archive's client-side encryption.

The S3 integration is implemented but remains **not operationally enabled** until the owner creates the bucket/IAM OIDC role, configures the named GitHub values, and a run verifies the object upload and restore. Do not mark off-site recovery passed before that evidence exists.

## 5. Brevo alert delivery

The API sends archive-change alerts through Brevo. Required production settings are `BREVO_API_KEY`, `ALERT_EMAIL_FROM` (or `BREVO_FROM_EMAIL`), and `ALERT_EMAIL_TO`. Store them in Render's secret environment configuration. A successful provider response means accepted by Brevo, not delivered to an inbox. Confirm sender/domain authentication, trigger a real archive-change alert, and verify receipt at the approved recipient mailbox. Record the message ID and delivery status without exposing the API key.

## 6. MongoDB Atlas network access

The inspected Atlas project currently has a broad `0.0.0.0/0` rule. The Render API and Python services are on the free plan and do not expose a confirmed stable outbound IP in their service configuration. Do not replace the rule with guessed IP addresses. Before restricting access, move to a supported static-egress/private-network configuration, map the production URI to this exact Atlas project/cluster, add and verify the new network path, then remove the broad rule during a controlled change with rollback available.

## 7. Security review

Automated checks include CodeQL and the production dependency audit. These passed on commit `9d99108968c4afbc3306490dfed2c9833f4654aa`. Automated checks are not an independent penetration test. Before broad launch, have a reviewer outside the implementation work assess authentication/session handling, authorization and tenant boundaries, SSRF/URL validation, secrets, dependency and deployment configuration, logging, and data retention. Track findings and retest fixes.

## 8. Resilience testing

CI now exercises liveness/readiness behavior, unauthenticated route rejection, scheduler credential rejection, database-required scheduler behavior, background provider failure recording, and Python-service timeout/5xx degradation. These are isolated automated fault-path tests. They do not simulate a live production database outage or restart a production instance.

Before broad launch, run a scheduled maintenance-window exercise: verify alerts, temporarily interrupt only a staging database connection, restart a staging API instance, simulate provider 429/5xx/timeouts, confirm retries/fallbacks, restore dependencies, and verify data consistency and recovery time. Never inject faults into the production database or public service without an approved change window and rollback plan.

## 9. Incident triage

- API unavailable: inspect Render events/logs, deployment status, readiness, and database errors.
- Search returns few/no results: inspect response metadata for provider failures and query coverage.
- Monitoring fails: inspect the exact workflow step and secret names; rotate matching secrets safely if necessary.
- Potential SSRF/security report: preserve a redacted request ID, stop unsafe test traffic, reproduce only in a controlled environment, and follow `SECURITY.md`.
- Data loss or suspected exposure: restrict access, preserve relevant logs, rotate affected credentials, assess notification obligations, and restore only after understanding the cause.

## 10. Release decision

ADVERSE remains a deployed beta / controlled-testing release until durable off-site backup and restore, real Brevo inbox delivery, safe Atlas network restriction, operational resilience exercises, and an independent security review have evidence. Passing CI and successful Render deployments are necessary, not equivalent to production certification.

## 11. Python Intelligence service

- Render service: `adverse-intelligence-yo4t` at https://adverse-intelligence-yo4t.onrender.com
- Health endpoint: `/health`
- Authenticated analysis endpoint: `POST /v1/analyze`
- Authenticated 3D layout endpoint: `POST /v1/layout`
- Node API environment variables: `INTELLIGENCE_SERVICE_URL` and `INTELLIGENCE_SERVICE_KEY`
- Python environment variable: `ADVERSE_ENGINE_KEY`

The Node API and Python service keys must match. Keep them only in Render's environment-variable store. The research worker sends bounded public source metadata to Python; the spatial endpoint sends graph identifiers. Neither request should include account credentials, session tokens, or private user records. The local graph layout remains the fallback if Python is unavailable.
