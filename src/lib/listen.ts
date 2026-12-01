import { askAI, explainError } from './ai'
import { createRecognizer, type Recognizer } from './native'
import { findRefs } from '../bible/refs'
import { getState, resetLive, saveSession, setLive, uid, type QA } from '../store'

const Q_START = /^(who|what|when|where|why|how|which|whose|is|are|do|does|did|can|could|should|would|will|was|were|ano|sin-?o|sino|ngaa|nga-a|bakit|diin|saan|kaano|paano|pila|ilan|kay ano|ano ang|ano nga|bala|may)\b/i
const Q_ANY = /\?|\b(bala|ba)\s*$/i

export function isQuestion(text: string) {
  const t = text.trim()
  if (t.split(/\s+/).length < 4) return false
  return Q_ANY.test(t) || Q_START.test(t)
}

let rec: Recognizer | null = null

function pushChunk(text: string) {
  const live = getState().live
  const t = text.trim(); if (!t) return
  const chunks = [...live.chunks, t]
  let qa = live.qa
  if (isQuestion(t) && !qa.some((x) => x.q === t)) {
    const item: QA = { id: uid(), q: t, status: 'detected', open: true }
    qa = [item, ...qa]
    setLive({ chunks, qa })
    if (getState().settings.autoAnswer) void answerQuestion(item.id)
    return
  }
  setLive({ chunks })
}

function patch(id: string, p: Partial<QA>) { setLive({ qa: getState().live.qa.map((x) => (x.id === id ? { ...x, ...p } : x)) }) }

export async function answerQuestion(id: string) {
  const item = getState().live.qa.find((x) => x.id === id); if (!item) return
  patch(id, { status: 'asking', err: undefined })
  try {
    const r = await askAI(item.q, 'listen')
    patch(id, { status: 'done', a: r.answer, refs: r.refs })
  } catch (e) { patch(id, { status: 'error', err: explainError(e) }) }
}
export const pinQuestion = (id: string) => patch(id, { pinned: !getState().live.qa.find((x) => x.id === id)?.pinned })
export const toggleQuestion = (id: string) => patch(id, { open: !getState().live.qa.find((x) => x.id === id)?.open })
export const dismissQuestion = (id: string) => patch(id, { status: 'dismissed' })

export async function startListening() {
  if (getState().live.on) return
  resetLive()
  setLive({ on: true, paused: false, startedAt: Date.now() })
  rec = createRecognizer({
    lang: getState().settings.listenLang === 'hil' ? 'fil-PH' : 'en-PH',
    continuous: true,
    onPartial: (t) => setLive({ partial: t }),
    onFinal: pushChunk,
    onError: (m) => setLive({ error: m }),
    onEnd: () => { if (getState().live.on && !getState().live.paused) setLive({ error: 'Listening stopped. Tap Resume.', paused: true }) },
  })
  await rec.start()
}

export async function pauseListening() { await rec?.stop(); setLive({ paused: true, partial: '' }) }
export async function resumeListening() { setLive({ paused: false, error: undefined }); await rec?.start() }

export async function endListening(save = true) {
  await rec?.stop(); rec = null
  const live = getState().live
  const qa = live.qa.filter((x) => x.status !== 'dismissed')
  if (save && (live.chunks.length || qa.length)) {
    const refs = [...new Set(qa.flatMap((x) => x.refs ?? findRefs(x.a ?? '').map((r) => r.label)))]
    const date = new Date(live.startedAt || Date.now())
    saveSession({
      id: uid(), ts: date.getTime(), title: `Bible study · ${date.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`,
      transcript: live.chunks.join('\n'), qa,
      summary: `${qa.length} question${qa.length === 1 ? '' : 's'} heard.${refs.length ? ` Verses: ${refs.join(', ')}.` : ''}${qa.length ? ' Main questions: ' + qa.slice(0, 3).map((x) => `“${x.q}”`).join(' ') : ''}`,
    })
  }
  resetLive()
}
