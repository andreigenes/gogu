import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

// Common app aliases so Claude can say "open chrome" → finds it
const APP_ALIASES: Record<string, string> = {
  chrome: 'chrome',
  'google chrome': 'chrome',
  'league of legends': 'leagueclient',
  firefox: 'firefox',
  edge: 'msedge',
  'microsoft edge': 'msedge',
  spotify: 'spotify',
  discord: 'discord',
  steam: 'steam',
  notepad: 'notepad',
  explorer: 'explorer',
  'file explorer': 'explorer',
  calculator: 'calc',
  calc: 'calc',
  'vs code': 'code',
  vscode: 'code',
  'visual studio code': 'code',
  obs: 'obs64',
  vlc: 'vlc',
  paint: 'mspaint',
  obsidian: 'obsidian',
  'task manager': 'taskmgr',
  taskmgr: 'taskmgr',
  word: 'winword',
  excel: 'excel',
  powerpoint: 'powerpnt',
  valorant: 'valorant',
}

export async function open_application(name: string): Promise<string> {
  const lower = name.toLowerCase().trim()
  const exe = APP_ALIASES[lower] ?? lower

  try {
    // Try Start-Process first (handles .exe names and registered apps)
    await execAsync(`powershell -Command "Start-Process '${exe}'"`)
    return `Opened ${name}.`
  } catch {
    try {
      // Fallback: Windows start command (handles app names from PATH and registry)
      await execAsync(`cmd /c start "" "${exe}"`)
      return `Opened ${name}.`
    } catch (err) {
      return `Could not open ${name}: ${err instanceof Error ? err.message : String(err)}`
    }
  }
}

export async function close_application(name: string): Promise<string> {
  const lower = name.toLowerCase().trim()
  const exe = APP_ALIASES[lower] ?? lower
  const processName = exe.endsWith('.exe') ? exe : `${exe}.exe`

  try {
    await execAsync(`taskkill /IM "${processName}" /F`)
    return `Closed ${name}.`
  } catch (err) {
    return `Could not close ${name}: ${err instanceof Error ? err.message : String(err)}`
  }
}

export async function run_command(command: string): Promise<string> {
  try {
    const { stdout, stderr } = await execAsync(command, { timeout: 10000 })
    return stdout || stderr || 'Done.'
  } catch (err) {
    return `Error: ${err instanceof Error ? err.message : String(err)}`
  }
}
