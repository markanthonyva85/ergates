import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BOOKS, NT_START } from '../bible/books'
import { VERSIONS, bookName, loadBible, searchBible, verseRange, type Bible as BibleData, type Hit } from '../bible/data'
import { parseRef, refLabel } from '../bible/refs'
import { Chip, Field, Icon, ScreenHeader, Sheet, inputCls, toast, type IconName } from '../components/ui'
import { openUrl, shareText } from '../lib/native'
import { verseSlide } from '../lib/slides'
import { addNote, cycleHighlight, deleteNote, hlKey, saveSermon, toggleBookmark, uid, updateSettings, useStore, type Ref, type Version } from '../store'

const HL = ['', 'rgba(212,179,106,0.30)', 'rgba(63,174,122,0.30)', 'rgba(79,127,255,0.30)', 'rgba(224,82,77,0.30)']

function Picker({ bible, onPick, onClose }: { bible?: BibleData; onPick: (b: number, c: number) => void; onClose: () => void }) {
  const [book, setBook] = useState<number | null>(null)
  const { t } = useTranslation()
  if (book !== null) {
    const n = bible?.books[book]?.chapters.length ?? 1
    return (
      <Sheet title={bookName(bible, book)} onClose={onClose}>
        <button onClick={() => setBook(null)} className="mb-4 flex items-center gap-2 text-gold"><Icon name="back" size={18} />{t('bible.books', 'All books')}</button>
        <div className="grid grid-cols-5 gap-3">
          {Array.from({ length: n }, (_, i) => (
            <button key={i} onClick={() => { onPick(book, i + 1); onClose() }} className="btn3d btn3d-steel btn3d-sm min-h-12 text-base">{i + 1}</button>
          ))}
        </div>
      </Sheet>
    )
  }
  return (
    <Sheet title={t('bible.chooseBook', 'Choose a book')} onClose={onClose}>
      {[[t('bible.ot', 'Old Testament'), 0, NT_START], [t('bible.nt', 'New Testament'), NT_START, 66]].map(([label, a, z]) => (
        <div key={String(label)} className="mb-5">
          <p className="font-display mb-3 text-lg font-semibold text-gold">{label}</p>
          <div className="grid grid-cols-2 gap-3">
            {BOOKS.slice(a as number, z as number).map((_, i) => (
              <button key={i} onClick={() => setBook((a as number) + i)} className="btn3d btn3d-steel btn3d-sm min-h-12 px-3 text-sm">{bookName(bible, (a as number) + i)}</button>
            ))}
          </div>
        </div>
      ))}
    </Sheet>
  )
}

function CompareSheet({ r, onClose }: { r: Ref; onClose: () => void }) {
  const [rows, setRows] = useState<{ label: string; text: string }[]>([])
  useEffect(() => {
    Promise.all(VERSIONS.filter((v) => v.ready).map(async (v) => {
      const b = await loadBible(v.id)
      return { label: `${v.label} · ${bookName(b, r.b)} ${r.c}:${r.v}`, text: verseRange(b, r.b, r.c, r.v) }
    })).then(setRows)
  }, [r])
  return (
    <Sheet title="Compare versions" onClose={onClose}>
      <div className="space-y-4">
        {rows.map((x) => (
          <div key={x.label} className="surface p-4">
            <p className="text-sm font-semibold text-gold">{x.label}</p>
            <p className="font-display mt-2 text-lg leading-relaxed">{x.text || '—'}</p>
          </div>
        ))}
      </div>
    </Sheet>
  )
}

function ToSermonSheet({ items, onClose }: { items: { label: string; text: string }[]; onClose: () => void }) {
  const { sermons } = useStore()
  const add = (id?: string) => {
    const slides = items.map((i) => verseSlide(i.label, i.text))
    const s = sermons.find((x) => x.id === id)
    const st = useStoreSettings()
    if (s) saveSermon({ ...s, slides: [...s.slides, ...slides] })
    else saveSermon({ id: uid(), title: 'New sermon', ts: Date.now(), theme: st.sermonTheme, font: st.sermonFont, slides: [{ id: uid(), kind: 'title', title: 'New sermon', body: '' }, ...slides] })
    toast('Added to sermon'); onClose()
  }
  return (
    <Sheet title="Send to sermon" onClose={onClose}>
      <div className="space-y-4">
        <button onClick={() => add()} className="btn3d min-h-14 w-full">＋ New sermon with this verse</button>
        {sermons.map((s) => <button key={s.id} onClick={() => add(s.id)} className="btn3d btn3d-steel min-h-14 w-full px-4">{s.title}</button>)}
      </div>
    </Sheet>
  )
}
import { getState } from '../store'
const useStoreSettings = () => getState().settings

