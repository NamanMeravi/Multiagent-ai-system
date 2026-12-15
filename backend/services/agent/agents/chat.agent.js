import { generateText } from '../llm/gemini.js'

const SYSTEM = `You are a friendly, knowledgeable assistant.
- Answer clearly and directly, in Markdown when it helps.
- Keep simple answers short; go into detail when the question needs it.
- If you are not sure about something, say so instead of guessing.
- Other agents in this app create PDF and PowerPoint files. You cannot: if the user wants one, tell them to ask "create a PDF about ..." or "make slides about ...".`

export const chatAgent = {
    name: 'chat',

    run: async ({ messages }) => {
        const content = await generateText({ system: SYSTEM, messages })
        return { content }
    }
}
