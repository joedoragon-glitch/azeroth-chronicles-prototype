"""Offline Flooded Marches study on dev.410. Run with an empty output directory.
Optional second argument is a directory with day/night/archive/watch/landing.mp3
environment candidates (72 s plus 150 ms handles). No runtime writes.
"""
from scipy.signal import butter, sosfiltfilt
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
beat = 60 / 82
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


# D Dorian, original 14 and 12 bar progressions. Leave room for responses.
field = [0,3,5,4,0,2,5,3,0,4,3,5,4,0]
progressions = {
    'place-march': field, 'action-march': field, 'settlement-march': field,
    'interior-side-march-watchhouse': [0,3,5,0,4,2,5,3,0,5,2,0],
    'interior-supply-march': [0,5,3,0,4,2,3,5,0,2,4,0],
}
revisions = {}
for key, harmony in progressions.items():
    original = read(key)
    assert len(original) == round(len(harmony)*4*beat*rate)
    layer = np.zeros_like(original)
    backing = original.copy()
    if key in ('place-march','action-march'):
        # Rounded upper register. Filter across the wrap so the tail stays intact.
        sos = butter(3, 1250, fs=rate, output='sos')
        lowpass = sosfiltfilt(sos, np.pad(original, ((rate,rate),(0,0)), mode='wrap'), axis=0)[rate:-rate]
        backing = .39*original + .61*lowpass
    for bar, degree in enumerate(harmony):
        t = 4*bar
        low = 50 + sampler.degree(degree, 'dorian')
        fifth = 50 + sampler.degree(degree+4, 'dorian')
        if key == 'place-march':
            if bar not in (0,4,8,13):
                note(layer,'guitar',t+1.3,fifth,1.4,.062)
                note(layer,'guitar',t+2.65,low,1.1,.048)
        elif key == 'action-march':
            if bar not in (4,13):
                note(layer,'guitar',t,low,.88,.109)
                note(layer,'guitar',t+1.5,fifth,.68,.076)
                if bar%3:
                    note(layer,'guitar',t+2.75,low,.72,.082)
        elif key == 'settlement-march':
            if bar not in (3,8,13):
                note(layer,'guitar',t+.1,low,2.2,.091)
                note(layer,'guitar',t+1.6,fifth,1.22,.068)
                if bar%2:
                    note(layer,'harp',t+2.8,fifth+5,.97,.044)
            if bar in (1,2,5,7,9,10,12):
                note(layer,'cello',t+.18,low-12,3.45,.061)
        elif key.endswith('watchhouse'):
            if bar not in (3,7,11):
                note(layer,'guitar',t+.2,low,2.38,.103)
                note(layer,'harp',t+1.72,fifth,1.73,.073)
                note(layer,'harp',t+2.9,low+12,.99,.056)
            if bar in (1,4,6,9):
                note(layer,'cello',t+.33,low-12,3.2,.062)
        elif bar not in (5,11):
            note(layer,'guitar',t,low,.64,.127)
            note(layer,'guitar',t+1,low,.59,.079)
            note(layer,'guitar',t+2.5,fifth,.76,.093)
            if bar in (2,6,8):
                note(layer,'cello',t,low-12,1.83,.068)
    revisions[key] = candidate(key, original, backing + layer)

beds = {'day': ('study-march-day-727',.36), 'night': ('study-march-night-727',.33),
        'archive': ('studio-archive-restoration-727',.33),
        'watch': ('studio-drowned-watchhouse-727',.28),
        'landing': ('studio-mirejaw-guarded-wet-store-727',.30)}


def compare(scene, label, stems, duck=1):
    # Two returns of BOTH clocks plus four seconds, before master/reverb.
    key, gain = beds[scene]
    old = {k: read(k) for k in stems}
    beds_to_test = {'current': None}
    if len(sys.argv)>2:
        file = Path(sys.argv[2]) / (scene+'.mp3')
        if file.exists():
            beds_to_test['proposed'] = file
    for tag, file in beds_to_test.items():
        bed = read(key, file)
        n = 2*len(bed)+rate*4
        environment = np.resize(bed,(n,2))*(gain*duck)
        for version in ('A','B') if revisions.keys() & stems.keys() else ('A',):
            score = sum((revisions.get(k,old[k]) if version=='B' else old[k])*v
                        for k,v in stems.items())
            encode(out / f'{label}-{tag}-{version}.mp3',
                   2*(.35*np.resize(score,(n,2))+environment))


for scene, name, key, level in [
    ('day','field','place-march',.74), ('night','shore','night-march',.58),
    ('day','port','settlement-march',.62), ('night','port-night','settlement-march',.58),
    ('archive','archive','place-archive',.74), ('watch','watch','interior-side-march-watchhouse',.74),
    ('landing','landing','interior-supply-march',.74)]:
    compare(scene,name,{key:level})
    if scene in ('watch','landing'):
        compare(scene,name+'-guard',{key:level},.45)
        compare(scene,name+'-peace',{'peace-'+key:.74})
    else:
        region = 'archive' if scene=='archive' else 'march'
        for count in (1,6):
            w = min(.55,.28+.045*count)
            compare(scene,name+str(count),{key:level*(1-.65*w/.55),'action-'+region:w},.45)
for scene, boss, region in [('day','mire','march'),('archive','archive','archive')]:
    for form, gain in [('normal',.12),('true',.55)]:
        compare(scene,boss+'-'+form,{'boss-'+boss:.78,'boss-'+boss+'-true':gain},.25)
    compare(scene,region+'-peace',{'peace-'+region:.74})
