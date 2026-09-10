import { Component } from '@angular/core'
import { RouterOutlet } from '@angular/router'
import { HeaderComponent } from './components/header.component'

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-950 text-slate-100 antialiased">
      <app-header />
      <main class="flex-1">
        <router-outlet />
      </main>
      <footer class="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        audit.fn — verifiable functions for critical inputs · demo mode
      </footer>
    </div>
  `,
})
export class AppComponent {}
