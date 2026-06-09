import { useState, useCallback, useRef, useEffect } from 'react'

export type VoiceState = 'idle' | 'listening' | 'speaking'

interface UseVoiceReturn {
  voiceState: VoiceState
  startListening: () => void
  stopListening: () => void
  speak: (text: string) => void
  stopSpeaking: () => void
  isSupported: boolean
}

type JarvisAPI = {
  transcribe: (b: ArrayBuffer) => Promise<{ text?: string; error?: string }>
  sendMessage: (m: unknown) => Promise<unknown>
  onStream: (cb: (e: unknown) => void) => () => void
  minimize: () => void
  close: () => void
  toggleAlwaysOnTop: () => Promise<boolean>
}

const getJarvis = () => (window as Window & { jarvis?: JarvisAPI }).jarvis
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

function rmsEnergy(data: Uint8Array): number {
  let sum = 0
  for (let i = 0; i < data.length; i++) {
    const v = (data[i] - 128) / 128
    sum += v * v
  }
  return Math.sqrt(sum / data.length)
}

const MIME = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
  ? 'audio/webm;codecs=opus'
  : 'audio/webm'

function recordChunk(stream: MediaStream, ms: number): Promise<ArrayBuffer | null> {
  return new Promise(resolve => {
    const recorder = new MediaRecorder(stream, { mimeType: MIME })
    const blobs: Blob[] = []
    recorder.ondataavailable = e => { if (e.data.size > 0) blobs.push(e.data) }
    recorder.onstop = async () => {
      const blob = new Blob(blobs, { type: MIME })
      resolve(blob.size > 100 ? blob.arrayBuffer() : null)
    }
    recorder.start()
    setTimeout(() => { try { recorder.stop() } catch {} }, ms)
  })
}

