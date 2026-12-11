#!/usr/bin/env python3
"""Rein lesender Hugging-Face-Verbindungstest.

Prueft nur Metadaten per GET (whoami-v2, Model-/Space-Info). Keine Generierung,
keine GPU-Aufrufe, keine Space-Endpunkte. Der Token wird nie ausgegeben.
"""
import json
import os
import sys
import urllib.error
import urllib.request

API = "https://huggingface.co/api"
TIMEOUT = 20
TARGETS = [
    ("Qwen-Image-Edit", "Qwen/Qwen-Image-Edit"),
    ("Wan 2.2 I2V rCM", "linoyts/wan2-2-i2v-rCM"),
]


def get(path, token):
    req = urllib.request.Request(API + path, headers={
        "Authorization": f"Bearer {token}", "User-Agent": "netoxbot-hf-check"})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            return r.status, json.load(r), None
    except urllib.error.HTTPError as e:
        return e.code, None, None
    except Exception as e:  # Netzwerk, Proxy, Timeout
        return None, None, type(e).__name__


def http_msg(code, err):
    if err:
        return f"Netzwerkfehler ({err}) - Host nicht erreichbar oder blockiert."
    return {401: "Token ungueltig oder abgelaufen (401).",
            403: "Token hat keine Berechtigung (403).",
            404: "Nicht gefunden oder nicht sichtbar (404)."}.get(code, f"HTTP {code}.")


def main():
    token = os.environ.get("HF_TOKEN", "").strip()
    if not token:
        print("FEHLER: HF_TOKEN ist nicht gesetzt.")
        return 2

    print("== 1. Kontoanmeldung (whoami-v2) ==")
    code, data, err = get("/whoami-v2", token)
    if code != 200:
        print("FEHLER:", http_msg(code, err))
        return 1
    print(f"OK: angemeldet als '{data.get('name')}' (Typ: {data.get('type')})")
    print("Hinweis: Das belegt nur, dass der Token gueltig ist - nicht, dass ein Generator laeuft.")

    print("\n== 2. Metadaten der Generatoren ==")
    problems = 0
    for label, rid in TARGETS:
        print(f"\n{label} ({rid})")
        found = False
        for kind in ("spaces", "models"):
            code, info, err = get(f"/{kind}/{rid}", token)
            if code == 200:
                found = True
                kind_de = "Space" if kind == "spaces" else "Modell-Repo"
                print(f"  Gefunden als {kind_de}.")
                if kind == "spaces":
                    rt = info.get("runtime") or {}
                    stage = rt.get("stage", "unbekannt")
                    hw = (rt.get("hardware") or {}).get("current") or "-"
                    print(f"  Laufzeitstatus: {stage} | Hardware: {hw}")
                    if stage == "RUNNING":
                        print("  Bewertung: Space meldet RUNNING. Ob eine Generierung klappt, "
                              "ist NICHT getestet (keine GPU-Aufrufe, Quota unbekannt).")
                    else:
                        problems += 1
                        print(f"  Bewertung: Space laeuft laut Metadaten nicht (Status {stage}).")
                else:
                    problems += 1
                    print("  Bewertung: Nur Gewichte/Metadaten. Das ist KEIN Inferenz-Endpunkt; "
                          "Verfuegbarkeit zur Generierung nicht belegt.")
                    print(f"  Gated: {info.get('gated')} | Privat: {info.get('private')}")
                break
            if code != 404:
                problems += 1
                found = True
                print(f"  FEHLER ({kind}): {http_msg(code, err)}")
                break
        if not found:
            problems += 1
            print("  FEHLER: Weder als Space noch als Modell gefunden (404). "
                  "Name pruefen oder Repo ist privat/geloescht.")

    print("\n== Zusammenfassung ==")
    print("Konto: OK. Generatoren: nur Metadaten geprueft, Funktion NICHT verifiziert."
          + (f" {problems} Auffaelligkeit(en)." if problems else ""))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
