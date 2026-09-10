# audit.fn — Demo

A verifiable function product: feed it any critical input (ingredient, commodity, domain), get a deterministic, reproducible certificate backed by real data.

**Not a black box. A function you can audit.**

## Stack

| Layer | Tech | Why |
|---|---|---|
| Frontend | React + TypeScript + Vite + Tailwind | Typed end-to-end, fast dev |
| Pipeline | Effect.ts-style functional core | Composable, testable, error channels in types |
| State | XState-style machine | Deterministic, visualizable, IS the audit trail |
| Data (demo) | Deterministic mock generator | Same input → same output, no API keys needed |
| Backend (optional) | PocketBase | Single binary, real-time, SQLite, self-hosted |

## Run it

```bash
npm install
npm run dev
# → http://localhost:5173
```

No API keys. No backend. The demo runs entirely on deterministic mock data that simulates what real scraped data would produce.

## How it works

```
Input (target + criteria)
  ↓
Scrape (simulated sources)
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

## Next steps for production

1. Wire in real scraping (Appify, Bright Data, Scrapling)
2. Add PocketBase for real-time + persistence (see `pocketbase/`)
3. Replace mock data generator with live data pipeline
4. Add auth + multi-tenant workspaces
5. Certificate signing (cryptographic proof)

## Project structure

```
src/
├── lib/
│   ├── types.ts       # Core domain types (the function contract)
│   ├── effect.ts      # Effect.ts-style pipeline abstraction
│   ├── machine.ts     # XState-style state machine (the audit trail)
│   └── mockData.ts    # Deterministic mock data generator
├── components/
│   ├── Landing.tsx         # Pitch / how it works
│   ├── AuditWorkbench.tsx  # Interactive demo orchestrator
│   ├── TargetForm.tsx      # Input definition
│   ├── PipelineVisualizer.tsx  # Live state machine view
│   └── ResultsPanel.tsx    # Certificate + scores + raw data
├── App.tsx
└── main.tsx
```
