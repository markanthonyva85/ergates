import { Capacitor } from '@capacitor/core'
import { Browser } from '@capacitor/browser'
import { Share } from '@capacitor/share'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { SpeechRecognition } from '@capacitor-community/speech-recognition'

export const isNative = () => Capacitor.isNativePlatform()

export async function openUrl(url: string) {
  const u = /^https?:\/\//i.test(url) ? url : `https://${url}`
  if (!/^https:\/\//i.test(u)) throw new Error('Only secure (https) links can be opened.')
  if (isNative()) await Browser.open({ url: u })
  else window.open(u, '_blank', 'noopener')
}

export async function shareText(title: string, text: string) {
  if (isNative() || typeof navigator.share === 'function') { try { await Share.share({ title, text }); return true } catch { return false } }
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}

export async function saveAndShareFile(name: string, base64: string, mime: string) {
  if (isNative()) {
    await Filesystem.writeFile({ path: name, data: base64, directory: Directory.Cache })
    const { uri } = await Filesystem.getUri({ path: name, directory: Directory.Cache })
    await Share.share({ title: name, url: uri, dialogTitle: name })
    return 'shared'
  }
  const bin = atob(base64); const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return 'downloaded'
}

/* ---------- Speech to text (phone recognizer; works while online) ---------- */
export type Recognizer = { start: () => Promise<void>; stop: () => Promise<void> }
export type RecogOpts = {
  lang: string; continuous: boolean
  onPartial: (t: string) => void; onFinal: (t: string) => void; onError: (m: string) => void; onEnd?: () => void
}

export function createRecognizer(o: RecogOpts): Recognizer {
  let active = false
  if (isNative()) {
    let cur = ''
    const begin = async () => {
      await SpeechRecognition.start({ language: o.lang, maxResults: 1, partialResults: true, popup: false })
    }
    return {
      async start() {
        const avail = await SpeechRecognition.available()
        if (!avail.available) { o.onError('Speech recognition is not available on this phone.'); return }
        const perm = await SpeechRecognition.requestPermissions()
        if (perm.speechRecognition !== 'granted') { o.onError('Microphone permission is needed. Allow it in the phone settings.'); return }
        await SpeechRecognition.removeAllListeners()
        await SpeechRecognition.addListener('partialResults', (e: { matches?: string[] }) => { cur = e.matches?.[0] ?? ''; o.onPartial(cur) })
        await SpeechRecognition.addListener('listeningState', (e: { status: string }) => {
          if (e.status !== 'stopped') return
          if (cur) { o.onFinal(cur); cur = ''; o.onPartial('') }
          if (active && o.continuous) setTimeout(() => { if (active) begin().catch((err) => o.onError(String(err?.message ?? err))) }, 250)
          else { active = false; o.onEnd?.() }
        })
        active = true
        try { await begin() } catch (err) { active = false; o.onError(String((err as Error)?.message ?? err)) }
      },
      async stop() { active = false; try { await SpeechRecognition.stop() } catch { /* already stopped */ } await SpeechRecognition.removeAllListeners() },
    }
  }
  const W = window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }
  const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition
  let rec: any
  return {
    async start() {
      if (!Ctor) { o.onError('This browser cannot listen. Use the Android app.'); return }
      rec = new Ctor(); rec.lang = o.lang; rec.continuous = o.continuous; rec.interimResults = true
      rec.onresult = (e: any) => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript
          if (e.results[i].isFinal) { o.onFinal(t); o.onPartial('') } else o.onPartial(t)
        }
      }
      rec.onerror = (e: any) => { if (e.error !== 'no-speech' && e.error !== 'aborted') o.onError(`Speech error: ${e.error}`) }
      rec.onend = () => { if (active && o.continuous) { try { rec.start() } catch { /* ignore */ } } else { active = false; o.onEnd?.() } }
      active = true; rec.start()
    },
    async stop() { active = false; try { rec?.stop() } catch { /* ignore */ } },
  }
}

/* ---------- Read aloud ---------- */
export function speak(text: string, rate = 1, lang = 'en-US') {
  if (!('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text); u.rate = rate; u.lang = lang
  window.speechSynthesis.speak(u); return true
}
export const stopSpeaking = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel() }
