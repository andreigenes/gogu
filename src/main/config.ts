import { app } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, existsSync } from 'fs'

export interface GoguConfig {
  anthropicKey: string
  groqKey: string
  tavilyKey?: string
}

function configPath(): string {
  return join(app.getPath('userData'), 'config.json')
}

export function loadConfig(): GoguConfig | null {
  try {
    const p = configPath()
    if (!existsSync(p)) return null
    const raw = JSON.parse(readFileSync(p, 'utf-8'))
    if (!raw.anthropicKey || !raw.groqKey) return null
    return raw as GoguConfig
  } catch {
    return null
  }
}

export function saveConfig(cfg: GoguConfig): void {
  writeFileSync(configPath(), JSON.stringify(cfg, null, 2), 'utf-8')
}

export function applyConfig(cfg: GoguConfig): void {
  process.env.ANTHROPIC_API_KEY = cfg.anthropicKey
  process.env.GROQ_API_KEY = cfg.groqKey
  if (cfg.tavilyKey) process.env.TAVILY_API_KEY = cfg.tavilyKey
}
