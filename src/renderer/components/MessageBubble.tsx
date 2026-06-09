import React from 'react'
import type { Message } from '../hooks/useChat'
import ToolCallChip from './ToolCallChip'

interface Props {
  message: Message
}

export default function MessageBubble({ message }: Props): JSX.Element {
  const isUser = message.role === 'user'

  return (
    <div
      className={`msg-enter flex flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}
    >
      {/* Tool calls */}
      {!isUser && message.toolCalls && message.toolCalls.length > 0 && (
        <div className="flex flex-wrap gap-1.5 max-w-[85%]">
          {message.toolCalls.map((tc, i) => (
            <ToolCallChip key={i} toolCall={tc} />
          ))}
        </div>
      )}

      {/* Message bubble */}
      {(message.content || message.streaming) && (
        <div
          style={{
            maxWidth: '85%',
            padding: '10px 14px',
            borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
            background: isUser
              ? 'linear-gradient(135deg, #00d4ff22, #0099cc22)'
              : '#0f1117',
            border: `1px solid ${isUser ? '#00d4ff44' : '#1a1f2e'}`,
            color: '#c8d6e5',
            fontSize: 14,
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}
        >
          {message.content}
          {message.streaming && !message.content && (
            <span style={{ color: '#00d4ff', opacity: 0.7 }}>...</span>
          )}
          {message.streaming && message.content && (
            <span className="cursor-blink" style={{ color: '#00d4ff', marginLeft: 1 }}>▌</span>
          )}
        </div>
      )}
    </div>
  )
}
