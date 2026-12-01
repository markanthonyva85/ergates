import { useTranslation } from 'react-i18next'
import { Chip, ScreenHeader } from '../components/ui'

const verses = [
  { n: 11, text: 'I am the good shepherd: the good shepherd giveth his life for the sheep.', mark: true },
  { n: 14, text: 'I am the good shepherd, and know my sheep, and am known of mine.' },
  { n: 27, text: 'My sheep hear my voice, and I know them, and they follow me:' },
  { n: 28, text: 'And I give unto them eternal life; and they shall never perish, neither shall any man pluck them out of my hand.' },
]

export default function Bible() {
  const { t } = useTranslation()
  const actions = [t('bible.bookmark'), t('bible.note'), t('bible.compare'), t('bible.toSermon')]
  return (
    <div className="space-y-4 pb-4">
      <ScreenHeader title={t('tabs.bible')} sub={t('bible.offline')} />
      <div className="px-4">
        <div className="flex min-h-12 items-center rounded-2xl bg-card px-4 text-muted">{t('bible.search')}</div>
      </div>
      <div className="flex gap-2 overflow-x-auto px-4">
        <Chip active>KJV</Chip>
        <Chip>Ang Biblia 1905</Chip>
        <Chip>Hiligaynon</Chip>
      </div>
      <section className="mx-4 rounded-2xl bg-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xl font-bold">John 10</p>
          <p className="text-sm text-gold">KJV</p>
        </div>
        <div className="space-y-4 text-lg leading-relaxed">
          {verses.map((v) => (
            <p key={v.n} className={v.mark ? 'rounded-lg bg-gold/20 px-2 py-1' : 'px-2'}>
              <sup className="mr-2 text-xs text-gold">{v.n}</sup>{v.text}
            </p>
          ))}
        </div>
      </section>
      <div className="flex gap-2 overflow-x-auto px-4">
        {actions.map((a) => <Chip key={a}>{a}</Chip>)}
      </div>
      <div className="grid grid-cols-2 gap-3 px-4">
        <div className="flex min-h-14 items-center justify-center rounded-2xl bg-card-2 font-semibold">‹ John 9</div>
        <div className="flex min-h-14 items-center justify-center rounded-2xl bg-card-2 font-semibold">John 11 ›</div>
      </div>
    </div>
  )
}
