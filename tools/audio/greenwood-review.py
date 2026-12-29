"""Greenwood offline music review. Python 3, numpy, scipy, ffmpeg.
Run on dev.408 assets with an empty destination. Optional second argument:
directory of proposed 72 s environmental loops with 150 ms handles,
named crypt.mp3, cellars.mp3, treasury.mp3, day.mp3 or night.mp3.
No runtime files are overwritten. Review mixes have fixed +6 dB monitor gain.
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
    start = round(entry['loop']['start'] * rate)
    count = round((entry['loop']['end'] - entry['loop']['start']) * rate)
    result = np.frombuffer(data, '<f4').reshape(-1, 2)[start:start+count]
    assert len(result) == count, key
    return result


def encode(path, pcm):
    assert np.isfinite(pcm).all() and abs(pcm).max() < 1, path
    subprocess.run(['ffmpeg', '-v', 'error', '-n', '-f', 'f32le', '-ar', str(rate),
                    '-ac', '2', '-i', '-', '-b:a', '192k', str(path)],
                   input=pcm.astype('<f4').tobytes(), check=True)


def candidate(key, old, revised):
    # Hold integrated stereo RMS constant. Circular handles support Web Audio looping.
    revised *= np.sqrt(np.mean(old ** 2) / np.mean(revised ** 2))
    path = out / (key + '.mp3')
    encode(path, np.pad(revised, ((round(.15*rate),)*2, (0, 0)), mode='wrap'))
    decoded = read(key, path)
    peak = abs(decoded).max()
    jump = abs(decoded[0] - decoded[-1]).max()
    print(key, len(decoded), 'peak', peak, 'boundary', jump, flush=True)
    assert peak < 1 and jump < .02 and len(decoded) == len(old)
    return decoded


def note(layer, kind, at, pitch, duration, level):
    wave = sampler.instrument(pitch, duration * beat, kind, rng).copy()
    attack = min(len(wave), round(rate * (.18 if kind == 'cello' else .012)))
    wave[:attack] *= np.linspace(0, 1, attack)
    wave *= level / max(.0001, np.percentile(abs(wave), 98))
    pan = sampler.pan(kind, pitch)
    start = round(at * beat * rate)
    layer[(start + np.arange(len(wave))) % len(layer)] += (
        wave[:, None] * np.sqrt([1-pan, 1+pan]))


def review(scene, name, music, duck=1, revised=None):
    key = {'day': 'study-vale-day-727', 'night': 'study-vale-night-727',
           'crypt': 'studio-crypt-winter-estate-727'}.get(scene, 'studio-orchard-cellars-727')
    sources = [('current', None)]
    if len(sys.argv) > 2:
        path = Path(sys.argv[2]) / (scene + '.mp3')
        if path.exists():
            sources.append(('proposed', path))
    for label, path in sources:
        bed = read(key, path)
        n = max(2*len(music), len(bed)) + rate*4
        ambience = np.resize(bed, (n, 2)) * ({'day': .36, 'night': .33}.get(scene, .30) * duck)
        for tag, score in [('A', music), ('B', revised)]:
            if score is not None:
                encode(out / f'{name}-{label}-{tag}.mp3',
                       2 * (.35 * np.resize(score, (n, 2)) + ambience))


base, action = read('place-crypt'), read('action-crypt')
assert len(base) == len(action) == frames
inner, pulse = np.zeros_like(base), np.zeros_like(action)
# Let the opening and cadence stand. Sustain the middle question across bar five.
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

new = candidate('place-crypt', base, base + inner)
# Shape the answer locally so the first and last phrases retain their weight.
mask = np.interp(np.arange(frames)/(rate*beat), [7, 8, 32, 33], [1, .52, .52, 1])
response = candidate('action-crypt', action, action * mask[:, None] + pulse)
for enemies in [0, 1, 3, 6]:
    weight = min(.55, .28 + .045 * enemies) if enemies else 0
    level = .74 * (1 - .65 * weight/.55)
    review('crypt', f'crypt-{enemies}', level*base + weight*action,
           .45 if enemies else 1, level*new + weight*response)
boss, form = read('boss-crypt'), read('boss-crypt-true')
for name, weight in [('normal', .12), ('true', .55)]:
    review('crypt', name, .78*boss + weight*form, .25)
review('crypt', 'peace', .74*read('peace-crypt'))

beat = 60 / 92
rng = np.random.default_rng(1073)
for scene, key, tonic, mode, progression in [
        ('cellars', 'interior-side-vale-cellars', 55, 'minor', [0,3,4,0,5,2,4,0,3,5,4,0]),
        ('treasury', 'interior-supply-vale', 60, 'major', [0,3,4,0,5,3,4,0,2,5,4,0])]:
    old = read(key)
    assert len(old) == round(48 * beat * rate)
    part = np.zeros_like(old)
    for bar, degree in enumerate(progression):
        t = bar * 4
        low = tonic + sampler.degree(degree, mode) - 12
        fifth = tonic + sampler.degree(degree + 4, mode) - 12
        if scene == 'cellars':
            # The guitar rocks underneath the families' tune. Leave a rest before the repeat.
            if bar != 11:
                note(part, 'guitar', t+.07, low+12, 2.5, .106)
                note(part, 'guitar', t+1.65, fifth, 1.45, .071)
            if bar in (1, 3, 5, 8, 10):
                note(part, 'cello', t+.25, low, 3.4, .059)
        elif bar not in (3, 9):
            # Two measured entries, a pause for the flute, then a displaced third.
            note(part, 'guitar', t, low, .77, .115)
            note(part, 'guitar', t+.75, fifth, .46, .084)
            if bar in (1, 4, 7, 10):
                note(part, 'guitar', t+2.5, low, .78, .099)
    new = candidate(key, old, old * (.79 if scene == 'cellars' else .90) + part)
    for suffix, level, duck in [('day', .74, 1), ('night', .58, 1), ('engaged', .74, .45)]:
        review(scene, scene+'-'+suffix, level*old, duck, level*new)

for scene, key, level in [('day','place-vale',.74), ('night','night-vale',.58),
                          ('day','settlement-vale',.62), ('day','millhaven-chamber',1),
                          ('night','millhaven-night',1)]:
    review(scene, key, level*read(key))
review('day', 'lifebuilder', .74*.35*read('place-vale') + .55*read('action-vale'), .45)


def route(label, scenes):
    # Short editorial crossfades for judging adjacent colours only. Game transport,
    # warning sounds and the separately scheduled local details are outside this mix.
    joined = None
    for name, tag, offset, fade in scenes:
        source = out / f'{name}-{label}-{tag}.mp3'
        if not source.exists():
            source = out / f'{name}-current-{tag}.mp3'
        data = subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(offset),
                                        '-t', '10', '-i', str(source), '-f', 'f32le', '-'])
        clip = np.frombuffer(data, '<f4').reshape(-1, 2)
        if joined is None:
            joined = clip.copy()
        else:
            n = round(fade * rate)
            ramp = np.linspace(0, 1, n)[:, None]
            joined[-n:] += (clip[:n]-joined[-n:])*ramp
            joined = np.concatenate([joined, clip[n:]])
    encode(out / f'route-{label}.mp3', joined)


for label in (['current','proposed'] if len(sys.argv) > 2 else ['current']):
    route(label, [('millhaven-chamber','A',12,0), ('place-vale','A',9,3.2),
                  ('lifebuilder','A',4,2), ('settlement-vale','A',8,3.2),
                  ('crypt-0','B',0,1.2), ('crypt-3','B',10,.5),
                  ('normal','A',0,.7), ('crypt-0','B',0,1.2),
                  ('night-vale','A',6,3.2), ('millhaven-night','A',0,3.2)])
