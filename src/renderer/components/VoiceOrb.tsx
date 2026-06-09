import React from 'react'
import type { VoiceState } from '../hooks/useVoice'

interface Props {
  state: VoiceState
  onClick: () => void
  disabled?: boolean
}

const STATE_COLORS = {
  idle: { ring: '#00d4ff', glow: '#00d4ff33', label: 'click to speak' },
  listening: { ring: '#00ff88', glow: '#00ff8844', label: 'listening...' },
  speaking: { ring: '#ff6600', glow: '#ff660033', label: 'speaking...' }
}

const STATE_ANIM = {
  idle: 'orbIdle 4s ease-in-out infinite',
  listening: 'orbListen 0.8s ease-in-out infinite',
  speaking: 'orbSpeak 0.6s ease-in-out infinite'
}

export default function VoiceOrb({ state, onClick, disabled }: Props): JSX.Element {
  const { ring, glow, label } = STATE_COLORS[state]

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <button
        onClick={onClick}
        disabled={disabled}
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          border: `2px solid ${ring}`,
          boxShadow: `0 0 16px ${glow}, 0 0 32px ${glow}`,
          background: `radial-gradient(circle at 35% 35%, ${ring}22, #0a0a0f 70%)`,
          animation: STATE_ANIM[state],
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.4 : 1,
          transition: 'border-color 0.3s, box-shadow 0.3s',
          outline: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {state === 'idle' && (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={ring} strokeWidth="2" strokeLinecap="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
          </svg>
        )}
        {state === 'listening' && (
          <div className="flex gap-[3px] items-end h-5">
            {[3, 5, 8, 5, 3].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 3,
                  height: h * 1.5,
                  background: ring,
                  borderRadius: 2,
                  animation: `blink ${0.4 + i * 0.1}s ease-in-out infinite alternate`
                }}
              />
            ))}
          </div>
        )}
        {state === 'speaking' && (
          <div className="flex gap-[3px] items-end h-5">
            {[5, 8, 6, 9, 5].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 3,
                  height: h * 1.5,
                  background: ring,
                  borderRadius: 2,
                  animation: `blink ${0.3 + i * 0.08}s ease-in-out infinite alternate`
                }}
              />
            ))}
          </div>
        )}
      </button>
      <span style={{ color: ring, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', opacity: 0.8 }}>
        {label}
      </span>
    </div>
  )
}
