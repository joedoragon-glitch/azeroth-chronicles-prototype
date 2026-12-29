"""#1073 Forest Crypt audition. Run with an empty output directory, NumPy, SciPy and ffmpeg.
Outputs listening excerpts only. Optional second argument is a replacement bed
already trimmed to its loop start and at least 23 seconds long.
"""
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import numpy as np

here = Path(__file__).resolve().parent
root = here.parents[1]
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
assets = json.loads((root / 'assets/audio/manifest.json').read_text())['assets']


def load(name):
    spec = importlib.util.spec_from_file_location(name, here / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


sampler = load('phase3-sampler').RecordedSampler(load('render-score'), 'ffmpeg')
rate = sampler.RATE
beat = 60 / 84
frames = round(48 * beat * rate)
rng = np.random.default_rng(1073)


def read(key, replacement=None):
    entry = assets[key]
    path = replacement or root / entry['src']
    data = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                    '-ar', str(rate), '-ac', '2', '-f', 'f32le', '-'])
    start = 0 if replacement else round(entry['loop']['start'] * rate)
    return np.frombuffer(data, '<f4').reshape(-1, 2)[start:start+frames]


base = read('place-crypt')
action = read('action-crypt')
inner = np.zeros_like(base)
pulse = np.zeros_like(action)
assert len(base) == len(action) == frames


def note(layer, kind, at, pitch, duration, level):
    wave = sampler.instrument(pitch, duration * beat, kind, rng).copy()
    attack = min(len(wave), round(rate * (.18 if kind == 'cello' else .012)))
    wave[:attack] *= np.linspace(0, 1, attack)
    wave *= level / max(.0001, np.percentile(abs(wave), 98))
    pan = sampler.pan(kind, pitch)
    start = round(at * beat * rate)
    layer[start:start+len(wave)] += wave[:, None] * np.sqrt([1-pan, 1+pan])


# Bars 3–8 only. The lower voice carries the pause between question and return.
for bar, low, upper, reply in [(2, 42, 57, 60), (3, 40, 55, 59),
                               (4, 45, 60, 64), (5, 48, 60, 64),
                               (6, 42, 57, 60), (7, 38, 57, 62)]:
    t = 4 * bar
    note(inner, 'cello', t, low, 3.65, .063)
    note(inner, 'harp', t + .55, upper, 1.3, .061)
    note(inner, 'harp', t + 2.5, reply, 1.15, .048)
    note(pulse, 'guitar', t, low + 12, 1.15, .113)
    note(pulse, 'guitar', t + 1.5, upper, .62, .066)
    note(pulse, 'guitar', t + 2.75, low + 12, .8, .088)

assert not np.any(inner[:round(8*beat*rate)]) and not np.any(pulse[round(34*beat*rate):])
beds = [('current', read('studio-crypt-winter-estate-727'))]
if len(sys.argv) > 2:
    beds.append(('proposed', read('studio-crypt-winter-estate-727', sys.argv[2])))
for label, bed in beds:
    assert len(bed) >= 23 * rate
    clips = []
    for fighting in [False, True]:
        for revised in [False, True]:
            score = base + inner if revised else base
            response = action * .52 + pulse if revised else action
            music = score * .74 if not fighting else score * .74 * .35 + response * .55
            span = slice(5 * rate, 23 * rate)
            clip = 3 * (.35 * music[span] + .30 * (.45 if fighting else 1) * bed[span])
            assert np.isfinite(clip).all() and abs(clip).max() < 1
            print(label, fighting, revised, round(float(abs(clip).max()), 3))
            fade = np.linspace(0, 1, rate // 8)[:, None]
            clip[:len(fade)] *= fade
            clip[-len(fade):] *= fade[::-1]
            clips.extend([clip, np.zeros((rate, 2))])
    dest = out / ('Forest-Crypt-' + label + '-AB.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-n', '-f', 'f32le', '-ar', str(rate),
                    '-ac', '2', '-i', '-', '-b:a', '192k', str(dest)],
                   input=np.concatenate(clips[:-1]).astype('<f4').tobytes(), check=True)

