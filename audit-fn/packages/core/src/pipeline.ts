// ═══════════════════════════════════════════════════════════════════════
// The audit pipeline — Effect.ts + deterministic mock data
// This is the product: input → scrape → clean → analyze → score → certify
// ═══════════════════════════════════════════════════════════════════════

import type {
  AuditInput,
  RawSource,
  CleanedRecord,
  Analysis,
  Score,
  Certificate,
  AuditResult,
  Criteria,
} from '@auditfn/types'
import { Effect, ScrapeError, CleanError, AnalyzeError } from './effect'

// ─── Seeded deterministic generator ──────────────────────────────────

function hash(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

function seededRand(seed: number, i: number): number {
  const x = Math.sin(seed + i * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

const SOURCE_TEMPLATES = [
  { name: 'EU Market Watch', url: 'https://marketwatch.eu/api/v2' },
  { name: 'Import/Export DB', url: 'https://trade.ec.europa.eu/api' },
  { name: 'Commodity Exchange', url: 'https://api.commodities.exchange/v1' },
  { name: 'Supplier Index', url: 'https://supplierindex.io/api' },
  { name: 'Customs Records', url: 'https://customs.data.eu/v3' },
  { name: 'Price Aggregator', url: 'https://prices.aggregate.dev/v1' },
]

const INGREDIENT_DATA: Record<
  string,
  { benchmarkPrice: number; volatility: number }
> = {
  mango: { benchmarkPrice: 18500, volatility: 0.34 },
  passionfruit: { benchmarkPrice: 22000, volatility: 0.41 },
  vanilla: { benchmarkPrice: 48000, volatility: 0.52 },
  saffron: { benchmarkPrice: 120000, volatility: 0.28 },
  lychee: { benchmarkPrice: 15500, volatility: 0.38 },
  dragonfruit: { benchmarkPrice: 19200, volatility: 0.45 },
}

interface ResolvedTarget {
  seedKey: string
  data: { benchmarkPrice: number; volatility: number }
}

function resolveTarget(input: AuditInput): ResolvedTarget {
  const t = input.target
  if (t.kind === 'ingredient') {
    const key = t.name.toLowerCase().replace(/\s+/g, '')
    const data =
      INGREDIENT_DATA[key] ?? {
        benchmarkPrice: 12000 + hash(key) % 30000,
        volatility: 0.2 + (hash(key) % 40) / 100,
      }
    return { seedKey: `${key}:${t.region}`, data }
  }
  if (t.kind === 'commodity') {
    return {
      seedKey: `com:${t.name}:${t.market}`,
      data: {
        benchmarkPrice: 5000 + hash(t.name) % 50000,
        volatility: 0.15 + (hash(t.name) % 50) / 100,
      },
    }
  }
  return {
    seedKey: `dom:${t.url}`,
    data: {
      benchmarkPrice: 1000 + hash(t.url) % 20000,
      volatility: 0.1 + (hash(t.url) % 30) / 100,
    },
  }
}

// ─── Pipeline step effects ───────────────────────────────────────────

function scrapeStep(
  input: AuditInput,
  seed: number,
): Effect<RawSource[], ScrapeError> {
  const promise: Promise<RawSource[]> = new Promise((resolve) => {
    const sources: RawSource[] = SOURCE_TEMPLATES.slice(0, input.criteria.sources).map(
      (tpl, i) => ({
        name: tpl.name,
        url: tpl.url,
        fetchedAt: new Date(Date.now() - Math.floor(seededRand(seed, i) * 60000)).toISOString(),
        records: Math.floor(50 + seededRand(seed, i + 100) * 500),
        latencyMs: Math.floor(80 + seededRand(seed, i + 200) * 420),
        status: seededRand(seed, i + 300) > 0.9 ? 'degraded' : 'ok' as const,
      }),
    )
    resolve(sources)
  })
  return Effect.fromPromise(promise).tap((sources) => {
    if (sources.every((s) => s.status === 'failed')) {
      throw new ScrapeError('All sources failed')
    }
  })
}

function cleanStep(seed: number): Effect<CleanedRecord[], CleanError> {
  const promise: Promise<CleanedRecord[]> = new Promise((resolve) => {
    const fields = [
      'price_per_kg', 'brix_level', 'purity_pct',
      'origin_country', 'harvest_date', 'supplier_tier',
    ]
    const origins = ['Peru', 'Madagascar', 'Vietnam', 'Ecuador', 'India', 'Brazil', 'Kenya', 'Thailand']
    const records: CleanedRecord[] = Array.from({ length: 12 }, (_, i) => ({
      source: SOURCE_TEMPLATES[i % SOURCE_TEMPLATES.length].name,
      field: fields[i % fields.length],
      raw: `${(10 + seededRand(seed, i) * 40).toFixed(2)}`,
      normalized: origins[i % origins.length],
      confidence: 0.7 + seededRand(seed, i + 50) * 0.3,
      flags: seededRand(seed, i + 70) > 0.7 ? ['outlier'] : [],
    }))
    resolve(records)
  })
  return Effect.fromPromise(promise)
}

function analyzeStep(
  seed: number,
  data: ResolvedTarget['data'],
  criteria: Criteria,
): Effect<Analysis[], AnalyzeError> {
  const promise: Promise<Analysis[]> = new Promise((resolve) => {
    const price = data.benchmarkPrice * (0.85 + seededRand(seed, 1) * 0.3)
    const analysis: Analysis[] = [
      {
        metric: 'price_per_kg_eur',
        value: Math.round(price),
        unit: '€/kg',
        benchmark: data.benchmarkPrice,
        delta: ((price - data.benchmarkPrice) / data.benchmarkPrice) * 2,
        trend: seededRand(seed, 2) > 0.5 ? 'up' : 'down' as const,
      },
      {
        metric: 'supply_volatility',
        value: Math.round(data.volatility * 100),
        unit: '%',
        benchmark: 25,
        delta: (data.volatility * 100 - 25) / 10,
        trend: data.volatility > 0.3 ? 'up' : 'flat' as const,
      },
      {
        metric: 'quality_consistency',
        value: Math.round(60 + seededRand(seed, 3) * 35),
        unit: 'idx',
        benchmark: 80,
        delta: (seededRand(seed, 3) * 35 - 20) / 15,
        trend: 'flat' as const,
      },
      {
        metric: 'source_redundancy',
        value: criteria.sources,
        unit: 'suppliers',
        benchmark: 4,
        delta: (criteria.sources - 4) / 2,
        trend: 'up' as const,
      },
    ]
    resolve(analysis)
  })
  return Effect.fromPromise(promise)
}

function scoreStep(seed: number, analysis: Analysis[]): Effect<Score[], never> {
  return Effect.succeed([
    {
      dimension: 'supply_stability',
      value: Math.round(40 + seededRand(seed, 10) * 50),
      weight: 0.3,
      rationale: `Volatility index ${analysis[1]?.value}% vs 25% benchmark`,
    },
    {
      dimension: 'price_competitiveness',
      value: Math.round(50 + seededRand(seed, 11) * 40),
      weight: 0.25,
      rationale: `Current €${analysis[0]?.value}/kg vs €${analysis[0]?.benchmark} benchmark`,
    },
    {
      dimension: 'quality_assurance',
      value: Math.round(55 + seededRand(seed, 12) * 35),
      weight: 0.25,
      rationale: `Consistency index ${analysis[2]?.value} across sampled batches`,
    },
    {
      dimension: 'supply_chain_redundancy',
      value: Math.round(30 + seededRand(seed, 13) * 60),
      weight: 0.2,
      rationale: `${analysis[3]?.value} verified alternative sources identified`,
    },
  ])
}

function certifyStep(
  input: AuditInput,
  scores: Score[],
): Effect<Certificate, never> {
  return Effect.succeed((() => {
    const overall = Math.round(
      scores.reduce((sum, s) => sum + s.value * s.weight, 0),
    )
    return {
      inputId: input.id,
      issuedAt: new Date().toISOString(),
      overallScore: overall,
      verdict: overall >= 75 ? 'pass' : overall >= 55 ? 'conditional' : 'fail',
      scores,
      methodology:
        'Scrape → Clean → Analyze → Score → Certify (deterministic, reproducible)',
      reproducible: true,
    } as Certificate
  })())
}

// ─── Public: run the full pipeline ───────────────────────────────────

export function runAudit(input: AuditInput): Effect<AuditResult, Error> {
  const { seedKey, data } = resolveTarget(input)
  const seed = hash(seedKey)

  return Effect.succeed({} as RawSource[])
    .flatMap(() => scrapeStep(input, seed))
    .tap((raw) => {
      /* raw stored in context by caller */
    })
    .flatMap((raw) =>
      cleanStep(seed).map((cleaned) => ({ raw, cleaned })),
    )
    .flatMap(({ raw, cleaned }) =>
      analyzeStep(seed, data, input.criteria).map((analysis) => ({
        raw,
        cleaned,
        analysis,
      })),
    )
    .flatMap(({ raw, cleaned, analysis }) =>
      scoreStep(seed, analysis).map((scores) => ({
        raw,
        cleaned,
        analysis,
        scores,
      })),
    )
    .flatMap(({ raw, cleaned, analysis, scores }) =>
      certifyStep(input, scores).map((certificate) => ({
        input,
        raw,
        cleaned,
        analysis,
        certificate,
        durationMs: 800 + seededRand(seed, 999) * 1200,
      })),
    )
}

// ─── Synchronous version for client-side demo ────────────────────────

export function runAuditSync(input: AuditInput): AuditResult {
  const effect = runAudit(input)
  // For the demo, we unwrap synchronously using a simple approach
  let result: AuditResult | null = null
  let error: Error | null = null
  effect.run().then((r) => (result = r)).catch((e) => (error = e))
  // Note: in real usage this is async. For the demo UI we use the async version.
  if (error) throw error
  return result!
}
