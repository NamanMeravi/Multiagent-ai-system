import { z } from 'zod'

// What the LLM must send when it calls this tool
const schema = z.object({
    query: z.string().min(1).describe('What to search the web for'),
    maxResults: z.number().int().min(1).max(10).default(5).describe('How many results (1-10)')
})

export const searchTool = {
    name: 'web_search',
    description: 'Search the web for current or factual information. Cite results as [1], [2], ...',
    schema,

    // sources: every source found so far for this answer; new ones are added to it.
    // Saved on the message and shown by SourcesList in the frontend.
    run: async (args, { sources }) => {
        const { query, maxResults } = schema.parse(args)

        const res = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.TAVILY_API_KEY}`
            },
            body: JSON.stringify({ query, max_results: maxResults }),
            signal: AbortSignal.timeout(15_000)
        })

        if (!res.ok) throw new Error(`Tavily search failed: ${res.status}`)

        const { results = [] } = await res.json()

        // Text for the LLM, numbered so its [n] citations match the sources list.
        // A page found by an earlier search keeps its number.
        const content = results.map((r) => {
            let index = sources.findIndex((s) => s.url === r.url)
            if (index === -1) {
                index = sources.push({ title: r.title || r.url, url: r.url }) - 1
            }
            return `[${index + 1}] ${r.title}\n${r.url}\n${r.content}`
        })

        return content.join('\n\n') || 'No results found.'
    }
}
