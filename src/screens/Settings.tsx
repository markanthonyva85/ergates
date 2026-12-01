import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import i18n from '../i18n'
import { hashPassword, newSalt } from '../auth'
import { Field, Icon, PrimaryButton, ScreenHeader, Sheet, inputCls, soon, type IconName } from '../components/ui'
import { setState, useStore } from '../store'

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
    const salt = newSalt()
    const hash = await hashPassword(pw, salt)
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

export default function Settings() {
  const { t } = useTranslation()
  const { profile } = useStore()
  const [sheet, setSheet] = useState<'profile' | 'security' | null>(null)
  const lang = profile?.lang ?? 'en'
  const switchLang = () => {
    const next = lang === 'en' ? 'hil' : 'en'
    i18n.changeLanguage(next)
    if (profile) setState({ profile: { ...profile, lang: next } })
  }

  const rows: { k: string; icon: IconName; value: string; on: () => void }[] = [
    { k: 'profile', icon: 'user', value: [profile?.name, profile?.church].filter(Boolean).join(' · '), on: () => setSheet('profile') },
    { k: 'language', icon: 'globe', value: lang === 'en' ? 'English' : 'Hiligaynon', on: switchLang },
    { k: 'security', icon: 'lock', value: profile?.hash ? t('settings.pwOn') : t('settings.pwOff'), on: () => setSheet('security') },
    { k: 'bibleVersion', icon: 'book', value: 'KJV', on: soon },
    { k: 'reminders', icon: 'bell', value: '1 hour before', on: soon },
    { k: 'ai', icon: 'study', value: 'Short answers · English', on: soon },
    { k: 'teaching', icon: 'heart', value: 'Church teaching notes', on: soon },
    { k: 'privacy', icon: 'shield', value: 'What is stored and how to delete it', on: soon },
    { k: 'usage', icon: 'chart', value: '12% of this month used', on: soon },
    { k: 'feedback', icon: 'chat', value: 'Tell us what to fix', on: soon },
  ]

  return (
    <div className="space-y-4 pb-6">
      <ScreenHeader title={t('home.settings')} action={<Link to="/" aria-label={t('settings.back')} className="btn3d btn3d-steel btn3d-sm h-12 w-12"><Icon name="back" size={22} /></Link>} />
      <div className="space-y-4 px-5">
        {rows.map((r) => (
          <button key={r.k} type="button" onClick={r.on} className="surface flex min-h-20 w-full items-center gap-4 px-4 text-left">
            <span className="disc disc-gold h-11 w-11 shrink-0"><Icon name={r.icon} size={22} /></span>
            <div className="flex-1">
              <p className="font-semibold">{t(`settings.${r.k}`)}</p>
              <p className="text-sm text-muted">{r.value}</p>
            </div>
            <span className="text-muted"><Icon name="chevron" size={20} /></span>
          </button>
        ))}
      </div>
      <div className="px-5 pt-2 text-center text-xs leading-relaxed text-muted">
        <p><span className="mr-2 rounded-full border border-gold/60 px-2 py-0.5 font-semibold text-gold">{t('app.beta')}</span>Ergates 0.1 · build {__BUILD__}</p>
        <p className="mt-2">{t('app.builtBy')}</p>
      </div>
      {sheet === 'profile' && <ProfileSheet onClose={() => setSheet(null)} />}
      {sheet === 'security' && <SecuritySheet onClose={() => setSheet(null)} />}
    </div>
  )
}
