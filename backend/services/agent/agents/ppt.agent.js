import { z } from 'zod'
import { generateObject } from '../llm/gemini.js'
import { buildPptx } from '../files/ppt.builder.js'
import { saveFile } from '../files/storage.js'

const schema = z.object({
    title: z.string().min(1).describe('Presentation title, shown on the cover slide'),
    subtitle: z.string().describe('One short line under the title'),
    summary: z.string().min(1).describe('One or two sentences for the chat: what the deck covers'),
    slides: z.array(z.object({
        title: z.string().min(1),
        bullets: z.array(z.string()).min(1).describe('3 to 6 short points, at most 15 words each'),
        notes: z.string().describe('What the presenter says on this slide, 2 to 4 sentences')
    })).min(1).describe('The slides after the cover')
})

const SYSTEM = `You write presentations that are turned into a PowerPoint file.
- A cover slide is added automatically and counts as slide 1: for "5 slides", return 4 slides.
- Use 6 to 9 slides after the cover unless the user asks for another number.
- One idea per slide. Keep bullets short; put details in the notes.
- Plain text only: no Markdown, no emoji.
- Do not invent statistics, quotes or sources. Leave out numbers you are not sure about.
- If the user asks to change an earlier deck, write the full new version.`

export const pptAgent = {
    name: 'ppt',

    // The LLM writes the content as JSON, our code turns it into the file
    run: async ({ messages, userId }) => {
        const deck = await generateObject({ system: SYSTEM, messages, schema })
        const buffer = await buildPptx(deck)
        const file = await saveFile({ userId, title: deck.title, type: 'pptx', buffer })

        const outline = [deck.title, ...deck.slides.map((s) => s.title)].map((t, i) => `${i + 1}. ${t}`).join('\n')
        return { content: `${deck.summary}\n\n**Slides**\n${outline}`, files: [file] }
    }
}
