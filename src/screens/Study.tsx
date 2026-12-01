import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Chip, Icon, ScreenHeader, SectionTitle, Sheet, toast, inputCls } from '../components/ui'
import { askAI, explainError } from '../lib/ai'
import { answerQuestion, dismissQuestion, endListening, pauseListening, pinQuestion, resumeListening, startListening, toggleQuestion } from '../lib/listen'
import { createRecognizer, shareText, speak, stopSpeaking, type Recognizer } from '../lib/native'
import { addNote, deleteSession, getState, setState, uid, updateSettings, useStore, type ChatMsg, type QA, type StudySession } from '../store'

function Tabs({ mode }: { mode: string }) {
  const { t } = useTranslation()
  const cls = (on: boolean) => `flex min-h-12 flex-1 items-center justify-center rounded-xl font-semibold ${on ? 'btn3d btn3d-sm' : 'text-muted'}`
  return (
    <div className="inset mx-5 flex gap-1 p-1.5">
      <Link to="/study" className={cls(mode !== 'listen')}>{t('study.ask')}</Link>
      <Link to="/study?mode=listen" className={cls(mode === 'listen')}>{t('study.listen')}</Link>
    </div>
  )
}

function RefChips({ refs }: { refs: string[] }) {
  const nav = useNavigate()
  return (
    <div className="flex flex-wrap gap-3 pb-1">
      {refs.map((r) => <button key={r} onClick={() => nav(`/bible?ref=${encodeURIComponent(r)}`)} className="btn3d btn3d-sm min-h-10 px-3 text-sm">{r}</button>)}
    </div>
  )
}

function Ask() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const { chat, settings } = useStore()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const rec = useRef<Recognizer | null>(null)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [chat.length, busy])
  useEffect(() => () => { void rec.current?.stop(); stopSpeaking() }, [])

  const push = (m: Omit<ChatMsg, 'id' | 'ts'>) => setState({ chat: [...getState().chat, { ...m, id: uid(), ts: Date.now() }] })

  const send = async (q = text) => {
    const question = q.trim(); if (!question || busy) return
    setText(''); push({ role: 'user', text: question }); setBusy(true)
    try {
      const r = await askAI(question)
      push({ role: 'ai', text: r.answer, refs: r.refs })
      if (getState().settings.readAloud) speak(r.answer, getState().settings.voiceSpeed)
    } catch (e) { push({ role: 'error', text: explainError(e) }) }
    setBusy(false)
  }

  const mic = async () => {
    if (listening) { await rec.current?.stop(); setListening(false); return }
    rec.current = createRecognizer({
      lang: settings.answerLang === 'tl' || settings.answerLang === 'hil' ? 'fil-PH' : 'en-US', continuous: false,
      onPartial: setText, onFinal: (x) => { setText(x); setListening(false) },
      onError: (m) => { toast(m); setListening(false) }, onEnd: () => setListening(false),
    })
    setListening(true); await rec.current.start()
  }

  return (
    <div className="space-y-5 px-5">
      {chat.length === 0 && <div className="inset p-5 text-center leading-relaxed text-muted">{t('study.askEmpty', 'Ask anything about the Bible, Christian history or Bible study. Every answer comes with verses.')}</div>}
      {chat.map((m) => m.role === 'user' ? (
        <div key={m.id} className="ml-12 rounded-2xl rounded-br-md bg-card-2 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.08)]">{m.text}</div>
      ) : m.role === 'error' ? (
        <div key={m.id} className="surface mr-4 space-y-3 rounded-bl-md p-4">
          <p className="font-semibold text-red">{m.text}</p>
          <button onClick={() => nav('/settings?open=ai')} className="btn3d btn3d-steel btn3d-sm min-h-11 px-4 text-sm">{t('study.openAiSettings', 'Open AI settings')}</button>
        </div>
      ) : (
        <div key={m.id} className="surface mr-4 space-y-4 rounded-bl-md p-4">
          <p className="font-display whitespace-pre-wrap text-lg leading-relaxed">{m.text}</p>
          {!!m.refs?.length && <RefChips refs={m.refs} />}
          <div className="flex gap-5 text-sm text-muted">
            <button onClick={() => { if (!speak(m.text, settings.voiceSpeed)) toast('Read aloud is not available on this phone') }} className="flex items-center gap-2"><Icon name="volume" size={18} />{t('study.readAloud')}</button>
            <button onClick={() => { addNote({ text: m.text, title: 'AI answer', source: 'ai' }); toast('Saved to notes') }} className="flex items-center gap-2"><Icon name="bookmark" size={18} />{t('study.save')}</button>
          </div>
        </div>
      ))}
      {busy && <div className="surface mr-4 p-4 text-muted">{t('study.thinking', 'Looking in the Bible…')}</div>}
      <div ref={end} />
      <div className="flex items-center gap-3 pt-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void send() }} className={inputCls} placeholder={t('study.askHint')} />
        <button aria-label="Send" onClick={() => void send()} className="btn3d h-14 w-14 shrink-0 rounded-full"><Icon name="send" size={22} /></button>
        <button aria-label="Speak" onClick={mic} className={`btn3d h-14 w-14 shrink-0 rounded-full ${listening ? 'btn3d-red' : 'btn3d-blue'}`}><Icon name="mic" size={24} /></button>
      </div>
      {chat.length > 0 && <button onClick={() => setState({ chat: [] })} className="mx-auto block text-sm text-muted">{t('study.clear', 'Clear conversation')}</button>}
    </div>
  )
}

