// ═══════════════════════════════════════════════════════════════════════
// XState-style state machine — the audit trail
// Deterministic, visualizable, testable. Every transition is explicit.
// The machine's history IS the proof of what happened.
// ═══════════════════════════════════════════════════════════════════════

import type {
  PipelineState,
  PipelineEvent,
  PipelineContext,
} from '@auditfn/types'

interface Transition {
  from: PipelineState
  event: PipelineEvent['type']
  to: PipelineState
}

const TRANSITIONS: Transition[] = [
  { from: 'idle', event: 'START', to: 'scraping' },
  { from: 'scraping', event: 'SCRAPE_DONE', to: 'cleaning' },
  { from: 'cleaning', event: 'CLEAN_DONE', to: 'analyzing' },
  { from: 'analyzing', event: 'ANALYZE_DONE', to: 'scoring' },
  { from: 'scoring', event: 'SCORE_DONE', to: 'certifying' },
  { from: 'certifying', event: 'CERTIFY_DONE', to: 'complete' },
  { from: 'scraping', event: 'FAIL', to: 'failed' },
  { from: 'cleaning', event: 'FAIL', to: 'failed' },
  { from: 'analyzing', event: 'FAIL', to: 'failed' },
  { from: 'scoring', event: 'FAIL', to: 'failed' },
  { from: 'certifying', event: 'FAIL', to: 'failed' },
  { from: 'complete', event: 'RESET', to: 'idle' },
  { from: 'failed', event: 'RESET', to: 'idle' },
]

const ORDER: PipelineState[] = [
  'idle',
  'scraping',
  'cleaning',
  'analyzing',
  'scoring',
  'certifying',
  'complete',
]

export class PipelineMachine {
  private state: PipelineState = 'idle'
  private context: PipelineContext = {
    input: null,
    raw: [],
    cleaned: [],
    analysis: [],
    score: null,
    certificate: null,
    error: null,
    startedAt: null,
  }
  private history: Array<{
    from: PipelineState
    event: PipelineEvent['type']
    to: PipelineState
    at: string
  }> = []
  private listeners: Array<(state: PipelineState, ctx: PipelineContext) => void> = []

  getState(): PipelineState {
    return this.state
  }

  getContext(): PipelineContext {
    return this.context
  }

  getHistory() {
    return [...this.history]
  }

  getOrder() {
    return [...ORDER]
  }

  getProgress(): number {
    const idx = ORDER.indexOf(this.state)
    if (this.state === 'failed') return 1
    if (this.state === 'complete') return 1
    return idx / (ORDER.length - 1)
  }

  getActiveStage(): string {
    const map: Record<PipelineState, string> = {
      idle: 'Idle',
      scraping: 'Scraping Sources',
      cleaning: 'Cleaning & Normalizing',
      analyzing: 'Analyzing Data',
      scoring: 'Scoring Dimensions',
      certifying: 'Issuing Certificate',
      complete: 'Complete',
      failed: 'Failed',
    }
    return map[this.state]
  }

  onTransition(fn: (state: PipelineState, ctx: PipelineContext) => void): () => void {
    this.listeners.push(fn)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn)
    }
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn(this.state, this.context))
  }

  send(event: PipelineEvent): boolean {
    const transition = TRANSITIONS.find(
      (t) => t.from === this.state && t.event === event.type,
    )
    if (!transition) return false

    const from = this.state
    this.state = transition.to
    this.history.push({
      from,
      event: event.type,
      to: transition.to,
      at: new Date().toISOString(),
    })

    if (event.error) {
      this.context = { ...this.context, error: event.error }
    }
    this.emit()
    return true
  }

  setContext(patch: Partial<PipelineContext>): void {
    this.context = { ...this.context, ...patch }
    this.emit()
  }

  reset(): void {
    this.state = 'idle'
    this.context = {
      input: null,
      raw: [],
      cleaned: [],
      analysis: [],
      score: null,
      certificate: null,
      error: null,
      startedAt: null,
    }
    this.history = []
    this.emit()
  }
}
