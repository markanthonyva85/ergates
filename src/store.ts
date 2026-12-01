import { useSyncExternalStore } from 'react'

export type Task = { id: string; text: string; done: boolean }
export type EventType = 'Service' | 'Bible Study' | 'Visit' | 'Meeting' | 'Personal'
export type CalEvent = {
  id: string; title: string; date: string; time: string; place: string
  type: EventType; notes: string; repeat: 'none' | 'weekly'; tasks: Task[]
}
export type Profile = { name: string; church: string; lang: 'en' | 'hil'; salt?: string; hash?: string }
type State = { profile: Profile | null; events: CalEvent[]; unlocked: boolean }

const KEY = 'ergates.v1'

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw)
      return { profile: s.profile ?? null, events: s.events ?? [], unlocked: false }
    }
  } catch { /* storage unavailable */ }
  return { profile: null, events: [], unlocked: false }
}

let state = load()
const subs = new Set<() => void>()

export function setState(p: Partial<State>) {
  state = { ...state, ...p }
  try { localStorage.setItem(KEY, JSON.stringify({ profile: state.profile, events: state.events })) } catch { /* ignore */ }
  subs.forEach((f) => f())
}

export function useStore() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb) }, () => state)
}

export const uid = () => Math.random().toString(36).slice(2, 10)

export function saveEvent(e: CalEvent) {
  const exists = state.events.some((x) => x.id === e.id)
  setState({ events: exists ? state.events.map((x) => (x.id === e.id ? e : x)) : [...state.events, e] })
}
export function deleteEvent(id: string) { setState({ events: state.events.filter((x) => x.id !== id) }) }
