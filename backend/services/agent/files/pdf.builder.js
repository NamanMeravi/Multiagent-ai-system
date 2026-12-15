import { createRequire } from 'node:module'
import path from 'node:path'
import PDFDocument from 'pdfkit'
import { plainText } from './storage.js'

// PDF's built-in fonts only cover Western Europe. DejaVu adds ₹, →, Greek, Cyrillic, ...
const require = createRequire(import.meta.url)
const FONT_DIR = path.join(path.dirname(require.resolve('dejavu-fonts-ttf/package.json')), 'ttf')

const COLORS = { brand: '#4f46e5', heading: '#0f172a', text: '#334155', muted: '#94a3b8' }

// { title, sections: [{ heading, paragraphs, bullets }] } -> PDF Buffer
export const buildPdf = ({ title, sections }) =>
    new Promise((resolve, reject) => {
        // bufferPages: keep pages in memory, so "Page 1 of 3" can be added at the end
        const doc = new PDFDocument({ size: 'A4', margin: 60, bufferPages: true, info: { Title: plainText(title) } })
        const chunks = []
        doc.on('data', (chunk) => chunks.push(chunk))
        doc.on('end', () => resolve(Buffer.concat(chunks)))
        doc.on('error', reject)

        doc.registerFont('regular', path.join(FONT_DIR, 'DejaVuSans.ttf'))
        doc.registerFont('bold', path.join(FONT_DIR, 'DejaVuSans-Bold.ttf'))

        doc.font('bold').fontSize(22).fillColor(COLORS.heading).text(plainText(title))
        doc.moveDown(0.4)
        doc.rect(doc.x, doc.y, 60, 3).fill(COLORS.brand)
        doc.moveDown(1.5)

        for (const { heading, paragraphs = [], bullets = [] } of sections) {
            // Don't leave a heading alone at the bottom of a page
            if (doc.y > doc.page.height - 150) doc.addPage()

            doc.font('bold').fontSize(14).fillColor(COLORS.brand).text(plainText(heading))
            doc.moveDown(0.5)
            doc.font('regular').fontSize(10.5).fillColor(COLORS.text)

            for (const paragraph of paragraphs) {
                doc.text(plainText(paragraph), { lineGap: 3 })
                doc.moveDown(0.6)
            }
            if (bullets.length > 0) {
                doc.list(bullets.map(plainText), { bulletRadius: 2, textIndent: 14, lineGap: 3, paragraphGap: 3 })
                doc.moveDown(0.6)
            }
            doc.moveDown(0.6)
        }

        const { count } = doc.bufferedPageRange()
        for (let i = 0; i < count; i++) {
            doc.switchToPage(i)
            // Writing below the bottom margin would otherwise start a new page
            doc.page.margins.bottom = 0
            doc.font('regular').fontSize(8).fillColor(COLORS.muted)
                .text(`Page ${i + 1} of ${count}`, 60, doc.page.height - 40, { align: 'center', width: doc.page.width - 120 })
        }

        doc.end()
    })
