import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { loadBible, type Bible } from '../bible/data'
import { SlideView } from '../components/SlideView'
import { Chip, Field, Icon, PrimaryButton, ScreenHeader, Sheet, inputCls, toast } from '../components/ui'
import { exportPdf, exportPptx } from '../lib/export'
import { verseSlide, verseText } from '../lib/slides'
import { saveSermon, uid, useStore, type Sermon, type Slide } from '../store'

function Present({ s, onClose }: { s: Sermon; onClose: () => void }) {
  const [i, setI] = useState(0)
  const go = (d: number) => setI((x) => Math.max(0, Math.min(s.slides.length - 1, x + d)))
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight' || e.key === ' ') go(1); if (e.key === 'ArrowLeft') go(-1); if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black" onClick={(e) => { go(e.clientX > window.innerWidth / 2 ? 1 : -1) }}>
      <div style={{ width: 'min(100vw, calc(100vh * 16 / 9))' }}><SlideView slide={s.slides[i]} theme={s.theme} font={s.font} /></div>
      <button aria-label="Close" onClick={(e) => { e.stopPropagation(); onClose() }} className="absolute right-3 top-3 h-12 w-12 rounded-full bg-white/15 text-2xl text-white">×</button>
      <p className="absolute bottom-3 left-0 right-0 text-center text-xs text-white/50">{i + 1} / {s.slides.length} · tap right or left side</p>
    </div>
  )
}

function EditSlide({ slide, onSave, onDelete, onClose }: { slide: Slide; onSave: (s: Slide) => void; onDelete: () => void; onClose: () => void }) {
  const { t } = useTranslation()
  const [kind, setKind] = useState(slide.kind)
  const [title, setTitle] = useState(slide.title)
  const [body, setBody] = useState(slide.body)
  return (
    <Sheet title={t('sermon.editSlide', 'Edit slide')} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          {(['title', 'point', 'verse', 'text'] as const).map((k) => <Chip key={k} active={kind === k} onClick={() => setKind(k)}>{k === 'title' ? 'Title' : k === 'point' ? 'Points' : k === 'verse' ? 'Verse' : 'Text'}</Chip>)}
        </div>
        <Field label={kind === 'verse' ? 'Reference' : 'Heading'}><input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} /></Field>
        <Field label={kind === 'verse' ? 'Verse text (leave empty to show the reference only)' : 'Text (one point per line)'}><textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} className={`${inputCls} py-3`} /></Field>
        <div className="space-y-5 pt-2">
          <PrimaryButton onClick={() => onSave({ ...slide, kind, title, body, ref: kind === 'verse' ? title : undefined })}>{t('calendar.save', 'Save')}</PrimaryButton>
          <PrimaryButton tone="red" onClick={onDelete}>{t('sermon.deleteSlide', 'Delete slide')}</PrimaryButton>
        </div>
      </div>
    </Sheet>
  )
}

