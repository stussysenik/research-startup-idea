# audit.fn

**Not a black box. A function you can audit.**

Verifiable computation for critical supply inputs. Feed it any target — ingredient, commodity, domain — and get a deterministic, reproducible certificate backed by real data.

---

## Stack

| Layer | Tech | Why |
|---|---|---|
| **Frontend** | Angular + Analog.js + UnoCSS | Typed end-to-end, SSR-capable, Vite-powered |
| **Backend** | NestJS + Fastify | Structured, fast, decorator-based DI |
| **Pipeline** | Effect.ts-style functional core | Composable, error channels in types, testable |
| **State** | XState-style machine | Deterministic, visualizable, IS the audit trail |
| **Styling** | UnoCSS | Utility-first, zero runtime, Tachyons-like |
| **Data (demo)** | Deterministic mock generator | Same input → same output, no API keys |
| **Backend (optional)** | PocketBase | Single binary, real-time, SQLite, self-hosted |

---

## Monorepo structure

```
audit-fn/
├── pnpm-workspace.yaml
├── package.json
├── packages/
│   ├── types/          # @auditfn/types — the function contract (shared)
│   └── core/           # @auditfn/core — Effect.ts pipeline + XState machine
├── apps/
│   ├── api/            # @auditfn/api — NestJS + Fastify backend
│   └── web/            # @auditfn/web — Analog.js frontend
└── README.md
```

---

## How it works

```
Input (target + criteria)
  ↓
Scrape (simulated sources — deterministic)
  ↓
Clean (normalize records)
  ↓
Analyze (benchmark vs market)
  ↓
Score (weighted dimensions)
  ↓
Certificate (signed, reproducible verdict)
```

Every step is:
- **Typed** — success and error channels in the type system
- **Deterministic** — same input always produces same output
- **Auditable** — the state machine's transition log IS the proof
- **Inspectable** — raw data, methodology, and intermediate results visible

---

## Run it

```bash
# Install
pnpm install

# Run API (terminal 1)
cd apps/api && pnpm tsc && PORT=3004 node dist/main.js

# Run Web (terminal 2)
cd apps/web && npx vite --port 4300
```

Or run both:
```bash
pnpm dev
```

---

## API endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/audits` | Create + run a new audit |
| `GET` | `/audits/:id` | Get status + progress |
| `GET` | `/audits/:id/result` | Get full result (when complete) |
| `GET` | `/audits` | List all job IDs |

### Example

```bash
# Create audit
curl -X POST http://localhost:3004/audits \
  -H "Content-Type: application/json" \
  -d '{"target":{"kind":"ingredient","name":"Passionfruit","region":"Prague"},"criteria":{"sources":5}}'

# Check status
curl http://localhost:3004/audits/<id>

# Get result
curl http://localhost:3004/audits/<id>/result
```

---

## The product pattern

This isn't about ingredients or ice cubes. It's a universal pattern:

```
Find any critical input where:
  1. Supply is volatile / opaque
  2. Quality is inconsistent
  3. Someone pays a premium for reliability

→ Build the function that guarantees supply + quality
→ Sell the certainty, not the commodity
```

The audit function is the moat. The data pipeline is the moat. The transparency is the moat.

---

## Next steps for production

1. Wire in real scraping (Appify, Bright Data, Scling)
2. Add PocketBase for real-time + persistence
3. Replace mock data generator with live data pipeline
4. Add auth + multi-tenant workspaces
5. Certificate signing (cryptographic proof)
6. Drizzle ORM + PostgreSQL for production data (see `pocketbase/`)

The frontend is already structured for this — `PipelineMachine` just needs to listen to real-time events instead of local timers.
