;(function () {
	'use strict'

	const STORE_KEY = 'sovryin.chats.v1'
	const ACTIVE_KEY = 'sovryin.active.v1'

	const $ = id => document.getElementById(id)
	const els = {
		app: document.querySelector('.app'),
		history: $('history'),
		messages: $('messages'),
		welcome: $('welcome'),
		input: $('input'),
		form: $('composer'),
		send: $('sendBtn'),
		title: $('chatTitle'),
		status: $('status')
	}

	// ---------- State ----------
	let chats = load()
	let activeId = safeGet(ACTIVE_KEY)
	let streaming = null // { controller }

	function safeGet(k) { try { return localStorage.getItem(k) } catch { return null } }
	function safeSet(k, v) { try { localStorage.setItem(k, v) } catch { /* storage full or blocked */ } }
	function load() {
		try {
			const v = JSON.parse(safeGet(STORE_KEY) || '[]')
			return Array.isArray(v) ? v : []
		} catch { return [] }
	}
	function save() {
		safeSet(STORE_KEY, JSON.stringify(chats))
		if (activeId) safeSet(ACTIVE_KEY, activeId)
		else try { localStorage.removeItem(ACTIVE_KEY) } catch {}
	}
	const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
	const active = () => chats.find(c => c.id === activeId) || null

	// ---------- Icons ----------
	const ICON = {
		copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg>',
		check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>',
		retry: '<svg viewBox="0 0 24 24"><path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10a8 8 0 00-14.3-4.3L4 10M4 14a8 8 0 0014.3 4.3L20 14"/></svg>',
		trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>'
	}

	// ---------- Rendering ----------
	function renderHistory() {
		els.history.innerHTML = ''
		if (!chats.length) {
			els.history.innerHTML = '<div class="history-empty">No conversations yet.</div>'
			return
		}
		const sorted = [...chats].sort((a, b) => b.updated - a.updated)
		for (const c of sorted) {
			const item = document.createElement('div')
			item.className = 'history-item' + (c.id === activeId ? ' active' : '')
			item.setAttribute('role', 'button')
			item.tabIndex = 0
			const t = document.createElement('span')
			t.className = 'title'
			t.textContent = c.title || 'New conversation'
			const del = document.createElement('button')
			del.className = 'del'
			del.type = 'button'
			del.title = 'Delete conversation'
			del.setAttribute('aria-label', 'Delete conversation')
			del.innerHTML = ICON.trash
			del.addEventListener('click', e => { e.stopPropagation(); deleteChat(c.id) })
			item.append(t, del)
			const open = () => { if (!streaming) openChat(c.id) }
			item.addEventListener('click', open)
			item.addEventListener('keydown', e => { if (e.key === 'Enter') open() })
			els.history.appendChild(item)
		}
	}

	function renderMessages() {
		const chat = active()
		els.messages.querySelectorAll('.msg').forEach(n => n.remove())
		els.title.textContent = chat && chat.title ? chat.title : 'New conversation'
		const msgs = chat ? chat.messages : []
		els.welcome.style.display = msgs.length ? 'none' : ''
		msgs.forEach((m, idx) => els.messages.appendChild(buildMessage(m, idx === msgs.length - 1)))
		scrollToBottom(true)
	}

	function buildMessage(m, isLast) {
		const wrap = document.createElement('div')
		wrap.className = 'msg ' + (m.error ? 'assistant error' : m.role)
		if (m.role === 'assistant') {
			const av = document.createElement('div')
			av.className = 'avatar'
			av.innerHTML = '<img src="/logo.svg" alt="">'
			wrap.appendChild(av)
		}
		const body = document.createElement('div')
		body.className = 'body'
		const bubble = document.createElement('div')
		bubble.className = 'bubble'
		if (m.role === 'user' || m.error) bubble.textContent = m.content
		else bubble.innerHTML = window.renderMarkdown(m.content)
		body.appendChild(bubble)

		if (m.role === 'assistant') {
			const actions = document.createElement('div')
			actions.className = 'msg-actions'
			if (!m.error) actions.appendChild(actionBtn(ICON.copy, 'Copy', btn => copyText(m.content, btn)))
			if (isLast) actions.appendChild(actionBtn(ICON.retry, 'Regenerate', () => regenerate()))
			body.appendChild(actions)
		}
		wrap.appendChild(body)
		return wrap
	}

	function actionBtn(icon, label, onClick) {
		const b = document.createElement('button')
		b.type = 'button'
		b.innerHTML = icon + '<span>' + label + '</span>'
		b.addEventListener('click', () => onClick(b))
		return b
	}

	function scrollToBottom(force) {
		const el = els.messages
		const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140
		if (force || nearBottom) el.scrollTop = el.scrollHeight
	}

	function toast(text) {
		const t = document.createElement('div')
		t.className = 'toast'
		t.textContent = text
		document.body.appendChild(t)
		setTimeout(() => t.remove(), 1800)
	}

	async function copyText(text, btn) {
		try {
			await navigator.clipboard.writeText(text)
		} catch {
			const ta = document.createElement('textarea')
			ta.value = text
			document.body.appendChild(ta)
			ta.select()
			document.execCommand('copy')
			ta.remove()
		}
		if (btn) {
			const prev = btn.innerHTML
			btn.innerHTML = ICON.check + '<span>Copied</span>'
			setTimeout(() => (btn.innerHTML = prev), 1400)
		} else toast('Copied')
	}

	// ---------- Chat management ----------
	function newChat() {
		if (streaming) stop()
		activeId = null
		save()
		renderHistory()
		renderMessages()
		closeSidebar()
		els.input.focus()
	}

	function openChat(id) {
		activeId = id
		save()
		renderHistory()
		renderMessages()
		closeSidebar()
	}

	function deleteChat(id) {
		if (!confirm('Delete this conversation?')) return
		if (streaming && id === activeId) stop()
		chats = chats.filter(c => c.id !== id)
		if (activeId === id) activeId = null
		save()
		renderHistory()
		renderMessages()
	}

	function makeTitle(text) {
		const t = text.replace(/\s+/g, ' ').trim()
		return t.length > 48 ? t.slice(0, 48) + '…' : t
	}

	// ---------- Sending & streaming ----------
	async function send(text) {
		text = text.trim()
		if (!text || streaming) return
		let chat = active()
		if (!chat) {
			chat = { id: uid(), title: makeTitle(text), messages: [], updated: Date.now() }
			chats.push(chat)
			activeId = chat.id
		}
		// Drop a trailing error bubble before sending a new message
		if (chat.messages.length && chat.messages[chat.messages.length - 1].error) chat.messages.pop()
		chat.messages.push({ role: 'user', content: text })
		chat.updated = Date.now()
		save()
		renderHistory()
		renderMessages()
		await streamReply(chat)
	}

	function regenerate() {
		const chat = active()
		if (!chat || streaming) return
		while (chat.messages.length && chat.messages[chat.messages.length - 1].role === 'assistant') chat.messages.pop()
		if (!chat.messages.length) return
		save()
		renderMessages()
		streamReply(chat)
	}

	async function streamReply(chat) {
		const controller = new AbortController()
		streaming = { controller }
		setBusy(true)

		// Placeholder assistant bubble with loading animation
		const wrap = document.createElement('div')
		wrap.className = 'msg assistant'
		wrap.innerHTML = '<div class="avatar"><img src="/logo.svg" alt=""></div><div class="body"><div class="bubble"><div class="thinking"><span class="dots"><i></i><i></i><i></i></span><span class="label">Thinking…</span></div></div></div>'
		els.messages.appendChild(wrap)
		const bubble = wrap.querySelector('.bubble')
		scrollToBottom(true)

		const history = chat.messages.filter(m => !m.error).map(m => ({ role: m.role, content: m.content }))
		let text = ''
		let errorMsg = null
		let raf = 0
		const paint = () => {
			raf = 0
			// Hide a partially-received code fence marker while streaming
			bubble.innerHTML = window.renderMarkdown(text.replace(/\n`{1,2}$/, '\n'))
			// Place the blinking cursor inline at the end of the last text element
			let target = bubble
			while (target.lastElementChild && /^(P|UL|OL|LI|H[1-6]|BLOCKQUOTE)$/.test(target.lastElementChild.tagName)) {
				target = target.lastElementChild
			}
			target.classList.add('cursor')
			scrollToBottom(false)
		}

		try {
			const res = await fetch('/api/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ messages: history }),
				signal: controller.signal
			})

			if (!res.ok || !res.body) {
				let msg = 'Request failed (' + res.status + ')'
				try { msg = (await res.json()).error || msg } catch {}
				throw new Error(msg)
			}

			const reader = res.body.getReader()
			const decoder = new TextDecoder()
			let buf = ''
			for (;;) {
				const { value, done } = await reader.read()
				if (done) break
				buf += decoder.decode(value, { stream: true })
				let idx
				while ((idx = buf.indexOf('\n\n')) !== -1) {
					const evt = buf.slice(0, idx)
					buf = buf.slice(idx + 2)
					for (const line of evt.split('\n')) {
						if (!line.startsWith('data:')) continue
						let data
						try { data = JSON.parse(line.slice(5)) } catch { continue }
						if (data.t) {
							text += data.t
							if (!raf) raf = requestAnimationFrame(paint)
						}
						if (data.error) errorMsg = data.error
					}
				}
			}
			if (!text && !errorMsg) errorMsg = 'The AI returned an empty response. Please try again.'
		} catch (err) {
			if (err.name !== 'AbortError') errorMsg = err.message === 'Failed to fetch' ? 'Network error — check your connection and try again.' : err.message
		} finally {
			if (raf) cancelAnimationFrame(raf)
			streaming = null
			setBusy(false)
		}

		if (text) chat.messages.push({ role: 'assistant', content: text })
		if (errorMsg) chat.messages.push({ role: 'assistant', content: errorMsg, error: true })
		chat.updated = Date.now()
		save()
		renderHistory()
		if (activeId === chat.id) renderMessages()
	}

	function stop() {
		if (streaming) streaming.controller.abort()
	}

	function setBusy(busy) {
		els.send.classList.toggle('stop', busy)
		els.send.setAttribute('aria-label', busy ? 'Stop generating' : 'Send')
		updateSendState()
	}

	function updateSendState() {
		els.send.disabled = !streaming && !els.input.value.trim()
	}

	function autoGrow() {
		els.input.style.height = 'auto'
		els.input.style.height = Math.min(els.input.scrollHeight, 200) + 'px'
	}

	// ---------- Sidebar (mobile) ----------
	function openSidebar() { els.app.classList.add('sidebar-open') }
	function closeSidebar() { els.app.classList.remove('sidebar-open') }

	// ---------- Status ----------
	async function checkHealth() {
		const textEl = els.status.querySelector('.status-text')
		try {
			const r = await fetch('/api/health')
			const j = await r.json()
			if (j.configured) {
				els.status.className = 'status ok'
				textEl.textContent = j.model + ' · online'
			} else {
				els.status.className = 'status err'
				textEl.textContent = 'API key not configured'
			}
		} catch {
			els.status.className = 'status err'
			textEl.textContent = 'Server offline'
		}
	}

	// ---------- Events ----------
	els.form.addEventListener('submit', e => {
		e.preventDefault()
		if (streaming) return stop()
		const v = els.input.value
		els.input.value = ''
		autoGrow()
		updateSendState()
		send(v)
	})

	els.input.addEventListener('input', () => { autoGrow(); updateSendState() })
	els.input.addEventListener('keydown', e => {
		const touch = window.matchMedia('(pointer: coarse)').matches
		if (e.key === 'Enter' && !e.shiftKey && !touch && !e.isComposing) {
			e.preventDefault()
			els.form.requestSubmit()
		}
	})

	$('newChat').addEventListener('click', newChat)
	$('newChatTop').addEventListener('click', newChat)
	$('openSidebar').addEventListener('click', openSidebar)
	$('closeSidebar').addEventListener('click', closeSidebar)
	$('scrim').addEventListener('click', closeSidebar)
	document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSidebar() })

	document.querySelectorAll('.suggestion').forEach(b =>
		b.addEventListener('click', () => send(b.dataset.prompt))
	)

	els.messages.addEventListener('click', e => {
		const btn = e.target.closest('.copy-code')
		if (!btn) return
		const code = btn.closest('.code-block').querySelector('code').textContent
		copyText(code, null)
	})

	// ---------- Init ----------
	if (activeId && !active()) activeId = null
	renderHistory()
	renderMessages()
	checkHealth()
})()
