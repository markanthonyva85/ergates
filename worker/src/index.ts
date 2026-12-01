// Ergates AI server (Cloudflare Worker). The secret keys live here, never inside the app.
export interface Env {
  ANTHROPIC_API_KEY: string          // secret
  INVITE_CODES: string               // secret: comma-separated codes, e.g. "BETA-AAA,BETA-BBB"
  MODEL_ASK?: string                 // optional, default below
  MODEL_VISION?: string              // optional, default below
  MONTHLY_LIMIT?: string             // answers per invite code per month, default 300
  USAGE?: KVNamespace                // optional: counts answers per code
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, X-Invite-Code', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...CORS } })

const LANGS: Record<string, string> = { en: 'English', hil: 'Hiligaynon (Ilonggo)', tl: 'Tagalog' }

export function systemPrompt(language: string, length: string, notes: string, mode: string) {
  return [
    'You are the Bible study assistant inside Ergates, an app for church pastors in the Philippines.',
    'RULES:',
    '1. Only answer about the Bible, Christian history and Bible study. If asked anything else, politely say you can only help with the Bible, Christian history and Bible study.',
    '2. Always support your answer with Bible references. Never invent a reference. If you are not certain a verse says what you claim, do not cite it.',
    '3. If you are not sure, say "I\'m not sure" instead of guessing. Never invent quotes, dates or historical sources. Name a historical source only when you are confident it exists.',
    `4. Write the answer in ${LANGS[language] ?? 'English'}. Keep Bible book names in English so the app can link them (for example "John 3:16").`,
    length === 'detailed' ? '5. Give a clear, detailed answer (up to about 250 words) with several references.' : '5. Keep the answer short (2 to 4 sentences) with 1 to 3 references.',
    mode === 'listen' ? '6. The question was overheard in a live Bible study, so it may be slightly garbled or mix Hiligaynon and English. Answer the most likely meaning briefly.' : '6. Be warm and respectful. Pastors will use your answer to teach.',
    '7. On the very last line, write exactly: REFS: followed by the references you used, separated by semicolons (for example "REFS: John 3:16; Romans 5:8"). If none, write "REFS:".',
    notes.trim() ? `The church's own teaching notes (follow them when they apply, but never contradict the Bible):\n${notes.trim().slice(0, 4000)}` : '',
  ].filter(Boolean).join('\n')
}

export function splitRefs(text: string) {
  const m = text.match(/\n?\s*REFS:\s*(.*)$/i)
  const answer = text.replace(/\n?\s*REFS:.*$/is, '').trim()
  const refs = m ? m[1].split(/[;]+/).map((s) => s.trim()).filter(Boolean) : []
  return { answer, refs }
}

async function claude(env: Env, model: string, body: Record<string, unknown>) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, ...body }),
  })
  if (!res.ok) throw new Error(`AI provider error ${res.status}`)
  const data = (await res.json()) as { content: { type: string; text?: string }[] }
  return data.content.filter((c) => c.type === 'text').map((c) => c.text).join('')
}

async function allowed(env: Env, code: string) {
  const codes = (env.INVITE_CODES ?? '').split(',').map((c) => c.trim()).filter(Boolean)
  if (!code || !codes.includes(code)) return { ok: false as const, error: 'Invite code not accepted. Ask Master for a valid code.', status: 401 }
  if (env.USAGE) {
    const key = `${code}:${new Date().toISOString().slice(0, 7)}`
    const used = Number((await env.USAGE.get(key)) ?? 0)
    const limit = Number(env.MONTHLY_LIMIT ?? 300)
    if (used >= limit) return { ok: false as const, error: `Monthly limit of ${limit} answers reached.`, status: 429 }
    await env.USAGE.put(key, String(used + 1), { expirationTtl: 60 * 60 * 24 * 40 })
  }
  return { ok: true as const }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
    if (req.method !== 'POST') return json({ error: 'Not found' }, 404)
    const path = new URL(req.url).pathname
    let body: Record<string, any>
    try { body = await req.json() } catch { return json({ error: 'Bad request' }, 400) }
    const gate = await allowed(env, req.headers.get('X-Invite-Code') ?? '')
    if (!gate.ok) return json({ error: gate.error }, gate.status)
    try {
      if (path === '/ask') {
        const question = String(body.question ?? '').trim().slice(0, 2000)
        if (!question) return json({ error: 'Empty question' }, 400)
        const text = await claude(env, env.MODEL_ASK ?? 'claude-haiku-5-5', {
          max_tokens: body.length === 'detailed' ? 900 : 450,
          system: systemPrompt(String(body.language ?? 'en'), String(body.length ?? 'short'), String(body.teachingNotes ?? ''), String(body.mode ?? 'ask')),
          messages: [{ role: 'user', content: question }],
        })
        return json(splitRefs(text))
      }
      if (path === '/ocr') {
        const image = String(body.image ?? ''); if (!image || image.length > 7_000_000) return json({ error: 'Image missing or too large' }, 400)
        const text = await claude(env, env.MODEL_VISION ?? 'claude-sonnet-5-5', {
          max_tokens: 2000,
          messages: [{ role: 'user', content: [
            { type: 'image', source: { type: 'base64', media_type: String(body.mime ?? 'image/jpeg'), data: image } },
            { type: 'text', text: 'Transcribe this handwritten sermon note exactly as written. Keep line breaks. The notes may mix English and Hiligaynon. Output only the transcription. Mark unreadable words as [?].' },
          ] }],
        })
        return json({ text: text.trim() })
      }
      return json({ error: 'Not found' }, 404)
    } catch { return json({ error: 'The AI service is not available right now. Please try again.' }, 502) }
  },
}
