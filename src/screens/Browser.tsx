import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Field, Icon, ScreenHeader, SectionTitle, inputCls, toast } from '../components/ui'
import { openUrl } from '../lib/native'
import { setState, uid, useStore } from '../store'

const QUICK = [
  { title: 'Bible Gateway', url: 'https://www.biblegateway.com' },
  { title: 'YouVersion', url: 'https://www.bible.com' },
  { title: 'Google', url: 'https://www.google.com' },
]

export default function Browser() {
  const { t } = useTranslation()
  const nav = useNavigate()
  const { webBookmarks, settings } = useStore()
  const [url, setUrl] = useState('')
  const open = (u: string) => openUrl(u).catch((e: Error) => toast(e.message || 'Could not open the page'))
  const search = (q: string) => (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(q) || /^https?:\/\//i.test(q) ? q : `https://www.google.com/search?q=${encodeURIComponent(q)}`)
  const add = () => {
    const u = url.trim(); if (!u) return
    const full = /^https?:\/\//i.test(u) ? u : `https://${u}`
    setState({ webBookmarks: [...webBookmarks, { id: uid(), title: full.replace(/^https?:\/\/(www\.)?/, '').split('/')[0], url: full }] }); toast('Bookmark saved')
  }
  return (
    <div className="space-y-6 pb-6">
      <ScreenHeader title={t('browser.title', 'Browser')} sub={t('browser.sub', 'Opens inside the app. Tap the back arrow to return.')} action={<button aria-label="Back" onClick={() => nav(-1)} className="btn3d btn3d-steel btn3d-sm h-12 w-12"><Icon name="back" size={22} /></button>} />
      <div className="space-y-4 px-5">
        <Field label={t('browser.address', 'Web address or search')}>
          <div className="flex gap-3">
            <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && url.trim()) void open(search(url.trim())) }} className={inputCls} placeholder="biblegateway.com" />
            <button aria-label="Go" onClick={() => url.trim() && open(search(url.trim()))} className="btn3d h-12 w-14 shrink-0"><Icon name="chevron" size={22} /></button>
          </div>
        </Field>
        <button onClick={add} className="btn3d btn3d-steel btn3d-sm min-h-11 px-4 text-sm">＋ {t('browser.save', 'Save as bookmark')}</button>
        <button onClick={() => open(settings.homePage)} className="btn3d min-h-14 w-full">{t('browser.home', 'Open home page')}</button>
      </div>
      <section className="px-5">
        <SectionTitle>{t('browser.quick', 'Quick links')}</SectionTitle>
        <div className="grid grid-cols-1 gap-4">{QUICK.map((q) => <button key={q.url} onClick={() => open(q.url)} className="btn3d btn3d-steel min-h-14 justify-start gap-3 px-4"><Icon name="external" size={20} />{q.title}</button>)}</div>
      </section>
      <section className="px-5">
        <SectionTitle>{t('browser.bookmarks', 'Bookmarks')}</SectionTitle>
        {webBookmarks.length === 0 ? <div className="inset p-4 text-center text-muted">{t('browser.noBookmarks', 'No bookmarks yet.')}</div> : (
          <div className="space-y-3">{webBookmarks.map((b) => (
            <div key={b.id} className="surface flex items-center justify-between p-4">
              <button onClick={() => open(b.url)} className="flex-1 text-left font-semibold">{b.title}</button>
              <button aria-label="Remove bookmark" onClick={() => setState({ webBookmarks: webBookmarks.filter((x) => x.id !== b.id) })} className="text-muted"><Icon name="trash" size={20} /></button>
            </div>))}</div>
        )}
      </section>
    </div>
  )
}
