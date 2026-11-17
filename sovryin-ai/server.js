// SOVRYIN AI — zero-dependency Node.js server.
// Serves the static frontend and proxies chat requests to a free,
// OpenAI-compatible AI provider. The API key never leaves the server.

'use strict'

const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

loadDotEnv(path.join(__dirname, '.env'))

const PORT = Number(process.env.PORT) || 3000
const PUBLIC_DIR = path.join(__dirname, 'public')
const MAX_BODY_BYTES = 256 * 1024
const MAX_MESSAGES = 40
const MAX_CHARS_PER_MESSAGE = 16000
const RATE_LIMIT_PER_MIN = Number(process.env.RATE_LIMIT_PER_MIN) || 20

const SYSTEM_PROMPT =
	process.env.SYSTEM_PROMPT ||
	'You are SOVRYIN AI, a precise, helpful and friendly AI assistant. ' +
		'Answer clearly and concisely. Use Markdown (headings, lists, tables, fenced code blocks with a language tag) when it improves readability.'

// ---- Provider selection -------------------------------------------------
// The first provider whose API key is set is used. All three have free tiers.
const PROVIDERS = {
	groq: {
		name: 'Groq',
		keyEnv: 'GROQ_API_KEY',
		url: 'https://api.groq.com/openai/v1/chat/completions',
		model: 'llama-3.3-70b-versatile'
	},
	gemini: {
		name: 'Google Gemini',
		keyEnv: 'GEMINI_API_KEY',
		url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
		model: 'gemini-2.5-flash'
	},
	openrouter: {
		name: 'OpenRouter',
		keyEnv: 'OPENROUTER_API_KEY',
		url: 'https://openrouter.ai/api/v1/chat/completions',
		model: 'meta-llama/llama-3.3-70b-instruct:free'
	}
}

function resolveProvider() {
	const forced = (process.env.AI_PROVIDER || '').toLowerCase()
	const order = forced && PROVIDERS[forced] ? [forced] : Object.keys(PROVIDERS)
	for (const id of order) {
		const p = PROVIDERS[id]
		const key = process.env[p.keyEnv]
		if (key && key.trim()) {
			return {
				id,
				name: p.name,
				key: key.trim(),
				url: process.env.AI_BASE_URL || p.url,
				model: process.env.AI_MODEL || p.model
			}
		}
	}

	return null
}

const provider = resolveProvider()

// ---- Helpers ------------------------------------------------------------
function loadDotEnv(file) {
	try {
		const text = fs.readFileSync(file, 'utf8')
		for (const line of text.split(/\r?\n/)) {
			const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
			if (!m || process.env[m[1]] !== undefined) continue
			process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2')
		}
	} catch {
		/* no .env file — fine */
	}
}

const MIME = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.ico': 'image/x-icon',
	'.json': 'application/json; charset=utf-8',
	'.webmanifest': 'application/manifest+json'
}

const SECURITY_HEADERS = {
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'no-referrer',
	'X-Frame-Options': 'DENY',
	'Content-Security-Policy':
		"default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; script-src 'self'"
}

function sendJson(res, status, obj) {
	res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS })
	res.end(JSON.stringify(obj))
}

const hits = new Map()
function rateLimited(ip) {
	const now = Date.now()
	const arr = (hits.get(ip) || []).filter(t => now - t < 60000)
	arr.push(now)
	hits.set(ip, arr)
	return arr.length > RATE_LIMIT_PER_MIN
}

setInterval(() => {
	const now = Date.now()
	for (const [ip, arr] of hits) if (!arr.some(t => now - t < 60000)) hits.delete(ip)
}, 60000).unref()

function clientIp(req) {
	const fwd = req.headers['x-forwarded-for']
	return (typeof fwd === 'string' && fwd.split(',')[0].trim()) || req.socket.remoteAddress || 'unknown'
}

function readBody(req) {
	return new Promise((resolve, reject) => {
		let size = 0
		const chunks = []
		req.on('data', c => {
			size += c.length
			if (size > MAX_BODY_BYTES) {
				reject(Object.assign(new Error('Request too large'), { status: 413 }))
				req.destroy()
				return
			}

			chunks.push(c)
		})
		req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
		req.on('error', reject)
	})
}

function sanitizeMessages(input) {
	if (!Array.isArray(input)) return null
	const out = []
	for (const m of input.slice(-MAX_MESSAGES)) {
		if (!m || (m.role !== 'user' && m.role !== 'assistant')) continue
		if (typeof m.content !== 'string' || !m.content.trim()) continue
		out.push({ role: m.role, content: m.content.slice(0, MAX_CHARS_PER_MESSAGE) })
	}

	if (!out.length || out[out.length - 1].role !== 'user') return null
	return out
}

function friendlyUpstreamError(status, text) {
	let detail = ''
	try {
		const j = JSON.parse(text)
		detail = (j.error && (j.error.message || j.error)) || j.message || ''
		if (Array.isArray(j) && j[0] && j[0].error) detail = j[0].error.message
	} catch {
		detail = text.slice(0, 300)
	}

	if (status === 401 || status === 403) return 'The AI provider rejected the API key. Check the key in your server settings.'
	if (status === 429) return 'The free AI quota is temporarily exhausted. Please wait a moment and try again.'
	return `AI provider error (${status})${detail ? ': ' + String(detail).slice(0, 300) : ''}`
}

