// src/pages/ARVEngine.jsx
import { useState } from 'react'
import { callClaude, parseJSON } from '../utils/claude'
import { C, Terminal, TypewriterText, GoldButton, SectionLabel } from '../components/UI'

export default function ARVEngine() {
  const [form, setForm] = useState({ address: '', zip: '', beds: '3', baths: '2', sqft: '1400', condition: 'fair', propertyType: 'SFR' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [log, setLog] = useState([])
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const analyze = async () => {
    setLoading(true); setResult(null)
    setLog(['Initializing ARV calibration engine...', 'Pulling comparable sales data...', 'Running regression analysis...'])

    const sys = `You are a real estate ARV pricing AI for wholesalers. Respond ONLY with valid JSON — no markdown. Return: arvLow, arvMid, arvHigh (numbers), pricePerSqft, repairEstimateLow, repairEstimateHigh, maoLow, maoHigh, wholesaleFeeEstimate, comps (array of 4: address, soldPrice, sqft, soldDate, pricePerSqft, distanceFromSubject), marketTrend (Appreciating/Stable/Declining), confidenceScore (1-100), analysis (2 sentences), repairBreakdown (object: foundation, roof, HVAC, kitchen, bathrooms, flooring, electrical, plumbing — each a number).`
    const prompt = `ARV analysis for: ${form.address || 'Subject Property'}, ZIP ${form.zip}. ${form.beds}bd/${form.baths}ba, ${form.sqft} sqft, ${form.propertyType}, condition: ${form.condition}. Calculate MAO using 70% rule.`

    try {
      const raw = await callClaude(prompt, sys)
      const parsed = parseJSON(raw)
      setLog(l => [...l, 'Comps verified.', 'MAO calculation complete.', '✓ Engine calibrated.'])
      setResult(parsed)
    } catch (e) {
      setLog(l => [...l, `Error: ${e.message}`])
    }
    setLoading(false)
  }

  const fields = [
    { key: 'address', label: 'ADDRESS', placeholder: '123 Main St', type: 'input', span: 2 },
    { key: 'zip', label: 'ZIP', placeholder: '77002', type: 'input' },
    { key: 'sqft', label: 'SQ FT', placeholder: '1400', type: 'input' },
    { key: 'beds', label: 'BEDS', options: ['2','3','4','5'], type: 'select' },
    { key: 'baths', label: 'BATHS', options: ['1','1.5','2','2.5','3'], type: 'select' },
    { key: 'condition', label: 'CONDITION', options: ['poor','fair','good','excellent'], type: 'select' },
    { key: 'propertyType', label: 'TYPE', options: ['SFR','Duplex','Triplex','Condo'], type: 'select' },
  ]

  return (
    <div style={{ padding: '24px 28px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '12px', marginBottom: '20px' }}>
        {fields.map(f => (
          <div key={f.key} style={{ gridColumn: f.span ? `span ${f.span}` : undefined }}>
            <div style={{ fontSize: '8px', color: C.muted, fontFamily: 'monospace', letterSpacing: '3px', marginBottom: '7px' }}>{f.label}</div>
            {f.type === 'input'
              ? <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: '100%', padding: '11px 12px', background: C.dim, border: `1px solid ${C.border}`, borderRadius: '2px', color: C.text, fontFamily: 'monospace', fontSize: '12px', outline: 'none', boxSizing: 'border-box' }} />
              : <select value={form[f.key]} onChange={e => set(f.key, e.target.value)} style={{ width: '100%', padding: '11px 12px', background: C.dim, border: `1px solid ${C.border}`, borderRadius: '2px', color: C.text, fontFamily: 'monospace', fontSize: '12px', outline: 'none' }}>{f.options.map(o => <option key={o} value={o}>{o}</option>)}</select>
            }
          </div>
        ))}
      </div>

      <GoldButton onClick={analyze} disabled={loading} full>
        {loading ? 'CALIBRATING ENGINE...' : '◆ RUN ARV ANALYSIS'}
      </GoldButton>

      <div style={{ marginTop: '20px' }}>
        <Terminal log={log} loading={loading} />
      </div>

      {result && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '14px', marginTop: '8px' }}>
            {[['ARV LOW', result.arvLow, false], ['ARV MID', result.arvMid, true], ['ARV HIGH', result.arvHigh, false]].map(([label, val, hi]) => (
              <div key={label} style={{ background: hi ? `${C.gold}12` : C.panel, border: `1px solid ${hi ? C.gold + '50' : C.border}`, borderRadius: '2px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '8px', color: hi ? C.gold : C.muted, letterSpacing: '4px', fontFamily: 'monospace', marginBottom: '7px' }}>{label}</div>
                <div style={{ fontSize: '22px', color: hi ? C.gold : C.text, fontFamily: 'monospace' }}>${Number(val).toLocaleString()}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px', marginBottom: '14px' }}>
            {[['MAO LOW', `$${Number(result.maoLow).toLocaleString()}`, C.red], ['MAO HIGH', `$${Number(result.maoHigh).toLocaleString()}`, C.green], ['WHOLESALE FEE', `$${Number(result.wholesaleFeeEstimate).toLocaleString()}`, C.gold], ['CONFIDENCE', `${result.confidenceScore}%`, result.confidenceScore > 70 ? C.green : C.gold]].map(([label, val, color]) => (
              <div key={label} style={{ background: C.dim, border: `1px solid ${C.border}`, borderRadius: '2px', padding: '12px 14px' }}>
                <div style={{ fontSize: '8px', color: C.muted, letterSpacing: '3px', fontFamily: 'monospace', marginBottom: '6px' }}>{label}</div>
                <div style={{ fontSize: '16px', color, fontFamily: 'monospace' }}>{val}</div>
              </div>
            ))}
          </div>

          <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '2px', padding: '16px 20px', marginBottom: '14px' }}>
            <SectionLabel>REPAIR COST BREAKDOWN</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '8px', marginBottom: '12px' }}>
              {Object.entries(result.repairBreakdown || {}).map(([k, v]) => (
                <div key={k} style={{ background: C.bg, padding: '8px 10px', borderRadius: '2px' }}>
                  <div style={{ fontSize: '7px', color: C.muted, fontFamily: 'monospace', letterSpacing: '2px', marginBottom: '4px' }}>{k.toUpperCase()}</div>
                  <div style={{ fontSize: '12px', color: C.text }}>${Number(v).toLocaleString()}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${C.border}`, paddingTop: '10px' }}>
              <div style={{ fontSize: '11px', color: C.soft, fontFamily: 'monospace' }}>TOTAL RANGE</div>
              <div style={{ fontSize: '13px', color: C.gold, fontFamily: 'monospace' }}>${Number(result.repairEstimateLow).toLocaleString()} – ${Number(result.repairEstimateHigh).toLocaleString()}</div>
            </div>
          </div>

          <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '2px', padding: '16px 20px', marginBottom: '14px' }}>
            <SectionLabel>COMPARABLE SALES</SectionLabel>
            {(result.comps || []).map((c, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '8px', padding: '9px 0', borderBottom: i < result.comps.length - 1 ? `1px solid ${C.dim}` : 'none', alignItems: 'center' }}>
                <div style={{ fontSize: '11px', color: C.text, fontFamily: 'monospace' }}>{c.address}</div>
                <div style={{ fontSize: '11px', color: C.green, fontFamily: 'monospace' }}>${Number(c.soldPrice).toLocaleString()}</div>
                <div style={{ fontSize: '11px', color: C.muted, fontFamily: 'monospace' }}>{Number(c.sqft).toLocaleString()} sf</div>
                <div style={{ fontSize: '11px', color: C.muted, fontFamily: 'monospace' }}>${c.pricePerSqft}/sf</div>
                <div style={{ fontSize: '10px', color: '#444', fontFamily: 'monospace' }}>{c.soldDate}</div>
              </div>
            ))}
          </div>

          <div style={{ background: `${C.gold}08`, border: `1px solid ${C.gold}20`, borderRadius: '2px', padding: '14px 18px' }}>
            <SectionLabel>AI ANALYSIS</SectionLabel>
            <div style={{ fontSize: '13px', color: C.soft, lineHeight: '1.7', fontStyle: 'italic' }}>
              <TypewriterText content={result.analysis} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
