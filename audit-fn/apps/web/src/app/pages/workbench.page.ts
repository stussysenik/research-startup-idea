import { Component, inject } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { AuditService } from '../services/audit.service'
import { PipelineVisualizerComponent } from '../components/pipeline-visualizer.component'
import { ResultsPanelComponent } from '../components/results-panel.component'
import type { AuditTarget, Criteria } from '@auditfn/types'

@Component({
  selector: 'app-workbench',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PipelineVisualizerComponent,
    ResultsPanelComponent,
  ],
  template: `
    <div class="max-w-6xl mx-auto px-6 py-10">
      <div class="mb-8">
        <h1 class="text-2xl font-semibold mb-2">Audit Workbench</h1>
        <p class="text-sm text-slate-400">
          Define a target, run the function, inspect every step. The pipeline is fully deterministic and reproducible.
        </p>
      </div>

      <!-- Presets -->
      <div class="mb-6">
        <p class="label mb-2">Quick presets</p>
        <div class="flex flex-wrap gap-2">
          @for (p of presets; track p.label) {
            <button
              (click)="runPreset(p)"
              [disabled]="auditService.running()"
              class="px-3 py-1.5 text-xs bg-slate-900/60 border border-slate-800/60 rounded-lg hover:border-slate-700 hover:bg-slate-900/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ p.label }}
            </button>
          }
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left: input + pipeline -->
        <div class="lg:col-span-5 space-y-6">
          <div class="card">
            <h3 class="font-semibold text-sm mb-4">Define Audit Target</h3>

            <!-- Kind selector -->
            <div class="mb-4">
              <label class="label">Input type</label>
              <div class="grid grid-cols-3 gap-1 p-1 bg-slate-900 rounded-lg">
                @for (k of kinds; track k) {
                  <button
                    (click)="kind = k"
                    class="py-1.5 text-xs font-medium rounded-md transition-colors"
                    [class.bg-slate-700]="kind === k"
                    [class.text-white]="kind === k"
                    [class.text-slate-400]="kind !== k"
                  >
                    {{ k | titlecase }}
                  </button>
                }
              </div>
            </div>

            <!-- Dynamic fields -->
            @if (kind === 'ingredient') {
              <div class="space-y-3 mb-4">
                <div>
                  <label class="label">Ingredient name</label>
                  <input class="input-field" [(ngModel)]="name" placeholder="e.g. Passionfruit" />
                </div>
                <div>
                  <label class="label">Region</label>
                  <input class="input-field" [(ngModel)]="region" placeholder="e.g. Prague" />
                </div>
              </div>
            }

            @if (kind === 'commodity') {
              <div class="space-y-3 mb-4">
                <div>
                  <label class="label">Commodity</label>
                  <input class="input-field" [(ngModel)]="name" placeholder="e.g. Ethyl Acetate 99.5%" />
                </div>
                <div>
                  <label class="label">Market</label>
                  <input class="input-field" [(ngModel)]="market" placeholder="e.g. Germany" />
                </div>
              </div>
            }

            @if (kind === 'domain') {
              <div class="mb-4">
                <label class="label">Domain URL</label>
                <input class="input-field" [(ngModel)]="url" placeholder="https://example.com" />
              </div>
            }

            <!-- Criteria -->
            <div class="border-t border-slate-800 pt-4 mb-4">
              <p class="label mb-3">Criteria</p>
              @if (kind === 'ingredient') {
                <div class="mb-3">
                  <div class="flex justify-between text-xs mb-1">
                    <span class="text-slate-400">Min Brix</span>
                    <span class="text-slate-300 font-mono">{{ minBrix }}°</span>
                  </div>
                  <input type="range" min="0" max="25" step="1" [(ngModel)]="minBrix" class="w-full accent-sky-500" />
                </div>
              }
              <div class="mb-3">
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-slate-400">Max volatility</span>
                  <span class="text-slate-300 font-mono">{{ (maxVol * 100).toFixed(0) }}%</span>
                </div>
                <input type="range" min="0.1" max="0.8" step="0.05" [(ngModel)]="maxVol" class="w-full accent-sky-500" />
              </div>
              <div>
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-slate-400">Data sources</span>
                  <span class="text-slate-300 font-mono">{{ sources }}</span>
                </div>
                <input type="range" min="2" max="6" step="1" [(ngModel)]="sources" class="w-full accent-sky-500" />
              </div>
            </div>

            <button
              (click)="runCustom()"
              [disabled]="auditService.running()"
              class="btn-primary w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (auditService.running()) {
                <span class="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Running pipeline…
 } @else {
                Run Audit Function
                <span class="text-sky-200">→</span>
              }
            </button>
          </div>

          <app-pipeline-visualizer
            [progress]="auditService.progress()"
            [activeStage]="auditService.activeStage()"
            [state]="auditService.state()"
          />
        </div>

        <!-- Right: results -->
        <div class="lg:col-span-7">
          <app-results-panel
            [result]="auditService.result()"
            [running]="auditService.running()"
          />
        </div>
      </div>
    </div>
  `,
})
export class WorkbenchPage {
  auditService = inject(AuditService)

  kinds = ['ingredient', 'commodity', 'domain'] as const
  kind: (typeof this.kinds)[number] = 'ingredient'

  name = 'Mango'
  region = 'Prague'
  market = 'EU'
  url = 'https://example.com'

  minBrix = 12
  maxVol = 0.4
  sources = 5

  presets = [
    { label: 'Passionfruit · Prague', target: { kind: 'ingredient', name: 'Passionfruit', region: 'Prague' }, criteria: { minBrix: 14, maxVolatility: 0.4, sources: 5 } },
    { label: 'Vanilla · EU Import', target: { kind: 'ingredient', name: 'Vanilla', region: 'EU' }, criteria: { maxVolatility: 0.6, sources: 4 } },
    { label: 'Dragonfruit · Berlin', target: { kind: 'ingredient', name: 'Dragonfruit', region: 'Berlin' }, criteria: { minBrix: 12, maxVolatility: 0.5, sources: 4 } },
    { label: 'Specialty Chemical · DE', target: { kind: 'commodity', name: 'Ethyl Acetate 99.5%', market: 'Germany' }, criteria: { minPurity: 99.5, maxVolatility: 0.3, sources: 5 } },
  ]

  runPreset(p: (typeof this.presets)[number]): void {
    this.auditService.runAudit(p.target as AuditTarget, p.criteria as Criteria)
  }

  runCustom(): void {
    let target: AuditTarget
    if (this.kind === 'ingredient') target = { kind: this.kind, name: this.name, region: this.region }
    else if (this.kind === 'commodity') target = { kind: this.kind, name: this.name, market: this.market }
    else target = { kind: this.kind, url: this.url }

    const criteria: Criteria = {
      sources: this.sources,
      maxVolatility: this.maxVol,
    }
    if (this.kind === 'ingredient') criteria.minBrix = this.minBrix
    if (this.kind === 'commodity') criteria.minPurity = 99.5

    this.auditService.runAudit(target, criteria)
  }
}
