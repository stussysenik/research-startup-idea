// ─── Core domain types ──────────────────────────────────────────────
// The function contract: Input → Pipeline → Certified Output

export type AuditTarget =
  | { kind: 'ingredient'; name: string; region: string }
  | { kind: 'commodity'; name: string; market: string }
  | { kind: 'domain'; url: string }

export interface AuditInput {
  id: string
  target: AuditTarget
  criteria: Criteria
  requestedAt: number
}

export interface Criteria {
  minBrix?: number        // sweetness threshold for produce
  maxVolatility?: number  // acceptable price swing %
  minPurity?: number      // purity threshold for chemicals
  sources: number         // how many data sources to pull
}

// ─── Pipeline step outputs ──────────────────────────────────────────

export interface RawSource {
  name: string
  url: string
  fetchedAt: number
  records: number
  latencyMs: number
  status: 'ok' | 'degraded' | 'failed'
}

export interface CleanedRecord {
  source: string
  field: string
  raw: string
  normalized: string
  confidence: number
  flags: string[]
}

export interface Analysis {
  metric: string
  value: number
  unit: string
  benchmark: number
  delta: number           // vs benchmark, in stddev
  trend: 'up' | 'down' | 'flat'
}

export interface Score {
  dimension: string       // e.g. "supply_stability"
  value: number           // 0-100
  weight: number
  rationale: string
}

export interface Certificate {
  inputId: string
  issuedAt: number
  overallScore: number
  verdict: 'pass' | 'conditional' | 'fail'
  scores: Score[]
  methodology: string
  reproducible: boolean   // can the buyer re-run this?
}

// ─── The full audit result ──────────────────────────────────────────

export interface AuditResult {
  input: AuditInput
  raw: RawSource[]
  cleaned: CleanedRecord[]
  analysis: Analysis[]
  certificate: Certificate
  durationMs: number
}

// ─── State machine types ────────────────────────────────────────────

export type PipelineState =
  | 'idle'
  | 'scraping'
  | 'cleaning'
  | 'analyzing'
  | 'scoring'
  | 'certifying'
  | 'complete'
  | 'failed'

export interface PipelineEvent {
  type: 'START' | 'SCRAPE_DONE' | 'CLEAN_DONE' | 'ANALYZE_DONE' | 'SCORE_DONE' | 'CERTIFY_DONE' | 'FAIL' | 'RESET'
  error?: string
}

export interface PipelineContext {
  input: AuditInput | null
  raw: RawSource[]
  cleaned: CleanedRecord[]
  analysis: Analysis[]
  score: Score[] | null
  certificate: Certificate | null
  error: string | null
  startedAt: number
}
