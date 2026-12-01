import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n'
import { hashPassword, newSalt } from '../auth'
import { Chip, Field, Icon, PrimaryButton, ScreenHeader, Sheet, inputCls, toast, type IconName } from '../components/ui'
import { VERSIONS } from '../bible/data'
import { ensurePermission, offsetLabel } from '../lib/reminders'
import { shareText } from '../lib/native'
import { AI_MONTHLY_LIMIT, getState, setState, uid, updateSettings, usageCalls, useStore, wipe } from '../store'

type SheetName = 'profile' | 'security' | 'bible' | 'reminders' | 'sermon' | 'ai' | 'listen' | 'teaching' | 'browser' | 'privacy' | 'usage' | 'feedback'

const Toggle = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <div className="flex items-center justify-between gap-3"><span className="font-semibold">{label}</span><Chip active={on} onClick={() => onChange(!on)}>{on ? 'On' : 'Off'}</Chip></div>
)
const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div><p className="mb-2 text-sm font-semibold text-muted">{label}</p><div className="flex flex-wrap gap-3">{children}</div></div>
)

function ProfileSheet({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const { profile } = useStore()
  const [name, setName] = useState(profile?.name ?? '')
  const [church, setChurch] = useState(profile?.church ?? '')
  return (
    <Sheet title={t('settings.profile')} onClose={onClose}>
      <div className="space-y-4">
        <Field label={t('auth.yourName')}><input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></Field>
        <Field label={t('auth.church')}><input value={church} onChange={(e) => setChurch(e.target.value)} className={inputCls} /></Field>
        <div className="pt-2"><PrimaryButton onClick={() => { if (profile) setState({ profile: { ...profile, name: name.trim() || profile.name, church: church.trim() } }); onClose() }}>{t('calendar.save')}</PrimaryButton></div>
      </div>
    </Sheet>
  )
}

function SecuritySheet({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation()
  const { profile } = useStore()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [err, setErr] = useState('')
  const save = async () => {
    if (pw.length < 6) return setErr(t('auth.shortPw'))
    if (pw !== pw2) return setErr(t('auth.noMatch'))
    const salt = newSalt(); const hash = await hashPassword(pw, salt)
    if (profile) setState({ profile: { ...profile, salt, hash } })
    onClose()
  }
  return (
    <Sheet title={t('settings.security')} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-muted">{profile?.hash ? t('settings.pwOn') : t('settings.pwOff')}</p>
        <Field label={profile?.hash ? t('settings.newPw') : t('auth.password')}><input type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr('') }} className={inputCls} /></Field>
        <Field label={t('auth.confirm')}><input type="password" value={pw2} onChange={(e) => { setPw2(e.target.value); setErr('') }} className={inputCls} /></Field>
        {err && <p className="text-center text-sm font-semibold text-red">{err}</p>}
        <div className="space-y-5 pt-2">
          <PrimaryButton onClick={save}>{profile?.hash ? t('settings.changePw') : t('auth.createBtn')}</PrimaryButton>
          {profile?.hash && <PrimaryButton tone="steel" onClick={() => { setState({ unlocked: false }); onClose() }}>{t('settings.lockNow')}</PrimaryButton>}
          {profile?.hash && <PrimaryButton tone="red" onClick={() => { if (profile) setState({ profile: { ...profile, salt: undefined, hash: undefined } }); onClose() }}>{t('settings.removePw')}</PrimaryButton>}
        </div>
      </div>
    </Sheet>
  )
}

