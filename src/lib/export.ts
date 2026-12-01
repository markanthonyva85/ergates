import type { Sermon } from '../store'
import { THEMES } from './slides'
import { saveAndShareFile } from './native'

const safeName = (s: string) => (s.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'sermon').slice(0, 50)
const hex = (c: string) => c.replace('#', '')

export async function exportPptx(sermon: Sermon) {
  const { default: PptxGenJS } = await import('pptxgenjs')
  const t = THEMES[sermon.theme]
  const face = sermon.font === 'serif' ? 'Georgia' : 'Arial'
  const p = new PptxGenJS()
  p.layout = 'LAYOUT_WIDE'
  p.title = sermon.title
  sermon.slides.forEach((s) => {
    const slide = p.addSlide()
    slide.background = { color: hex(t.bg) }
    if (s.kind === 'title') {
      slide.addText(s.title, { x: 0.8, y: 2.3, w: 11.7, h: 2, fontFace: face, fontSize: 54, bold: true, color: hex(t.fg), align: 'center', valign: 'middle', fit: 'shrink' })
      slide.addShape(p.ShapeType.rect, { x: 5.9, y: 4.5, w: 1.5, h: 0.06, fill: { color: hex(t.accent) }, line: { color: hex(t.accent), width: 0 } })
      if (s.body) slide.addText(s.body, { x: 1, y: 4.8, w: 11.3, h: 0.8, fontFace: face, fontSize: 24, color: hex(t.muted), align: 'center' })
    } else if (s.kind === 'verse') {
      slide.addText(s.body || s.title, { x: 1, y: 1.2, w: 11.3, h: 4.3, fontFace: face, fontSize: s.body ? 36 : 54, italic: !!s.body, color: hex(t.fg), align: 'center', valign: 'middle', fit: 'shrink' })
      if (s.body) slide.addText(s.title, { x: 1, y: 5.8, w: 11.3, h: 0.7, fontFace: face, fontSize: 26, bold: true, color: hex(t.accent), align: 'center' })
    } else {
      if (s.title) slide.addText(s.title, { x: 0.8, y: 0.6, w: 11.7, h: 1.2, fontFace: face, fontSize: 40, bold: true, color: hex(t.accent), valign: 'middle', fit: 'shrink' })
      const bullets = s.body.split('\n').filter(Boolean).map((line) => ({ text: line, options: { bullet: s.kind === 'point', breakLine: true } }))
      if (bullets.length) slide.addText(bullets, { x: 0.9, y: s.title ? 2.0 : 1.2, w: 11.5, h: s.title ? 4.8 : 5.6, fontFace: face, fontSize: 30, color: hex(t.fg), valign: 'top', paraSpaceAfter: 14, fit: 'shrink' })
    }
  })
  const base64 = (await p.write({ outputType: 'base64' })) as string
  return saveAndShareFile(`${safeName(sermon.title)}.pptx`, base64, 'application/vnd.openxmlformats-officedocument.presentationml.presentation')
}

export async function exportPdf(sermon: Sermon) {
  const { jsPDF } = await import('jspdf')
  const t = THEMES[sermon.theme]
  const W = 338.67, H = 190.5
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [W, H] })
  const font = sermon.font === 'serif' ? 'times' : 'helvetica'
  const rgb = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)] as const
  sermon.slides.forEach((s, i) => {
    if (i) doc.addPage([W, H], 'landscape')
    doc.setFillColor(...rgb(t.bg)); doc.rect(0, 0, W, H, 'F')
    const put = (text: string, y: number, size: number, color: string, style: 'normal' | 'bold' | 'italic', align: 'left' | 'center') => {
      doc.setFont(font, style); doc.setFontSize(size); doc.setTextColor(...rgb(color))
      const lines = doc.splitTextToSize(text, W - 50) as string[]
      doc.text(lines, align === 'center' ? W / 2 : 25, y, { align, baseline: 'top' })
      return lines.length * size * 0.45
    }
    if (s.kind === 'title') {
      put(s.title, H / 2 - 20, 54, t.fg, 'bold', 'center')
      doc.setFillColor(...rgb(t.accent)); doc.rect(W / 2 - 15, H / 2 + 28, 30, 1.4, 'F')
    } else if (s.kind === 'verse') {
      const h = put(s.body || s.title, 38, s.body ? 34 : 50, t.fg, s.body ? 'italic' : 'bold', 'center')
      if (s.body) put(s.title, Math.min(H - 30, 38 + h + 14), 24, t.accent, 'bold', 'center')
    } else {
      let y = 22
      if (s.title) y += put(s.title, y, 36, t.accent, 'bold', 'left') + 12
      s.body.split('\n').filter(Boolean).forEach((line) => { y += put(s.kind === 'point' ? `•  ${line}` : line, y, 26, t.fg, 'normal', 'left') + 6 })
    }
  })
  const base64 = doc.output('datauristring').split(',')[1]
  return saveAndShareFile(`${safeName(sermon.title)}.pdf`, base64, 'application/pdf')
}
