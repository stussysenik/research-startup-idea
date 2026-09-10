import type { AuditResult } from '../lib/types'

interface Props {
  result: AuditResult | null
  running: boolean
}

function VerdictBadge({ verdict }: { verdict: string }) {
  const styles = {
    pass: 'bg-signal-ok/15 text-signal-ok border-signal-ok/30',
    conditional: 'bg-signal-warn/15 text-signal-warn border-signal-warn/30',
    fail: 'bg-signal-err/15 text-signal-err border-signal-err/30',
  }[verdict] ?? 'bg-ink-800 text-ink-300 border-ink-700'

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles}`}>
      {verdict.toUpperCase()}
    </span>
  )
}

function ScoreBar({ label, value, weight }: { label: string; value: number; weight: number }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-ink-300">{label.replace(/_/g, ' ')}</span>
        <span className="font-mono text-ink-400">{value}/100 · w{weight}</span>
      </div>
      <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${
            value >= 75 ? 'bg-signal-ok' : value >= 55 ? 'bg-signal-warn' : 'bg-signal-err'
          }`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

export function ResultsPanel({ result, running }: Props) {
  if (running) {
    return (
      <div className="card h-full min-h-[500px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-accent-500/30 border-t-accent-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-ink-400">Pipeline executing…</p>
          <p className="text-xs text-ink-500 mt-1">Scraping → Cleaning → Analyzing → Scoring → Certifying</p>
        </div>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="card h-full min-h-[500px] flex items-center justify-center">
        <div className="text-center max-w-xs">
          <div className="text-3xl mb-3 opacity-30">∑</div>
          <p className="text-sm text-ink-400 mb-1">No audit yet</p>
          <p className="text-xs text-ink-500">
            Pick a preset or define a custom target, then run the function. Results appear here.
          </p>
        </div>
      </div>
    )
  }

  const { certificate, analysis, raw, input, durationMs } = result

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Certificate header */}
      <div className="card glow-accent">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs text-ink-400 mb-1">Certificate</p>
            <p className="font-mono text-xs text-ink-500">{certificate.inputId}</p>
          </div>
          <VerdictBadge verdict={certificate.verdict} />
        </div>

        <div className="flex items-baseline gap-3 mb-4">
          <span className="text-5xl font-bold text-gradient">{certificate.overallScore}</span>
          <span className="text-sm text-ink-400">/ 100 overall</span>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-ink-900/50 rounded-lg p-2">
            <p className="text-xs text-ink-400">Sources</p>
            <p className="text-sm font-semibold">{raw.length}</p>
          </div>
          <div className="bg-ink-900/50 rounded-lg p-2">
            <p className="text-xs text-ink-400">Records</p>
            <p className="text-sm font-semibold">{raw.reduce((s, r) => s + r.records, 0)}</p>
          </div>
          <div className="bg-ink-900/50 rounded-lg p-2">
            <p className="text-xs text-ink-400">Duration</p>
            <p className="text-sm font-semibold">{durationMs.toFixed(0)}ms</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-ink-400">
          <span className={`w-1.5 h-1.5 rounded-full ${certificate.reproducible ? 'bg-signal-ok' : 'bg-signal-warn'}`} />
          {certificate.reproducible ? 'Reproducible — re-run anytime' : 'Non-reproducible'}
        </div>
      </div>

      {/* Scores */}
      <div className="card">
        <h4 className="font-semibold text-sm mb-4">Dimension Scores</h4>
        {certificate.scores.map((s) => (
          <ScoreBar key={s.dimension} label={s.dimension} value={s.value} weight={s.weight} />
        ))}
      </div>

      {/* Analysis */}
      <div className="card">
        <h4 className="font-semibold text-sm mb-4">Benchmarked Metrics</h4>
        <div className="space-y-2">
          {analysis.map((a) => (
            <div key={a.metric} className="flex items-center justify-between py-2 border-b border-ink-800/50 last:border-0">
              <div>
                <p className="text-xs text-ink-300">{a.metric.replace(/_/g, ' ')}</p>
                <p className="text-xs text-ink-500">
                  benchmark: {a.benchmark.toLocaleString()} {a.unit}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-mono font-medium">
                  {a.value.toLocaleString()} <span className="text-ink-500">{a.unit}</span>
                </p>
                <p className={`text-xs font-mono ${
                  a.delta > 0 ? 'text-signal-ok' : a.delta < -0.5 ? 'text-signal-err' : 'text-ink-400'
                }`}>
                  {a.delta > 0 ? '+' : ''}{a.delta.toFixed(2)}σ {a.trend === 'up' ? '↑' : a.trend === 'down' ? '↓' : '→'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Raw sources */}
      <div className="card">
        <h4 className="font-semibold text-sm mb-4">Data Sources</h4>
        <div className="space-y-2">
          {raw.map((src) => (
            <div key={src.name} className="flex items-center justify-between text-xs py-1.5">
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${
                  src.status === 'ok' ? 'bg-signal-ok' : 'bg-signal-warn'
                }`} />
                <span className="text-ink-300">{src.name}</span>
              </div>
              <div className="flex items-center gap-3 text-ink-500 font-mono">
                <span>{src.records} rec</span>
                <span>{src.latencyMs}ms</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Methodology */}
      <div className="card">
        <h4 className="font-semibold text-sm mb-2">Methodology</h4>
        <p className="text-xs text-ink-400 leading-relaxed">{certificate.methodology}</p>
        <div className="mt-3 p-3 bg-ink-900 rounded-lg font-mono text-xs text-ink-500">
          <p>input: {JSON.stringify(input.target)}</p>
          <p className="mt-1">criteria: {JSON.stringify(input.criteria)}</p>
          <p className="mt-1 text-accent-500">// re-run with identical input → identical output</p>
        </div>
      </div>
    </div>
  )
}
