import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="max-w-6xl mx-auto px-6">
      <!-- Hero -->
      <section class="pt-20 pb-24 text-center">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/60 border border-slate-800/60 text-xs text-slate-400 mb-8">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          Demo mode — no API keys required
        </div>

        <h1 class="text-5xl md:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
          Not a black box.<br />
          <span class="bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-sky-600">
            A function you can audit.
          </span>
        </h1>

        <p class="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Verifiable computation for critical supply inputs. Feed it any target —
          ingredient, commodity, domain — and get a deterministic, reproducible certificate
          backed by real data. No trust required. Just proof.
        </p>

        <div class="flex items-center justify-center gap-3">
          <a routerLink="/workbench" class="btn-primary">
            Try the Live Demo
            <span class="text-sky-200">→</span>
          </a>
        </div>
      </section>

      <!-- How it works -->
      <section class="pb-20">
        <div class="text-center mb-12">
          <h2 class="text-2xl font-semibold mb-3">The pipeline is the product</h2>
          <p class="text-slate-400 text-sm max-w-lg mx-auto">
            Every step is typed, deterministic, and inspectable. The state machine IS the audit trail.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          @for (step of steps; track step.n) {
            <div class="card hover:border-slate-700 transition-colors">
              <span class="text-xs font-mono text-sky-400 mb-3 block">{{ step.n }}</span>
              <h3 class="font-semibold text-sm mb-2">{{ step.title }}</h3>
              <p class="text-xs text-slate-400 leading-relaxed">{{ step.desc }}</p>
            </div>
          }
        </div>
      </section>

      <!-- Use cases -->
      <section class="pb-20">
        <div class="text-center mb-12">
          <h2 class="text-2xl font-semibold mb-3">Works on anything critical</h2>
          <p class="text-slate-400 text-sm max-w-lg mx-auto">
            Same function, different inputs. If it's a critical input with volatile supply, this applies.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          @for (uc of useCases; track uc.title) {
            <a routerLink="/workbench" class="card hover:border-slate-700 transition-colors group cursor-pointer">
              <div class="flex items-start justify-between mb-4">
                <h3 class="font-semibold">{{ uc.title }}</h3>
                <span class="text-xs font-mono text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">
                  {{ uc.metric }}
                </span>
              </div>
              <p class="text-xs font-mono text-slate-500 mb-2">{{ uc.example }}</p>
              <p class="text-xs text-slate-400 leading-relaxed">{{ uc.desc }}</p>
              <div class="mt-4 text-xs text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity">
                Run audit →
              </div>
            </a>
          }
        </div>
      </section>

      <!-- CTA -->
      <section class="pb-24 text-center">
        <div class="card max-w-xl mx-auto" style="box-shadow: 0 0 40px -8px rgba(14, 165, 233, 0.3);">
          <h2 class="text-xl font-semibold mb-2">See it run</h2>
          <p class="text-sm text-slate-400 mb-6">
            No signup. No API keys. Pick a target, watch the pipeline execute, get a certificate.
          </p>
          <a routerLink="/workbench" class="btn-primary">
            Open the Workbench
            <span class="text-sky-200">→</span>
          </a>
        </div>
      </section>
    </div>
  `,
})
export class LandingPage {
  steps = [
    { n: '01', title: 'Define Input', desc: 'Any target — ingredient, commodity, domain. The function accepts a typed contract.' },
    { n: '02', title: 'Scrape & Clean', desc: 'Deterministic data pull from configured sources. Every record traceable.' },
    { n: '03', title: 'Analyze & Score', desc: 'Benchmarked metrics against your criteria. Transparent methodology.' },
    { n: '04', title: 'Certify Output', desc: 'A signed, reproducible certificate. Buyer can re-run and verify.' },
  ]

  useCases = [
    { title: 'Ingredient Supply', example: 'Passionfruit — Prague', desc: 'Verify sweetness consistency, price volatility, and supplier redundancy.', metric: '€22/kg' },
    { title: 'Commodity Markets', example: 'Vanilla — EU Import', desc: 'Track purity variance, origin concentration, and spot price swings.', metric: '±52%' },
    { title: 'Domain Intelligence', example: 'competitor-site.com', desc: 'Surface pricing, positioning, and market presence signals.', metric: '7 sources' },
  ]
}
