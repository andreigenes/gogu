import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'fs'
import { join, relative, dirname } from 'path'

const VAULT_PATH = 'C:\\Users\\andre\\Documents\\Obsidian'

function walkDir(dir: string, base: string = dir): string[] {
  const results: string[] = []
  try {
    for (const entry of readdirSync(dir)) {
      if (entry.startsWith('.')) continue
      const full = join(dir, entry)
      const stat = statSync(full)
      if (stat.isDirectory()) {
        results.push(...walkDir(full, base))
      } else if (entry.endsWith('.md')) {
        results.push(relative(base, full).replace(/\\/g, '/'))
      }
    }
  } catch {
    // ignore permission errors
  }
  return results
}

export function list_notes(folder?: string): string {
  const base = folder ? join(VAULT_PATH, folder) : VAULT_PATH
  if (!existsSync(base)) return `Folder '${folder}' nu exista in vault.`
  const notes = walkDir(base, VAULT_PATH)
  if (notes.length === 0) return 'Nu exista note.'
  return notes.join('\n')
}

export function read_note(path: string): string {
  const full = join(VAULT_PATH, path.replace(/\//g, '\\'))
  if (!existsSync(full)) return `Nota '${path}' nu exista.`
  return readFileSync(full, 'utf-8')
}

export function write_note(path: string, content: string, mode: 'create' | 'append'): string {
  const full = join(VAULT_PATH, path.replace(/\//g, '\\'))
  mkdirSync(dirname(full), { recursive: true })
  if (mode === 'append' && existsSync(full)) {
    const existing = readFileSync(full, 'utf-8')
    writeFileSync(full, existing + '\n' + content, 'utf-8')
    return `Nota '${path}' actualizata.`
  }
  writeFileSync(full, content, 'utf-8')
  return `Nota '${path}' creata.`
}
