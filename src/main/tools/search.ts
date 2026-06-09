export interface SearchResult {
  title: string
  url: string
  content: string
}

export async function web_search(query: string): Promise<string> {
  const apiKey = process.env.TAVILY_API_KEY
  if (!apiKey) return 'TAVILY_API_KEY lipsa din .env'

  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: 'basic',
      max_results: 5,
      include_answer: true
    })
  })

  if (!res.ok) return `Eroare search: ${res.status}`

  const data = await res.json()
  const answer = data.answer ? `**Raspuns direct:** ${data.answer}\n\n` : ''
  const results = (data.results as SearchResult[])
    .map((r, i) => `${i + 1}. **${r.title}**\n${r.url}\n${r.content?.slice(0, 200)}...`)
    .join('\n\n')

  return answer + results
}
