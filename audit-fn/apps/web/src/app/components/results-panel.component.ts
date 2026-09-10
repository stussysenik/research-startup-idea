import { Component, input } from '@angular/core'
import { CommonModule } from '@angular/common'
import type { AuditResult, Certificate, Analysis, RawSource, Score } from '@auditfn/types'

@Component({
  selector: 'app-results-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (running()) {
      <div class="card h-full min-h-[500px] flex items-center justify-center">
        <div class="text-center">
          <div class="w-12 h-12 border-2 border-sky-500/30 border-t-sky-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p class="text-sm text-slate-400">Pipeline executing…</p>
          <p class="text-xs text-slate-500 mt-1">Scraping → Cleaning → Analyzing → Scoring → Certifying</p>
        </div>
      </div>
    } @else if (!result()) {
      <div class="card h-full min-h-[500px] flex items-center justify-center">
        <div class="text-center max-w-xs">
          <div class="text-3xl mb-3 opacity-30">∑</div>
          <p class="text-sm text-slate-400 mb-1">No audit yet</p>
          <p class="text-xs text-slate-500">
            Pick a preset or define a custom target, then run the function.
          </p>
        </div>
      </div>
    } @else {
      <div class="space-y-4">
        <!-- Certificate header -->
        <div class="card" style="box-shadow: 0 0 40px -8px rgba(14, 165, 233, 0.3);">
          <div class="flex items-start justify-between mb-4">
            <div>
              <p class="text-xs text-slate-400 mb-1">Certificate</p>
              <p class="font-mono text-xs text-slate-500">{{ result()!.certificate.inputId }}</p>
            </div>
            <span
              class="px-3 py-1 rounded-full text-xs font-semibold border"
              [class.bg-emerald-400/15]="result()!.certificate.verdict === 'pass'"
              [class.text-emerald-400]="result()!.certificate.verdict === 'pass'"
              [class.border-emerald-400/30]="result()!.certificate.verdict === 'pass'"
              [class.bg-amber-400/15]="result()!.certificate.verdict === 'conditional'"
              [class.text-amber-400]="result()!.certificate.verdict === 'conditional'"
              [class.border-amber-400/30]="result()!.certificate.verdict === 'conditional'"
              [class.bg-red-400/15]="result()!.certificate.verdict === 'fail'"
              [class.text-red-400]="result()!.certificate.verdict === 'fail'"
              [class.border-red-400/30]="result()!.certificate.verdict === 'fail'"
            >
              {{ result()!.certificate.verdict.toUpperCase() }}
            </span>
          </div>

          <div class="flex items-baseline gap-3 mb-4">
            <span class="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-sky-600">
              {{ result()!.certificate.overallScore }}
            </span>
            <span class="text-sm text-slate-400">/ 100 overall</span>
          </div>

          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="bg-slate-900/50 rounded-lg p-2">
              <p class="text-xs text-slate-400">Sources</p>
              <p class="text-sm font-semibold">{{ result()!.raw.length }}</p>
            </div>
            <div class="bg-slate-900/50 rounded-lg p-2">
              <p class="text-xs text-slate-400">Records</p>
              <p class="text-sm font-semibold">{{ totalRecords() }}</p>
            </div>
            <div class="bg-slate-900/50 rounded-lg p-2">
              <p class="text-xs text-slate-400">Duration</p>
              <p class="text-sm font-semibold">{{ result()!.durationMs.toFixed(0) }}ms</p>
            </div>
          </div>

          <div class="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <span
              class="w-1.5 h-1.5 rounded-full"
              [class.bg-emerald-400]="result()!.certificate.reproducible"
              [class.bg-amber-400]="!result()!.certificate.reproducible"
            ></span>
            {{ result()!.certificate.reproducible ? 'Reproducible — re-run anytime' : 'Non-reproducible' }}
          </div>
        </div>

        <!-- Scores -->
        <div class="card">
          <h4 class="font-semibold text-sm mb-4">Dimension Scores</h4>
          @for (s of result()!.certificate.scores; track s.dimension) {
            <div class="mb-3">
              <div class="flex justify-between text-xs mb-1">
                <span class="text-slate-300">{{ s.dimension.replace(/_/g, ' ') }}</span>
                <span class="font-mono text-slate-400">{{ s.value }}/100 · w{{ s.weight }}</span>
              </div>
              <div class="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-700"
                  [class.bg-emerald-400]="s.value >= 75"
                  [class.bg-amber-400]="s.value >= 55 && s.value < 75"
                  [class.bg-red-400]="s.value < 55"
                  [style.width.%]="s.value"
                ></div>
              </div>
            </div>
          }
        </div>

        <!-- Analysis -->
        <div class="card">
          <h4 class="font-semibold text-sm mb-4">Benchmarked Metrics</h4>
          @for (a of result()!.analysis; track a.metric) {
            <div class="flex items-center justify-between py-2 border-b border-slate-800/50 last:border-0">
              <div>
                <p class="text-xs text-slate-300">{{ a.metric.replace(/_/g, ' ') }}</p>
                <p class="text-xs text-slate-500">benchmark: {{ a.benchmark.toLocaleString() }} {{ a.unit }}</p>
              </div>
              <div class="text-right">
                <p class="text-sm font-mono font-medium">
                  {{ a.value.toLocaleString() }} <span class="text-slate-500">{{ a.unit }}</span>
                </p>
                <p
                  class="text-xs font-mono"
                  [class.text-emerald-400]="a.delta > 0"
                  [class.text-red-400]="a.delta < -0.5"
                  [class.text-slate-400]="a.delta <= 0 && a.delta >= -0.5"
                >
                  {{ a.delta > 0 ? '+' : '' }}{{ a.delta.toFixed(2) }}σ
                  {{ a.trend === 'up' ? '↑' : a.trend === 'down' ? '↓' : '→' }}
                </p>
              </div>
            </div>
          }
        </div>

        <!-- Raw sources -->
        <div class="card">
          <h4 class="font-semibold text-sm mb-4">Data Sources</h4>
          @for (src of result()!.raw; track src.name) {
            <div class="flex items-center justify-between text-xs py-1.5">
              <div class="flex items-center gap-2">
                <span
                  class="w-1.5 h-1.5 rounded-full"
                  [class.bg-emerald-400]="src.status === 'ok'"
                  [class.bg-amber-400]="src.status !== 'ok'"
                ></span>
                <span class="text-slate-300">{{ src.name }}</span>
              </div>
              <div class="flex items-center gap-3 text-slate-500 font-mono">
                <span>{{ src.records }} rec</span>
                <span>{{ src.latencyMs }}ms</span>
              </div>
            </div>
          }
        </div>

        <!-- Methodology -->
        <div class="card">
          <h4 class="font-semibold text-sm mb-2">Methodology</h4>
          <p class="text-xs text-slate-400 leading-relaxed">{{ result()!.certificate.methodology }}</p>
          <div class="mt-3 p-3 bg-slate-900 rounded-lg font-mono text-xs text-slate-500">
            <p>input: {{ result()!.input.target | json }}</p>
            <p class="mt-1">criteria: {{ result()!.input.criteria | json }}</p>
            <p class="mt-1 text-sky-400">// re-run with identical input → identical output</p>
          </div>
        </div>
      </div>
    }
  `,
})
export class ResultsPanelComponent {
  result = input<AuditResult | null>(null)
  running = input(false)

  totalRecords(): number {
    return this.result()?.raw.reduce((s, r) => s + r.records, 0) ?? 0
  }
}
