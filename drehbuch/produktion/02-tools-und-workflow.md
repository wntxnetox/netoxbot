# Kostenlose Tools & Workflow (nur Android, 0 CHF)

Stand der Recherche: **Dezember 2026.** Die Gratis-Kontingente ändern sich oft. Werte, die ich nicht offiziell bestätigen konnte, sind als ⚠️ markiert. Prüfe vor dem Start in der jeweiligen App, was dein Konto tatsächlich anzeigt.

---

## 1 · Tool-Auswahl

| Rolle | Tool | Was gratis wirklich geht | Einschränkungen |
|---|---|---|---|
| **Startbilder & Ref-Bilder** (Gesicht aus Foto) | **Gemini-App** (Nano Banana) | Bilder erzeugen und **mit hochgeladenem Foto bearbeiten** | Google nennt seit Mai 2026 keine feste Zahl mehr: rechenbasiertes Limit, das sich alle ~5 h erneuert, plus Wochenlimit ⚠️. Neuestes Modell nur ab 18. **Video (Veo) ist im Gratis-Gemini nicht enthalten.** |
| **Video (Bild-zu-Video, mit Ton)** | **Google Flow** (labs.google/flow, im Chrome-Browser) | **50 Credits pro Tag** (offiziell). Veo 3.1 Lite kostet 10 Credits pro Clip à 4/6/8 s → **max. 5 Clips/Tag** | Keine Übertragung in den nächsten Tag. Veo 3.1 Quality (100 Credits) gratis nicht möglich. ⚠️ Nicht geprüft: wie gut Flow im Handy-Browser bedienbar ist (ggf. „Desktop-Website“ aktivieren) und ob Startbilder mit realistischen Personen akzeptiert werden. Laut einer Drittquelle ändern sich die Gratis-Modelle ab 5.12.2026 (nicht offiziell bestätigt). |
| Video-Backup 1 | **Meta AI**-App | Bilder erzeugen, Bilder animieren, Videos (Vibes) | In Europa seit Nov. 2025; ⚠️ für die Schweiz nicht ausdrücklich bestätigt. Keine offiziellen Limits gefunden. |
| Video-Backup 2 | **PixVerse**-App | ca. 30 Credits/Tag + Startbonus (laut Testberichten ⚠️) | Ein 5-s-Clip kostet je nach Modell ~38 Credits → ca. 1 Clip/Tag. 720p, **Wasserzeichen**. |
| Video-Backup 3 | **Dreamina** (CapCut) | 120 Credits/Tag für **US-Konten** | Andere Länder bekommen andere Mengen ⚠️. Wasserzeichenfreier Download gratis nicht garantiert. |
| Shots **ohne Gesicht** | **Bing**-App → Video Creator (Sora) | Kostenlos, 5-s-Clips, bis 3 in der Warteschlange | Nur Text-zu-Video, also keine Gesichts-Konsistenz. „Schnell“-Modus begrenzt, im langsamen Modus teils stundenlange Wartezeit. Gut für Szene 6 (Silhouette) und Establishing Shots. |
| **Schnitt** | **VN Video Editor** | Voller Editor, Export **ohne Wasserzeichen** | Läuft lokal und kann auf älteren Handys langsam sein. |
| Schnitt-Alternative | CapCut | 1080p-Export ohne Wasserzeichen gratis | Viele Effekte nur mit Pro, und die Limits sind nicht offiziell veröffentlicht. Vor großem Projekt 10-s-Test exportieren. |
| **Stimmen** | Eure eigenen Stimmen (Handy-Rekorder-App) | Unbegrenzt, gratis | Ruhiger Raum, Handy 20 cm vom Mund, Decke über den Kopf hilft gegen Hall. |

### ❌ Aktuell NICHT gratis nutzbar (geprüft)
- **Veo in der Gemini-App:** nur in Bezahl-Abos.
- **Kling:** Tägliche Credits laufen laut Kling-Preisseite nur über Abos. Der Gratis-Plan hat 720p und Wasserzeichen ⚠️.
- **Hailuo:** Es gibt nur noch ein einmaliges Willkommenspaket, das nach 3 Tagen verfällt, keine täglichen Credits mehr.
- **Grok Imagine Video:** Seit März 2026 weitgehend hinter dem SuperGrok-Abo und nur sporadisch gratis. Darauf nicht bauen.

---

## 2 · Was ich (Claude) übernehme vs. was du in Apps machst

