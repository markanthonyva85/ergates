import { useTranslation } from 'react-i18next'
import { Chip, Icon, ScreenHeader, soon, type IconName } from '../components/ui'

const verses = [
  { n: 11, text: 'I am the good shepherd: the good shepherd giveth his life for the sheep.', mark: true },
  { n: 14, text: 'I am the good shepherd, and know my sheep, and am known of mine.' },
  { n: 27, text: 'My sheep hear my voice, and I know them, and they follow me:' },
  { n: 28, text: 'And I give unto them eternal life; and they shall never perish, neither shall any man pluck them out of my hand.' },
]

export default function Bible() {
  const { t } = useTranslation()
  const actions: { icon: IconName; label: string }[] = [
    { icon: 'bookmark', label: t('bible.bookmark') },
    { icon: 'note', label: t('bible.note') },
    { icon: 'compare', label: t('bible.compare') },
    { icon: 'send', label: t('bible.toSermon') },
  ]
  return (
    <div className="space-y-5 pb-6">
      <ScreenHeader title={t('tabs.bible')} sub={t('bible.offline')} />
      <div className="px-5">
        <button type="button" onClick={soon} className="inset flex min-h-14 w-full items-center gap-3 px-4 text-left text-muted"><Icon name="search" size={20} />{t('bible.search')}</button>
      </div>
      <div className="flex gap-3 overflow-x-auto px-5 pb-2">
        <Chip active onClick={soon}>KJV</Chip>
        <Chip onClick={soon}>Ang Biblia 1905</Chip>
        <Chip onClick={soon}>Hiligaynon</Chip>
      </div>
      <section className="surface mx-5 p-5">
        <div className="mb-5 flex items-baseline justify-between">
          <p className="font-display text-3xl font-semibold">John 10</p>
          <p className="text-sm font-semibold text-gold">KJV</p>
        </div>
        <div className="font-display space-y-5 text-xl leading-relaxed">
          {verses.map((v) => (
            <p key={v.n} className={v.mark ? 'rounded-xl bg-[rgba(212,179,106,0.22)] px-3 py-2 shadow-[inset_3px_0_0_var(--color-gold)]' : 'px-3'}>
              <sup className="mr-2 font-sans text-xs font-bold text-gold">{v.n}</sup>{v.text}
            </p>
          ))}
        </div>
      </section>
      <div className="flex gap-3 overflow-x-auto px-5 pb-2">
        {actions.map((a) => (
          <button key={a.label} onClick={soon} className="btn3d btn3d-sm btn3d-steel inline-flex min-h-11 shrink-0 gap-2 px-4 text-sm"><Icon name={a.icon} size={18} />{a.label}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 px-5">
        <button onClick={soon} className="btn3d btn3d-steel min-h-14">‹ John 9</button>
        <button onClick={soon} className="btn3d btn3d-steel min-h-14">John 11 ›</button>
      </div>
    </div>
  )
}