function QACard({ q }: { q: QA }) {
  const nav = useNavigate()
  return (
    <div className="surface space-y-3 p-4" style={q.pinned ? { boxShadow: 'inset 0 0 0 2px var(--color-gold)' } : undefined}>
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-lg italic leading-snug">“{q.q}”</p>
        <button aria-label="Pin" onClick={() => pinQuestion(q.id)} className={q.pinned ? 'text-gold' : 'text-muted'}><Icon name="bookmark" size={20} /></button>
      </div>
      {q.status === 'detected' && <button onClick={() => void answerQuestion(q.id)} className="btn3d btn3d-blue min-h-12 w-full">Answer this question</button>}
      {q.status === 'asking' && <p className="text-muted">Looking in the Bible…</p>}
      {q.status === 'error' && (<div className="space-y-3"><p className="font-semibold text-red">{q.err}</p><button onClick={() => void answerQuestion(q.id)} className="btn3d btn3d-steel btn3d-sm min-h-11 px-4 text-sm">Try again</button></div>)}
      {q.status === 'done' && (
        <div className="inset space-y-3 p-4">
          <p className={`leading-relaxed ${q.open ? '' : 'line-clamp-3'}`}>{q.a}</p>
          {q.open && !!q.refs?.length && <div className="flex flex-wrap gap-3">{q.refs.map((r) => <button key={r} onClick={() => nav(`/bible?ref=${encodeURIComponent(r)}`)} className="btn3d btn3d-sm min-h-10 px-3 text-sm">{r}</button>)}</div>}
          <button onClick={() => toggleQuestion(q.id)} className="text-sm font-semibold text-gold">{q.open ? 'Show less' : 'Show more'}</button>
        </div>
      )}
      <button onClick={() => dismissQuestion(q.id)} className="text-sm text-muted">Dismiss</button>
    </div>
  )
}

function SessionSheet({ s, onClose }: { s: StudySession; onClose: () => void }) {
  return (
    <Sheet title={s.title} onClose={onClose}>
      <div className="space-y-5">
        <p className="leading-relaxed text-muted">{s.summary}</p>
        {s.qa.map((q) => (
          <div key={q.id} className="surface space-y-2 p-4">
            <p className="font-display italic">“{q.q}”</p>
            {q.a && <p className="leading-relaxed">{q.a}</p>}
            {!!q.refs?.length && <p className="text-sm font-semibold text-gold">{q.refs.join(' · ')}</p>}
          </div>
        ))}
        {s.transcript && <div><p className="font-display mb-2 text-lg font-semibold text-gold">Transcript</p><p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">{s.transcript}</p></div>}
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => shareText(s.title, `${s.title}\n\n${s.summary}\n\n${s.qa.map((q) => `Q: ${q.q}\nA: ${q.a ?? ''}`).join('\n\n')}`)} className="btn3d btn3d-steel min-h-12">Share</button>
          <button onClick={() => { deleteSession(s.id); onClose() }} className="btn3d btn3d-red min-h-12">Delete</button>
        </div>
      </div>
    </Sheet>
  )
}

