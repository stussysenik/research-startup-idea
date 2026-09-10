interface Props {
  onStart: () => void
}

const USE_CASES = [
  {
    title: 'Ingredient Supply',
    example: 'Passionfruit — Prague',
    desc: 'Verify sweetness consistency, price volatility, and supplier redundancy for premium bar programs.',
    metric: '€22/kg',
  },
  {
    title: 'Commodity Markets',
    example: 'Vanilla — EU Import',
    desc: 'Track purity variance, origin concentration, and spot price swings across customs records.',
    metric: '±52%',
  },
  {
    title: 'Domain Intelligence',
    example: 'competitor-site.com',
    desc: 'Surface pricing, positioning, and market presence signals from public data sources.',
    metric: '7 sources',
  },
]

const STEPS = [
  { n: '01', title: 'Define Input', desc: 'Any target — ingredient, commodity, domain. The function accepts a typed contract.' },
  { n: '02', title: 'Scrape & Clean', desc: 'Deterministic data pull from configured sources. Every record traceable.' },
  { n: '03', title: 'Analyze & Score', desc: 'Benchmarked metrics against your criteria. Transparent methodology.' },
  { n: '04', title: 'Certify Output', desc: 'A signed, reproducible certificate. Buyer can re-run and verify.' },
]

export function Landing({ onStart }: Props) {
  return (
    <div className="max-w-6xl mx-auto px-6">
      {/* Hero */}
      <section className="pt-20 pb-24 text-center animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-ink-400 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-signal-ok animate-pulse" />
          Demo mode — no API keys required
        </div>

        <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
          Not a black box.
          <br />
          <span className="text-gradient">A function you can audit.</span>
        </h1>

        <p className="text-lg text-ink-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Verifiable computation for critical supply inputs. Feed it any target —
          ingredient, commodity, domain — and get a deterministic, reproducible certificate
          backed by real data. No trust required. Just proof.
        </p>

        <div className="flex items-center justify-center gap-3">
          <button onClick={onStart} className="btn-primary glow-accent">
            Try the Live Demo
            <span className="text-accent-200">→</span>
          </button>
          <a href="#how" className="btn-ghost">How it works</a>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-semibold mb-3">The pipeline is the product</h2>
          <p className="text-ink-400 text-sm max-w-lg mx-auto">
            Every step is typed, deterministic, and inspectable. The state machine IS the audit trail.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {STEPS.map((step) => (
            <div key={step.n} className="card glass-hover">
              <span className="text-xs font-mono text-accent-500 mb-3 block">{step.n}</span>
              <h3 className="font-semibold text-sm mb-2">{step.title}</h3>
              <p className="text-xs text-ink-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-semibold mb-3">Works on anything critical</h2>
          <p className="text-ink-400 text-sm max-w-lg mx-auto">
            Same function, different inputs. If it's a critical input with volatile supply, this applies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {USE_CASES.map((uc) => (
            <div key={uc.title} className="card glass-hover group cursor-pointer" onClick={onStart}>
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-semibold">{uc.title}</h3>
                <span className="text-xs font-mono text-accent-400 bg-accent-600/10 px-2 py-0.5 rounded">
                  {uc.metric}
                </span>
              </div>
              <p className="text-xs font-mono text-ink-500 mb-2">{uc.example}</p>
              <p className="text-xs text-ink-400 leading-relaxed">{uc.desc}</p>
              <div className="mt-4 text-xs text-accent-500 opacity-0 group-hover:opacity-100 transition-opacity">
                Run audit →
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24 text-center">
        <div className="card max-w-xl mx-auto glow-accent">
          <h2 className="text-xl font-semibold mb-2">See it run</h2>
          <p className="text-sm text-ink-400 mb-6">
            No signup. No API keys. Pick a target, watch the pipeline execute, get a certificate.
          </p>
          <button onClick={onStart} className="btn-primary">
            Open the Workbench
            <span className="text-accent-200">→</span>
          </button>
        </div>
      </section>
    </div>
  )
}
