// ─── Deterministic mock data generator ──────────────────────────────
// Seeded by the input so the same target always produces the same result.
// This simulates what real scraped data would look like, so the demo
// is fully functional without any API keys.

import type {
  AuditInput, RawSource, CleanedRecord, Analysis, Score, Certificate, AuditResult,
} from './types'

// Simple seeded hash → deterministic "randomness"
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

const INGREDIENT_DATA: Record<string, { benchmarkPrice: number; volatility: number; seasonality: string[] }> = {
  mango:        { benchmarkPrice: 18_500, volatility: 0.34, seasonality: ['Apr','May','Jun','Jul','Aug'] },
  passionfruit: { benchmarkPrice: 22_000, volatility: 0.41, seasonality: ['Mar','Apr','May','Jun','Jul','Aug'] },
  vanilla:       { benchmarkPrice: 48_000, volatility: 0.52, seasonality: ['year-round'] },
  saffron:       { benchmarkPrice: 120_000, volatility: 0.28, seasonality: ['Oct','Nov'] },
  lychee:        { benchmarkPrice: 15_500, volatility: 0.38, seasonality: ['May','Jun','Jul'] },
  dragonfruit:   { benchmarkPrice: 19_200, volatility: 0.45, seasonality: ['Jun','Jul','Aug','Sep','Oct'] },
}

function resolveTarget(input: AuditInput): { label: string; seedKey: string; data: any } {
  const t = input.target
  if (t.kind === 'ingredient') {
    const key = t.name.toLowerCase().replace(/\s+/g, '')
    const data = INGREDIENT_DATA[key] ?? {
      benchmarkPrice: 12_000 + hash(key) % 30_000,
      volatility: 0.2 + (hash(key) % 40) / 100,
      seasonality: ['year-round'],
    }
    return { label: `${t.name} — ${t.region}`, seedKey: `${key}:${t.region}`, data }
  }
  if (t.kind === 'commodity') {
    return {
      label: `${t.name} — ${t.market}`,
      seedKey: `com:${t.name}:${t.market}`,
      data: { benchmarkPrice: 5_000 + hash(t.name) % 50_000, volatility: 0.15 + (hash(t.name) % 50) / 100 },
    }
  }
  return {
    label: t.url,
    seedKey: `dom:${t.url}`,
    data: { benchmarkPrice: 1_000 + hash(t.url) % 20_000, volatility: 0.1 + (hash(t.url) % 30) / 100 },
  }
}

function generateRawSources(input: AuditInput, seed: number, count: number): RawSource[] {
  return SOURCE_TEMPLATES.slice(0, count).map((tpl, i) => ({
    name: tpl.name,
    url: tpl.url,
    fetchedAt: Date.now() - Math.floor(seededRand(seed, i) * 60_000),
    records: Math.floor(50 + seededRand(seed, i + 100) * 500),
    latencyMs: Math.floor(80 + seededRand(seed, i + 200) * 420),
    status: seededRand(seed, i + 300) > 0.9 ? 'degraded' : 'ok',
  }))
}

function generateCleaned(seed: number, count: number): CleanedRecord[] {
  const fields = ['price_per_kg', 'brix_level', 'purity_pct', 'origin_country', 'harvest_date', 'supplier_tier']
  const origins = ['Peru', 'Madagascar', 'Vietnam', 'Ecuador', 'India', 'Brazil', 'Kenya', 'Thailand']
  return Array.from({ length: count }, (_, i) => ({
    source: SOURCE_TEMPLATES[i % SOURCE_TEMPLATES.length].name,
    field: fields[i % fields.length],
    raw: `${(10 + seededRand(seed, i) * 40).toFixed(2)}`,
    normalized: origins[i % origins.length],
    confidence: 0.7 + seededRand(seed, i + 50) * 0.3,
    flags: seededRand(seed, i + 70) > 0.7 ? ['outlier'] : [],
  }))
}

function generateAnalysis(seed: number, data: any, criteria: AuditInput['criteria']): Analysis[] {
  const price = data.benchmarkPrice * (0.85 + seededRand(seed, 1) * 0.3)
  return [
    {
      metric: 'price_per_kg_eur',
      value: Math.round(price),
      unit: '€/kg',
      benchmark: data.benchmarkPrice,
      delta: ((price - data.benchmarkPrice) / data.benchmarkPrice) * 2,
      trend: seededRand(seed, 2) > 0.5 ? 'up' : 'down',
    },
    {
      metric: 'supply_volatility',
      value: Math.round(data.volatility * 100),
      unit: '%',
      benchmark: 25,
      delta: (data.volatility * 100 - 25) / 10,
      trend: data.volatility > 0.3 ? 'up' : 'flat',
    },
    {
      metric: 'quality_consistency',
      value: Math.round(60 + seededRand(seed, 3) * 35),
      unit: 'idx',
      benchmark: 80,
      delta: (seededRand(seed, 3) * 35 - 20) / 15,
      trend: 'flat',
    },
    {
      metric: 'source_redundancy',
      value: criteria.sources,
      unit: 'suppliers',
      benchmark: 4,
      delta: (criteria.sources - 4) / 2,
      trend: 'up',
    },
  ]
}

function generateScores(seed: number, analysis: Analysis[]): Score[] {
  return [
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
  ]
}

function generateCertificate(input: AuditInput, scores: Score[]): Certificate {
  const overall = Math.round(scores.reduce((sum, s) => sum + s.value * s.weight, 0))
  return {
    inputId: input.id,
    issuedAt: Date.now(),
    overallScore: overall,
    verdict: overall >= 75 ? 'pass' : overall >= 55 ? 'conditional' : 'fail',
    scores,
    methodology: 'Scrape → Clean → Analyze → Score → Certify (deterministic, reproducible)',
    reproducible: true,
  }
}

// ─── Public: run the full audit against mock data ───────────────────

export function runMockAudit(input: AuditInput): AuditResult {
  const { seedKey, data } = resolveTarget(input)
  const seed = hash(seedKey)

  const raw = generateRawSources(input, seed, input.criteria.sources)
  const cleaned = generateCleaned(seed, 12)
  const analysis = generateAnalysis(seed, data, input.criteria)
  const scores = generateScores(seed, analysis)
  const certificate = generateCertificate(input, scores)

  return {
    input,
    raw,
    cleaned,
    analysis,
    certificate,
    durationMs: 800 + seededRand(seed, 999) * 1200,
  }
}

export function getTargetLabel(input: AuditInput): string {
  return resolveTarget(input).label
}