function Listen() {
  const { t } = useTranslation()
  const { live, settings, sessions } = useStore()
  const [open, setOpen] = useState<StudySession | null>(null)
  const shown = live.qa.filter((q) => q.status !== 'dismissed').sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
  if (live.on) {
    return (
      <div className="space-y-5 px-5">
        <div className="flex flex-col items-center gap-4 py-2">
          <div className="relative grid h-36 w-36 place-items-center">
            {!live.paused && <><span className="pulse-ring absolute inset-0 rounded-full border-2 border-red/60" /><span className="pulse-ring absolute inset-0 rounded-full border-2 border-red/40" style={{ animationDelay: '1.2s' }} /></>}
            <button aria-label={live.paused ? 'Resume' : 'Pause'} onClick={() => void (live.paused ? resumeListening() : pauseListening())} className={`btn3d h-24 w-24 rounded-full ${live.paused ? 'btn3d-steel' : 'btn3d-red'}`}><Icon name={live.paused ? 'play' : 'pause'} size={40} /></button>
          </div>
          <p className="font-display text-2xl font-semibold">{live.paused ? t('study.paused', 'Paused') : `● ${t('study.listening', 'Listening')}`}</p>
          {live.error && <p className="text-center text-sm font-semibold text-red">{live.error}</p>}
        </div>
        <button onClick={() => void endListening(true)} className="btn3d btn3d-steel min-h-14 w-full gap-2"><Icon name="stop" size={20} />{t('study.end', 'End session and save')}</button>
        {settings.showTranscript && (
          <div className="inset max-h-44 space-y-1 overflow-y-auto p-4 text-sm leading-relaxed text-muted">
            {live.chunks.length === 0 && !live.partial && <p>{t('study.waiting', 'Waiting for speech…')}</p>}
            {live.chunks.slice(-12).map((c, i) => <p key={i}>{c}</p>)}
            {live.partial && <p className="text-text">{live.partial}</p>}
          </div>
        )}
        {shown.length === 0 ? <div className="inset p-4 text-center text-muted">{t('study.noQ', 'No questions heard yet.')}</div> : shown.map((q) => <QACard key={q.id} q={q} />)}
      </div>
    )
  }
  return (
    <div className="space-y-7 px-5">
      <div className="flex flex-col items-center gap-5 py-4">
        <div className="relative grid h-44 w-44 place-items-center">
          <span className="pulse-ring absolute inset-0 rounded-full border-2 border-red/60" />
          <span className="pulse-ring absolute inset-0 rounded-full border-2 border-red/40" style={{ animationDelay: '1.2s' }} />
          <button aria-label="Start listening" onClick={() => void startListening()} className="btn3d btn3d-red h-32 w-32 rounded-full"><Icon name="mic" size={52} /></button>
        </div>
        <p className="font-display text-2xl font-semibold">{t('study.start')}</p>
      </div>
      <div className="inset p-4 text-sm leading-relaxed text-muted">{t('study.listenNote')}</div>
      <div>
        <SectionTitle>{t('study.options', 'Listening options')}</SectionTitle>
        <div className="flex flex-wrap gap-3">
          <Chip active={settings.listenLang === 'en'} onClick={() => updateSettings({ listenLang: 'en' })}>English</Chip>
          <Chip active={settings.listenLang === 'hil'} onClick={() => updateSettings({ listenLang: 'hil' })}>Hiligaynon / Filipino</Chip>
          <Chip active={settings.autoAnswer} onClick={() => updateSettings({ autoAnswer: !settings.autoAnswer })}>{settings.autoAnswer ? 'Auto-answer: on' : 'Tap to answer'}</Chip>
          <Chip active={settings.showTranscript} onClick={() => updateSettings({ showTranscript: !settings.showTranscript })}>{settings.showTranscript ? 'Transcript: shown' : 'Transcript: hidden'}</Chip>
        </div>
        <p className="mt-3 text-sm text-muted">{t('study.textOnly', 'Only text is saved. Audio is never recorded.')}</p>
      </div>
      <section>
        <SectionTitle>{t('home.savedStudies')}</SectionTitle>
        {sessions.length === 0 ? <div className="inset p-4 text-center text-muted">{t('study.noSessions', 'Finished sessions appear here.')}</div> : (
          <div className="space-y-3">{sessions.map((s) => (
            <button key={s.id} onClick={() => setOpen(s)} className="surface flex w-full items-center justify-between p-4 text-left"><span><span className="block font-semibold">{s.title}</span><span className="text-sm text-muted">{s.qa.length} questions</span></span><Icon name="chevron" size={20} /></button>
          ))}</div>
        )}
      </section>
      {open && <SessionSheet s={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

export default function Study() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const mode = params.get('mode') ?? 'ask'
  return (
    <div className="space-y-5 pb-6">
      <ScreenHeader title={t('tabs.study')} sub={t('study.sub')} />
      <Tabs mode={mode} />
      {mode === 'listen' ? <Listen /> : <Ask />}
    </div>
  )
}