function RemindersSheet({ onClose }: { onClose: () => void }) {
  const { settings: s } = useStore()
  const [custom, setCustom] = useState('')
  const [perm, setPerm] = useState('')
  const opts = [15, 60, 1440, ...s.reminderOffsets.filter((o) => ![15, 60, 1440].includes(o))]
  const toggle = (m: number) => updateSettings({ reminderOffsets: s.reminderOffsets.includes(m) ? s.reminderOffsets.filter((x) => x !== m) : [...s.reminderOffsets, m].sort((a, b) => a - b) })
  return (
    <Sheet title="Reminders" onClose={onClose}>
      <div className="space-y-5">
        <Row label="Remind me (you can pick more than one)">{opts.map((m) => <Chip key={m} active={s.reminderOffsets.includes(m)} onClick={() => toggle(m)}>{offsetLabel(m)}</Chip>)}</Row>
        <Field label="Custom time (minutes before)">
          <div className="flex gap-3"><input inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, ''))} className={inputCls} placeholder="e.g. 30" />
            <button onClick={() => { const n = Number(custom); if (n > 0 && n <= 10080) { if (!s.reminderOffsets.includes(n)) toggle(n); setCustom('') } }} className="btn3d h-12 w-14 shrink-0"><Icon name="plus" size={22} /></button></div>
        </Field>
        <Toggle label="Sound" on={s.reminderSound} onChange={(v) => updateSettings({ reminderSound: v })} />
        <Toggle label="Vibration" on={s.reminderVibrate} onChange={(v) => updateSettings({ reminderVibrate: v })} />
        <PrimaryButton tone="steel" onClick={async () => setPerm((await ensurePermission()) ? 'Notifications are allowed.' : 'Notifications are blocked. Allow them in the phone settings for Ergates.')}>Allow notifications</PrimaryButton>
        {perm && <p className="text-center text-sm text-muted">{perm}</p>}
      </div>
    </Sheet>
  )
}

function AiSheet({ onClose }: { onClose: () => void }) {
  const { settings: s } = useStore()
  return (
    <Sheet title="AI and voice" onClose={onClose}>
      <div className="space-y-5">
        <Row label="Answer language">
          <Chip active={s.answerLang === 'en'} onClick={() => updateSettings({ answerLang: 'en' })}>English</Chip>
          <Chip active={s.answerLang === 'hil'} onClick={() => updateSettings({ answerLang: 'hil' })}>Hiligaynon</Chip>
          <Chip active={s.answerLang === 'tl'} onClick={() => updateSettings({ answerLang: 'tl' })}>Tagalog</Chip>
        </Row>
        <Row label="Answer length">
          <Chip active={s.answerLength === 'short'} onClick={() => updateSettings({ answerLength: 'short' })}>Short</Chip>
          <Chip active={s.answerLength === 'detailed'} onClick={() => updateSettings({ answerLength: 'detailed' })}>Detailed</Chip>
        </Row>
        <Toggle label="Read answers aloud" on={s.readAloud} onChange={(v) => updateSettings({ readAloud: v })} />
        <Row label="Voice speed">{[0.8, 1, 1.2].map((x) => <Chip key={x} active={s.voiceSpeed === x} onClick={() => updateSettings({ voiceSpeed: x })}>{x === 1 ? 'Normal' : x < 1 ? 'Slow' : 'Fast'}</Chip>)}</Row>
        <Field label="AI server address (https://…)"><input value={s.aiUrl} onChange={(e) => updateSettings({ aiUrl: e.target.value })} className={inputCls} placeholder="https://ergates-ai.example.workers.dev" autoCapitalize="none" /></Field>
        <Field label="Invite code"><input value={s.inviteCode} onChange={(e) => updateSettings({ inviteCode: e.target.value })} className={inputCls} autoCapitalize="none" /></Field>
        <p className="text-sm text-muted">The AI Assistant, Listen Mode answers and handwriting reading need this address and an invite code from Master.</p>
      </div>
    </Sheet>
  )
}

function SermonSheet({ onClose }: { onClose: () => void }) {
  const { settings: s } = useStore()
  return (
    <Sheet title="Sermon slides" onClose={onClose}>
      <div className="space-y-5">
        <Row label="Look">
          <Chip active={s.sermonTheme === 'navy'} onClick={() => updateSettings({ sermonTheme: 'navy' })}>Navy & gold</Chip>
          <Chip active={s.sermonTheme === 'light'} onClick={() => updateSettings({ sermonTheme: 'light' })}>Light</Chip>
          <Chip active={s.sermonTheme === 'black'} onClick={() => updateSettings({ sermonTheme: 'black' })}>Black</Chip>
        </Row>
        <Row label="Font"><Chip active={s.sermonFont === 'serif'} onClick={() => updateSettings({ sermonFont: 'serif' })}>Serif</Chip><Chip active={s.sermonFont === 'sans'} onClick={() => updateSettings({ sermonFont: 'sans' })}>Sans</Chip></Row>
        <Row label="Most points on one slide">{[2, 3, 4, 5, 6].map((n) => <Chip key={n} active={s.maxPoints === n} onClick={() => updateSettings({ maxPoints: n })}>{n}</Chip>)}</Row>
        <Row label="Verses on slides"><Chip active={s.fullVerse} onClick={() => updateSettings({ fullVerse: true })}>Full verse</Chip><Chip active={!s.fullVerse} onClick={() => updateSettings({ fullVerse: false })}>Reference only</Chip></Row>
        <Row label="Bible version for verses">{VERSIONS.filter((v) => v.ready).map((v) => <Chip key={v.id} active={s.bibleVersion === v.id} onClick={() => updateSettings({ bibleVersion: v.id })}>{v.label}</Chip>)}</Row>
        <p className="text-sm text-muted">Pictures on slides (free stock photos or AI images) come with the online connection and are not available yet.</p>
      </div>
    </Sheet>
  )
}

