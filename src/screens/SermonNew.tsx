import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { loadBible, type Bible } from '../bible/data'
import { Chip, Field, Icon, PrimaryButton, ScreenHeader, inputCls, toast } from '../components/ui'
import { aiConfigured, explainError, readNotes } from '../lib/ai'
import { createRecognizer, isNative, type Recognizer } from '../lib/native'
import { makeSlides } from '../lib/slides'
import { getState, saveSermon, uid, useStore } from '../store'

export default function SermonNew() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const { settings } = useStore()
  const [mode, setMode] = useState<'type' | 'photo' | 'voice'>('type')
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [bible, setBible] = useState<Bible>()
  const [photo, setPhoto] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [listening, setListening] = useState(false)
  const [partial, setPartial] = useState('')
  const rec = useRef<Recognizer | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { loadBible(settings.bibleVersion).then(setBible).catch(() => undefined) }, [settings.bibleVersion])
  useEffect(() => () => { void rec.current?.stop() }, [])

  const toggleVoice = async () => {
    if (listening) { await rec.current?.stop(); setListening(false); setPartial(''); return }
    setMsg('')
    rec.current = createRecognizer({
      lang: settings.listenLang === 'hil' ? 'fil-PH' : 'en-PH', continuous: true,
      onPartial: setPartial, onFinal: (x) => setText((p) => (p ? p + ' ' : '') + x.trim()),
      onError: (m) => { setMsg(m); setListening(false) }, onEnd: () => setListening(false),
    })
    setListening(true); await rec.current.start()
  }

  const takePhoto = async () => {
    setMsg('')
    if (isNative()) {
      try {
        const p = await Camera.getPhoto({ quality: 70, resultType: CameraResultType.Base64, source: CameraSource.Camera, correctOrientation: true })
        setPhoto(p.base64String ?? '')
      } catch { /* user cancelled */ }
    } else fileRef.current?.click()
  }
  const onFile = (f?: File) => {
    if (!f) return
    const r = new FileReader(); r.onload = () => setPhoto(String(r.result).split(',')[1] ?? ''); r.readAsDataURL(f)
  }
  const read = async () => {
    setBusy(true); setMsg('')
    try { const x = await readNotes(photo, 'image/jpeg'); setText((p) => (p ? p + '\n' : '') + x); toast('Notes read. Please check and fix any mistakes.') }
    catch (e) { setMsg(explainError(e)) }
    setBusy(false)
  }

  const make = (blank = false) => {
    const s = getState().settings
    const slides = blank ? [{ id: uid(), kind: 'title' as const, title: title.trim() || 'New sermon', body: '' }] : makeSlides(text, { maxPoints: s.maxPoints, fullVerse: s.fullVerse, bible, title })
    if (!slides.length) { setMsg(t('sermon.needText', 'Please type or speak your notes first.')); return }
    const id = uid()
    saveSermon({ id, title: slides[0].title, ts: Date.now(), theme: s.sermonTheme, font: s.sermonFont, slides })
    nav(`/sermon/${id}`, { replace: true })
  }

  return (
    <div className="space-y-5 pb-6">
      <ScreenHeader title={t('home.newSermon')} sub={t('sermon.newFrom')} action={<button aria-label="Back" onClick={() => nav('/sermon')} className="btn3d btn3d-steel btn3d-sm h-12 w-12"><Icon name="back" size={22} /></button>} />
      <div className="flex gap-3 px-5">
        <Chip active={mode === 'type'} onClick={() => setMode('type')}>{t('sermon.type')}</Chip>
        <Chip active={mode === 'photo'} onClick={() => setMode('photo')}>{t('sermon.photo')}</Chip>
        <Chip active={mode === 'voice'} onClick={() => setMode('voice')}>{t('sermon.voice')}</Chip>
      </div>
      <div className="space-y-4 px-5">
        <Field label={t('sermon.titleLabel', 'Sermon title (optional)')}><input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder={t('sermon.titleHint', 'For example: The Good Shepherd')} /></Field>

        {mode === 'photo' && (
          <div className="space-y-4">
            <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
            <PrimaryButton tone="steel" icon="camera" onClick={takePhoto}>{photo ? t('sermon.retake', 'Take another photo') : t('sermon.takePhoto', 'Take a photo of your notes')}</PrimaryButton>
            {photo && <img alt="Your notes" src={`data:image/jpeg;base64,${photo}`} className="max-h-72 w-full rounded-2xl object-contain" />}
            {photo && aiConfigured() && <PrimaryButton onClick={read}>{busy ? '…' : t('sermon.readPhoto', 'Read the handwriting')}</PrimaryButton>}
            {photo && !aiConfigured() && <div className="inset p-4 text-sm text-muted">{t('sermon.needAi', 'Reading handwriting needs the AI connection (Settings → AI and voice). For now, type what you read below.')}</div>}
          </div>
        )}

        {mode === 'voice' && (
          <div className="space-y-3">
            <PrimaryButton tone={listening ? 'red' : 'steel'} icon="mic" onClick={toggleVoice}>{listening ? t('sermon.stopVoice', 'Stop') : t('sermon.startVoice', 'Start speaking')}</PrimaryButton>
            {listening && <p className="text-center text-sm font-semibold text-red">● {t('sermon.listening', 'Listening…')} {partial}</p>}
          </div>
        )}

        <Field label={t('sermon.notes', 'Your sermon notes')}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} className={`${inputCls} py-3 leading-relaxed`} placeholder={t('sermon.notesHint', 'First line = title. Leave a blank line between points. Write verses like John 10:11 and they are filled in from the Bible.')} />
        </Field>
        {msg && <p className="text-center text-sm font-semibold text-red">{msg}</p>}
        <div className="space-y-5 pt-1">
          <PrimaryButton onClick={() => make(false)}>{t('sermon.make', 'Make slides')}</PrimaryButton>
          <PrimaryButton tone="steel" onClick={() => make(true)}>{t('sermon.blank', 'Start with a blank sermon')}</PrimaryButton>
        </div>
      </div>
    </div>
  )
}
