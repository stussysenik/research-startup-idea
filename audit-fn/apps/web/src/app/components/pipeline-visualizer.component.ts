import { Component, input } from '@angular/core'
import { CommonModule } from '@angular/common'
import type { PipelineState } from '@auditfn/types'

@Component({
  selector: 'app-pipeline-visualizer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-semibold text-sm">Pipeline Execution</h3>
        <span class="text-xs font-mono text-slate-400">
          {{ (progress() * 100).toFixed(0) }}%
        </span>
      </div>

      <!-- Progress bar -->
      <div class="h-1 bg-slate-800 rounded-full mb-5 overflow-hidden">
        <div
          class="h-full bg-gradient-to-r from-sky-600 to-sky-400 rounded-full transition-all duration-500"
          [style.width.%]="progress() * 100"
        ></div>
      </div>

      <!-- Stage pills -->
      <div class="space-y-2">
        @for (stage of stages; track stage.key) {
          <div
            class="flex items-center gap-3 px-3 py-2 rounded-lg transition-all"
            [class.bg-sky-500/10]="getStageState(stage.key) === 'active'"
            [class.border]="getStageState(stage.key) === 'active'"
            [class.border-sky-500/30]="getStageState(stage.key) === 'active'"
            [class.bg-slate-900/50]="getStageState(stage.key) === 'done'"
            [class.opacity-40]="getStageState(stage.key) === 'pending'"
          >
            <span
              class="w-5 h-5 rounded-full flex items-center justify-center text-xs"
              [class.bg-emerald-400/20]="getStageState(stage.key) === 'done'"
              [class.text-emerald-400]="getStageState(stage.key) === 'done'"
              [class.bg-sky-500/20]="getStageState(stage.key) === 'active'"
              [class.text-sky-400]="getStageState(stage.key) === 'active'"
              [class.animate-pulse]="getStageState(stage.key) === 'active'"
              [class.bg-slate-800]="getStageState(stage.key) === 'pending'"
              [class.text-slate-500]="getStageState(stage.key) === 'pending'"
            >
              @if (getStageState(stage.key) === 'done') { ✓ } @else { {{ stage.icon }} }
            </span>
            <span
              class="text-xs font-medium"
              [class.text-white]="getStageState(stage.key) === 'active'"
              [class.text-slate-300]="getStageState(stage.key) !== 'active'"
            >
              {{ stage.label }}
            </span>
            @if (getStageState(stage.key) === 'active') {
              <span class="ml-auto text-xs text-sky-400 font-mono animate-pulse">running</span>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class PipelineVisualizerComponent {
  progress = input.required<number>()
  activeStage = input.required<string>()
  state = input.required<PipelineState>()

  stages = [
    { key: 'scraping', label: 'Scrape', icon: '◉' },
    { key: 'cleaning', label: 'Clean', icon: '◇' },
    { key: 'analyzing', label: 'Analyze', icon: '◈' },
    { key: 'scoring', label: 'Score', icon: '◆' },
    { key: 'certifying', label: 'Certify', icon: '✓' },
  ]

  private order: PipelineState[] = [
    'idle', 'scraping', 'cleaning', 'analyzing', 'scoring', 'certifying', 'complete', 'failed',
  ]

  getStageState(stage: string): 'done' | 'active' | 'pending' {
    const currentIdx = this.order.indexOf(this.state())
    const stageIdx = this.order.indexOf(stage as PipelineState)

    if (this.state() === 'failed') return 'pending'
    if (this.state() === 'complete') return 'done'
    if (stageIdx < currentIdx) return 'done'
    if (stageIdx === currentIdx) return 'active'
    return 'pending'
  }
}
