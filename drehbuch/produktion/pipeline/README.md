# Automatische Produktions-Pipeline

`produce.py` erzeugt eine Szene vollautomatisch aus einer Shot-Liste (`szene3.json`):

1. **Startbild:** Referenzfoto + Bild-Prompt → [Qwen/Qwen-Image-Edit](https://huggingface.co/spaces/Qwen/Qwen-Image-Edit)
2. **Clip:** Startbild + Video-Prompt → [linoyts/wan2-2-i2v-rCM](https://huggingface.co/spaces/linoyts/wan2-2-i2v-rCM) (Wan 2.2, bis 5 s, 480p, ohne Ton)
3. **Schnitt:** ffmpeg → 1280×720, Regen-Atmo, eingebrannte Untertitel

Bereits erzeugte Bilder und Clips werden übersprungen. Ist das Gratis-Kontingent erschöpft (Exit-Code 3), geht es beim nächsten Lauf weiter.

Die Referenzfotos und erzeugten Dateien liegen in `produktion_daten/`. Der Ordner ist **nicht** im Git-Repo, weil das Repo öffentlich ist.

**Gratis-Kontingent:** Ein kostenloses Hugging-Face-Konto hat ca. 5 GPU-Minuten pro Tag. Ein Startbild reserviert ca. 2 Minuten, ein 4,5-s-Clip ca. 1–1,5 Minuten. Das ergibt grob **1 Shot (Bild + Clip) bis 2 Shots pro Tag**.
