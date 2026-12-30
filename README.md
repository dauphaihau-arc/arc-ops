# Arc Ops

Operations assets for Arc deployments (Cloudflare Workers, cron jobs, platform keep-alives).

Each worker is isolated under `workers/<name>/` with its own `cloudflare.config.ts`, deploy script, and Cloudflare Worker name so jobs can deploy, rotate config, and fail independently.

## Workers

| Worker | Schedule | Target | Purpose |
|---|---|---|---|
| `render-keepalive` | `*/10 * * * *` | `https://<api-host>/health/live` | Keeps the Render free-tier API instance warm so browser requests do not hit a cold start. |
| `fx-sync-cron` | `0 * * * *` | `POST https://<api-host>/v1/internal/jobs/fx-sync` | Triggers the hourly FX sync job. |
| `outbox-drain-cron` | `*/5 * * * *` | `POST https://<api-host>/v1/internal/jobs/drain` | Drains the durable outbox and runs payout/refund reconciliation ticks. |

Workers previously lived under `apps/api/cloudflare/` in the API repo; `render-keepalive` was added when the ops repo was created.

## Conventions

- Workers do not import code from `arc`, `web`, or `api` repos; targets are configured via `vars` / secrets per worker.
- Use process-only liveness routes for keep-alive (for Arc: `GET /health/live`), not readiness/dependency probes.
- Deploy each worker from its own directory:

```bash
cd workers/<name>
npm install
npm run deploy   # cf deploy
```

See each worker's README for required config and verification steps.