// ---- Chat endpoint (streams Server-Sent Events) -------------------------
async function handleChat(req, res) {
	if (!provider) {
		return sendJson(res, 503, {
			error: 'No AI API key configured on the server. Set GROQ_API_KEY (or GEMINI_API_KEY / OPENROUTER_API_KEY).'
		})
	}

	if (rateLimited(clientIp(req))) {
		return sendJson(res, 429, { error: 'Too many requests. Please slow down for a minute.' })
	}

	let payload
	try {
		payload = JSON.parse(await readBody(req))
	} catch (err) {
		return sendJson(res, err.status || 400, { error: err.status ? err.message : 'Invalid JSON body' })
	}

	const messages = sanitizeMessages(payload && payload.messages)
	if (!messages) return sendJson(res, 400, { error: 'messages must be a non-empty array ending with a user message' })

	const abort = new AbortController()
	// Stop the upstream request if the browser disconnects (e.g. "Stop" button).
	res.on('close', () => abort.abort())

	let upstream
	try {
		upstream = await fetch(provider.url, {
			method: 'POST',
			signal: abort.signal,
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${provider.key}`,
				...(provider.id === 'openrouter' ? { 'HTTP-Referer': 'https://sovryin.ai', 'X-Title': 'SOVRYIN AI' } : {})
			},
			body: JSON.stringify({
				model: provider.model,
				stream: true,
				temperature: 0.7,
				messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
			})
		})
	} catch (err) {
		if (abort.signal.aborted) return
		console.error('Upstream connection failed:', err.message)
		return sendJson(res, 502, { error: 'Could not reach the AI provider. Please try again.' })
	}

	if (!upstream.ok || !upstream.body) {
		const text = await upstream.text().catch(() => '')
		console.error('Upstream error', upstream.status, text.slice(0, 500))
		return sendJson(res, upstream.status === 429 ? 429 : 502, { error: friendlyUpstreamError(upstream.status, text) })
	}

	res.writeHead(200, {
		'Content-Type': 'text/event-stream; charset=utf-8',
		'Cache-Control': 'no-cache, no-transform',
		Connection: 'keep-alive',
		'X-Accel-Buffering': 'no',
		...SECURITY_HEADERS
	})

	const send = obj => res.write(`data: ${JSON.stringify(obj)}\n\n`)
	const decoder = new TextDecoder()
	let buffer = ''

	try {
		for await (const chunk of upstream.body) {
			buffer += decoder.decode(chunk, { stream: true })
			let idx
			while ((idx = buffer.indexOf('\n')) !== -1) {
				const line = buffer.slice(0, idx).trim()
				buffer = buffer.slice(idx + 1)
				if (!line.startsWith('data:')) continue
				const data = line.slice(5).trim()
				if (data === '[DONE]') continue
				try {
					const json = JSON.parse(data)
					if (json.error) {
						send({ error: String(json.error.message || json.error) })
						continue
					}

					const delta = json.choices && json.choices[0] && json.choices[0].delta
					if (delta && typeof delta.content === 'string' && delta.content) send({ t: delta.content })
				} catch {
					/* ignore keep-alive / partial lines */
				}
			}
		}

		send({ done: true })
	} catch (err) {
		if (!abort.signal.aborted) {
			console.error('Stream error:', err.message)
			send({ error: 'The response stream was interrupted.' })
		}
	} finally {
		res.end()
	}
}

// ---- Static files -------------------------------------------------------
function serveStatic(req, res) {
	let urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
	if (urlPath === '/') urlPath = '/index.html'
	const filePath = path.normalize(path.join(PUBLIC_DIR, urlPath))
	if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
		res.writeHead(403)
		return res.end('Forbidden')
	}

	fs.readFile(filePath, (err, data) => {
		if (err) {
			// Single-page fallback
			return fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, html) => {
				if (e2) {
					res.writeHead(404)
					return res.end('Not found')
				}

				res.writeHead(200, { 'Content-Type': MIME['.html'], ...SECURITY_HEADERS })
				res.end(html)
			})
		}

		const ext = path.extname(filePath)
		res.writeHead(200, {
			'Content-Type': MIME[ext] || 'application/octet-stream',
			'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
			...SECURITY_HEADERS
		})
		res.end(data)
	})
}

const server = http.createServer((req, res) => {
	const { pathname } = new URL(req.url, 'http://x')
	if (pathname === '/api/chat' && req.method === 'POST') {
		handleChat(req, res).catch(err => {
			console.error(err)
			if (!res.headersSent) sendJson(res, 500, { error: 'Internal server error' })
			else res.end()
		})
		return
	}

	if (pathname === '/api/health') {
		return sendJson(res, 200, {
			ok: true,
			configured: !!provider,
			provider: provider ? provider.name : null,
			model: provider ? provider.model : null
		})
	}

	if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'Not found' })
	if (req.method !== 'GET' && req.method !== 'HEAD') {
		res.writeHead(405)
		return res.end()
	}

	serveStatic(req, res)
})

server.listen(PORT, () => {
	console.log(`SOVRYIN AI running on http://localhost:${PORT}`)
	console.log(
		provider
			? `AI provider: ${provider.name} (${provider.model})`
			: 'WARNING: no AI API key set. Add GROQ_API_KEY to your environment or .env file.'
	)
})
