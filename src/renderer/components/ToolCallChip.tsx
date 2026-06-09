import React from 'react'
import type { ToolCall } from '../hooks/useChat'

const TOOL_ICONS: Record<string, string> = {
  web_search: '🔍',
  get_datetime: '🕐',
  list_notes: '📋',
  read_note: '📖',
  write_note: '✏️'
}

const TOOL_LABELS: Record<string, (input: Record<string, unknown>) => string> = {
  web_search: (i) => `caut "${i.query}"`,
  get_datetime: () => 'ora curenta',
  list_notes: (i) => i.folder ? `note din ${i.folder}` : 'toate notele',
  read_note: (i) => `citesc ${i.path}`,
  write_note: (i) => `scriu ${i.path}`
}

interface Props {
  toolCall: ToolCall
}

export default function ToolCallChip({ toolCall }: Props): JSX.Element {
  const icon = TOOL_ICONS[toolCall.name] ?? '⚙️'
  const label = TOOL_LABELS[toolCall.name]?.(toolCall.input) ?? toolCall.name
  const done = !!toolCall.result

  return (
    <div
      className="chip-enter inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{
        background: done ? '#00d4ff11' : '#00d4ff22',
        border: `1px solid ${done ? '#00d4ff33' : '#00d4ff66'}`,
        color: done ? '#00d4ff99' : '#00d4ff',
        transition: 'all 0.3s'
      }}
    >
      <span>{icon}</span>
      <span>{label}</span>
      {!done && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#00d4ff',
            animation: 'blink 0.6s ease-in-out infinite'
          }}
        />
      )}
      {done && <span style={{ opacity: 0.5 }}>✓</span>}
    </div>
  )
}
