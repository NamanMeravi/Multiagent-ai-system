import { z } from 'zod'
import { generateObject } from '../llm/gemini.js'
import { buildPdf } from '../files/pdf.builder.js'
import { saveFile } from '../files/storage.js'

const schema = z.object({
    title: z.string().min(1).describe('Document title'),
    summary: z.string().min(1).describe('One or two sentences for the chat: what the document covers'),
    sections: z.array(z.object({
        heading: z.string().min(1),
        paragraphs: z.array(z.string()).describe('Full paragraphs, can be empty if the bullets say it all'),
        bullets: z.array(z.string()).describe('Key points, can be empty')
    })).min(1)
})

const SYSTEM = `You write documents that are turned into a PDF.
- Write the complete document the user asked for, not an outline.
- Use 4 to 8 sections unless the user asks for another length.
- Plain text only: no Markdown, no emoji.
- Do not invent statistics, quotes or sources. Leave out numbers you are not sure about.
- If the user asks to change an earlier document, write the full new version.
- The PDF font has no Indic, Arabic, Chinese, Japanese or Korean letters. If the user wants such a language, write in English and say so in the summary.`

export const pdfAgent = {
    name: 'pdf',

    // The LLM writes the content as JSON, our code turns it into the file
    run: async ({ messages, userId }) => {
        const pdf = await generateObject({ system: SYSTEM, messages, schema })
        const buffer = await buildPdf(pdf)
        const file = await saveFile({ userId, title: pdf.title, type: 'pdf', buffer })

        // The section list also tells the agent what it made, for follow-ups like "add a section on cost"
        const outline = pdf.sections.map((s) => `- ${s.heading}`).join('\n')
        return { content: `${pdf.summary}\n\n**In this document**\n${outline}`, files: [file] }
    }
}
