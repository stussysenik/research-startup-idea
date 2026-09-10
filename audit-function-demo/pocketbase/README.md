# PocketBase Backend (optional, for real-time + persistence)

Single binary. Real-time subscriptions. SQLite. You own it. Deploys anywhere.

## Quick start

```bash
# Download from https://pocketbase.io/docs/
# Linux example:
wget https://github.com/pocketbase/pocketbase/releases/download/v0.22.21/pocketbase_0.22.21_linux_amd64.zip
unzip pocketbase_0.22.21_linux_amd64.zip

# Run
./pocketbase serve
# → Admin UI: http://127.0.0.1:8090/_/
# → API:      http://127.0.0.1:8090/api/
```

## Collections

```
audits
  id:        autogen
  target:    JSON  { kind, name, region, ... }
  criteria:  JSON  { minBrix, maxVolatility, sources }
  status:    string (idle|scraping|cleaning|analyzing|scoring|certifying|complete|failed)
  result:    JSON  { raw, cleaned, analysis, certificate }
  created:   datetime

certificates
  id:        autogen
  audit_id:  relation → audits
  score:     number
  verdict:   string (pass|conditional|fail)
  data:      JSON
  created:   datetime
```

## Real-time subscription (from the frontend)

```ts
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://127.0.0.1:8090')

// Subscribe to a single audit's status changes
pb.collection('audits').subscribe('*', (e) => {
  console.log(e.action, e.record.status)
  // Update your XState machine here
})
```

## Why PocketBase

- **Single binary** — no Docker, no Postgres, no Redis
- **Real-time** — WebSocket subscriptions built in
- **SQLite** — zero config, file-based, fast, yours
- **Self-host** — run it on a €5 VPS, a Raspberry Pi, your laptop
- **Auth + files** — built in, no extra services
- **Go** — tiny resource footprint

## Production path

When you're ready to go beyond the demo:
1. Replace `runMockAudit()` with a real scraping service
2. Store raw scraped data in PocketBase (or S3)
3. The Effect.ts pipeline runs server-side (NestJS worker)
4. Frontend subscribes to real-time status updates
5. Certificate is a signed, verifiable artifact

The frontend is already structured for this — `PipelineMachine` just needs to listen to PocketBase events instead of local timers.
