import { ipcMain } from 'electron'
import type Anthropic from '@anthropic-ai/sdk'
import { chat } from './claude'
import { transcribeAudio } from './tools/whisper'

export function registerIpcHandlers(): void {
  ipcMain.handle(
    'jarvis:chat',
    async (event, messages: Anthropic.MessageParam[]) => {
      try {
        await chat(messages, (streamEvent) => {
          event.sender.send('jarvis:stream', streamEvent)
        })
      } catch (err) {
        event.sender.send('jarvis:stream', {
          type: 'error',
          message: err instanceof Error ? err.message : String(err)
        })
      }
    }
  )

  ipcMain.handle('jarvis:transcribe', async (_event, audioBuffer: ArrayBuffer) => {
    try {
      const buf = Buffer.from(audioBuffer)
      const text = await transcribeAudio(buf)
      return { text }
    } catch (err) {
      return { error: err instanceof Error ? err.message : String(err) }
    }
  })
}
