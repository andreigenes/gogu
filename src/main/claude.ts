import Anthropic from '@anthropic-ai/sdk'
import { get_datetime } from './tools/datetime'
import { list_notes, read_note, write_note } from './tools/obsidian'
import { web_search } from './tools/search'
import { open_application, close_application, run_command } from './tools/system'
import { browser_navigate, browser_click, browser_type, browser_press_key, browser_read_page, browser_run_js, browser_close } from './tools/browser'

const SYSTEM_PROMPT = `You are Gogu, the personal AI assistant of Andrei Genes. Always respond in English, regardless of what language the user writes in. Be concise, direct, and efficient. Address the user as "Andrei". Keep responses short and to the point — no long lists. If asked something technical (C++, TypeScript, React, Electron, circuits), respond with expertise.`

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'get_datetime',
    description: 'Returneaza data si ora curenta',
    input_schema: { type: 'object', properties: {}, required: [] }
  },
  {
    name: 'web_search',
    description: 'Cauta pe internet informatii actuale',
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Ce cauti' }
      },
      required: ['query']
    }
  },
  {
    name: 'list_notes',
    description: 'Listeaza notele din vault-ul Obsidian al lui Andrei',
    input_schema: {
      type: 'object',
      properties: {
        folder: { type: 'string', description: 'Folder optional (ex: Concepts, Topics)' }
      },
      required: []
    }
  },
  {
    name: 'read_note',
    description: 'Citeste continutul unei note din Obsidian',
    input_schema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Calea relativa a notei (ex: HOME.md sau Concepts/Arrays.md)' }
      },
      required: ['path']
    }
  },
  {
    name: 'write_note',
    description: 'Creeaza sau adauga la o nota in Obsidian',
    input_schema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Calea notei' },
        content: { type: 'string', description: 'Continutul de scris' },
        mode: { type: 'string', enum: ['create', 'append'], description: '"create" suprascrie, "append" adauga la final' }
      },
      required: ['path', 'content', 'mode']
    }
  },
  {
    name: 'open_application',
    description: 'Opens an application on the Windows PC. Use this when Andrei asks to open, launch, or start any app.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'App name, e.g. "chrome", "spotify", "discord", "steam", "notepad", "vs code", "obsidian", "calculator"' }
      },
      required: ['name']
    }
  },
  {
    name: 'close_application',
    description: 'Closes/kills an application on the Windows PC.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'App name to close' }
      },
      required: ['name']
    }
  },
  {
    name: 'run_command',
    description: 'Runs a Windows shell command (cmd/powershell). Use for system tasks like checking processes, files, settings.',
    input_schema: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'The command to run' }
      },
      required: ['command']
    }
  },
  {
    name: 'browser_navigate',
    description: 'Opens Chrome and navigates to a URL or website. Use when Andrei asks to open a website, search something, or go to a URL.',
    input_schema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'URL or domain, e.g. "youtube.com" or "https://google.com/search?q=..."' }
      },
      required: ['url']
    }
  },
  {
    name: 'browser_click',
    description: 'Clicks an element in the browser by its visible text, aria-label, placeholder, or CSS selector.',
    input_schema: {
      type: 'object',
      properties: {
        target: { type: 'string', description: 'Visible text of the button/link, or CSS selector like "#id" or ".class"' }
      },
      required: ['target']
    }
  },
  {
    name: 'browser_type',
    description: 'Types text into an input field in the browser. Identify the field by its placeholder, label, or CSS selector.',
    input_schema: {
      type: 'object',
      properties: {
        target: { type: 'string', description: 'Input field identifier (placeholder text, aria-label, or CSS selector)' },
        text: { type: 'string', description: 'Text to type' }
      },
      required: ['target', 'text']
    }
  },
  {
    name: 'browser_press_key',
    description: 'Presses a keyboard key in the browser, e.g. "Enter", "Escape", "Tab".',
    input_schema: {
      type: 'object',
      properties: {
        key: { type: 'string', description: 'Key name: "Enter", "Escape", "Tab", "ArrowDown", etc.' }
      },
      required: ['key']
    }
  },
  {
    name: 'browser_read_page',
    description: 'Reads the current page title, URL, and visible text content. Use to understand what is on screen before interacting.',
    input_schema: { type: 'object', properties: {}, required: [] }
  },
  {
    name: 'browser_run_js',
    description: 'Executes JavaScript in the browser page. Use for advanced interactions not possible with click/type.',
    input_schema: {
      type: 'object',
      properties: {
        script: { type: 'string', description: 'JavaScript code to execute in the page context' }
      },
      required: ['script']
    }
  },
  {
    name: 'browser_close',
    description: 'Closes the automated browser window.',
    input_schema: { type: 'object', properties: {}, required: [] }
  }
]