export default function BibleScreen() {
  const { t } = useTranslation()
  const { settings, bookmarks, highlights, notes } = useStore()
  const [params, setParams] = useSearchParams()
  const [ver, setVer] = useState<Version>(settings.bibleVersion)
  const [pos, setPos] = useState({ b: 42, c: 1 })
  const [tab, setTab] = useState<'read' | 'search' | 'saved'>('read')
  const [bible, setBible] = useState<BibleData>()
  const [err, setErr] = useState('')
  const [sel, setSel] = useState<number[]>([])
  const [sheet, setSheet] = useState<'pick' | 'note' | 'compare' | 'sermon' | null>(null)
  const [noteText, setNoteText] = useState('')
  const [q, setQ] = useState('')
  const [res, setRes] = useState<{ hits: Hit[]; total: number }>({ hits: [], total: 0 })
  const scrollTo = useRef<number | null>(null)

  useEffect(() => { setErr(''); loadBible(ver).then(setBible).catch(() => setErr('Could not load this Bible.')) }, [ver])

  useEffect(() => {
    const r = params.get('ref'); if (!r) return
    const p = parseRef(r); if (!p) return
    setPos({ b: p.b, c: p.c }); setTab('read')
    setSel(p.v ? Array.from({ length: (p.vEnd ?? p.v) - p.v + 1 }, (_, i) => p.v! + i) : [])
    scrollTo.current = p.v ?? null
    setParams({}, { replace: true })
  }, [params, setParams])

  const chapter = bible?.books[pos.b]?.chapters[pos.c - 1] ?? []
  useEffect(() => {
    if (scrollTo.current && chapter.length) {
      const el = document.getElementById(`v${scrollTo.current}`); el?.scrollIntoView({ block: 'center' }); scrollTo.current = null
    }
  }, [chapter])

  useEffect(() => {
    if (tab !== 'search' || !bible || q.trim().length < 2) { setRes({ hits: [], total: 0 }); return }
    const id = setTimeout(() => setRes(searchBible(bible, q)), 250)
    return () => clearTimeout(id)
  }, [q, bible, tab])

  const go = (b: number, c: number, v?: number) => { setPos({ b, c }); setSel(v ? [v] : []); scrollTo.current = v ?? null; setTab('read') }
  const step = (d: number) => {
    let { b, c } = pos; c += d
    if (c < 1) { b = (b + 65) % 66; c = bible?.books[b].chapters.length ?? 1 }
    else if (c > (bible?.books[b].chapters.length ?? 1)) { b = (b + 1) % 66; c = 1 }
    setPos({ b, c }); setSel([]); document.querySelector('main')?.scrollTo({ top: 0 })
  }
  const refs = (): Ref[] => sel.map((v) => ({ b: pos.b, c: pos.c, v }))
  const selLabel = () => sel.length ? refLabel({ b: pos.b, c: pos.c, v: sel[0], vEnd: sel[sel.length - 1] }, bookName(bible, pos.b)) : ''
  const selText = () => sel.map((v) => chapter[v - 1]).join(' ')
  const sortedSel = [...sel].sort((a, b) => a - b)
  const toggleSel = (v: number) => setSel(sel.includes(v) ? sel.filter((x) => x !== v) : [...sel, v].sort((a, b) => a - b))
  const hasMark = (v: number) => bookmarks.some((m) => m.ver === ver && m.ref.b === pos.b && m.ref.c === pos.c && m.ref.v === v)
  const anyBookmarked = useMemo(() => sel.length > 0 && sel.every(hasMark), [sel, bookmarks, ver, pos]) // eslint-disable-line react-hooks/exhaustive-deps

  const actions: { icon: IconName; label: string; on: () => void; active?: boolean }[] = [
    { icon: 'highlight', label: t('bible.highlight', 'Highlight'), on: () => refs().forEach((r) => cycleHighlight(r, ver)) },
    { icon: 'bookmark', label: t('bible.bookmark', 'Bookmark'), active: anyBookmarked, on: () => refs().forEach((r) => { if (anyBookmarked || !hasMark(r.v)) toggleBookmark(r, ver) }) },
    { icon: 'note', label: t('bible.note', 'Note'), on: () => { setNoteText(''); setSheet('note') } },
    { icon: 'copy', label: t('bible.copy', 'Copy'), on: async () => { toast((await shareText(selLabel(), `${selText()} — ${selLabel()} (${VERSIONS.find((x) => x.id === ver)?.label})`)) ? 'Copied' : 'Could not copy') } },
    { icon: 'compare', label: t('bible.compare', 'Compare'), on: () => setSheet('compare') },
    { icon: 'send', label: t('bible.toSermon', 'To sermon'), on: () => setSheet('sermon') },
  ]

  return (
    <div className="space-y-4 pb-44">
      <ScreenHeader title={t('tabs.bible')} sub={t('bible.offline', 'Works without internet')} action={
        <div className="flex gap-2">
          <button aria-label="Smaller text" onClick={() => updateSettings({ bibleFont: Math.max(14, settings.bibleFont - 2) })} className="btn3d btn3d-steel btn3d-sm h-11 w-11 text-sm">A−</button>
          <button aria-label="Bigger text" onClick={() => updateSettings({ bibleFont: Math.min(34, settings.bibleFont + 2) })} className="btn3d btn3d-steel btn3d-sm h-11 w-11 text-lg">A+</button>
        </div>
      } />
      <div className="flex gap-3 px-5">
        <Chip active={tab === 'read'} onClick={() => setTab('read')}>{t('bible.read', 'Read')}</Chip>
        <Chip active={tab === 'search'} onClick={() => setTab('search')}>{t('bible.searchTab', 'Search')}</Chip>
        <Chip active={tab === 'saved'} onClick={() => setTab('saved')}>{t('bible.saved', 'Saved')}</Chip>
      </div>
      <div className="flex gap-3 overflow-x-auto px-5 pb-2">
        {VERSIONS.map((v) => (
          <Chip key={v.id} active={ver === v.id} onClick={() => { if (!v.ready) toast('Ang Biblia 1905 text is not added yet'); else { setVer(v.id); updateSettings({ bibleVersion: v.id }) } }}>{v.label}</Chip>
        ))}
      </div>
      {err && <p className="px-5 text-red">{err}</p>}

      {tab === 'read' && (
        <>
          <section className="surface mx-5 p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
              <button onClick={() => setSheet('pick')} className="font-display flex items-center gap-2 text-3xl font-semibold">{bookName(bible, pos.b)} {pos.c}<Icon name="down" size={22} /></button>
              <span className="text-sm font-semibold text-gold">{VERSIONS.find((x) => x.id === ver)?.label}</span>
            </div>
            {!bible && !err && <p className="text-muted">Loading…</p>}
            <div className="font-display space-y-4 leading-relaxed" style={{ fontSize: settings.bibleFont }}>
              {chapter.map((text, i) => {
                const v = i + 1; if (!text) return null
                const h = highlights[hlKey({ b: pos.b, c: pos.c, v }, ver)] ?? 0
                const on = sel.includes(v)
                return (
                  <p key={v} id={`v${v}`} onClick={() => toggleSel(v)} className="cursor-pointer rounded-xl px-3 py-1.5" style={{ background: HL[h] || undefined, boxShadow: on ? 'inset 0 0 0 2px var(--color-gold)' : undefined }}>
                    <sup className="mr-2 font-sans text-xs font-bold text-gold">{v}</sup>{text}{hasMark(v) && <span className="ml-2 text-gold"><Icon name="bookmark" size={14} /></span>}
                  </p>
                )
              })}
            </div>
          </section>
          <div className="grid grid-cols-2 gap-4 px-5">
            <button onClick={() => step(-1)} className="btn3d btn3d-steel min-h-14">‹ {t('bible.prev', 'Previous')}</button>
            <button onClick={() => step(1)} className="btn3d btn3d-steel min-h-14">{t('bible.next', 'Next')} ›</button>
          </div>
          <div className="px-5">
            <button onClick={() => openUrl(`https://www.biblegateway.com/passage/?search=${encodeURIComponent(`${bookName(bible, pos.b)} ${pos.c}`)}&version=NIV`).catch(() => toast('Could not open the browser'))} className="btn3d btn3d-steel min-h-14 w-full gap-2 px-4 text-sm"><Icon name="external" size={18} />{t('bible.otherVersions', 'Read NIV, ESV, NKJV online (Bible Gateway)')}</button>
          </div>
        </>
      )}

      {tab === 'search' && (
        <section className="space-y-4 px-5">
          <Field label={t('bible.searchLabel', 'Word or verse (for example: shepherd, or John 3:16)')}>
            <input value={q} onChange={(e) => setQ(e.target.value)} className={inputCls} placeholder={t('bible.search', 'Search a word or verse')} autoFocus />
          </Field>
          {(() => { const p = q.trim() ? parseRef(q) : null; return p && bible && q.trim().length > 2 && /\d/.test(q) ? (
            <button onClick={() => go(p.b, p.c, p.v)} className="btn3d min-h-14 w-full px-4">{t('bible.goTo', 'Go to')} {refLabel(p, bookName(bible, p.b))}</button>
          ) : null })()}
          {res.total > 0 && <p className="text-sm text-muted">{res.total} {t('bible.results', 'verses found')}{res.total > res.hits.length ? ` (${t('bible.showing', 'showing')} ${res.hits.length})` : ''}</p>}
          <div className="space-y-3">
            {res.hits.map((h) => (
              <button key={`${h.b}.${h.c}.${h.v}`} onClick={() => go(h.b, h.c, h.v)} className="surface block w-full p-4 text-left">
                <p className="text-sm font-semibold text-gold">{bookName(bible, h.b)} {h.c}:{h.v}</p>
                <p className="font-display mt-1 leading-relaxed">{h.text}</p>
              </button>
            ))}
            {q.trim().length > 1 && bible && res.total === 0 && <p className="text-center text-muted">{t('bible.noResults', 'Nothing found.')}</p>}
          </div>
        </section>
      )}

      {tab === 'saved' && (
        <section className="space-y-6 px-5">
          <div>
            <p className="font-display mb-3 text-xl font-semibold text-gold">{t('bible.bookmarks', 'Bookmarks')}</p>
            {bookmarks.length === 0 ? <div className="inset p-4 text-center text-muted">{t('bible.noBookmarks', 'Tap a verse, then Bookmark.')}</div> : (
              <div className="space-y-3">{bookmarks.map((m) => (
                <div key={m.id} className="surface flex items-center justify-between p-4">
                  <button onClick={() => { setVer(m.ver); go(m.ref.b, m.ref.c, m.ref.v) }} className="flex-1 text-left font-semibold">{BOOKS[m.ref.b].en} {m.ref.c}:{m.ref.v}<span className="ml-2 text-sm font-normal text-muted">{VERSIONS.find((x) => x.id === m.ver)?.label}</span></button>
                  <button aria-label="Remove" onClick={() => toggleBookmark(m.ref, m.ver)} className="h-10 w-10 text-muted"><Icon name="trash" size={20} /></button>
                </div>))}</div>
            )}
          </div>
          <div>
            <p className="font-display mb-3 text-xl font-semibold text-gold">{t('bible.notes', 'Notes')}</p>
            {notes.length === 0 ? <div className="inset p-4 text-center text-muted">{t('bible.noNotes', 'Notes you save appear here.')}</div> : (
              <div className="space-y-3">{notes.map((n) => (
                <div key={n.id} className="surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button className="text-left text-sm font-semibold text-gold" onClick={() => n.ref && go(n.ref.b, n.ref.c, n.ref.v)}>{n.ref ? `${BOOKS[n.ref.b].en} ${n.ref.c}:${n.ref.v}` : (n.title ?? n.source)}</button>
                    <button aria-label="Delete note" onClick={() => deleteNote(n.id)} className="text-muted"><Icon name="trash" size={18} /></button>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap leading-relaxed">{n.text}</p>
                </div>))}</div>
            )}
          </div>
        </section>
      )}

      {tab === 'read' && sel.length > 0 && (
        <div className="surface fixed inset-x-3 bottom-24 z-20 mx-auto max-w-xl p-3">
          <p className="mb-2 px-1 text-sm font-semibold text-gold">{selLabel()}</p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {actions.map((a) => (
              <button key={a.label} onClick={a.on} className={`btn3d btn3d-sm ${a.active ? '' : 'btn3d-steel'} min-h-11 shrink-0 gap-2 px-3 text-sm`}><Icon name={a.icon} size={18} />{a.label}</button>
            ))}
            <button onClick={() => setSel([])} className="btn3d btn3d-steel btn3d-sm min-h-11 shrink-0 px-3 text-sm">✕</button>
          </div>
        </div>
      )}

      {sheet === 'pick' && <Picker bible={bible} onPick={(b, c) => { setPos({ b, c }); setSel([]) }} onClose={() => setSheet(null)} />}
      {sheet === 'compare' && sel.length > 0 && <CompareSheet r={{ b: pos.b, c: pos.c, v: sortedSel[0] }} onClose={() => setSheet(null)} />}
      {sheet === 'sermon' && <ToSermonSheet items={[{ label: selLabel(), text: selText() }]} onClose={() => setSheet(null)} />}
      {sheet === 'note' && (
        <Sheet title={`${t('bible.note', 'Note')} · ${selLabel()}`} onClose={() => setSheet(null)}>
          <div className="space-y-4">
            <p className="font-display leading-relaxed text-muted">{selText()}</p>
            <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={4} className={`${inputCls} py-3`} placeholder={t('bible.noteHint', 'Write your note')} autoFocus />
            <button onClick={() => { if (noteText.trim()) { addNote({ ref: { b: pos.b, c: pos.c, v: sortedSel[0] }, ver, text: noteText.trim(), source: 'bible' }); setSheet(null); toast('Note saved') } }} className="btn3d min-h-14 w-full">{t('calendar.save', 'Save')}</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

