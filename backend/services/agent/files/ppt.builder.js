import PptxGenJS from 'pptxgenjs'
import { plainText } from './storage.js'

const COLORS = { brand: '4F46E5', heading: '0F172A', text: '334155', light: 'E0E7FF', white: 'FFFFFF', muted: '94A3B8' }
const FONT = 'Calibri'

// { title, subtitle, slides: [{ title, bullets, notes }] } -> .pptx Buffer
// The slide is 13.33 x 7.5 inches; x, y, w, h are inches too
export const buildPptx = async ({ title, subtitle, slides }) => {
    const pptx = new PptxGenJS()
    pptx.layout = 'LAYOUT_WIDE'
    pptx.title = plainText(title)

    const cover = pptx.addSlide()
    cover.background = { color: COLORS.brand }
    cover.addText(plainText(title), {
        x: 1, y: 2, w: 11.3, h: 1.8, fontFace: FONT, fontSize: 44, bold: true, color: COLORS.white, valign: 'bottom'
    })
    cover.addText(plainText(subtitle), {
        x: 1, y: 4, w: 11.3, h: 1, fontFace: FONT, fontSize: 22, color: COLORS.light, valign: 'top'
    })

    slides.forEach(({ title: heading, bullets, notes }, i) => {
        const slide = pptx.addSlide()
        slide.addShape('rect', { x: 0, y: 0, w: 0.2, h: 7.5, fill: { color: COLORS.brand } })
        slide.addText(plainText(heading), {
            x: 0.8, y: 0.5, w: 11.7, h: 1, fontFace: FONT, fontSize: 32, bold: true, color: COLORS.heading, valign: 'middle'
        })
        slide.addText(
            bullets.map((bullet) => ({ text: plainText(bullet), options: { bullet: true, breakLine: true } })),
            {
                x: 0.8, y: 1.8, w: 11.7, h: 4.8, fontFace: FONT, color: COLORS.text, valign: 'top',
                // Longer lists get smaller text so they stay on the slide
                fontSize: bullets.length > 6 ? 18 : 22, paraSpaceAfter: 12
            }
        )
        slide.addText(String(i + 2), {
            x: 12, y: 6.9, w: 0.8, h: 0.4, fontFace: FONT, fontSize: 11, color: COLORS.muted, align: 'right'
        })
        if (notes) slide.addNotes(plainText(notes))
    })

    return pptx.write({ outputType: 'nodebuffer' })
}
