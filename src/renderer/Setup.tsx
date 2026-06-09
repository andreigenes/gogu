import React, { useState } from 'react'

const CYAN = '#00d4ff'
const DARK = '#000d1a'

type JarvisAPI = {
  saveConfig: (cfg: { anthropicKey: string; groqKey: string; tavilyKey?: string }) => Promise<void>
}
const jarvis = () => (window as Window & { jarvis?: JarvisAPI }).jarvis

export default function Setup({ onDone }: { onDone: () => void }) {
  const [anthropicKey, setAnthropicKey] = useState('')
  const [groqKey, setGroqKey] = useState('')
  const [tavilyKey, setTavilyKey] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!anthropicKey.trim().startsWith('sk-ant-')) {
      setError('Anthropic key must start with sk-ant-')
      return
    }
    if (!groqKey.trim().startsWith('gsk_')) {
      setError('Groq key must start with gsk_')
      return
    }
    setLoading(true)
    setError('')
    await jarvis()?.saveConfig({
      anthropicKey: anthropicKey.trim(),
      groqKey: groqKey.trim(),
      tavilyKey: tavilyKey.trim() || undefined
    })
    setLoading(false)
    onDone()
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(0,20,40,0.8)',
    border: '1px solid #00d4ff33', borderRadius: 4,
    color: '#c0dde8', fontSize: 12, fontFamily: 'monospace',
    padding: '10px 12px', outline: 'none', letterSpacing: 0.5,
    boxSizing: 'border-box'
  }

  const labelStyle: React.CSSProperties = {
    fontSize: 9, letterSpacing: 2, color: '#00d4ff88',
    textTransform: 'uppercase', marginBottom: 6, display: 'block'
  }

  return (
    <div style={{
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: DARK, fontFamily: 'Courier New, monospace',
      backgroundImage: `linear-gradient(rgba(0,50,100,0.1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,50,100,0.1) 1px,transparent 1px)`,
      backgroundSize: '38px 38px'
    }}>
      <div style={{
        width: 420, padding: 40,
        border: '1px solid #00d4ff22',
        background: 'rgba(0,8,22,0.95)',
        boxShadow: '0 0 40px #00d4ff11'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: CYAN, letterSpacing: 8, marginBottom: 6 }}>
            G.O.G.U
          </div>
          <div style={{ fontSize: 8, color: '#1a3a4a', letterSpacing: 3 }}>
            GENERAL OMNISCIENT GUIDANCE UNIT
          </div>
          <div style={{ marginTop: 16, fontSize: 10, color: '#2a5a6a', letterSpacing: 1 }}>
            First-time setup — enter your API keys
          </div>
        </div>

        {/* Anthropic Key */}
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>
            Anthropic API Key <span style={{ color: '#ff4444' }}>*</span>
          </label>
          <input
            style={inputStyle}
            type="password"
            placeholder="sk-ant-api03-..."
            value={anthropicKey}
            onChange={e => setAnthropicKey(e.target.value)}
          />
          <div style={{ fontSize: 8, color: '#1a3a4a', marginTop: 4, letterSpacing: 0.5 }}>
            Get it at console.anthropic.com
          </div>
        </div>

        {/* Groq Key */}
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>
            Groq API Key (for voice) <span style={{ color: '#ff4444' }}>*</span>
          </label>
          <input
            style={inputStyle}
            type="password"
            placeholder="gsk_..."
            value={groqKey}
            onChange={e => setGroqKey(e.target.value)}
          />
          <div style={{ fontSize: 8, color: '#1a3a4a', marginTop: 4, letterSpacing: 0.5 }}>
            Free at console.groq.com
          </div>
        </div>

        {/* Tavily Key */}
        <div style={{ marginBottom: 28 }}>
          <label style={labelStyle}>
            Tavily API Key (for web search) — optional
          </label>
          <input
            style={inputStyle}
            type="password"
            placeholder="tvly-..."
            value={tavilyKey}
            onChange={e => setTavilyKey(e.target.value)}
          />
          <div style={{ fontSize: 8, color: '#1a3a4a', marginTop: 4, letterSpacing: 0.5 }}>
            Free at app.tavily.com
          </div>
        </div>

        {error && (
          <div style={{ color: '#ff4444', fontSize: 10, marginBottom: 16, letterSpacing: 0.5 }}>
            ⚠ {error}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={loading || !anthropicKey || !groqKey}
          style={{
            width: '100%', padding: '12px 0',
            background: 'none', cursor: anthropicKey && groqKey ? 'pointer' : 'not-allowed',
            border: `1px solid ${anthropicKey && groqKey ? CYAN : '#002244'}`,
            color: anthropicKey && groqKey ? CYAN : '#002244',
            fontFamily: 'monospace', fontSize: 11, letterSpacing: 3,
            transition: 'all 0.2s', textTransform: 'uppercase'
          }}
        >
          {loading ? 'SAVING...' : 'INITIALIZE GOGU ▶'}
        </button>
      </div>
    </div>
  )
}