export function useVoice(
  onTranscript: (text: string) => void,
  onWakeWord?: () => void
): UseVoiceReturn {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle')
  const voiceStateRef = useRef<VoiceState>('idle')
  const synthRef = useRef(window.speechSynthesis)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const listeningRef = useRef(false)
  const wakeRunningRef = useRef(false)
  const wakeStreamRef = useRef<MediaStream | null>(null)
  const startListeningRef = useRef<() => void>(() => {})

  const setState = (s: VoiceState) => {
    voiceStateRef.current = s
    setVoiceState(s)
  }

  // ── Wake word — sliding window over 1.5s chunks ───────────────────────────
  const stopWake = useCallback(() => {
    wakeRunningRef.current = false
    wakeStreamRef.current?.getTracks().forEach(t => t.stop())
    wakeStreamRef.current = null
  }, [])

  const startWake = useCallback(async () => {
    if (!onWakeWord || wakeRunningRef.current) return
    wakeRunningRef.current = true

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      wakeStreamRef.current = stream
    } catch {
      wakeRunningRef.current = false
      return
    }

    // Energy analyser — skip silent chunks
    const audioCtx = new AudioContext()
    const analyser = audioCtx.createAnalyser()
    analyser.fftSize = 256
    audioCtx.createMediaStreamSource(stream).connect(analyser)
    const data = new Uint8Array(analyser.frequencyBinCount)

    const jarvis = getJarvis()
    let prevBuf: ArrayBuffer | null = null

    while (wakeRunningRef.current && voiceStateRef.current === 'idle') {
      // Sample energy right now
      analyser.getByteTimeDomainData(data)
      const energy = rmsEnergy(data)

      // Record 1.5s chunk
      const buf = await recordChunk(stream, 1500)

      if (!wakeRunningRef.current || voiceStateRef.current !== 'idle') break
      if (!buf || !jarvis) { await sleep(100); continue }

      // Skip if previous AND current are both silence
      if (energy < 0.008 && !prevBuf) {
        await sleep(50)
        continue
      }

      // Sliding window: combine previous + current = 3s window
      // Guarantees "Hey Gogu" is never split across chunk boundaries
      const window = prevBuf
        ? await new Blob([prevBuf, buf], { type: MIME }).arrayBuffer()
        : buf
      prevBuf = buf

      jarvis.transcribe(window)
        .then(result => {
          const text = (result.text ?? '').toLowerCase().trim()
          if (
            wakeRunningRef.current &&
            voiceStateRef.current === 'idle' &&
            (text.includes('hey gogu') ||
             text.includes('hei gogu') ||
             text.includes('wake up gogu') ||
             text.includes('wake up, gogu'))
          ) {
            wakeRunningRef.current = false
            audioCtx.close().catch(() => {})
            stream.getTracks().forEach(t => t.stop())
            wakeStreamRef.current = null
            onWakeWord()
          }
        })
        .catch(() => {})
    }

    audioCtx.close().catch(() => {})
    if (wakeStreamRef.current) {
      wakeStreamRef.current.getTracks().forEach(t => t.stop())
      wakeStreamRef.current = null
    }
    wakeRunningRef.current = false
  }, [onWakeWord, stopWake])

  useEffect(() => {
    const id = setTimeout(() => startWake(), 800)
    return () => { clearTimeout(id); stopWake(); synthRef.current.cancel() }
  }, [])

  // ── Command recording — MediaRecorder + silence detection ─────────────────
  const startListening = useCallback(async () => {
    if (listeningRef.current) return
    listeningRef.current = true
    stopWake()
    synthRef.current.cancel()

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      listeningRef.current = false
      setTimeout(() => startWake(), 500)
      return
    }

    setState('listening')

    const recorder = new MediaRecorder(stream, { mimeType: MIME })
    const chunks: Blob[] = []
    recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }

    recorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop())
      recorderRef.current = null
      listeningRef.current = false

      const blob = new Blob(chunks, { type: MIME })
      if (blob.size < 1000) {
        setState('idle')
        setTimeout(() => startWake(), 500)
        return
      }

      const jarvis = getJarvis()
      if (jarvis) {
        const result = await jarvis.transcribe(await blob.arrayBuffer()).catch(() => ({ text: '' }))
        setState('idle')
        const text = (result.text ?? '').trim()
        if (text) onTranscript(text)
      } else {
        setState('idle')
      }
      setTimeout(() => startWake(), 800)
    }

    // Silence detection
    const audioCtx = new AudioContext()
    const analyser = audioCtx.createAnalyser()
    analyser.fftSize = 512
    audioCtx.createMediaStreamSource(stream).connect(analyser)
    const data = new Uint8Array(analyser.frequencyBinCount)

    let hasSpoken = false
    let silenceTimer: ReturnType<typeof setTimeout> | null = null
    let maxTimer: ReturnType<typeof setTimeout> | null = null
    let rafId = 0

    const stopRec = () => {
      cancelAnimationFrame(rafId)
      if (silenceTimer) clearTimeout(silenceTimer)
      if (maxTimer) clearTimeout(maxTimer)
      audioCtx.close().catch(() => {})
      if (recorder.state === 'recording') recorder.stop()
    }

    const tick = () => {
      if (!listeningRef.current) { stopRec(); return }
      analyser.getByteTimeDomainData(data)
      if (rmsEnergy(data) > 0.015) {
        hasSpoken = true
        if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = null }
      } else if (hasSpoken && !silenceTimer) {
        silenceTimer = setTimeout(stopRec, 1500)
      }
      rafId = requestAnimationFrame(tick)
    }

    maxTimer = setTimeout(stopRec, 20000)
    recorderRef.current = recorder
    recorder.start(100)
    rafId = requestAnimationFrame(tick)
  }, [onTranscript, stopWake, startWake])

  useEffect(() => { startListeningRef.current = startListening }, [startListening])

  const stopListening = useCallback(() => {
    listeningRef.current = false
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
    setState('idle')
    setTimeout(() => startWake(), 500)
  }, [startWake])

  // ── TTS — after Gogu speaks, auto-listen for reply ─────────────────────────
  const speak = useCallback((text: string) => {
    synthRef.current.cancel()
    const clean = text.replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '')
    const utt = new SpeechSynthesisUtterance(clean)
    const enVoice = synthRef.current.getVoices().find(v => v.lang.startsWith('en'))
    if (enVoice) utt.voice = enVoice
    utt.rate = 1.05; utt.pitch = 0.9; utt.volume = 1
    utt.onstart = () => setState('speaking')
    utt.onend = () => { setState('idle'); setTimeout(() => startListeningRef.current(), 600) }
    utt.onerror = () => setState('idle')
    setState('speaking')
    synthRef.current.speak(utt)
  }, [])

  const stopSpeaking = useCallback(() => {
    synthRef.current.cancel()
    setState('idle')
    setTimeout(() => startWake(), 500)
  }, [startWake])

  return { voiceState, startListening, stopListening, speak, stopSpeaking, isSupported: true }
}
