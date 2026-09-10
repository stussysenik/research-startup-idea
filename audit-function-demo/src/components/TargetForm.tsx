import { useState } from 'react'
import type { AuditTarget, Criteria } from '../lib/types'

interface Props {
  onSubmit: (target: AuditTarget, criteria: Criteria) => void
  disabled: boolean
}

type Kind = AuditTarget['kind']

export function TargetForm({ onSubmit, disabled }: Props) {
  const [kind, setKind] = useState<Kind>('ingredient')
  const [name, setName] = useState('Mango')
  const [region, setRegion] = useState('Prague')
  const [market, setMarket] = useState('EU')
  const [url, setUrl] = useState('https://example.com')
  const [minBrix, setMinBrix] = useState(12)
  const [maxVol, setMaxVol] = useState(0.4)
  const [sources, setSources] = useState(5)

  const handleSubmit = () => {
    let target: AuditTarget
    if (kind === 'ingredient') target = { kind, name, region }
    else if (kind === 'commodity') target = { kind, name, market }
    else target = { kind, url }

    onSubmit(target, {
      minBrix: kind === 'ingredient' ? minBrix : undefined,
      maxVolatility: maxVol,
      sources,
    })
  }

  return (
    <div className="card">
      <h3 className="font-semibold text-sm mb-4">Define Audit Target</h3>

      {/* Kind selector */}
      <div className="mb-4">
        <label className="label">Input type</label>
        <div className="grid grid-cols-3 gap-1 p-1 bg-ink-900 rounded-lg">
          {(['ingredient', 'commodity', 'domain'] as Kind[]).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                kind === k
                  ? 'bg-ink-700 text-white'
                  : 'text-ink-400 hover:text-white'
              }`}
            >
              {k.charAt(0).toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic fields */}
      {kind === 'ingredient' && (
        <div className="space-y-3 mb-4">
          <div>
            <label className="label">Ingredient name</label>
            <input
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Passionfruit"
            />
          </div>
          <div>
            <label className="label">Region</label>
            <input
              className="input-field"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder="e.g. Prague"
            />
          </div>
        </div>
      )}

      {kind === 'commodity' && (
        <div className="space-y-3 mb-4">
          <div>
            <label className="label">Commodity</label>
            <input
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ethyl Acetate 99.5%"
            />
          </div>
          <div>
            <label className="label">Market</label>
            <input
              className="input-field"
              value={market}
              onChange={(e) => setMarket(e.target.value)}
              placeholder="e.g. Germany"
            />
          </div>
        </div>
      )}

      {kind === 'domain' && (
        <div className="mb-4">
          <label className="label">Domain URL</label>
          <input
            className="input-field"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
          />
        </div>
      )}

      {/* Criteria */}
      <div className="border-t border-ink-800 pt-4 mb-4">
        <p className="label mb-3">Criteria</p>
        <div className="space-y-3">
          {kind === 'ingredient' && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-ink-400">Min Brix</span>
                <span className="text-ink-300 font-mono">{minBrix}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                step="1"
                value={minBrix}
                onChange={(e) => setMinBrix(Number(e.target.value))}
                className="w-full accent-accent-500"
              />
            </div>
          )}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-ink-400">Max volatility</span>
              <span className="text-ink-300 font-mono">{(maxVol * 100).toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.8"
              step="0.05"
              value={maxVol}
              onChange={(e) => setMaxVol(Number(e.target.value))}
              className="w-full accent-accent-500"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-ink-400">Data sources</span>
              <span className="text-ink-300 font-mono">{sources}</span>
            </div>
            <input
              type="range"
              min="2"
              max="6"
              step="1"
              value={sources}
              onChange={(e) => setSources(Number(e.target.value))}
              className="w-full accent-accent-500"
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={disabled}
        className="btn-primary w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {disabled ? (
          <>
            <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Running pipeline…
          </>
        ) : (
          <>
            Run Audit Function
            <span className="text-accent-200">→</span>
          </>
        )}
      </button>
    </div>
  )
}
