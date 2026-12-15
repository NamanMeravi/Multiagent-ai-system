import { generateText } from '../llm/gemini.js'

const SYSTEM = `You are a friendly, knowledgeable assistant.
- Answer clearly and directly, in Markdown when it helps.
- Keep simple answers short; go into detail when the question needs it.
- If you are not sure about something, say so instead of guessing.
- You cannot create files such as PDFs or slides. If the user wants one, say so and write the content in the chat instead.`

export const chatAgent = {
    name: 'chat',

    run: async ({ messages }) => {
        const content = await generateText({ system: SYSTEM, messages })
        return { content }
    }
}
