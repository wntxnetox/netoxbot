# SOVRYIN AI

A premium AI chatbot website: black, violet and silver, futuristic and minimal, built for phones and desktops.

- **Real AI**: Llama 3.3 70B on **Groq's free tier** (no credit card). Google Gemini and OpenRouter free models also work.
- **Streaming responses** token by token, with a Stop button
- **Conversation history** saved in your browser, plus a **New chat** button
- Markdown, code blocks with Copy, tables, Regenerate, loading animations
- **API key stays on the server** and is never sent to the browser
- **Zero dependencies**: plain Node.js 18+, no `npm install`, no build step

---

## 🚀 Deploy from your Android phone (about 5 minutes, free)

### Step 1: Get a free AI key
1. Open **https://console.groq.com/keys** in your phone browser.
2. Sign in with Google.
3. Tap **Create API Key**, name it `sovryin`, and **copy** the key (it starts with `gsk_`).

### Step 2: Deploy on Render (free hosting)
1. Open this link (it uses the branch the app is on):
   **https://render.com/deploy?repo=https://github.com/wntxnetox/netoxbot/tree/claude/sovryin-ai-chatbot-4keg6j**
   (After this branch is merged into `main`, you can use `https://render.com/deploy?repo=https://github.com/wntxnetox/netoxbot`.)
2. Sign in to Render with **GitHub** and allow access to the `netoxbot` repo.
3. Render reads `render.yaml` and asks for **`GROQ_API_KEY`**. Paste your key.
4. Tap **Apply** / **Deploy**. After 1–2 minutes you get a link like `https://sovryin-ai-xxxx.onrender.com`. Open it and chat!

Tip: open the site in Chrome, tap ⋮ → **Add to Home screen**, and it works like an app.

> The free Render plan sleeps after 15 minutes of no traffic. The first visit afterwards takes about 30–50 seconds to wake up.

**If the Deploy button doesn't work**: in Render tap **New → Web Service**, pick the `netoxbot` repo and the branch above, then set
**Root Directory** `sovryin-ai`, **Build Command** `echo ok`, **Start Command** `node server.js`, **Instance type** Free,
and add the environment variable `GROQ_API_KEY`.

---

## Run on a computer (optional)

```bash
cd sovryin-ai
cp .env.example .env      # then paste your key after GROQ_API_KEY=
npm start                 # open http://localhost:3000
npm test                  # end-to-end smoke tests
```

## Configuration (environment variables)

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Free key from console.groq.com (default provider) |
| `GEMINI_API_KEY` | Alternative: free key from aistudio.google.com/apikey |
| `OPENROUTER_API_KEY` | Alternative: free key from openrouter.ai/keys (uses a `:free` model) |
| `AI_PROVIDER` | Force `groq`, `gemini` or `openrouter` when several keys are set |
| `AI_MODEL` | Override the model, e.g. `llama-3.1-8b-instant` |
| `SYSTEM_PROMPT` | Customise the assistant's personality |
| `RATE_LIMIT_PER_MIN` | Requests per minute per visitor (default 20) |

Only one key is needed. If several are set, the order is Groq → Gemini → OpenRouter.

## How it works

```
Browser (public/)  ──POST /api/chat──▶  server.js  ──stream──▶  Groq / Gemini / OpenRouter
       ▲                                    │  (adds API key + system prompt)
       └──────── Server-Sent Events ◀───────┘
```

- `server.js`: static file server and `/api/chat` streaming proxy. It validates input, limits requests per visitor, sets security headers, and stops generation when you tap Stop.
- `public/app.js`: chat UI, streaming reader, and history in `localStorage`.
- `public/markdown.js`: a safe Markdown renderer (everything is HTML-escaped first).
- `/api/health`: shows whether a key is configured, without ever revealing it.

## Troubleshooting

| Sidebar status / message | Fix |
|---|---|
| "API key not configured" | Add `GROQ_API_KEY` in Render → your service → Environment, then redeploy |
| "rejected the API key" | The key was mistyped or deleted. Create a new one at console.groq.com |
| "free AI quota is temporarily exhausted" | Wait a minute (free tier rate limit) or switch provider |
| "Server offline" | The service is waking up or crashed. Check Render → Logs |
