import { Component } from '@angular/core'
import { RouterLink } from '@angular/router'

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="sticky top-0 z-50 bg-slate-900/60 backdrop-blur-xl border-b border-slate-800/60">
      <div class="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <a routerLink="/" class="flex items-center gap-2.5 group">
          <div class="w-7 h-7 rounded-md bg-sky-500 flex items-center justify-center">
            <span class="text-slate-950 font-bold text-xs">∑</span>
          </div>
          <span class="font-semibold text-sm tracking-tight">
            audit<span class="text-sky-400">.fn</span>
          </span>
        </a>

        <nav class="flex items-center gap-1">
          <a
            routerLink="/"
            routerLinkActive="text-white bg-slate-800"
            [routerLinkActiveOptions]="{ exact: true }"
            class="px-3 py-1.5 rounded-md text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Overview
          </a>
          <a
            routerLink="/workbench"
            routerLinkActive="text-white bg-slate-800"
            class="px-3 py-1.5 rounded-md text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            Live Demo
          </a>
        </nav>
      </div>
    </header>
  `,
})
export class HeaderComponent {}
