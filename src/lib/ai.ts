import { AI_MONTHLY_LIMIT, bumpUsage, getState, usageCalls } from '../store'
import { findRefs } from '../bible/refs'

export class AIError extends Error {
  code: 'not-configured' | 'limit' | 'network' | 'server'
  constructor(code: 'not-configured' | 'limit' | 'network' | 'server', msg: string) { super(msg); this.code = code }
}

export const aiConfigured = () => !!getState().settings.aiUrl.trim()

async function post<T>(path: string, body: unknown): Promise<T> {
  const s = getState().settings
  if (!s.aiUrl.trim()) throw new AIError('not-configured', 'The AI server address is not set yet.')
  if (!/^https:\/\//i.test(s.aiUrl.trim())) throw new AIError('not-configured', 'The AI server address must start with https://')
  if (usageCalls() >= AI_MONTHLY_LIMIT) throw new AIError('limit', `You reached this month's limit of ${AI_MONTHLY_LIMIT} AI answers.`)
  let res: Response
  try {
    res = await fetch(`${s.aiUrl.trim().replace(/\/$/, '')}${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Invite-Code': s.inviteCode.trim() }, body: JSON.stringify(body),
    })
  } catch { throw new AIError('network', 'No internet connection, or the AI server cannot be reached.') }
  if (!res.ok) {
    let msg = `AI server error (${res.status}).`
    try { const j = await res.json(); if (j.error) msg = j.error } catch { /* not json */ }
    throw new AIError('server', msg)
  }
  bumpUsage()
  return res.json() as Promise<T>
}

export async function askAI(question: string, mode: 'ask' | 'listen' = 'ask') {
  const s = getState().settings
  const r = await post<{ answer: string; refs?: string[] }>('/ask', {
    question, mode, language: s.answerLang, length: s.answerLength, teachingNotes: s.teachingNotes,
  })
  const refs = r.refs?.length ? r.refs : findRefs(r.answer).map((x) => x.label)
  return { answer: r.answer, refs }
}

export async function readNotes(imageBase64: string, mime: string) {
  const r = await post<{ text: string }>('/ocr', { image: imageBase64, mime })
  return r.text
}

export function explainError(e: unknown) {
  if (e instanceof AIError) return e.message
  return 'Something went wrong. Please try again.'
}
