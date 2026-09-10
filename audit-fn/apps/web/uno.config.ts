import { defineConfig, presetUno, presetTypography } from 'unocss'

export default defineConfig({
  presets: [presetUno(), presetTypography()],
  shortcuts: {
    'btn-primary':
      'px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-medium rounded-lg transition-all text-sm',
    'btn-ghost':
      'px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all text-sm',
    'input-field':
      'w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 transition-all text-sm',
    'card': 'bg-slate-900/60 backdrop-blur-xl border border-slate-800/60 rounded-xl p-5',
    'label': 'block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5',
  },
  theme: {
    colors: {
      accent: {
        400: '#7dd3fc',
        500: '#38bdf8',
        600: '#0ea5e9',
      },
      signal: {
        ok: '#34d399',
        warn: '#fbbf24',
        err: '#f87171',
      },
    },
  },
})
