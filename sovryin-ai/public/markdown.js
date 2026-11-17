// Small, safe Markdown renderer. All text is HTML-escaped before any
// formatting is applied, so model output can never inject HTML or scripts.
;(function () {
	'use strict'

	function esc(s) {
		return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
	}

	function inline(text) {
		const codes = []
		let s = text.replace(/`([^`\n]+)`/g, (_, c) => {
			codes.push(c)
			return '\u0000' + (codes.length - 1) + '\u0000'
		})
		s = esc(s)
		s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
		s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?'"])/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>')
		s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
		s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>')
		s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>')
		s = s.replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>')
		s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>')
		return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + esc(codes[+i]) + '</code>')
	}

	function splitRow(line) {
		return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())
	}

	function render(src) {
		const lines = String(src).replace(/\r\n?/g, '\n').split('\n')
		const out = []
		let i = 0

		while (i < lines.length) {
			const line = lines[i]

			// Fenced code (also handles an unterminated fence while streaming)
			const fence = line.match(/^\s*(```|~~~)\s*([\w+#.-]*)/)
			if (fence) {
				const lang = fence[2] || ''
				const buf = []
				i++
				while (i < lines.length && !lines[i].trim().startsWith(fence[1])) buf.push(lines[i++])
				i++
				out.push(
					'<div class="code-block"><div class="code-head"><span>' + esc(lang || 'code') + '</span>' +
						'<button type="button" class="copy-code"><svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg>Copy</button></div>' +
						'<pre><code>' + esc(buf.join('\n')) + '</code></pre></div>'
				)
				continue
			}

			if (!line.trim()) { i++; continue }

			const h = line.match(/^(#{1,6})\s+(.*)$/)
			if (h) {
				const lvl = Math.min(h[1].length, 4)
				out.push('<h' + lvl + '>' + inline(h[2]) + '</h' + lvl + '>')
				i++
				continue
			}

			if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push('<hr>'); i++; continue }

			// Table
			if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1])) {
				const head = splitRow(line)
				i += 2
				let html = '<div class="table-wrap"><table><thead><tr>' + head.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>'
				while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
					html += '<tr>' + splitRow(lines[i]).map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>'
					i++
				}
				out.push(html + '</tbody></table></div>')
				continue
			}

			if (/^\s*>/.test(line)) {
				const buf = []
				while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''))
				out.push('<blockquote>' + render(buf.join('\n')) + '</blockquote>')
				continue
			}

			// Lists (one level of nesting via indentation)
			const li = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/)
			if (li) {
				const ordered = /\d/.test(li[2])
				const tag = ordered ? 'ol' : 'ul'
				const start = ordered ? parseInt(li[2], 10) : 1
				const items = []
				while (i < lines.length) {
					const m = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/)
					if (m && m[1].length <= li[1].length + 1) { items.push([m[3]]); i++; continue }
					if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) { items[items.length - 1].push(lines[i].replace(/^\s{2,4}/, '')); i++; continue }
					if (!lines[i].trim() && i + 1 < lines.length && /^(\s*)([-*+]|\d+[.)])\s+/.test(lines[i + 1])) { i++; continue }
					break
				}
				out.push(
					'<' + tag + (ordered && start !== 1 ? ' start="' + start + '"' : '') + '>' +
						items.map(parts => {
							const [first, ...rest] = parts
							return '<li>' + inline(first) + (rest.length ? render(rest.join('\n')) : '') + '</li>'
						}).join('') +
						'</' + tag + '>'
				)
				continue
			}

			// Paragraph
			const buf = []
			while (
				i < lines.length && lines[i].trim() &&
				!/^\s*(```|~~~|#{1,6}\s|>|([-*+]|\d+[.)])\s)/.test(lines[i])
			) buf.push(lines[i++])
			if (!buf.length) buf.push(lines[i++])
			out.push('<p>' + buf.map(inline).join('<br>') + '</p>')
		}

		return out.join('')
	}

	window.renderMarkdown = render
})()
