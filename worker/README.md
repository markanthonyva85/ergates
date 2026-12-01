# Ergates AI server (one-time setup for Master)

This small server keeps the AI key secret and is the only thing the app talks to for AI answers.
Cloudflare Workers has a free tier. The AI itself (Anthropic) is paid per answer.

1. Create a free Cloudflare account and an Anthropic API key (console.anthropic.com).
2. In this folder run:  `npm install -g wrangler`  then  `wrangler login`
3. `wrangler secret put ANTHROPIC_API_KEY`   (paste the key)
4. `wrangler secret put INVITE_CODES`        (for example `BETA-GRACE,BETA-FAITH,BETA-HOPE`)
5. `wrangler deploy`   -> it prints an address like https://ergates-ai.YOURNAME.workers.dev
6. In the app: Settings -> AI and voice -> paste that address and one invite code.

Costs: roughly a few cents per 100 short answers with the default small model. Each invite code has a monthly
limit (MONTHLY_LIMIT, default 300) when the optional USAGE counter is switched on (see wrangler.toml).
Never put the key inside the app or in this repository.
