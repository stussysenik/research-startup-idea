import { Injectable, signal, computed } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import type {
  AuditResult,
  AuditTarget,
  Criteria,
  PipelineState,
} from '@auditfn/types'
import { PipelineMachine } from '@auditfn/core'

export interface AuditStatus {
  id: string
  state: PipelineState
  progress: number
  activeStage: string
  result: AuditResult | null
  error: string | null
}

@Injectable({ providedIn: 'root' })
export class AuditService {
  private apiUrl = 'http://localhost:3004'

  // ─── State signals ──────────────────────────────────────────────

  readonly currentId = signal<string | null>(null)
  readonly state = signal<PipelineState>('idle')
  readonly progress = signal(0)
  readonly activeStage = signal('Idle')
  readonly result = signal<AuditResult | null>(null)
  readonly error = signal<string | null>(null)
  readonly running = signal(false)

  readonly isIdle = computed(() => this.state() === 'idle')
  readonly isComplete = computed(() => this.state() === 'complete')
  readonly isFailed = computed(() => this.state() === 'failed')

  constructor(private http: HttpClient) {}

  // ─── Actions ────────────────────────────────────────────────────

  async runAudit(target: AuditTarget, criteria: Criteria): Promise<void> {
    this.reset()
    this.running.set(true)

    try {
      // Create audit job on the API
      const res = await fetch(`${this.apiUrl}/audits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, criteria }),
      })
      const { id } = (await res.json()) as { id: string }
      this.currentId.set(id)

      // Poll for status updates (simulating real-time)
      this.pollStatus(id)
    } catch (e) {
      this.error.set(String(e))
      this.running.set(false)
    }
  }

  private async pollStatus(id: string): Promise<void> {
    const poll = async () => {
      try {
        const res = await fetch(`${this.apiUrl}/audits/${id}`)
        const status = (await res.json()) as AuditStatus

        this.state.set(status.state)
        this.progress.set(status.progress)
        this.activeStage.set(status.activeStage)
        this.result.set(status.result)
        this.error.set(status.error)

        if (status.state === 'complete' || status.state === 'failed') {
          this.running.set(false)
          return
        }

        // Continue polling
        setTimeout(poll, 500)
      } catch {
        this.running.set(false)
      }
    }
    poll()
  }

  reset(): void {
    this.currentId.set(null)
    this.state.set('idle')
    this.progress.set(0)
    this.activeStage.set('Idle')
    this.result.set(null)
    this.error.set(null)
    this.running.set(false)
  }
}
