import { app, BrowserWindow, globalShortcut, ipcMain, session } from 'electron'
import { join } from 'path'
import { config } from 'dotenv'
import { registerIpcHandlers } from './ipc'
import { loadConfig, saveConfig, applyConfig } from './config'
import { autoUpdater } from 'electron-updater'

// Load .env as fallback (dev mode)
config({ path: join(__dirname, '../../.env') })

// Apply saved config (overrides .env in production)
const savedConfig = loadConfig()
if (savedConfig) applyConfig(savedConfig)

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 820,
    height: 640,
    minWidth: 600,
    minHeight: 480,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    },
    show: false,
    title: 'G.O.G.U'
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.maximize()
    mainWindow?.show()
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    const allowed = ['media', 'microphone', 'audioCapture']
    callback(allowed.includes(permission))
  })
  session.defaultSession.setPermissionCheckHandler((_wc, permission) => {
    return ['media', 'microphone', 'audioCapture'].includes(permission)
  })

  createWindow()
  registerIpcHandlers()

  // Config IPC — used by setup screen
  ipcMain.handle('jarvis:has-config', () => {
    return !!(process.env.ANTHROPIC_API_KEY && process.env.GROQ_API_KEY)
  })
  ipcMain.handle('jarvis:save-config', (_e, cfg) => {
    saveConfig(cfg)
    applyConfig(cfg)
  })

  globalShortcut.register('Alt+J', () => {
    if (!mainWindow) return
    mainWindow.isVisible() ? mainWindow.hide() : (mainWindow.show(), mainWindow.focus())
  })

  ipcMain.handle('jarvis:toggle-always-on-top', () => {
    if (!mainWindow) return false
    const current = mainWindow.isAlwaysOnTop()
    mainWindow.setAlwaysOnTop(!current)
    return !current
  })

  ipcMain.handle('jarvis:minimize', () => mainWindow?.minimize())
  ipcMain.handle('jarvis:close', () => mainWindow?.hide())

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })

  // Auto-update: check silently, install on next restart
  if (!process.env.ELECTRON_RENDERER_URL) {
    autoUpdater.checkForUpdatesAndNotify()
    autoUpdater.on('update-downloaded', () => {
      mainWindow?.webContents.send('jarvis:update-ready')
    })
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})
