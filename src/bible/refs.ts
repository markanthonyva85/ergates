import { BOOKS } from './books'
import type { Ref } from '../store'

const norm = (s: string) => s.toLowerCase().replace(/[\s.]/g, '').replace(/^(i{1,3})(?=[a-z])/, (m) => String(m.length))
const index = new Map<string, number>()
BOOKS.forEach((b, i) => {
  index.set(norm(b.en), i)
  b.alias.split(' ').forEach((a) => index.set(a, i))
})

export type ParsedRef = { b: number; c: number; v?: number; vEnd?: number }

export function bookIndex(name: string) { return index.get(norm(name)) }

export function parseRef(input: string): ParsedRef | null {
  const m = input.trim().match(/^((?:[1-3]|i{1,3})\s*)?([a-z][a-z .]*?)\.?\s*(?:(\d{1,3})(?:\s*[:.]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?)?$/i)
  if (!m) return null
  const b = index.get(norm((m[1] ?? '') + m[2]))
  if (b === undefined) return null
  return { b, c: m[3] ? Number(m[3]) : 1, v: m[4] ? Number(m[4]) : undefined, vEnd: m[5] ? Number(m[5]) : undefined }
}

export function findRefs(text: string): { label: string; ref: ParsedRef }[] {
  const out: { label: string; ref: ParsedRef }[] = []
  const seen = new Set<string>()
  const re = /\b((?:[1-3]|I{1,3})\s?)?([A-Za-z]{2,}\.?(?:\s?of\s?[A-Za-z]+)?)\s+(\d{1,3})\s?:\s?(\d{1,3})(?:\s?[-–]\s?(\d{1,3}))?/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    const b = index.get(norm((m[1] ?? '') + m[2]))
    if (b === undefined) continue
    const ref: ParsedRef = { b, c: Number(m[3]), v: Number(m[4]), vEnd: m[5] ? Number(m[5]) : undefined }
    const label = refLabel(ref)
    if (!seen.has(label)) { seen.add(label); out.push({ label, ref }) }
  }
  return out
}

export function refLabel(r: ParsedRef | Ref, name?: string) {
  const book = name ?? BOOKS[r.b].en
  const v = 'v' in r && r.v ? `:${r.v}` : ''
  const end = 'vEnd' in r && r.vEnd && r.vEnd !== r.v ? `-${r.vEnd}` : ''
  return `${book} ${r.c}${v}${end}`
}
