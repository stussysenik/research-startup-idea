import type { View } from '../App'

interface Props {
  view: View
  onNavigate: (v: View) => void
}

export function Header({ view, onNavigate }: Props) {
  return (
    <header className="sticky top-0 z-50 glass border-b border-ink-800/60">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-7 h-7 rounded-md bg-accent-600 flex items-center justify-center">
            <span className="text-ink-950 font-bold text-xs">∑</span>
          </div>
          <span className="font-semibold text-sm tracking-tight">
            audit<span className="text-accent-500">.fn</span>
          </span>
        </button>

        <nav className="flex items-center gap-1">
          <button
            onClick={() => onNavigate('landing')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              view === 'landing'
                ? 'text-white bg-ink-800'
                : 'text-ink-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => onNavigate('workbench')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              view === 'workbench'
                ? 'text-white bg-ink-800'
                : 'text-ink-400 hover:text-white'
            }`}
          >
            Live Demo
          </button>
        </nav>
      </div>
    </header>
  )
}
