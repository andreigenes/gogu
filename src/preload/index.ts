import { contextBridge, ipcRenderer } from 'electron'
import type Anthropic from '@anthropic-ai/sdk'
import type { StreamEvent } from '../main/claude'

contextBridge.exposeInMainWorld('jarvis', {
  sendMessage: (messages: Anthropic.MessageParam[]) =>
    ipcRenderer.invoke('jarvis:chat', messages),

  onStream: (callback: (event: StreamEvent) => void) => {
    const handler = (_: unknown, event: StreamEvent) => callback(event)
    ipcRenderer.on('jarvis:stream', handler)
    return () => ipcRenderer.removeListener('jarvis:stream', handler)
  },

  transcribe: (audioBuffer: ArrayBuffer) =>
    ipcRenderer.invoke('jarvis:transcribe', audioBuffer),

  hasConfig: () => ipcRenderer.invoke('jarvis:has-config'),
  saveConfig: (cfg: { anthropicKey: string; groqKey: string; tavilyKey?: string }) =>
    ipcRenderer.invoke('jarvis:save-config', cfg),
  minimize: () => ipcRenderer.invoke('jarvis:minimize'),
  close: () => ipcRenderer.invoke('jarvis:close'),
  toggleAlwaysOnTop: () => ipcRenderer.invoke('jarvis:toggle-always-on-top')
})
