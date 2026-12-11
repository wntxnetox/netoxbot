#!/usr/bin/env python3
"""Prüft die Hugging-Face-Verbindung, OHNE etwas zu generieren (verbraucht kein Kontingent).

1. Ist ein Token vorhanden (Umgebungsvariable HF_TOKEN oder Network Secret über den Proxy)?
2. Akzeptiert huggingface.co den Token (whoami)? Der Token selbst wird nie ausgegeben.
3. Laufen die beiden Generatoren, und sind ihre Schnittstellen erreichbar?
"""
import json, os, urllib.request, urllib.error

TOKEN = os.environ.get("HF_TOKEN")
SPACES = ["Qwen/Qwen-Image-Edit", "linoyts/wan2-2-i2v-rCM"]


def get(url, auth=True):
    req = urllib.request.Request(url)
    if auth and TOKEN:
        req.add_header("Authorization", f"Bearer {TOKEN}")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read().decode() or "null")
    except urllib.error.HTTPError as e:
        return e.code, None


print("Token-Quelle:", "Umgebungsvariable HF_TOKEN" if TOKEN else "keine Variable – prüfe Network Secret über den Proxy")
code, me = get("https://huggingface.co/api/whoami-v2")
if code == 200 and me:
    role = (me.get("auth") or {}).get("accessToken", {}).get("role", "?")
    print(f"✅ Anmeldung OK – Konto: {me.get('name')} · Token-Typ: {role}")
else:
    print(f"❌ Anmeldung fehlgeschlagen (HTTP {code}). Token fehlt, ist falsch oder der Proxy hat ihn noch nicht übernommen.")

for s in SPACES:
    code, info = get(f"https://huggingface.co/api/spaces/{s}", auth=False)
    stage = (info or {}).get("runtime", {}).get("stage", f"HTTP {code}")
    try:
        from gradio_client import Client
        Client(s, hf_token=TOKEN or "hf_placeholder_replaced_by_proxy", verbose=False).view_api(print_info=False)
        api = "Schnittstelle erreichbar"
    except Exception as e:  # noqa: BLE001
        api = f"Schnittstelle NICHT erreichbar: {type(e).__name__}: {str(e)[:120]}"
    print(f"{'✅' if stage == 'RUNNING' else '⚠️ '} {s}: {stage} · {api}")