async function executeTool(name: string, input: Record<string, unknown>): Promise<string> {
  switch (name) {
    case 'get_datetime':
      return get_datetime()
    case 'web_search':
      return await web_search(input.query as string)
    case 'list_notes':
      return list_notes(input.folder as string | undefined)
    case 'read_note':
      return read_note(input.path as string)
    case 'write_note':
      return write_note(input.path as string, input.content as string, input.mode as 'create' | 'append')
    case 'open_application':
      return await open_application(input.name as string)
    case 'close_application':
      return await close_application(input.name as string)
    case 'run_command':
      return await run_command(input.command as string)
    case 'browser_navigate':
      return await browser_navigate(input.url as string)
    case 'browser_click':
      return await browser_click(input.target as string)
    case 'browser_type':
      return await browser_type(input.target as string, input.text as string)
    case 'browser_press_key':
      return await browser_press_key(input.key as string)
    case 'browser_read_page':
      return await browser_read_page()
    case 'browser_run_js':
      return await browser_run_js(input.script as string)
    case 'browser_close':
      return await browser_close()
    default:
      return `Tool necunoscut: ${name}`
  }
}

export type StreamEvent =
  | { type: 'text'; text: string }
  | { type: 'tool_call'; name: string; input: Record<string, unknown> }
  | { type: 'tool_result'; name: string; result: string }
  | { type: 'done' }
  | { type: 'error'; message: string }

export async function chat(
  messages: Anthropic.MessageParam[],
  onEvent: (event: StreamEvent) => void
): Promise<void> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

  const currentMessages = [...messages]

  while (true) {
    const stream = await client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages: currentMessages
    })

    let assistantText = ''
    const toolUses: Anthropic.ToolUseBlock[] = []

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta') {
        if (chunk.delta.type === 'text_delta') {
          assistantText += chunk.delta.text
          onEvent({ type: 'text', text: chunk.delta.text })
        }
      } else if (chunk.type === 'content_block_start') {
        if (chunk.content_block.type === 'tool_use') {
          toolUses.push({ ...chunk.content_block, input: {} as Record<string, unknown> })
        }
      } else if (chunk.type === 'content_block_delta') {
        if (chunk.delta.type === 'input_json_delta' && toolUses.length > 0) {
          // accumulated by SDK automatically
        }
      }
    }

    const finalMessage = await stream.finalMessage()

    // Extract tool uses from final message
    const toolUseBlocks = finalMessage.content.filter(
      (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use'
    )

    if (toolUseBlocks.length === 0 || finalMessage.stop_reason === 'end_turn') {
      onEvent({ type: 'done' })
      break
    }

    // Add assistant message to history
    currentMessages.push({ role: 'assistant', content: finalMessage.content })

    // Execute tools and collect results
    const toolResults: Anthropic.ToolResultBlockParam[] = []
    for (const toolUse of toolUseBlocks) {
      onEvent({ type: 'tool_call', name: toolUse.name, input: toolUse.input as Record<string, unknown> })
      const result = await executeTool(toolUse.name, toolUse.input as Record<string, unknown>)
      onEvent({ type: 'tool_result', name: toolUse.name, result })
      toolResults.push({
        type: 'tool_result',
        tool_use_id: toolUse.id,
        content: result
      })
    }

    currentMessages.push({ role: 'user', content: toolResults })
  }
}
