import FormData from 'form-data'
import { createReadStream, writeFileSync, unlinkSync } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'
import https from 'https'

export async function transcribeAudio(audioBuffer: Buffer): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('GROQ_API_KEY not set in .env')

  const tmpPath = join(tmpdir(), `gogu-${Date.now()}.webm`)
  writeFileSync(tmpPath, audioBuffer)

  try {
    const form = new FormData()
    form.append('file', createReadStream(tmpPath), { filename: 'audio.webm', contentType: 'audio/webm' })
    form.append('model', 'whisper-large-v3-turbo')
    form.append('language', 'en')
    form.append('response_format', 'json')

    const result = await new Promise<string>((resolve, reject) => {
      const req = https.request(
        {
          hostname: 'api.groq.com',
          path: '/openai/v1/audio/transcriptions',
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            ...form.getHeaders()
          }
        },
        (res) => {
          let data = ''
          res.on('data', chunk => { data += chunk })
          res.on('end', () => {
            try {
              const json = JSON.parse(data)
              resolve(json.text ?? '')
            } catch {
              reject(new Error(`Bad response: ${data}`))
            }
          })
        }
      )
      req.on('error', reject)
      form.pipe(req)
    })

    return result
  } finally {
    try { unlinkSync(tmpPath) } catch {}
  }
}