export default function SermonEdit() {
  const { t } = useTranslation()
  const { id } = useParams()
  const nav = useNavigate()
  const { sermons, settings } = useStore()
  const sermon = sermons.find((x) => x.id === id)
  const [bible, setBible] = useState<Bible>()
  const [editing, setEditing] = useState<Slide | null>(null)
  const [presenting, setPresenting] = useState(false)
  const [verseSheet, setVerseSheet] = useState(false)
  const [ref, setRef] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => { loadBible(settings.bibleVersion).then(setBible).catch(() => undefined) }, [settings.bibleVersion])
  if (!sermon) return <div className="p-8 text-center text-muted">Sermon not found. <button className="text-gold" onClick={() => nav('/sermon')}>Back</button></div>

  const update = (p: Partial<Sermon>) => saveSermon({ ...sermon, ...p })
  const move = (i: number, d: number) => {
    const a = [...sermon.slides]; const j = i + d; if (j < 0 || j >= a.length) return
    ;[a[i], a[j]] = [a[j], a[i]]; update({ slides: a })
  }
  const addVerse = () => {
    const txt = verseText(bible, ref)
    if (!ref.trim()) return
    update({ slides: [...sermon.slides, verseSlide(ref.trim(), settings.fullVerse ? txt : '')] })
    if (!txt) toast('Verse not found. Check the reference.')
    setRef(''); setVerseSheet(false)
  }
  const run = async (kind: 'pptx' | 'pdf') => {
    setBusy(kind)
    try { const r = kind === 'pptx' ? await exportPptx(sermon) : await exportPdf(sermon); toast(r === 'shared' ? 'Ready to share' : 'File downloaded') }
    catch (e) { toast(`Export failed: ${(e as Error).message}`) }
    setBusy('')
  }

  return (
    <div className="space-y-5 pb-6">
      <ScreenHeader title={t('sermon.edit', 'Edit sermon')} action={<button aria-label="Back" onClick={() => nav('/sermon')} className="btn3d btn3d-steel btn3d-sm h-12 w-12"><Icon name="back" size={22} /></button>} />
      <div className="space-y-4 px-5">
        <Field label={t('sermon.titleLabel', 'Sermon title')}><input value={sermon.title} onChange={(e) => update({ title: e.target.value })} className={inputCls} /></Field>
        <div className="flex flex-wrap gap-3">
          {(['navy', 'light', 'black'] as const).map((x) => <Chip key={x} active={sermon.theme === x} onClick={() => update({ theme: x })}>{x === 'navy' ? 'Navy & gold' : x === 'light' ? 'Light' : 'Black'}</Chip>)}
          <Chip active={sermon.font === 'serif'} onClick={() => update({ font: 'serif' })}>Serif</Chip>
          <Chip active={sermon.font === 'sans'} onClick={() => update({ font: 'sans' })}>Sans</Chip>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => setPresenting(true)} className="btn3d min-h-14 gap-2"><Icon name="play" size={20} />{t('sermon.present', 'Present')}</button>
          <button onClick={() => update({ slides: [...sermon.slides, { id: uid(), kind: 'point', title: 'New slide', body: '' }] })} className="btn3d btn3d-steel min-h-14 gap-2"><Icon name="plus" size={20} />{t('sermon.addSlide', 'Add slide')}</button>
          <button onClick={() => setVerseSheet(true)} className="btn3d btn3d-steel min-h-14 gap-2"><Icon name="bible" size={20} />{t('sermon.addVerse', 'Add verse')}</button>
          <button onClick={() => run('pptx')} className="btn3d btn3d-blue min-h-14 gap-2"><Icon name="file" size={20} />{busy === 'pptx' ? '…' : 'PowerPoint'}</button>
          <button onClick={() => run('pdf')} className="btn3d btn3d-blue col-span-2 min-h-14 gap-2"><Icon name="file" size={20} />{busy === 'pdf' ? '…' : 'PDF'}</button>
        </div>
      </div>
      <div className="space-y-5 px-5 pt-2">
        {sermon.slides.map((s, i) => (
          <div key={s.id} className="surface p-3">
            <button onClick={() => setEditing(s)} className="block w-full overflow-hidden rounded-lg text-left" aria-label={`Edit slide ${i + 1}`}><SlideView slide={s} theme={sermon.theme} font={sermon.font} /></button>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-muted">{i + 1} / {sermon.slides.length}</span>
              <div className="flex gap-2">
                <button aria-label="Move up" onClick={() => move(i, -1)} className="btn3d btn3d-steel btn3d-sm h-10 w-10"><Icon name="up" size={18} /></button>
                <button aria-label="Move down" onClick={() => move(i, 1)} className="btn3d btn3d-steel btn3d-sm h-10 w-10"><Icon name="down" size={18} /></button>
                <button aria-label="Edit" onClick={() => setEditing(s)} className="btn3d btn3d-sm h-10 px-4 text-sm">{t('calendar.edit', 'Edit').replace(' event', '')}</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {editing && <EditSlide slide={editing} onClose={() => setEditing(null)} onSave={(s) => { update({ slides: sermon.slides.map((x) => (x.id === s.id ? s : x)) }); setEditing(null) }} onDelete={() => { update({ slides: sermon.slides.filter((x) => x.id !== editing.id) }); setEditing(null) }} />}
      {verseSheet && (
        <Sheet title={t('sermon.addVerse', 'Add verse')} onClose={() => setVerseSheet(false)}>
          <div className="space-y-4">
            <Field label="Reference (for example John 3:16 or Psalm 23:1-3)"><input value={ref} onChange={(e) => setRef(e.target.value)} className={inputCls} autoFocus /></Field>
            <PrimaryButton onClick={addVerse}>{t('sermon.addVerse', 'Add verse')}</PrimaryButton>
          </div>
        </Sheet>
      )}
      {presenting && <Present s={sermon} onClose={() => setPresenting(false)} />}
    </div>
  )
}
