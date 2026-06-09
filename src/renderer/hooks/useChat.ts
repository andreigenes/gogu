import { useState, useCallback, useRef } from 'react'
import type { StreamEvent } from '../../main/claude'

export interface ToolCall {
  name: string
  input: Record<string, unknown>
  result?: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  toolCalls?: ToolCall[]
  streaming?: boolean
}

interface UseChatReturn {
  messages: Message[]
  isLoading: boolean
  sendMessage: (text: string) => Promise<void>
  clearMessages: () => void
}

declare global {
  interface Window {
    jarvis: {
      sendMessage: (messages: { role: string; content: string }[]) => Promise<void>
      onStream: (cb: (event: StreamEvent) => void) => () => void
      minimize: () => void
      close: () => void
      toggleAlwaysOnTop: () => Promise<boolean>
    }
  }
}

export function useChat(onAssistantText?: (text: string) => void): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const historyRef = useRef<{ role: 'user' | 'assistant'; content: string }[]>([])
  const fullTextRef = useRef('')

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return

      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text
      }

      setMessages((prev) => [...prev, userMsg])
      historyRef.current.push({ role: 'user', content: text })

      const assistantId = crypto.randomUUID()
      const assistantMsg: Message = {
        id: assistantId,
        role: 'assistant',
        content: '',
        toolCalls: [],
        streaming: true
      }
      setMessages((prev) => [...prev, assistantMsg])
      setIsLoading(true)
      fullTextRef.current = ''

      const cleanup = window.jarvis.onStream((event: StreamEvent) => {
        if (event.type === 'text') {
          fullTextRef.current += event.text
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: fullTextRef.current } : m
            )
          )
        } else if (event.type === 'tool_call') {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== assistantId) return m
              const tc: ToolCall = { name: event.name, input: event.input }
              return { ...m, toolCalls: [...(m.toolCalls ?? []), tc] }
            })
          )
        } else if (event.type === 'tool_result') {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== assistantId) return m
              const calls = [...(m.toolCalls ?? [])]
              const idx = calls.findLastIndex((tc) => tc.name === event.name && !tc.result)
              if (idx !== -1) calls[idx] = { ...calls[idx], result: event.result }
              return { ...m, toolCalls: calls }
            })
          )
        } else if (event.type === 'done') {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m))
          )
          historyRef.current.push({ role: 'assistant', content: fullTextRef.current })
          onAssistantText?.(fullTextRef.current)
          setIsLoading(false)
          cleanup()
        } else if (event.type === 'error') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: `eroare: ${event.message}`, streaming: false }
                : m
            )
          )
          setIsLoading(false)
          cleanup()
        }
      })

      await window.jarvis.sendMessage(historyRef.current)
    },
    [isLoading, onAssistantText]
  )

  const clearMessages = useCallback(() => {
    setMessages([])
    historyRef.current = []
  }, [])

  return { messages, isLoading, sendMessage, clearMessages }
}
