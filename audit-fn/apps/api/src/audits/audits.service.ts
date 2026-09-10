// ═══════════════════════════════════════════════════════════════════════
// AuditsService — runs the Effect.ts pipeline, tracks state via XState machine
// ═══════════════════════════════════════════════════════════════════════

import { Injectable } from '@nestjs/common'
import { v4 as uuid } from 'uuid'
import type {
  AuditInput,
  AuditResult,
  CreateAuditDto,
  PipelineEvent,
  PipelineState,
} from '@auditfn/types'
import { runAudit } from '@auditfn/core'
import { PipelineMachine } from '@auditfn/core'

interface AuditJob {
  id: string
  machine: PipelineMachine
  result: AuditResult | null
  promise: Promise<AuditResult> | null
}

@Injectable()
export class AuditsService {
  private jobs = new Map<string, AuditJob>()

  create(dto: CreateAuditDto): AuditJob {
    const id = uuid()
    const input: AuditInput = {
      id,
      target: dto.target,
      criteria: dto.criteria,
      requestedAt: new Date().toISOString(),
    }

    const machine = new PipelineMachine()
    machine.setContext({ input, startedAt: new Date().toISOString() })

    const job: AuditJob = {
      id,
      machine,
      result: null,
      promise: null,
    }

    this.jobs.set(id, job)
    return job
  }

  async run(job: AuditJob): Promise<AuditResult> {
    if (job.promise) return job.promise

    const input = job.machine.getContext().input!
    job.machine.send({ type: 'START' })

    job.promise = new Promise<AuditResult>((resolve, reject) => {
      // Run the Effect.ts pipeline (resolves quickly — mock data is synchronous)
      const effect = runAudit(input)
      effect
        .run()
        .then((result) => {
          job.result = result
          job.machine.setContext({
            raw: result.raw,
            cleaned: result.cleaned,
            analysis: result.analysis,
            score: result.certificate.scores,
            certificate: result.certificate,
          })
        })
        .catch((error) => {
          job.machine.send({ type: 'FAIL', error: String(error) })
          reject(error)
          return
        })

      // Drive the state machine step-by-step for real-time visual feedback.
      // Each transition fires after a delay; once we reach certifying, the
      // effect has resolved and we send CERTIFY_DONE to reach 'complete'.
      const steps: Array<{ event: PipelineEvent; delay: number }> = [
        { event: { type: 'SCRAPE_DONE' }, delay: 1200 },
        { event: { type: 'CLEAN_DONE' }, delay: 900 },
        { event: { type: 'ANALYZE_DONE' }, delay: 1100 },
        { event: { type: 'SCORE_DONE' }, delay: 800 },
      ]

      const runSteps = async () => {
        for (const step of steps) {
          await new Promise((r) => setTimeout(r, step.delay))
          if (job.machine.getState() === 'failed') return
          job.machine.send(step.event)
        }
        // Wait for the effect to finish if it hasn't already
        while (job.result === null && job.machine.getState() !== 'failed') {
          await new Promise((r) => setTimeout(r, 100))
        }
        if (job.machine.getState() === 'certifying') {
          job.machine.send({ type: 'CERTIFY_DONE' })
        }
        resolve(job.result!)
      }
      runSteps().catch(() => {})
    })

    return job.promise
  }

  getStatus(id: string): {
    id: string
    state: PipelineState
    progress: number
    activeStage: string
    result: AuditResult | null
    error: string | null
  } | null {
    const job = this.jobs.get(id)
    if (!job) return null

    return {
      id: job.id,
      state: job.machine.getState(),
      progress: job.machine.getProgress(),
      activeStage: job.machine.getActiveStage(),
      result: job.result,
      error: job.machine.getContext().error,
    }
  }

  getMachine(id: string): PipelineMachine | null {
    return this.jobs.get(id)?.machine ?? null
  }

  getAllJobs(): string[] {
    return Array.from(this.jobs.keys())
  }
}
