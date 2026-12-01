import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { hashPassword, newSalt } from '../auth'
import { Field, PrimaryButton, inputCls } from '../components/ui'
import { Logo } from '../components/Logo'
import { setState, useStore } from '../store'

export default function Welcome() {
  const { t } = useTranslation()
  const { profile } = useStore()
  const [mode, setMode] = useState<'choose' | 'create'>('choose')
  const [name, setName] = useState('')
  const [church, setChurch] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const guest = () => setState({ profile: { name: t('auth.defaultName'), church: '', lang: 'en' }, unlocked: true })

  async function create(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setErr(t('auth.needName'))
    if (pw.length < 6) return setErr(t('auth.shortPw'))
    if (pw !== pw2) return setErr(t('auth.noMatch'))
    setBusy(true)
    const salt = newSalt()
    const hash = await hashPassword(pw, salt)
    setState({ profile: { name: name.trim(), church: church.trim(), lang: 'en', salt, hash }, unlocked: true })
  }

  async function unlock(e: React.FormEvent) {
    e.preventDefault()
    if (!profile?.salt || !profile.hash) return
    setBusy(true)
    const h = await hashPassword(pw, profile.salt)
    setBusy(false)
    if (h === profile.hash) setState({ unlocked: true })
    else setErr(t('auth.wrongPw'))
  }

  const head = (
    <div className="flex flex-col items-center gap-4 pb-6 pt-10 text-center">
      <Logo size={96} />
      <h1 className="font-display text-4xl font-semibold">{t('app.name')}</h1>
    </div>
  )

  return (
    <div className="mx-auto min-h-full max-w-xl px-6 pb-10">
      {head}
      {profile?.hash ? (
        <form onSubmit={unlock} className="space-y-5">
          <p className="text-center text-lg">{t('auth.welcomeBack', { name: profile.name })}</p>
          <Field label={t('auth.password')}>
            <input type="password" autoFocus value={pw} onChange={(e) => { setPw(e.target.value); setErr('') }} className={inputCls} />
          </Field>
          {err && <p className="text-center text-sm font-semibold text-red">{err}</p>}
          <PrimaryButton type="submit">{busy ? '…' : t('auth.unlock')}</PrimaryButton>
          <PrimaryButton tone="steel" onClick={() => setState({ unlocked: true })}>{t('auth.skip')}</PrimaryButton>
        </form>
      ) : mode === 'choose' ? (
        <div className="space-y-6">
          <p className="text-center text-lg leading-relaxed text-muted">{t('auth.intro')}</p>
          <PrimaryButton onClick={() => setMode('create')}>{t('auth.create')}</PrimaryButton>
          <PrimaryButton tone="steel" onClick={guest}>{t('auth.skip')}</PrimaryButton>
          <p className="text-center text-sm text-muted">{t('auth.skipNote')}</p>
        </div>
      ) : (
        <form onSubmit={create} className="space-y-4">
          <Field label={t('auth.yourName')}><input value={name} onChange={(e) => { setName(e.target.value); setErr('') }} className={inputCls} autoComplete="name" /></Field>
          <Field label={t('auth.church')}><input value={church} onChange={(e) => setChurch(e.target.value)} className={inputCls} /></Field>
          <Field label={t('auth.password')}><input type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr('') }} className={inputCls} autoComplete="new-password" /></Field>
          <Field label={t('auth.confirm')}><input type="password" value={pw2} onChange={(e) => { setPw2(e.target.value); setErr('') }} className={inputCls} autoComplete="new-password" /></Field>
          {err && <p className="text-center text-sm font-semibold text-red">{err}</p>}
          <div className="space-y-5 pt-2">
            <PrimaryButton type="submit">{busy ? '…' : t('auth.createBtn')}</PrimaryButton>
            <PrimaryButton tone="steel" onClick={() => { setMode('choose'); setErr('') }}>{t('auth.back')}</PrimaryButton>
          </div>
        </form>
      )}
      <p className="mt-10 text-center text-xs leading-relaxed text-muted">
        <span className="mr-2 rounded-full border border-gold/60 px-2 py-0.5 font-semibold text-gold">{t('app.beta')}</span>
        {t('app.builtBy')}
      </p>
    </div>
  )
}
