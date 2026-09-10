import { useState } from 'react'
import { Landing } from './components/Landing'
import { AuditWorkbench } from './components/AuditWorkbench'
import { Header } from './components/Header'

export type View = 'landing' | 'workbench'

export default function App() {
  const [view, setView] = useState<View>('landing')

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        view={view}
        onNavigate={setView}
      />
      <main className="flex-1">
        {view === 'landing' && <Landing onStart={() => setView('workbench')} />}
        {view === 'workbench' && <AuditWorkbench />}
      </main>
      <footer className="border-t border-ink-800 py-6 text-center text-xs text-ink-500">
        <p>audit.fn — verifiable functions for critical inputs · demo mode (no API keys)</p>
      </footer>
    </div>
  )
}
