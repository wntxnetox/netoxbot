// End-to-end smoke test. Spins up a local stand-in for an OpenAI-compatible
// provider (test only) and runs the real server against it.
'use strict'
const http = require('node:http')
const { spawn } = require('node:child_process')
const path = require('node:path')
const assert = require('node:assert/strict')

const MOCK_PORT = 4810
const APP_PORT = 4811
let lastBody = null
let mode = 'ok'

const mock = http.createServer((req, res) => {
	let b = ''
	req.on('data', c => (b += c))
	req.on('end', () => {
		lastBody = JSON.parse(b)
		if (req.headers.authorization !== 'Bearer test-key') { res.writeHead(401); return res.end('{"error":{"message":"bad key"}}') }
		if (mode === 'quota') { res.writeHead(429); return res.end('{"error":{"message":"rate limit"}}') }
		res.writeHead(200, { 'Content-Type': 'text/event-stream' })
		const parts = ['Hello', ' from', ' **mock**', '!']
		let i = 0
		const t = setInterval(() => {
			if (i < parts.length) res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: parts[i++] } }] })}\n\n`)
			else { res.write('data: [DONE]\n\n'); res.end(); clearInterval(t) }
		}, 20)
	})
})

async function waitFor(url, tries = 50) {
	for (let i = 0; i < tries; i++) {
		try { const r = await fetch(url); if (r.ok) return } catch {}
		await new Promise(r => setTimeout(r, 100))
	}
	throw new Error('server did not start')
}

async function chat(messages) {
	const r = await fetch(`http://localhost:${APP_PORT}/api/chat`, {
		method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages })
	})
	return { status: r.status, type: r.headers.get('content-type'), text: await r.text() }
}

;(async () => {
	await new Promise(r => mock.listen(MOCK_PORT, r))
	const app = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
		env: { ...process.env, PORT: String(APP_PORT), GROQ_API_KEY: 'test-key', GEMINI_API_KEY: '', OPENROUTER_API_KEY: '', AI_PROVIDER: 'groq',
			AI_BASE_URL: `http://localhost:${MOCK_PORT}/v1/chat/completions`, RATE_LIMIT_PER_MIN: '100' },
		stdio: 'inherit'
	})
	let failed = false
	try {
		await waitFor(`http://localhost:${APP_PORT}/api/health`)

		const h = await (await fetch(`http://localhost:${APP_PORT}/api/health`)).json()
		assert.equal(h.configured, true); assert.equal(h.provider, 'Groq'); assert.ok(!JSON.stringify(h).includes('test-key'))
		console.log('✓ health endpoint (key not exposed)')

		const page = await fetch(`http://localhost:${APP_PORT}/`)
		assert.equal(page.status, 200); assert.match(await page.text(), /SOVRYIN/)
		for (const f of ['/app.js', '/styles.css', '/markdown.js', '/logo.svg']) assert.equal((await fetch(`http://localhost:${APP_PORT}${f}`)).status, 200)
		console.log('✓ static files served')

		const trav = await fetch(`http://localhost:${APP_PORT}/..%2fserver.js`)
		assert.ok(!(await trav.text()).includes('GROQ_API_KEY'))
		console.log('✓ path traversal blocked')

		const r = await chat([{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hey' }, { role: 'user', content: 'Again' }])
		assert.equal(r.status, 200); assert.match(r.type, /event-stream/)
		const tokens = r.text.split('\n\n').filter(Boolean).map(l => JSON.parse(l.slice(5)))
		assert.equal(tokens.filter(t => t.t).map(t => t.t).join(''), 'Hello from **mock**!')
		assert.ok(tokens.at(-1).done)
		assert.equal(lastBody.stream, true); assert.equal(lastBody.messages[0].role, 'system')
		assert.equal(lastBody.messages.length, 4, 'system + 3 history messages forwarded')
		console.log('✓ streaming reply with conversation history')

		assert.equal((await chat([])).status, 400)
		assert.equal((await chat([{ role: 'assistant', content: 'x' }])).status, 400)
		assert.equal((await chat([{ role: 'system', content: 'evil' }, { role: 'user', content: 'x' }])).status, 200)
		assert.ok(!lastBody.messages.some(m => m.content === 'evil'), 'client system messages dropped')
		console.log('✓ input validation')

		mode = 'quota'
		const q = await chat([{ role: 'user', content: 'Hi' }])
		assert.equal(q.status, 429); assert.match(JSON.parse(q.text).error, /quota/i)
		console.log('✓ provider errors surfaced as friendly messages')
	} catch (e) {
		failed = true
		console.error('✗', e)
	} finally {
		app.kill(); mock.close()
		process.exitCode = failed ? 1 : 0
		if (!failed) console.log('\nAll smoke tests passed.')
	}
})()
