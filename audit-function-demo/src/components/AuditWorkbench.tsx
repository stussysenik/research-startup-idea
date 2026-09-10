import { useState, useCallback, useRef, useEffect } from 'react'
import { PipelineMachine } from '../lib/machine'
import { runMockAudit, getTargetLabel } from '../lib/mockData'
import type { AuditInput, AuditTarget, Criteria } from '../lib/types'
import { PipelineVisualizer } from './PipelineVisualizer'
import { TargetForm } from './TargetForm'
import { ResultsPanel } from './ResultsPanel'

const PRESETS: Array<{ label: string; target: AuditTarget; criteria: Criteria }> = [
  {
    label: 'Passionfruit · Prague',
    target: { kind: 'ingredient', name: 'Passionfruit', region: 'Prague' },
    criteria: { minBrix: 14, maxVolatility: 0.4, sources: 5 },
  },
  {
    label: 'Vanilla · EU Import',
    target: { kind: 'ingredient', name: 'Vanilla', region: 'EU' },
    criteria: { minBrix: 0, maxVolatility: 0.6, sources: 4 },
  },
  {
    label: 'Dragonfruit · Berlin',
    target: { kind: 'ingredient', name: 'Dragonfruit', region: 'Berlin' },
    criteria: { minBrix: 12, maxVolatility: 0.5, sources: 4 },
  },
  {
    label: 'Specialty Chemical · DE',
    target: { kind: 'commodity', name: 'Ethyl Acetate 99.5%', market: 'Germany' },
    criteria: { minPurity: 99.5, maxVolatility: 0.3, sources: 5 },
  },
]

export function AuditWorkbench() {
  const machineRef = useRef(new PipelineMachine())
  const [machine, setMachine] = useState(machineRef.current)
  const [progress, setProgress] = useState(0)
  const [activeStage, setActiveStage] = useState('Idle')
  const [result, setResult] = useState<ReturnType<typeof runMockAudit> | null>(null)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    const unsub = machine.onTransition((state, ctx) => {
      setProgress(machine.getProgress())
      setActiveStage(machine.getActiveStage())
      if (state === 'complete' && ctx.certificate) {
        setResult(runMockAudit(ctx.input!))
        setRunning(false)
      }
      if (state === 'failed') {
        setRunning(false)
      }
    })
    return unsub
  }, [machine])

  const runAudit = useCallback(async (input: AuditInput) => {
    setResult(null)
    setRunning(true)
    machine.reset()
    machine.setContext({ input, startedAt: Date.now() })

    // Simulate the pipeline executing step by step
    const steps: Array<{ event: any; delay: number }> = [
      { event: { type: 'START' }, delay: 400 },
      { event: { type: 'SCRAPE_DONE' }, delay: 1200 },
      { event: { type: 'CLEAN_DONE' }, delay: 800 },
      { event: { type: 'ANALYZE_DONE' }, delay: 1000 },
      { event: { type: 'SCORE_DONE' }, delay: 700 },
      { event: { type: 'CERTIFY_DONE' }, delay: 600 },
    ]

    for (const step of steps) {
      await new Promise((r) => setTimeout(r, step.delay))
      machine.send(step.event)
    }
  }, [machine])

  const handlePreset = (preset: typeof PRESETS[number]) => {
    const input: AuditInput = {
      id: `audit-${Date.now()}`,
      target: preset.target,
      criteria: preset.criteria,
      requestedAt: Date.now(),
    }
    runAudit(input)
  }

  const handleCustom = (target: AuditTarget, criteria: Criteria) => {
    const input: AuditInput = {
      id: `audit-${Date.now()}`,
      target,
      criteria,
      requestedAt: Date.now(),
    }
    runAudit(input)
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-2">Audit Workbench</h1>
        <p className="text-sm text-ink-400">
          Define a target, run the function, inspect every step. The pipeline is fully deterministic and reproducible.
        </p>
      </div>

      {/* Presets */}
      <div className="mb-6">
        <p className="label mb-2">Quick presets</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => handlePreset(p)}
              disabled={running}
              className="px-3 py-1.5 text-xs glass rounded-lg glass-hover disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: input + pipeline */}
        <div className="lg:col-span-5 space-y-6">
          <TargetForm onSubmit={handleCustom} disabled={running} />
          <PipelineVisualizer
            machine={machine}
            progress={progress}
            activeStage={activeStage}
          />
        </div>

        {/* Right: results */}
        <div className="lg:col-span-7">
          <ResultsPanel result={result} running={running} />
        </div>
      </div>
    </div>
  )
}