function PrivacySheet({ onClose }: { onClose: () => void }) {
  const [armed, setArmed] = useState('')
  const run = (what: 'sessions' | 'notes' | 'chat' | 'all', label: string) => armed === what ? (wipe(what), toast(`${label} deleted`), setArmed(''), what === 'all' && onClose()) : setArmed(what)
  return (
    <Sheet title="Privacy" onClose={onClose}>
      <div className="space-y-5">
        <p className="leading-relaxed text-muted">Everything you write (events, sermons, notes, study sessions) is stored only on this phone. Listen Mode saves text only, never audio. When you use the AI, your question is sent over a secure (https) connection to the AI server and is not stored in the app after the answer arrives. Nothing is sold or shared.</p>
        <PrimaryButton tone={armed === 'sessions' ? 'red' : 'steel'} onClick={() => run('sessions', 'Study history')}>{armed === 'sessions' ? 'Tap again to delete study history' : 'Delete study history'}</PrimaryButton>
        <PrimaryButton tone={armed === 'chat' ? 'red' : 'steel'} onClick={() => run('chat', 'AI conversation')}>{armed === 'chat' ? 'Tap again to delete AI conversation' : 'Delete AI conversation'}</PrimaryButton>
        <PrimaryButton tone={armed === 'notes' ? 'red' : 'steel'} onClick={() => run('notes', 'Notes and bookmarks')}>{armed === 'notes' ? 'Tap again to delete notes and bookmarks' : 'Delete notes, bookmarks and highlights'}</PrimaryButton>
        <PrimaryButton tone={armed === 'all' ? 'red' : 'steel'} onClick={() => run('all', 'All data')}>{armed === 'all' ? 'Tap again: delete EVERYTHING' : 'Delete all my data'}</PrimaryButton>
      </div>
    </Sheet>
  )
}

