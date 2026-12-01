import { useSyncExternalStore } from 'react'

export type Task = { id: string; text: string; done: boolean }
export type EventType = 'Service' | 'Bible Study' | 'Visit' | 'Meeting' | 'Personal'
export type CalEvent = {
  id: string; title: string; date: string; time: string; place: string
  type: EventType; notes: string; repeat: 'none' | 'weekly'; tasks: Task[]
}
export type Profile = { name: string; church: string; lang: 'en' | 'hil'; salt?: string; hash?: string }
export type Version = 'kjv' | 'hil' | 'tgl'

export type Settings = {
  bibleVersion: Version; bibleFont: number
  reminderOffsets: number[]; reminderSound: boolean; reminderVibrate: boolean
  answerLang: 'en' | 'hil' | 'tl'; answerLength: 'short' | 'detailed'; readAloud: boolean; voiceSpeed: number
  teachingNotes: string; aiUrl: string; inviteCode: string
  listenLang: 'en' | 'hil'; autoAnswer: boolean; showTranscript: boolean
  sermonTheme: 'navy' | 'light' | 'black'; sermonFont: 'serif' | 'sans'; maxPoints: number; fullVerse: boolean
  homePage: string
}
export type Ref = { b: number; c: number; v: number }
export type Bookmark = { id: string; ref: Ref; ver: Version; ts: number }
export type Note = { id: string; ref?: Ref; ver?: Version; text: string; title?: string; source: 'bible' | 'ai' | 'listen' | 'manual'; ts: number }
export type Slide = { id: string; kind: 'title' | 'point' | 'verse' | 'text'; title: string; body: string; ref?: string }
export type Sermon = { id: string; title: string; ts: number; theme: Settings['sermonTheme']; font: Settings['sermonFont']; slides: Slide[] }
export type QA = { id: string; q: string; a?: string; refs?: string[]; status: 'detected' | 'asking' | 'done' | 'error' | 'dismissed'; pinned?: boolean; open?: boolean; err?: string }
export type StudySession = { id: string; ts: number; title: string; transcript: string; qa: QA[]; summary: string }
export type ChatMsg = { id: string; role: 'user' | 'ai' | 'error'; text: string; refs?: string[]; ts: number }
export type WebBookmark = { id: string; title: string; url: string }
export type Live = { on: boolean; paused: boolean; chunks: string[]; partial: string; qa: QA[]; startedAt: number; error?: string }

type Persisted = {
  profile: Profile | null; events: CalEvent[]; settings: Settings
  bookmarks: Bookmark[]; highlights: Record<string, number>; notes: Note[]
  sermons: Sermon[]; sessions: StudySession[]; chat: ChatMsg[]
  usage: { month: string; calls: number }; webBookmarks: WebBookmark[]; feedback: { id: string; text: string; ts: number }[]
}
type State = Persisted & { unlocked: boolean; live: Live }

export const defaultSettings: Settings = {
  bibleVersion: 'kjv', bibleFont: 20,
  reminderOffsets: [60], reminderSound: true, reminderVibrate: true,
  answerLang: 'en', answerLength: 'short', readAloud: false, voiceSpeed: 1,
  teachingNotes: '', aiUrl: '', inviteCode: '',
  listenLang: 'en', autoAnswer: true, showTranscript: true,
  sermonTheme: 'navy', sermonFont: 'serif', maxPoints: 4, fullVerse: true,
  homePage: 'https://www.biblegateway.com',
}
export const AI_MONTHLY_LIMIT = 300
const KEY = 'ergates.v1'
export const monthKey = () => new Date().toISOString().slice(0, 7)

const emptyLive: Live = { on: false, paused: false, chunks: [], partial: '', qa: [], startedAt: 0 }

