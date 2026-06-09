import React, { useState, useCallback, useRef, useEffect } from 'react'
import GoguOrb from './components/GoguOrb'
import RadarDisplay from './components/RadarDisplay'
import { useChat } from './hooks/useChat'
import { useVoice } from './hooks/useVoice'
import type { Message } from './hooks/useChat'

// ─── Constants ───────────────────────────────────────────────────────────────
const GRID = `
  linear-gradient(rgba(0,50,100,0.13) 1px, transparent 1px),
  linear-gradient(90deg, rgba(0,50,100,0.13) 1px, transparent 1px)
`
const CYAN  = '#00d4ff'
const GREEN = '#00ff88'
const DARK  = '#000d1a'

// ─── Sub-components ──────────────────────────────────────────────────────────

function Clock() {
  const [t, setT] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <span style={{ fontFamily: 'monospace', fontSize: 12, color: CYAN, letterSpacing: 2 }}>
      {t.toLocaleTimeString('ro-RO', { hour12: false })}
    </span>
  )
}

function IntelLine({ msg }: { msg: Message }) {
  const user = msg.role === 'user'
  return (
    <div className="msg-enter" style={{
      padding: '5px 0',
      borderBottom: '1px solid rgba(0,50,100,0.25)',
    }}>
      <div style={{ fontSize: 9, letterSpacing: 1.5, marginBottom: 2,
        color: user ? GREEN : CYAN, textTransform: 'uppercase' }}>
        {user ? '▶ ANDREI' : '◀ GOGU'}
      </div>
      <div style={{ fontSize: 11, lineHeight: 1.45, wordBreak: 'break-word',
        color: user ? '#a8d8a8' : '#9ecfe0' }}>
        {msg.content || (msg.streaming ? '' : '…')}
        {msg.streaming && <span className="blink" style={{ color: CYAN }}>▌</span>}
      </div>
      {msg.toolCalls && msg.toolCalls.length > 0 && (
        <div style={{ marginTop: 3, display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {msg.toolCalls.map((tc, i) => (
            <span key={i} style={{
              fontSize: 8, padding: '1px 5px', letterSpacing: 1,
              border: `1px solid ${tc.result ? '#00d4ff33' : '#00d4ff66'}`,
              color: tc.result ? '#00d4ff66' : CYAN,
              textTransform: 'uppercase'
            }}>
              {tc.name.replace(/_/g, ' ')} {tc.result ? '✓' : '…'}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function Bar({ label, val }: { label: string; val: number }) {
  return (
    <div style={{ marginBottom: 7 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
        <span style={{ fontSize: 8, color: '#2a5a6a', letterSpacing: 1 }}>{label}</span>
        <span style={{ fontSize: 8, color: '#00d4ff66' }}>{Math.round(val * 100)}%</span>
      </div>
      <div style={{ height: 2.5, background: '#001833', borderRadius: 2 }}>
        <div style={{
          height: '100%', width: `${val * 100}%`, borderRadius: 2,
          background: 'linear-gradient(90deg, #0055cc, #00d4ff)',
          boxShadow: '0 0 4px #00d4ff44'
        }} />
      </div>
    </div>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [input, setInput]           = useState('')
  const [alwaysOnTop, setAOT]       = useState(false)
  const [wakeFlash, setWakeFlash]   = useState(false)
  const chatBottomRef               = useRef<HTMLDivElement>(null)

  const handleWakeWord = useCallback(() => {
    setWakeFlash(true)
    setTimeout(() => setWakeFlash(false), 2500)
    setTimeout(() => startListening(), 200)
  }, [])

  const { messages, isLoading, sendMessage, clearMessages } = useChat((text) => {
    if (text.trim()) speak(text)
  })

  const { voiceState, startListening, stopListening, speak, stopSpeaking, isSupported } =
    useVoice(useCallback((t: string) => sendMessage(t), [sendMessage]), handleWakeWord)

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage(input.trim())
    setInput('')
  }

  const voiceClick = () => {
    if (voiceState === 'listening') stopListening()
    else if (voiceState === 'speaking') stopSpeaking()
    else startListening()
  }

  const toggleAOT = async () => {
    if (!window.jarvis) return
    setAOT(await window.jarvis.toggleAlwaysOnTop())
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') stopSpeaking() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [stopSpeaking])

  const isE = !!window.jarvis

  const statusColor = voiceState === 'listening' ? GREEN
    : voiceState === 'speaking' ? '#ff6600'
    : isLoading ? CYAN
    : wakeFlash ? GREEN
    : '#1a4455'

  const statusText = voiceState === 'listening' ? 'VOICE INPUT ACTIVE'
    : voiceState === 'speaking' ? 'AUDIO OUTPUT'
    : isLoading ? 'PROCESSING...'
    : wakeFlash ? 'WAKE WORD DETECTED'
    : 'STANDBY'

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: DARK, backgroundImage: GRID, backgroundSize: '38px 38px',
      color: '#7ec8e3', overflow: 'hidden',
      borderRadius: 8, border: '1px solid #002244',
      animation: 'flicker 8s infinite'
    }}>

      {/* ── TITLE BAR ── */}
      <div style={{
        height: 36, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '0 14px',
        background: 'linear-gradient(180deg, #001522 0%, #000d1a 100%)',
        borderBottom: '1px solid #00d4ff22', flexShrink: 0,
        WebkitAppRegion: 'drag'
      } as React.CSSProperties}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%', background: CYAN,
            boxShadow: `0 0 8px ${CYAN}, 0 0 20px #00d4ff44`,
            animation: 'pulse-border 2s infinite'
          }} />
          <span style={{ color: CYAN, fontSize: 11, fontWeight: 700, letterSpacing: 5 }}>G.O.G.U</span>
          <span style={{ color: '#1a3a4a', fontSize: 8, letterSpacing: 2 }}>
            GENERAL OMNISCIENT GUIDANCE UNIT
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 5, height: 5, borderRadius: '50%',
              background: statusColor, boxShadow: `0 0 6px ${statusColor}`,
              transition: 'all 0.3s'
            }} />
            <span style={{ fontSize: 8, color: statusColor, letterSpacing: 2, transition: 'color 0.3s' }}>
              {statusText}
            </span>
          </div>
          <Clock />
          <div style={{ display: 'flex', gap: 2, WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
            {[
              { label: 'CLR', action: clearMessages, color: '#2a4a5a' },
              ...(isE ? [
                { label: '📌', action: toggleAOT, color: alwaysOnTop ? CYAN : '#2a4a5a' },
                { label: '−', action: () => window.jarvis.minimize(), color: '#2a4a5a' },
                { label: '✕', action: () => window.jarvis.close(), color: '#2a4a5a' },
              ] : [])
            ].map(({ label, action, color }) => (
              <button key={label} onClick={action} style={{
                background: 'none', border: 'none', color, cursor: 'pointer',
                fontSize: 10, padding: '2px 6px', fontFamily: 'monospace',
                transition: 'color 0.2s'
              }}
                onMouseEnter={e => (e.currentTarget.style.color = '#c8e6f0')}
                onMouseLeave={e => (e.currentTarget.style.color = color)}
              >{label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAIN 3-COLUMN AREA ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0 }}>

        {/* LEFT — Intel Stream */}
        <div style={{
          width: 158, flexShrink: 0, display: 'flex', flexDirection: 'column',
          borderRight: '1px solid #002244', background: 'rgba(0,8,22,0.7)'
        }}>
          <div style={{
            padding: '6px 10px', borderBottom: '1px solid #002244',
            fontSize: 8, color: '#00d4ff55', letterSpacing: 3
          }}>▸ INTEL STREAM</div>

          <div style={{
            flex: 1, overflow: 'hidden auto', padding: '6px 10px',
            display: 'flex', flexDirection: 'column', gap: 0
          }}>
            {messages.length === 0
              ? <div style={{ color: '#0f2a35', fontSize: 9, marginTop: 10, letterSpacing: 1 }}>
                  // awaiting input...
                </div>
              : messages.map(m => <IntelLine key={m.id} msg={m} />)
            }
            <div ref={chatBottomRef} />
          </div>
        </div>

        {/* CENTER — Orb */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          position: 'relative', padding: '8px 4px'
        }}>

          {/* Top status label */}
          <div style={{
            fontSize: 8, letterSpacing: 4, textTransform: 'uppercase',
            color: statusColor, marginBottom: 6, transition: 'color 0.3s',
            textShadow: `0 0 8px ${statusColor}`
          }}>
            {voiceState !== 'idle' || isLoading || wakeFlash ? `◉ ${statusText}` : '○ STANDBY'}
          </div>

          <GoguOrb state={voiceState} isLoading={isLoading} />

          {/* State label below orb */}
          <div style={{
            marginTop: 10, fontSize: 9, letterSpacing: 4, textTransform: 'uppercase',
            color: statusColor, transition: 'color 0.3s',
            border: `1px solid ${statusColor}44`, padding: '2px 12px'
          }}>
            {voiceState === 'listening' ? '[ LISTENING ]'
              : voiceState === 'speaking' ? '[ SPEAKING ]'
              : isLoading ? '[ PROCESSING ]'
              : '[ IDLE ]'}
          </div>

          {/* Flavor coords */}
          <div style={{
            position: 'absolute', bottom: 8, left: 10,
            fontSize: 7, color: '#0d2a38', letterSpacing: 1
          }}>
            LAT 46.7712° N  /  LNG 23.6236° E
          </div>
          <div style={{
            position: 'absolute', bottom: 8, right: 10,
            fontSize: 7, color: '#0d2a38', letterSpacing: 1
          }}>
            PRIORITY: ALPHA
          </div>

          {/* Corner scan lines */}
          {[
            { top: 0, left: 0 }, { top: 0, right: 0 },
            { bottom: 0, left: 0 }, { bottom: 0, right: 0 }
          ].map((pos, i) => (
            <div key={i} style={{
              position: 'absolute', ...pos, width: 14, height: 14,
              borderTop: i < 2 ? `1px solid #00d4ff44` : undefined,
              borderBottom: i >= 2 ? `1px solid #00d4ff44` : undefined,
              borderLeft: i % 2 === 0 ? `1px solid #00d4ff44` : undefined,
              borderRight: i % 2 === 1 ? `1px solid #00d4ff44` : undefined,
            }} />
          ))}
        </div>

        {/* RIGHT — Radar + Stats */}
        <div style={{
          width: 168, flexShrink: 0, display: 'flex', flexDirection: 'column',
          borderLeft: '1px solid #002244', background: 'rgba(0,8,22,0.7)'
        }}>

          {/* Radar */}
          <div style={{ padding: '6px 10px 8px', borderBottom: '1px solid #002244' }}>
            <div style={{ fontSize: 8, color: '#00d4ff55', letterSpacing: 3, marginBottom: 6 }}>▸ RADAR</div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <RadarDisplay />
            </div>
          </div>

          {/* Status rows */}
          <div style={{ padding: '8px 10px', borderBottom: '1px solid #002244' }}>
            <div style={{ fontSize: 8, color: '#00d4ff55', letterSpacing: 3, marginBottom: 8 }}>▸ STATUS</div>
            {([
              ['SYSTEM',  'ONLINE',             GREEN],
              ['AI CORE', 'ACTIVE',             CYAN],
              ['MODEL',   'SONNET 4.6',         '#4a7a8a'],
              ['VOICE',   voiceState.toUpperCase(), voiceState === 'idle' ? '#2a4a5a' : GREEN],
              ['NETWORK', 'SECURE',             '#4a7a8a'],
            ] as [string, string, string][]).map(([k, v, c]) => (
              <div key={k} style={{
                display: 'flex', justifyContent: 'space-between',
                marginBottom: 4, alignItems: 'center'
              }}>
                <span style={{ fontSize: 8, color: '#1a3a4a', letterSpacing: 1 }}>{k}</span>
                <span style={{ fontSize: 8, color: c, letterSpacing: 1 }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Signal bars */}
          <div style={{ padding: '8px 10px', borderBottom: '1px solid #002244' }}>
            <div style={{ fontSize: 8, color: '#00d4ff55', letterSpacing: 3, marginBottom: 8 }}>▸ SIGNAL</div>
            <Bar label="STRENGTH"  val={0.88} />
            <Bar label="ACCURACY"  val={0.94} />
            <Bar label="UPTIME"    val={0.99} />
          </div>

          {/* Wake word hint */}
          <div style={{ marginTop: 'auto', padding: '10px', textAlign: 'center' }}>
            <div style={{
              fontSize: 7, color: '#0d2a38', letterSpacing: 1.5,
              lineHeight: 1.6, textTransform: 'uppercase'
            }}>
              SAY "HEY GOGU"<br />TO ACTIVATE
            </div>
          </div>
        </div>
      </div>

      {/* ── INPUT BAR ── */}
      <div style={{
        borderTop: '1px solid #00d4ff1a', background: 'rgba(0,5,15,0.95)',
        padding: '9px 14px', flexShrink: 0
      }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

          {/* Voice orb button */}
          {isSupported && (
            <button
              type="button"
              onClick={voiceClick}
              disabled={isLoading && voiceState === 'idle'}
              style={{
                width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                border: `1.5px solid ${voiceState === 'listening' ? GREEN : voiceState === 'speaking' ? '#ff6600' : '#00d4ff44'}`,
                background: 'transparent', cursor: 'pointer',
                color: voiceState === 'listening' ? GREEN : voiceState === 'speaking' ? '#ff6600' : CYAN,
                fontSize: 14, transition: 'all 0.3s',
                boxShadow: voiceState !== 'idle' ? `0 0 10px currentColor` : 'none',
                opacity: (isLoading && voiceState === 'idle') ? 0.3 : 1
              }}
            >
              {voiceState === 'listening' ? '◉' : voiceState === 'speaking' ? '▶' : '🎙'}
            </button>
          )}

          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isLoading}
            placeholder={isLoading ? 'processing...' : 'ask Gogu anything...'}
            style={{
              flex: 1, background: 'transparent',
              border: 'none', borderBottom: `1px solid ${isLoading ? '#001833' : '#00d4ff22'}`,
              color: '#c0dde8', fontSize: 12, fontFamily: 'monospace',
              padding: '7px 4px', outline: 'none', letterSpacing: 0.5,
              opacity: isLoading ? 0.5 : 1
            }}
          />

          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            style={{
              background: 'none', fontFamily: 'monospace', letterSpacing: 2, fontSize: 10,
              border: `1px solid ${input.trim() && !isLoading ? '#00d4ff55' : '#001833'}`,
              color: input.trim() && !isLoading ? CYAN : '#001833',
              padding: '7px 12px', cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s'
            }}
          >
            SEND ▶
          </button>
        </form>
      </div>
    </div>
  )
}
