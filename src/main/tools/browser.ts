import puppeteer, { Browser, Page } from 'puppeteer-core'
import { existsSync } from 'fs'

// Common Chrome paths on Windows
const CHROME_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  `C:\\Users\\${process.env.USERNAME}\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe`,
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
]

function findChrome(): string {
  for (const p of CHROME_PATHS) {
    if (existsSync(p)) return p
  }
  throw new Error('Chrome not found. Install Google Chrome.')
}

let browser: Browser | null = null
let page: Page | null = null

async function getPage(): Promise<Page> {
  if (!browser || !browser.connected) {
    browser = await puppeteer.launch({
      executablePath: findChrome(),
      headless: false,
      defaultViewport: null,
      args: ['--start-maximized']
    })
  }
  const pages = await browser.pages()
  if (!page || page.isClosed()) {
    page = pages[0] ?? await browser.newPage()
  }
  return page
}

// Find element by text content, placeholder, aria-label, or CSS selector
async function findElement(p: Page, target: string) {
  // CSS selector
  if (/^[#.\[]/.test(target) || target.includes('>')) {
    return await p.$(target)
  }
  // Try aria-label
  let el = await p.$(`[aria-label="${target}"]`)
  if (el) return el
  // Try placeholder
  el = await p.$(`[placeholder="${target}"]`)
  if (el) return el
  // Try button/link by text
  el = await p.$(`::-p-text(${target})`)
  if (el) return el
  // Try input by name
  el = await p.$(`[name="${target}"]`)
  if (el) return el
  return null
}

export async function browser_navigate(url: string): Promise<string> {
  try {
    const p = await getPage()
    // Add https if no protocol
    const fullUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`
    await p.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 15000 })
    const title = await p.title()
    return `Navigated to: ${title} (${fullUrl})`
  } catch (err) {
    return `Navigate error: ${err instanceof Error ? err.message : String(err)}`
  }
}

export async function browser_click(target: string): Promise<string> {
  try {
    const p = await getPage()
    await p.waitForTimeout(300)
    const el = await findElement(p, target)
    if (!el) return `Could not find element: "${target}"`
    await el.click()
    await p.waitForTimeout(500)
    return `Clicked: "${target}"`
  } catch (err) {
    return `Click error: ${err instanceof Error ? err.message : String(err)}`
  }
}

export async function browser_type(target: string, text: string): Promise<string> {
  try {
    const p = await getPage()
    const el = await findElement(p, target)
    if (!el) return `Could not find input: "${target}"`
    await el.click({ clickCount: 3 }) // select all first
    await el.type(text, { delay: 30 })
    return `Typed "${text}" into "${target}"`
  } catch (err) {
    return `Type error: ${err instanceof Error ? err.message : String(err)}`
  }
}

export async function browser_press_key(key: string): Promise<string> {
  try {
    const p = await getPage()
    await p.keyboard.press(key as 'Enter')
    return `Pressed: ${key}`
  } catch (err) {
    return `Key error: ${err instanceof Error ? err.message : String(err)}`
  }
}

export async function browser_read_page(): Promise<string> {
  try {
    const p = await getPage()
    const url = p.url()
    const title = await p.title()
    // Get visible text, trimmed
    const text = await p.evaluate(() => document.body.innerText)
    const trimmed = text.replace(/\s+/g, ' ').trim().slice(0, 3000)
    return `URL: ${url}\nTitle: ${title}\nContent:\n${trimmed}`
  } catch (err) {
    return `Read error: ${err instanceof Error ? err.message : String(err)}`
  }
}

export async function browser_run_js(script: string): Promise<string> {
  try {
    const p = await getPage()
    const result = await p.evaluate(script)
    return result !== undefined ? String(result) : 'Done.'
  } catch (err) {
    return `JS error: ${err instanceof Error ? err.message : String(err)}`
  }
}

export async function browser_close(): Promise<string> {
  try {
    if (browser) { await browser.close(); browser = null; page = null }
    return 'Browser closed.'
  } catch (err) {
    return `Close error: ${err instanceof Error ? err.message : String(err)}`
  }
}