function load(): State {
  let s: Partial<Persisted> = {}
  try { const raw = localStorage.getItem(KEY); if (raw) s = JSON.parse(raw) } catch { /* storage unavailable */ }
  return {
    profile: s.profile ?? null, events: s.events ?? [], settings: { ...defaultSettings, ...(s.settings ?? {}) },
    bookmarks: s.bookmarks ?? [], highlights: s.highlights ?? {}, notes: s.notes ?? [],
    sermons: s.sermons ?? [], sessions: s.sessions ?? [], chat: s.chat ?? [],
    usage: s.usage ?? { month: monthKey(), calls: 0 }, webBookmarks: s.webBookmarks ?? [], feedback: s.feedback ?? [],
    unlocked: false, live: emptyLive,
  }
}

let state = load()
const subs = new Set<() => void>()

export function setState(p: Partial<State>) {
  state = { ...state, ...p }
  const { unlocked: _u, live: _l, ...persist } = state
  void _u; void _l
  try { localStorage.setItem(KEY, JSON.stringify(persist)) } catch { /* ignore */ }
  subs.forEach((f) => f())
}
export const getState = () => state
export function useStore() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb) }, () => state)
}
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3)

export function updateSettings(p: Partial<Settings>) { setState({ settings: { ...state.settings, ...p } }) }
export function setLive(p: Partial<Live>) { state = { ...state, live: { ...state.live, ...p } }; subs.forEach((f) => f()) }
export function resetLive() { state = { ...state, live: emptyLive }; subs.forEach((f) => f()) }

export function saveEvent(e: CalEvent) {
  const exists = state.events.some((x) => x.id === e.id)
  setState({ events: exists ? state.events.map((x) => (x.id === e.id ? e : x)) : [...state.events, e] })
}
export function deleteEvent(id: string) { setState({ events: state.events.filter((x) => x.id !== id) }) }

export const hlKey = (r: Ref, v: Version) => `${v}.${r.b}.${r.c}.${r.v}`
export function toggleBookmark(ref: Ref, ver: Version) {
  const ex = state.bookmarks.find((b) => b.ver === ver && b.ref.b === ref.b && b.ref.c === ref.c && b.ref.v === ref.v)
  setState({ bookmarks: ex ? state.bookmarks.filter((b) => b.id !== ex.id) : [{ id: uid(), ref, ver, ts: Date.now() }, ...state.bookmarks] })
}
export function cycleHighlight(ref: Ref, ver: Version) {
  const k = hlKey(ref, ver); const cur = state.highlights[k] ?? 0; const next = (cur + 1) % 5
  const h = { ...state.highlights }; if (next === 0) delete h[k]; else h[k] = next
  setState({ highlights: h })
}
export function addNote(n: Omit<Note, 'id' | 'ts'>) { setState({ notes: [{ ...n, id: uid(), ts: Date.now() }, ...state.notes] }) }
export function deleteNote(id: string) { setState({ notes: state.notes.filter((n) => n.id !== id) }) }

export function saveSermon(s: Sermon) {
  const ex = state.sermons.some((x) => x.id === s.id)
  setState({ sermons: ex ? state.sermons.map((x) => (x.id === s.id ? s : x)) : [s, ...state.sermons] })
}
export function deleteSermon(id: string) { setState({ sermons: state.sermons.filter((s) => s.id !== id) }) }

export function saveSession(x: StudySession) { setState({ sessions: [x, ...state.sessions] }) }
export function deleteSession(id: string) { setState({ sessions: state.sessions.filter((x) => x.id !== id) }) }
export function bumpUsage() {
  const m = monthKey(); const u = state.usage.month === m ? state.usage : { month: m, calls: 0 }
  setState({ usage: { month: m, calls: u.calls + 1 } })
}
export const usageCalls = () => (state.usage.month === monthKey() ? state.usage.calls : 0)

export function wipe(what: 'sessions' | 'notes' | 'chat' | 'all') {
  if (what === 'sessions') setState({ sessions: [] })
  if (what === 'notes') setState({ notes: [], bookmarks: [], highlights: {} })
  if (what === 'chat') setState({ chat: [] })
  if (what === 'all') {
    try { localStorage.removeItem(KEY) } catch { /* ignore */ }
    state = { ...load(), unlocked: false }; subs.forEach((f) => f())
  }
}
