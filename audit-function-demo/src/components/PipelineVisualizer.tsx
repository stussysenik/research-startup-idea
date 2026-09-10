import type { PipelineMachine } from '../lib/machine'

interface Props {
  machine: PipelineMachine
  progress: number
  activeStage: string
}

const STAGES = [
  { key: 'scraping',   label: 'Scrape',    icon: '◉' },
  { key: 'cleaning',   label: 'Clean',     icon: '◇' },
  { key: 'analyzing',  label: 'Analyze',   icon: '◈' },
  { key: 'scoring',    label: 'Score',     icon: '◆' },
  { key: 'certifying', label: 'Certify',   icon: '✓' },
]

function getStageState(stage: string, machine: PipelineMachine): 'done' | 'active' | 'pending' {
  const state = machine.getState()
  const order = ['idle', 'scraping', 'cleaning', 'analyzing', 'scoring', 'certifying', 'complete', 'failed']
  const currentIdx = order.indexOf(state)
  const stageIdx = order.indexOf(stage)

  if (state === 'failed') return 'pending'
  if (state === 'complete') return 'done'
  if (stageIdx < currentIdx) return 'done'
  if (stageIdx === currentIdx) return 'active'
  return 'pending'
}

export function PipelineVisualizer({ machine, progress, activeStage }: Props) {
  const history = machine.getHistory()

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm">Pipeline Execution</h3>
        <span className="text-xs font-mono text-ink-400">
          {Math.round(progress * 100)}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-ink-800 rounded-full mb-5 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-accent-600 to-accent-400 rounded-full transition-all duration-500"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Stage pills */}
      <div className="space-y-2 mb-5">
        {STAGES.map((stage) => {
          const state = getStageState(stage.key, machine)
          return (
            <div
              key={stage.key}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                state === 'active'
                  ? 'bg-accent-600/10 border border-accent-500/30'
                  : state === 'done'
                  ? 'bg-ink-900/50'
                  : 'opacity-40'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                  state === 'done'
                    ? 'bg-signal-ok/20 text-signal-ok'
                    : state === 'active'
                    ? 'bg-accent-600/20 text-accent-400 animate-pulse'
                    : 'bg-ink-800 text-ink-500'
                }`}
              >
                {state === 'done' ? '✓' : stage.icon}
              </span>
              <span className={`text-xs font-medium ${
                state === 'active' ? 'text-white' : 'text-ink-300'
              }`}>
                {stage.label}
              </span>
              {state === 'active' && (
                <span className="ml-auto text-xs text-accent-400 font-mono animate-pulse">
                  running
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* State machine history */}
      <div className="border-t border-ink-800 pt-4">
        <p className="label mb-2">Transition log</p>
        <div className="max-h-32 overflow-y-auto space-y-1 font-mono text-xs">
          {history.length === 0 ? (
            <p className="text-ink-500 italic">No transitions yet. Run an audit.</p>
          ) : (
            history.map((h, i) => (
              <div key={i} className="flex items-center gap-2 text-ink-400">
                <span className="text-ink-600 w-12">{h.from}</span>
                <span className="text-accent-500">→</span>
                <span className="text-ink-200 w-16">{h.event}</span>
                <span className="text-accent-500">→</span>
                <span className="text-signal-ok">{h.to}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
