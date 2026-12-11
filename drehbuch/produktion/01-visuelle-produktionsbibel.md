# Visuelle Produktionsbibel – Captain Masr & Libnan Man

Diese Datei ist die verbindliche Optik-Referenz für alle Bilder und Videos. Die Prompts sind auf **Englisch**, weil die Generatoren damit zuverlässiger arbeiten. Die Erklärungen sind auf Deutsch.

---

## 0 · Grundregeln für Konsistenz

1. **Pro Figur gibt es genau ein Master-Referenzbild** („Ref-Bild“). Es wird einmal erstellt und danach bei **jedem** Bild-Prompt mit hochgeladen. Nie ein generiertes Szenenbild als neue Referenz verwenden, sonst verändert sich das Gesicht schleichend.
2. **Gesichter entstehen im Bild-Generator, nicht im Video-Generator.** Ablauf: erst ein Standbild mit Ref-Bild (Startbild), dann dieses Startbild animieren (Bild-zu-Video). Reines Text-zu-Video erfindet jedes Mal ein neues Gesicht.
3. **Kostüm-Blöcke wortgleich kopieren.** Nicht umformulieren.
4. **Look-Block:** Jeder Bild-Prompt endet mit dem Stil-Block (unten). Damit sehen alle Szenen aus wie aus demselben Film.
5. **Format:** 16:9 quer, für die ganze Serie gleich.
6. **Nur Personen zeigen, die zugestimmt haben.** Moustapha und Captain Masr basieren auf euren Fotos. Alle anderen Figuren sind **erfunden** und werden aus Text erzeugt.

### Stil-Block (an jeden Bild-Prompt anhängen)
```
photorealistic live-action film still, shot on 35mm cinema camera, natural skin texture with pores, realistic lighting, shallow depth of field, subtle film grain, color grade: warm highlights and teal shadows, 16:9, no text, no watermark
```

### Negativ-Hinweis (wenn das Tool ein Feld dafür hat)
```
cartoon, anime, 3d render, plastic skin, deformed hands, extra fingers, distorted face, different face, text, logo, watermark
```

---

## 1 · MOUSTAPHA (vorher) · Ep. 1 bis Mitte Ep. 3

**Quelle:** Referenzfoto (junger Mann mit Brille, Kufiya und selbstgebasteltem Kostüm).

**Gesichts-Block:**
```
Moustapha: slim young man about 19, light olive skin, dark brown eyes, thick dark eyebrows, straight nose, thin wispy mustache, black rectangular plastic glasses, dark shoulder-length slightly wavy messy hair
```

**Kostüm-Block „Alltag vorher“:**
```
wearing a worn-out oversized grey hoodie with small stains, grey sweatpants, scuffed white sneakers, wired headphones around his neck, slouched posture
```

**Requisit „Selbstgebasteltes Kostüm“** (hängt in Ep. 1, Szene 5 an der Zimmertür):
```
a homemade superhero costume on a hanger: blue long-sleeve shirt with a hand-sewn patch showing a green cedar tree between red stripes, a red cloth cape, a red-and-white keffiyeh
```

### Master-Ref-Bild erstellen (Gemini, eigenes Foto hochladen)
```
Use the person in the uploaded photo. Keep his face, glasses, skin tone and facial hair exactly identical. Create a clean character reference image: front view head-and-shoulders portrait, neutral expression, plain light grey background, soft even studio light. He wears a worn grey hoodie. Hair: dark, shoulder-length, slightly wavy and messy. photorealistic, natural skin texture, no text
```
→ Bild speichern als **REF_Moustapha_vorher**. Optional ein zweites Ganzkörperbild im Hoodie: **REF_Moustapha_vorher_ganz**.

---

## 2 · MOUSTAPHA (nachher) / LIBNAN MAN · ab Ep. 3

**Quelle:** Referenzbild Libnan Man (schwarzer Anzug, Fraktur-L, silbergrauer Umhang).

**Gesichts-Block:**
```
Libnan Man / Moustapha after transformation: young man about 20, light olive skin, dark brown eyes, thick dark eyebrows, short defined black curly hair, thin transparent aviator glasses with fine metal frame, neat chin goatee with clean-shaven cheeks, small stud earrings, confident upright posture
```

**Kostüm-Block „Libnan-Man-Anzug“:**
```
wearing a black textured armored superhero bodysuit with sculpted abs and silver edge lines, a large silver blackletter (gothic) letter "L" emblem on the chest, a flowing silver-grey cape attached at both shoulders with round black-and-silver "L" clasps, black belt with a round silver "L" buckle, black gloves and forearm guards with silver accents, no mask
```

### Master-Ref-Bild
Das hochgeladene Libnan-Man-Bild **ist** das Master-Ref-Bild → speichern als **REF_LibnanMan**.

---

## 3 · CAPTAIN MASR

**Quelle:** dein Selfie (Gesicht) und dein Anzug-Referenzbild.

**Gesichts-Block:**
```
Captain Masr: young man about 20, light olive to lightly tanned skin, slim oval face with defined jawline, voluminous dense black curly hair longer on top, thick straight dark eyebrows, intense dark brown eyes, straight nose, full lips, thin mustache, small chin beard, serious slightly arrogant gaze
```

**Kostüm-Block „Zivil“:**
```
wearing a black button henley shirt, black leather jacket, gold wristwatch, dark sunglasses
```

