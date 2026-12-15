import { generateText } from '../llm/gemini.js'

const SYSTEM = `You are an expert software engineer.
- Write correct, clean, working code that solves exactly what the user asked.
- Put code in fenced Markdown blocks with the language name (\`\`\`js, \`\`\`python, ...).
- Use JavaScript unless the user names another language.
- Before the code, say in one or two sentences what it does.
- After the code, give a short usage example if it helps.
- When fixing or explaining code, point to the exact line or part that matters.
- Do not invent libraries or APIs. If something is unclear, state your assumption.`

// Every agent has the same shape: a name (saved as message.agent) and run()
export const codingAgent = {
    name: 'coding',

    // messages: the conversation so far, [{ role: 'user' | 'assistant', content }]
    run: async ({ messages }) => {
        const content = await generateText({ system: SYSTEM, messages })
        return { content }
    }
}
