# Render Keepalive

Cloudflare Worker that keeps the Render free-tier Arc API instance warm.

## What it does

- Cron Trigger fires every 10 minutes: `*/10 * * * *`
- Worker sends `GET` to: `${API_ORIGIN}/health/live`
- Uses the process-only liveness route, not `/health/ready`, so the warm-up does not invoke dependency checks.
- Non-2xx responses and fetch/timeout errors are logged with `console.error`; the scheduled handler never throws.
- Manual trigger: `POST /run` returns the probe result as JSON.

## Setup

From this directory:

```bash
npm install
npx cf auth login
```

Set `API_ORIGIN` in `cloudflare.config.ts` to the deployed API origin (no trailing slash), for example:

```ts
env: {
  API_ORIGIN: bindings.text("https://api.arc.hau.sarl"),
  KEEPALIVE_TIMEOUT_MS: bindings.text("10000"),
}
```

Local development file:

```bash
cp .dev.vars.example .dev.vars
```

## Commands

```bash
npm run dev
```

Test the scheduled handler locally with the Local Explorer link printed by the dev server (append `/cdn-cgi/local/explorer`) and trigger the cron schedule there.

Trigger manually:

```bash
curl -X POST http://127.0.0.1:8787/run
```

Deploy:

```bash
npm run deploy
```

## Verification

- `curl -i https://<api-host>/health/live` returns `200` with `cache-control: no-store`.
- Cloudflare dashboard → Workers & Pages → `arc-render-keepalive` → Triggers shows the cron, Logs shows scheduled runs.
- After 15+ minutes idle, `/health/live` responds without a Render cold-start delay.

## Notes

- Render free spins down after 15 minutes idle; the 10-minute schedule leaves margin.
- 10-minute probes are ~4.3k requests/day, well within Cloudflare Workers free tier.
- Keep this worker independent of the Arc app repos; the API dependency is only the deployed health URL.
