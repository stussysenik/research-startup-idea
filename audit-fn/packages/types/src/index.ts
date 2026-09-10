// ═══════════════════════════════════════════════════════════════════════
// @auditfn/types — the function contract
// Every package imports from here. This IS the product specification.
// ═══════════════════════════════════════════════════════════════════════

// ─── Audit target ────────────────────────────────────────────────────

export type AuditTarget =
  | { kind: 'ingredient'; name: string; region: string }
  | { kind: 'commodity'; name: string; market: string }
  | { kind: 'domain'; url: string }

// ─── Criteria ────────────────────────────────────────────────────────

export interface Criteria {
  minBrix?: number
  maxVolatility?: number
  minPurity?: number
  sources: number
}

// ─── Input ───────────────────────────────────────────────────────────

export interface AuditInput {
  id: string
  target: AuditTarget
  criteria: Criteria
  requestedAt: string // ISO
}

// ─── Pipeline outputs ────────────────────────────────────────────────

export interface RawSource {
  name: string
  url: string
  fetchedAt: string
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
  delta: number
  trend: 'up' | 'down' | 'flat'
}

export interface Score {
  dimension: string
  value: number
  weight: number
  rationale: string
}

export interface Certificate {
  inputId: string
  issuedAt: string
  overallScore: number
  verdict: 'pass' | 'conditional' | 'fail'
  scores: Score[]
  methodology: string
  reproducible: boolean
}

// ─── Full result ─────────────────────────────────────────────────────

export interface AuditResult {
  input: AuditInput
  raw: RawSource[]
  cleaned: CleanedRecord[]
  analysis: Analysis[]
  certificate: Certificate
  durationMs: number
}

// ─── State machine ───────────────────────────────────────────────────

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
  type:
    | 'START'
    | 'SCRAPE_DONE'
    | 'CLEAN_DONE'
    | 'ANALYZE_DONE'
    | 'SCORE_DONE'
    | 'CERTIFY_DONE'
    | 'FAIL'
    | 'RESET'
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
  startedAt: string | null
}

// ─── API DTOs ────────────────────────────────────────────────────────

export interface CreateAuditDto {
  target: AuditTarget
  criteria: Criteria
}

export interface AuditStatusResponse {
  id: string
  state: PipelineState
  progress: number
  activeStage: string
  result: AuditResult | null
  error: string | null
}
