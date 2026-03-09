// src/App.jsx
import { useState } from 'react'
import MarketAnalyzer from './pages/MarketAnalyzer'
import PropertyListBuilder from './pages/PropertyListBuilder'
import ARVEngine from './pages/ARVEngine'

const C = { gold: '#C9A84C', dim: '#1A1D22', bg: '#0A0C0F', panel: '#0D1017', border: '#1E2229', muted: '#555', text: '#E8E2D6' }

const TOOLS = [
  { id: 'market', tag: 'TOOL 1', label: 'Market Analyzer', icon: '◈', component: MarketAnalyzer },
  { id: 'leads', tag: 'TOOL 2', label: 'Property List Builder', icon: '◉', component: PropertyListBuilder },
  { id: 'arv', tag: 'TOOL 3', label: 'ARV Pricing Engine', icon: '◆', component: ARVEngine },
]

export default function App() {
  const [tool, setTool] = useState('market')
  const Active = TOOLS.find(t => t.id === tool)?.component

  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.text, fontFamily: "'Georgia', serif" }}>
      {/* Header */}
      <div style={{ borderBottom: `1px solid ${C.border}`, padding: '18px 32px', background: C.panel, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '9px', letterSpacing: '4px', color: C.gold, fontFamily: 'monospace', marginBottom: '4px' }}>WHOLESALE AI OS · PHASE 01</div>
          <div style={{ fontSize: '19px', fontWeight: 'normal' }}>Intelligence & Market Setup</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '8px', letterSpacing: '3px', color: C.muted, fontFamily: 'monospace', marginBottom: '3px' }}>TIMELINE</div>
          <div style={{ fontSize: '12px', color: C.gold, fontFamily: 'monospace' }}>DAYS 1–6</div>
        </div>
      </div>

      {/* Tool Tabs */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${C.border}`, background: C.panel, padding: '0 32px' }}>
        {TOOLS.map(t => (
          <button key={t.id} onClick={() => setTool(t.id)} style={{
            padding: '14px 22px', background: 'transparent', border: 'none',
            borderBottom: tool === t.id ? `2px solid ${C.gold}` : '2px solid transparent',
            color: tool === t.id ? C.text : C.muted, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <span style={{ color: tool === t.id ? C.gold : C.muted, fontSize: '13px' }}>{t.icon}</span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '8px', color: tool === t.id ? C.gold : '#333', letterSpacing: '3px', fontFamily: 'monospace', marginBottom: '2px' }}>{t.tag}</div>
              <div style={{ fontSize: '11px', fontFamily: 'monospace' }}>{t.label}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Active Tool */}
      <div style={{ maxWidth: '1200px' }}>
        {Active && <Active />}
      </div>
    </div>
  )
}