**Kostüm-Block „Anzug“:**
```
wearing an Egyptian-inspired black armored superhero suit with reptile-leather texture and sculpted abs, a broad pharaonic usekh collar of alternating gold and royal-blue segments, a large round glowing blue gemstone in the center of the chest framed by a golden winged falcon, sculpted gold shoulder armor with lapis-blue inlays, gold forearm bracers with blue inlays, a golden winged scarab belt buckle, a front panel engraved with hieroglyphs, no cape, no mask
```

**Silhouetten-Block** (Ep. 1, Szene 6: Gesicht nicht erkennbar):
```
a dark backlit silhouette of a man with voluminous curly hair standing on a rooftop edge, broad pharaonic collar outline on his shoulders, a round blue light pulsing in the center of his chest, face not visible
```

### Master-Ref-Bilder
- **REF_CaptainMasr_Gesicht:** dein Selfie. Besser noch: ein neues Selfie bei Tageslicht am Fenster, frontal, ohne Filter. Das Original ist sehr dunkel, deshalb erfinden die Generatoren dort Details dazu.
- **REF_CaptainMasr_Anzug:** dein hochgeladenes Anzug-Bild.

---

## 4 · NOUR (erfundene Figur)

> Für Nour verwenden wir **kein Foto einer echten Person**. Das hochgeladene Frauenfoto habe ich bewusst nicht übernommen: Realistische KI-Videos einer echten Person, ohne dass sie zugestimmt hat, sind ein Deepfake. Rechtlich ist das in der Schweiz eine Verletzung des Rechts am eigenen Bild. Bei einer Minderjährigen ist es zusätzlich besonders heikel. Nour bekommt deshalb ein eigenes, erfundenes Gesicht.

**Gesichts-Block:**
```
Nour: young woman about 21, warm light-olive skin, long dark brown softly wavy hair worn half-up, hazel eyes, small beauty mark on her right cheek, small gold hoop earrings, friendly natural look, light makeup
```

**Kostüm-Block „Café“ (Ep. 1):**
```
wearing a beige barista apron over a plain white t-shirt
```

**Kostüm-Block „Eröffnungsfeier“ (Ep. 4–5):**
```
wearing a dark green midi dress with a black denim jacket
```

### Master-Ref-Bild (nur aus Text, ohne Foto)
```
Character reference portrait: young woman about 21, warm light-olive skin, long dark brown softly wavy hair worn half-up, hazel eyes, small beauty mark on her right cheek, small gold hoop earrings, light makeup, friendly expression, beige barista apron over white t-shirt, front view head-and-shoulders, plain light grey background, soft studio light, photorealistic, natural skin texture, no text
```
→ So oft neu generieren, bis euch ein Gesicht gefällt. Dieses **eine** Bild ist dann **REF_Nour**.

---

## 5 · KHALED (erfundene Figur)

**Gesichts-Block:**
```
Khaled: chubby cheerful young man about 20, warm medium-tan skin, round face, short black buzz cut, thick black stubble beard, big expressive brown eyes, always eating something
```
**Kostüm-Block:**
```
wearing a bright red tracksuit jacket over a black t-shirt, gold chain, white sneakers
```
**Master-Ref-Prompt:**
```
Character reference portrait: chubby cheerful young man about 20, warm medium-tan skin, round face, short black buzz cut, thick black stubble beard, big expressive brown eyes, bright red tracksuit jacket over black t-shirt, thin gold chain, holding a croissant, front view head-and-shoulders, plain light grey background, soft studio light, photorealistic, natural skin texture, no text
```
→ **REF_Khaled**

---

## 6 · TANTE SAMIRA (erfundene Figur)

**Gesichts-Block:**
```
Aunt Samira: warm, energetic Lebanese woman about 55, light olive skin, round face, laugh lines, dark brown eyes, short dyed auburn hair, gold earrings, reading glasses on a beaded chain
```
**Kostüm-Block:**
```
wearing a floral house dress and a colorful apron
```
**Master-Ref-Prompt:**
```
Character reference portrait: warm energetic Lebanese woman about 55, light olive skin, round face, laugh lines, dark brown eyes, short dyed auburn hair, gold earrings, reading glasses on a beaded chain, floral house dress with colorful apron, front view head-and-shoulders, plain light grey background, soft studio light, photorealistic, natural skin texture, no text
```
→ **REF_Samira**

---

## 7 · SPIDER-MAN (erst ab Ep. 4)

Spider-Man ist eine geschützte Figur von Marvel/Sony. Viele KI-Tools blockieren ihn deshalb oder erzeugen absichtlich eine abgewandelte Version. Für ein privates Fanprojekt ist er unproblematisch. Wer die Serie öffentlich, und vor allem mit Monetarisierung, hochlädt, riskiert aber Sperren wegen Urheberrecht. Wir entscheiden das, wenn Episode 4 dran ist.

---

## 8 · Schauplätze (Ep. 1)

| Ort | Location-Block |
|---|---|
| Café „Zaatar & Co.“ | `cozy small Lebanese café, warm wood counter, espresso machine, glass display with manakish and pastries, hanging plants, warm daylight through large windows, chalkboard menu` |
| Straße vor dem Café | `European city side street, wet cobblestones, small shops with glass display windows, overcast sky, light rain` |
| Wohnung Tante Samira | `small cluttered family apartment kitchen, patterned tablecloth, many dishes of Lebanese food, family photos on the wall, warm tungsten light` |
| Moustaphas Zimmer | `messy young man's bedroom at night, unmade bed, posters, gaming console, window to the street, only lit by phone screen glow` |
| Dach gegenüber | `flat rooftop of an old apartment building at night, full moon behind, city lights` |