export default function Settings() {
  const { t } = useTranslation()
  const { profile, settings: s } = useStore()
  const [params, setParams] = useSearchParams()
  const [sheet, setSheet] = useState<SheetName | null>(null)
  const [fb, setFb] = useState('')
  useEffect(() => { const o = params.get('open'); if (o) { setSheet(o as SheetName); setParams({}, { replace: true }) } }, [params, setParams])
  const lang = profile?.lang ?? 'en'
  const switchLang = () => { const next = lang === 'en' ? 'hil' : 'en'; i18n.changeLanguage(next); if (profile) setState({ profile: { ...profile, lang: next } }) }
  const calls = usageCalls()
  const ver = VERSIONS.find((v) => v.id === s.bibleVersion)?.label

  const rows: { k: string; icon: IconName; value: string; on: () => void }[] = [
    { k: 'profile', icon: 'user', value: [profile?.name, profile?.church].filter(Boolean).join(' · '), on: () => setSheet('profile') },
    { k: 'language', icon: 'globe', value: lang === 'en' ? 'English' : 'Hiligaynon', on: switchLang },
    { k: 'security', icon: 'lock', value: profile?.hash ? t('settings.pwOn') : t('settings.pwOff'), on: () => setSheet('security') },
    { k: 'bibleVersion', icon: 'book', value: `${ver} · text size ${s.bibleFont}`, on: () => setSheet('bible') },
    { k: 'reminders', icon: 'bell', value: s.reminderOffsets.map(offsetLabel).join(', ') || 'Off', on: () => setSheet('reminders') },
    { k: 'sermon', icon: 'sermon', value: `${s.sermonTheme} · ${s.maxPoints} points per slide`, on: () => setSheet('sermon') },
    { k: 'ai', icon: 'study', value: `${s.answerLength === 'short' ? 'Short' : 'Detailed'} answers · ${{ en: 'English', hil: 'Hiligaynon', tl: 'Tagalog' }[s.answerLang]}${s.aiUrl ? '' : ' · not connected'}`, on: () => setSheet('ai') },
    { k: 'listen', icon: 'mic', value: `${s.listenLang === 'en' ? 'English' : 'Hiligaynon'} · ${s.autoAnswer ? 'auto-answer' : 'tap to answer'}`, on: () => setSheet('listen') },
    { k: 'teaching', icon: 'heart', value: s.teachingNotes ? `${s.teachingNotes.slice(0, 40)}…` : 'Tell the AI what your church teaches', on: () => setSheet('teaching') },
    { k: 'browser', icon: 'external', value: s.homePage.replace(/^https?:\/\//, ''), on: () => setSheet('browser') },
    { k: 'privacy', icon: 'shield', value: 'What is stored and how to delete it', on: () => setSheet('privacy') },
    { k: 'usage', icon: 'chart', value: `${calls} of ${AI_MONTHLY_LIMIT} AI answers this month`, on: () => setSheet('usage') },
    { k: 'feedback', icon: 'chat', value: 'Tell us what to fix', on: () => setSheet('feedback') },
  ]
  const labels: Record<string, string> = { sermon: 'Sermon slides', listen: 'Listen Mode', browser: 'Browser home page' }

  return (
    <div className="space-y-4 pb-6">
      <ScreenHeader title={t('home.settings')} action={<Link to="/" aria-label={t('settings.back')} className="btn3d btn3d-steel btn3d-sm h-12 w-12"><Icon name="back" size={22} /></Link>} />
      <div className="space-y-4 px-5">
        {rows.map((r) => (
          <button key={r.k} type="button" onClick={r.on} className="surface flex min-h-20 w-full items-center gap-4 px-4 text-left">
            <span className="disc disc-gold h-11 w-11 shrink-0"><Icon name={r.icon} size={22} /></span>
            <div className="min-w-0 flex-1"><p className="font-semibold">{labels[r.k] ?? t(`settings.${r.k}`)}</p><p className="truncate text-sm text-muted">{r.value}</p></div>
            <span className="text-muted"><Icon name="chevron" size={20} /></span>
          </button>
        ))}
      </div>
      <div className="px-5 pt-2 text-center text-xs leading-relaxed text-muted">
        <p><span className="mr-2 rounded-full border border-gold/60 px-2 py-0.5 font-semibold text-gold">{t('app.beta')}</span>Ergates 0.1 · build {__BUILD__}</p>
        <p className="mt-2">{t('app.builtBy')}</p>
        <p className="mt-2">Bible texts: KJV (public domain). Hiligaynon: Biblica® Libre Ang Pulong Sang Dios, © Biblica, Inc., CC BY-SA 4.0.</p>
      </div>

      {sheet === 'profile' && <ProfileSheet onClose={() => setSheet(null)} />}
      {sheet === 'security' && <SecuritySheet onClose={() => setSheet(null)} />}
      {sheet === 'reminders' && <RemindersSheet onClose={() => setSheet(null)} />}
      {sheet === 'ai' && <AiSheet onClose={() => setSheet(null)} />}
      {sheet === 'sermon' && <SermonSheet onClose={() => setSheet(null)} />}
      {sheet === 'privacy' && <PrivacySheet onClose={() => setSheet(null)} />}
      {sheet === 'bible' && (
        <Sheet title="Bible" onClose={() => setSheet(null)}>
          <div className="space-y-5">
            <Row label="Default version">{VERSIONS.map((v) => <Chip key={v.id} active={s.bibleVersion === v.id} onClick={() => (v.ready ? updateSettings({ bibleVersion: v.id }) : toast('Ang Biblia 1905 text is not added yet'))}>{v.label}</Chip>)}</Row>
            <Row label="Text size"><Chip onClick={() => updateSettings({ bibleFont: Math.max(14, s.bibleFont - 2) })}>A−</Chip><Chip active>{s.bibleFont}</Chip><Chip onClick={() => updateSettings({ bibleFont: Math.min(34, s.bibleFont + 2) })}>A+</Chip></Row>
            <p className="text-sm text-muted">Side-by-side view: select a verse in the Bible tab and tap Compare.</p>
          </div>
        </Sheet>
      )}
      {sheet === 'listen' && (
        <Sheet title="Listen Mode" onClose={() => setSheet(null)}>
          <div className="space-y-5">
            <Row label="Language the group speaks"><Chip active={s.listenLang === 'en'} onClick={() => updateSettings({ listenLang: 'en' })}>English</Chip><Chip active={s.listenLang === 'hil'} onClick={() => updateSettings({ listenLang: 'hil' })}>Hiligaynon / Filipino</Chip></Row>
            <Row label="Answer language"><Chip active={s.answerLang === 'en'} onClick={() => updateSettings({ answerLang: 'en' })}>English</Chip><Chip active={s.answerLang === 'hil'} onClick={() => updateSettings({ answerLang: 'hil' })}>Hiligaynon</Chip></Row>
            <Toggle label="Answer questions automatically" on={s.autoAnswer} onChange={(v) => updateSettings({ autoAnswer: v })} />
            <Toggle label="Show live transcript" on={s.showTranscript} onChange={(v) => updateSettings({ showTranscript: v })} />
            <p className="text-sm text-muted">Only text is saved, never audio. Speech is recognised by the phone's own recogniser, which is weaker at mixed Hiligaynon and English. Use the transcript to check how well it hears your group.</p>
          </div>
        </Sheet>
      )}
      {sheet === 'teaching' && (
        <Sheet title="Church teaching notes" onClose={() => setSheet(null)}>
          <div className="space-y-4">
            <p className="text-sm text-muted">The AI follows these notes when it answers.</p>
            <textarea value={s.teachingNotes} onChange={(e) => updateSettings({ teachingNotes: e.target.value })} rows={9} className={`${inputCls} py-3`} placeholder="For example: We baptise by immersion. We believe in…" />
            <PrimaryButton onClick={() => setSheet(null)}>{t('calendar.save')}</PrimaryButton>
          </div>
        </Sheet>
      )}
      {sheet === 'browser' && (
        <Sheet title="Browser home page" onClose={() => setSheet(null)}>
          <div className="space-y-4">
            <Field label="Home page"><input value={s.homePage} onChange={(e) => updateSettings({ homePage: e.target.value })} className={inputCls} autoCapitalize="none" /></Field>
            <Link to="/browser" onClick={() => setSheet(null)} className="btn3d btn3d-steel min-h-14 w-full">Open the browser and bookmarks</Link>
          </div>
        </Sheet>
      )}
      {sheet === 'usage' && (
        <Sheet title="AI usage this month" onClose={() => setSheet(null)}>
          <div className="space-y-4">
            <p className="font-display text-4xl font-semibold text-gold">{calls} <span className="text-lg text-muted">of {AI_MONTHLY_LIMIT}</span></p>
            <div className="inset h-4 overflow-hidden rounded-full"><div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, (calls / AI_MONTHLY_LIMIT) * 100)}%` }} /></div>
            <p className="text-sm text-muted">This counts answers on this phone. When it reaches the limit, AI answers stop until next month, so costs cannot run away.</p>
          </div>
        </Sheet>
      )}
      {sheet === 'feedback' && (
        <Sheet title="Beta feedback" onClose={() => setSheet(null)}>
          <div className="space-y-4">
            <p className="text-sm text-muted">What is broken, confusing, or missing? Tap Send and choose WhatsApp, Messenger or email.</p>
            <textarea value={fb} onChange={(e) => setFb(e.target.value)} rows={6} className={`${inputCls} py-3`} />
            <PrimaryButton onClick={async () => { if (!fb.trim()) return; setState({ feedback: [{ id: uid(), text: fb.trim(), ts: Date.now() }, ...getState().feedback] }); await shareText('Ergates beta feedback', `Ergates beta feedback (build ${__BUILD__}):\n\n${fb.trim()}`); setFb(''); setSheet(null); toast('Thank you!') }}>Send</PrimaryButton>
          </div>
        </Sheet>
      )}
    </div>
  )
}
