#!/usr/bin/env python3
"""Automatische Szenen-Produktion über kostenlose Hugging Face Spaces (ZeroGPU).

Ablauf pro Shot:  Referenzfoto + Bild-Prompt  -> Startbild  (Qwen-Image-Edit)
                  Startbild + Video-Prompt      -> Clip       (Wan 2.2 I2V)
Danach: alle Clips + Regen-Atmo + Untertitel -> fertige Szene (ffmpeg).

Bereits erzeugte Dateien werden übersprungen. Ist das tägliche Gratis-Kontingent
erschöpft, bricht das Skript sauber ab und macht beim nächsten Lauf weiter.

Aufruf:  python3 produce.py szene3.json [--nur-bilder] [--nur-schnitt]
"""
import json, os, shutil, subprocess, sys
from pathlib import Path

DATA = Path(os.environ.get("PROD_DATA", Path(__file__).resolve().parents[3] / "produktion_daten"))
REFS, FRAMES, CLIPS, OUT = DATA / "refs", DATA / "frames", DATA / "clips", DATA / "out"
IMAGE_SPACE = "Qwen/Qwen-Image-Edit"
VIDEO_SPACE = "linoyts/wan2-2-i2v-rCM"
# Echter Token wird vom Netzwerk-Proxy eingesetzt; hier reicht ein Platzhalter.
HF_TOKEN = os.environ.get("HF_TOKEN", "hf_placeholder_replaced_by_proxy")
NEG = ("cartoon, anime, 3d render, plastic skin, deformed hands, extra fingers, distorted face, "
       "text, watermark, static, blurry, low quality")


class QuotaExceeded(Exception):
    pass


def _client(space):
    from gradio_client import Client
    return Client(space, hf_token=HF_TOKEN, verbose=False)


def _call(space, *args, **kw):
    from gradio_client.exceptions import AppError
    try:
        return _client(space).predict(*args, **kw)
    except AppError as e:
        if "quota" in str(e).lower():
            raise QuotaExceeded(str(e))
        raise


def _path(x):
    if isinstance(x, dict):
        return x.get("path") or x.get("video")
    return x


def make_frame(shot):
    from gradio_client import handle_file
    dst = FRAMES / f"{shot['id']}.png"
    if dst.exists():
        return dst
    print(f"🖼  {shot['id']}: Startbild …", flush=True)
    res = _call(IMAGE_SPACE, handle_file(str(REFS / shot["ref"])), shot["bild"],
                0, True, 4.0, 28, False, api_name="/infer")
    shutil.copy(_path(res[0]), dst)
    return dst


def make_clip(shot):
    from gradio_client import handle_file
    dst = CLIPS / f"{shot['id']}.mp4"
    if dst.exists():
        return dst
    frame = make_frame(shot)
    print(f"🎬 {shot['id']}: Clip ({shot['dauer']} s) …", flush=True)
    res = _call(VIDEO_SPACE, handle_file(str(frame)), shot["video"], 6, NEG,
                min(float(shot["dauer"]), 5.0), 1, 1, 42, True, api_name="/generate_video")
    shutil.copy(_path(res[0]), dst)
    return dst


def _ts(t):
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}".replace(".", ",")


def assemble(scene):
    """Clips normalisieren, aneinanderhängen, Regen-Atmo + Untertitel dazu."""
    OUT.mkdir(parents=True, exist_ok=True)
    work = OUT / f"{scene['szene']}_work"
    work.mkdir(exist_ok=True)
    parts, srt, t0 = [], [], 0.0
    for i, shot in enumerate(scene["shots"]):
        src = CLIPS / f"{shot['id']}.mp4"
        norm = work / f"{i:02d}.mp4"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-vf",
                        "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=24,setsar=1",
                        "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", str(norm)], check=True)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                             "-of", "default=nw=1:nk=1", str(norm)]).decode())
        for a, b, text in shot.get("untertitel", []):
            srt.append((t0 + a, t0 + min(b, dur), text))
        parts.append(norm)
        t0 += dur
    (work / "list.txt").write_text("".join(f"file '{p.name}'\n" for p in parts))
    srt_file = work / "subs.srt"
    srt_file.write_text("".join(f"{n}\n{_ts(a)} --> {_ts(b)}\n{t}\n\n" for n, (a, b, t) in enumerate(srt, 1)))
    final = OUT / f"{scene['szene']}.mp4"
    # Regen-Atmo: gefiltertes braunes + rosa Rauschen
    rain = "anoisesrc=c=pink:a=0.25,highpass=f=400,lowpass=f=7000[r1];anoisesrc=c=brown:a=0.35,lowpass=f=900[r2];[r1][r2]amix=inputs=2,volume=0.8[a]"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(work / "list.txt"),
                    "-filter_complex", f"[0:v]subtitles={srt_file}:force_style='FontName=DejaVu Sans,FontSize=20,Outline=2,MarginV=30'[v];{rain}",
                    "-map", "[v]", "-map", "[a]", "-t", f"{t0:.3f}", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                    "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(final)], check=True)
    print(f"✅ Fertig: {final} ({t0:.1f} s)")
    return final


def main():
    scene = json.loads(Path(sys.argv[1]).read_text())
    for d in (FRAMES, CLIPS, OUT):
        d.mkdir(parents=True, exist_ok=True)
    if "--nur-schnitt" not in sys.argv:
        try:
            for shot in scene["shots"]:
                make_frame(shot) if "--nur-bilder" in sys.argv else make_clip(shot)
        except QuotaExceeded as e:
            done = sum((CLIPS / f"{s['id']}.mp4").exists() for s in scene["shots"])
            print(f"⏸  Gratis-Kontingent für heute erschöpft ({done}/{len(scene['shots'])} Clips fertig). {e}")
            sys.exit(3)
    if all((CLIPS / f"{s['id']}.mp4").exists() for s in scene["shots"]):
        assemble(scene)


if __name__ == "__main__":
    main()
