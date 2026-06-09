import React, { useEffect, useRef } from 'react'
import type { Message } from '../hooks/useChat'
import MessageBubble from './MessageBubble'

interface Props {
  messages: Message[]
}

export default function ChatWindow({ messages }: Props): JSX.Element {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div
      className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3"
      style={{ scrollbarWidth: 'thin' }}
    >
      {messages.length === 0 && (
        <div
          className="flex-1 flex flex-col items-center justify-center gap-3 opacity-30 select-none"
          style={{ color: '#00d4ff' }}
        >
          <div style={{ fontSize: 40 }}>⬡</div>
          <div style={{ fontSize: 13, letterSpacing: 2, textTransform: 'uppercase' }}>
            jarvis online
          </div>
        </div>
      )}
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