| Schritt | Wer |
|---|---|
| Drehbuch, Bibel, Szenenplan, alle Bild-/Video-Prompts | ✅ ich |
| Prompts anpassen, wenn ein Ergebnis nicht passt (du schickst mir einen Screenshot) | ✅ ich |
| **Konsistenz-Check:** du lädst Startbilder hier hoch, ich vergleiche sie mit den Refs und sage, welche neu müssen | ✅ ich |
| Untertitel-Datei (.srt), Schnittliste, Sprecher-Skript für die Aufnahmen | ✅ ich |
| **Zusammenschnitt** (Clips aneinanderhängen, Regen-Atmo, Text, Untertitel einbrennen) per ffmpeg, falls du die Clips hier in den Chat hochladen kannst | ✅ ich (⚠️ noch testen, ob die Claude-App Video-Uploads annimmt) |
| Bilder generieren (Gemini) | 📱 du. Ich habe hier keinen Bildgenerator, und dein Foto muss in dein eigenes Konto. |
| Videos generieren (Flow / Meta AI / PixVerse) | 📱 du, aus demselben Grund |
| Stimmen aufnehmen | 📱 du und deine Darsteller |
| Endschnitt am Handy (falls Upload zu mir nicht klappt) | 📱 du in VN, nach meiner Schnittliste |

---

## 3 · Workflow pro Sequenz (Handy)

1. **Gemini-App** öffnen → 📎 Ref-Bild anhängen → Bild-Prompt einfügen → generieren.
2. Gesicht passt? → Bild **speichern**. Passt nicht? → „Keep the face exactly identical to the reference photo“ nachschieben oder neu generieren.
3. **Chrome** → `labs.google/flow` → Projekt „Captain Masr E1“ → **Frames to Video** → Startbild hochladen → Video-Prompt einfügen → Modell **Veo 3.1 Lite**, 8 s (oder die Dauer der Sequenz).
4. Clip herunterladen und umbenennen (`E1_S3_01.mp4`).
5. Zum Schluss alle Clips einer Szene → **VN** (oder hier hochladen und ich schneide).

**Credit-Tipp:** Erst alle Startbilder einer Szene in Gemini fertig machen und prüfen (das kostet keine Flow-Credits). Erst dann animieren. Bei 5 Flow-Clips pro Tag zählt jeder Versuch.

---

## 4 · Plan B für den Ton

Wenn Flow kein sauberes Deutsch erzeugt:
- Im Video-Prompt den Dialog weglassen und stattdessen schreiben: `He speaks, mouth moving naturally, no audio`.
- Eure eigene Aufnahme im Schnitt darunterlegen. Kleine Lippen-Ungenauigkeiten fallen bei Regen, Seitenansicht oder Halbtotale kaum auf.

## 5 · Realistische Alternative: Hybrid-Dreh

Episode 1 spielt fast nur an Alltagsorten: Café, Straße, Küche, Zimmer. Ihr könnt diese Szenen **mit dem Handy selbst drehen**, mit dir und Moustapha als echten Darstellern. Das ist gratis, ohne Limits, mit echten Gesichtern und perfekter Lippensynchronität. KI braucht ihr dann nur für das, was man nicht filmen kann: die Silhouette mit dem leuchtenden Edelstein in Szene 6, später die Anzüge, Sprünge und Monster. Viele Indie-Filmer arbeiten genau so. Nach dem Qualitätstest entscheiden wir, welcher Weg besser aussieht.

---

## Quellen
- [Google Flow: Credits verwalten (offiziell)](https://support.google.com/flow/answer/16526234?hl=en)
- [Gemini-Limits 2026 (Zenken AI)](https://ai.zenken.co.jp/en/post/gemini-usage/) · [Gemini Free vs. Pro](https://ai.zenken.co.jp/en/post/gemini-free-vs-pro/) · [Is Nano Banana free? (felloai)](https://felloai.com/is-nano-banana-free/)
- [Free AI Video Generators 2026 – Real Limits (aicomparison.ai)](https://aicomparison.ai/free-ai-video-generators/) · [kavel.ai Test](https://www.kavel.ai/blog/best-free-ai-video-generators-2026) · [PixVerse-Alternativen (aisotools)](https://aisotools.com/blog/free-pixverse-alternatives-2026)
- [Dreamina Credits FAQ (offiziell)](https://dreamina.capcut.com/ai-video/free-image-to-video-generator-credits-faq)
- [Bing Video Creator (TechCrunch)](https://techcrunch.com/2025/06/02/microsoft-bing-gets-a-free-sora-powered-ai-video-generator) · [Windows Central](https://www.windowscentral.com/microsoft/microsoft-bing-video-creator-sora-ai-generator-free-announcement)
- [Meta: Vibes in Europa (offiziell)](https://about.fb.com/news/2025/11/bringing-vibes-to-europe-a-new-way-to-create-share-and-play-in-the-meta-ai-app/)
- [Grok Imagine hinter Abo (PiunikaWeb)](https://piunikaweb.com/2026/03/19/grok-imagine-locked-behind-premium-subscription/) · [Grok-Gratis-Status (roborhythms)](https://roborhythms.com/is-grok-imagine-free)
- [Android-Video-Editoren 2026 (Android Authority)](https://www.androidauthority.com/best-video-editing-apps-3564207/) · [CapCut-Alternativen (Kapwing)](https://www.kapwing.com/resources/best-capcut-alternatives-for-pc-android-and-iphone-in-2025/)
