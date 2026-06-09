import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { config } from 'dotenv'

config({ path: resolve('.env') })

const KEYS = {
  'process.env.ANTHROPIC_API_KEY': JSON.stringify(process.env.ANTHROPIC_API_KEY ?? ''),
  'process.env.GROQ_API_KEY': JSON.stringify(process.env.GROQ_API_KEY ?? ''),
  'process.env.TAVILY_API_KEY': JSON.stringify(process.env.TAVILY_API_KEY ?? ''),
}

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    define: KEYS,
    resolve: {
      alias: {
        '@main': resolve('src/main')
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()]
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer')
      }
    },
    plugins: [react()]
  }
})
