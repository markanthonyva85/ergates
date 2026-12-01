import { BOOKS } from '../bible/books'
import { verseRange, type Bible } from '../bible/data'
import { findRefs, parseRef, refLabel } from '../bible/refs'
import { uid, type Settings, type Slide } from '../store'

export type Theme = { bg: string; fg: string; accent: string; muted: string }
export const THEMES: Record<Settings['sermonTheme'], Theme> = {
  navy: { bg: '#0b0d14', fg: '#f1efe8', accent: '#d4b36a', muted: '#9aa3ba' },
  light: { bg: '#f7f3ea', fg: '#1b1b1b', accent: '#8a6b21', muted: '#6b665a' },
  black: { bg: '#000000', fg: '#ffffff', accent: '#d4b36a', muted: '#a0a0a0' },
}

export const verseSlide = (label: string, body: string): Slide => ({ id: uid(), kind: 'verse', title: label, body, ref: label })

export function verseText(bible: Bible | undefined, label: string) {
  const p = parseRef(label)
  if (!p || !bible || !p.v) return ''
  return verseRange(bible, p.b, p.c, p.v, p.vEnd)
}

const clean = (s: string) => s.replace(/^\s*(?:[-*•]+|\d+[.)]|#+)\s*/, '').trim()
const looksLikeHeading = (l: string) => /^\s*(?:\d+[.)]|point\s*\d+|#+)/i.test(l) || /:\s*$/.test(l) || (l.length <= 60 && !/[.!?]$/.test(l))

export function makeSlides(text: string, opts: { maxPoints: number; fullVerse: boolean; bible?: Bible; title?: string }): Slide[] {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim())
  const firstIdx = lines.findIndex((l) => l)
  if (firstIdx < 0) return []
  const title = (opts.title?.trim() || clean(lines[firstIdx])).replace(/:$/, '')
  const rest = opts.title?.trim() ? lines.slice(firstIdx) : lines.slice(firstIdx + 1)
  const slides: Slide[] = [{ id: uid(), kind: 'title', title, body: '' }]
  const blocks: string[][] = []
  let cur: string[] = []
  for (const l of rest) { if (!l) { if (cur.length) { blocks.push(cur); cur = [] } } else cur.push(l) }
  if (cur.length) blocks.push(cur)
  const usedRefs = new Set<string>()
  for (const block of blocks) {
    let heading = ''; let body = block
    if (block.length > 1 && looksLikeHeading(block[0])) { heading = clean(block[0]).replace(/:$/, ''); body = block.slice(1) }
    else if (block.length === 1 && looksLikeHeading(block[0]) && findRefs(block[0]).length === 0) { heading = clean(block[0]).replace(/:$/, ''); body = [] }
    const bullets = body.map(clean).filter(Boolean)
    const per = Math.max(1, opts.maxPoints)
    if (!bullets.length) slides.push({ id: uid(), kind: 'point', title: heading, body: '' })
    for (let i = 0; i < bullets.length; i += per) {
      slides.push({ id: uid(), kind: 'point', title: heading ? (i ? `${heading} (cont.)` : heading) : '', body: bullets.slice(i, i + per).join('\n') })
    }
    for (const r of findRefs(block.join(' '))) {
      if (usedRefs.has(r.label)) continue
      usedRefs.add(r.label)
      slides.push(verseSlide(r.label, opts.fullVerse ? verseText(opts.bible, r.label) : ''))
    }
  }
  return slides
}

export const bookCount = BOOKS.length
export const labelOf = refLabel
