"""Generate a film's voiceover with Kokoro, a free open-source text-to-speech model
(Apache 2.0, safe for YouTube). Runs offline once the model is downloaded.

Setup (once):
  python3 -m venv .venv-tts && .venv-tts/bin/pip install kokoro-onnx soundfile numpy

Run:
  .venv-tts/bin/python scripts/make-voice.py rest

Reads   src/films/<film>/voiceover.json
Writes  public/voice/<film>/<id>.wav  and  src/films/<film>/voiceover-durations.json
Warns when a line would still be playing when the next one starts.
"""

import json
import os
import sys
import urllib.request

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
MODELS = os.path.join(ROOT, ".models")
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
FILES = ["kokoro-v1.0.int8.onnx", "voices-v1.0.bin"]
FPS = 30


def ensure_models():
    os.makedirs(MODELS, exist_ok=True)
    for f in FILES:
        p = os.path.join(MODELS, f)
        if not os.path.exists(p):
            print("downloading", f)
            urllib.request.urlretrieve(BASE + f, p)


def resample(x, factor):
    """Stretch by `factor` (> 1 = longer and lower). Simple linear interpolation."""
    n = int(len(x) * factor)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def echo(x, sr, delay=0.09, decay=0.35, taps=3):
    out = np.concatenate([x, np.zeros(int(sr * delay * taps))]).astype(np.float32)
    for t in range(1, taps + 1):
        d = int(sr * delay * t)
        out[d : d + len(x)] += x * (decay**t)
    return out


def main(film):
    ensure_models()
    k = Kokoro(os.path.join(MODELS, FILES[0]), os.path.join(MODELS, FILES[1]))
    cfg = json.load(open(os.path.join(ROOT, "src", "films", film, "voiceover.json")))
    out_dir = os.path.join(ROOT, "public", "voice", film)
    os.makedirs(out_dir, exist_ok=True)
    durations = {}
    for line in cfg["lines"]:
        v = cfg[line["who"]]
        audio, sr = k.create(line["text"], voice=v["voice"], speed=v["speed"], lang=v["lang"])
        audio = np.asarray(audio, dtype=np.float32)
        if v.get("pitch"):
            # Lower the voice: stretch it (deeper and slower); it was spoken faster to make up for it.
            audio = resample(audio, 1 / v["pitch"])
        if v.get("echo"):
            audio = echo(audio, sr)
        peak = float(np.max(np.abs(audio))) or 1.0
        audio = audio / peak * 0.89  # about -1 dB
        sf.write(os.path.join(out_dir, f"{line['id']}.wav"), audio, sr)
        durations[line["id"]] = int(np.ceil(len(audio) / sr * FPS))
        print(f"{line['id']}  {len(audio) / sr:5.2f}s  {line['text']}")

    lines = sorted(cfg["lines"], key=lambda l: l["at"])
    for a, b in zip(lines, lines[1:]):
        end = a["at"] + durations[a["id"]]
        if end > b["at"]:
            print(f"WARNING: {a['id']} ends at frame {end}, after {b['id']} starts at {b['at']}")
    json.dump(durations, open(os.path.join(ROOT, "src", "films", film, "voiceover-durations.json"), "w"), indent=2)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "rest")
