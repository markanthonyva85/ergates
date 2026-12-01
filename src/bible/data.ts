import type { Version } from '../store'
import { BOOKS } from './books'

export type Book = { code: string; name: string; chapters: string[][] }
export type Bible = { name: string; books: Book[] }

export const VERSIONS: { id: Version; label: string; full: string; ready: boolean }[] = [
  { id: 'kjv', label: 'KJV', full: 'King James Version', ready: true },
  { id: 'hil', label: 'Hiligaynon', full: 'Ang Pulong sang Dios', ready: true },
  { id: 'tgl', label: 'Ang Biblia 1905', full: 'Ang Dating Biblia 1905', ready: false },
]

const cache: Partial<Record<Version, Promise<Bible>>> = {}

export function loadBible(v: Version): Promise<Bible> {
  if (!cache[v]) {
    cache[v] = fetch(`${import.meta.env.BASE_URL}bibles/${v}.json`)
      .then((r) => { if (!r.ok) throw new Error(`Bible ${v} not found`); return r.json() })
      .then((d: { name: string; books: [string, string, string[][]][] }) => ({
        name: d.name, books: d.books.map(([code, name, chapters]) => ({ code, name, chapters })),
      }))
    cache[v]!.catch(() => { delete cache[v] })
  }
  return cache[v]!
}

export const bookName = (bible: Bible | undefined, b: number) => bible?.books[b]?.name ?? BOOKS[b].en

export function verseRange(bible: Bible, b: number, c: number, v: number, vEnd?: number) {
  const ch = bible.books[b]?.chapters[c - 1]
  if (!ch) return ''
  const end = Math.min(vEnd ?? v, ch.length)
  const parts: string[] = []
  for (let i = v; i <= end; i++) if (ch[i - 1]) parts.push(ch[i - 1])
  return parts.join(' ')
}

export type Hit = { b: number; c: number; v: number; text: string }
export function searchBible(bible: Bible, query: string, limit = 80): { hits: Hit[]; total: number } {
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 1 || /\d/.test(w))
  if (!words.length) return { hits: [], total: 0 }
  const hits: Hit[] = []
  let total = 0
  bible.books.forEach((bk, b) => bk.chapters.forEach((ch, c) => ch.forEach((text, v) => {
    if (!text) return
    const low = text.toLowerCase()
    if (words.every((w) => low.includes(w))) { total++; if (hits.length < limit) hits.push({ b, c: c + 1, v: v + 1, text }) }
  })))
  return { hits, total }
}
