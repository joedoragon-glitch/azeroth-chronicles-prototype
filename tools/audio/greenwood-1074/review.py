"""Run from a checkout with FFmpeg and NumPy. All outputs are offline auditions."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import numpy as np

folder = Path(__file__).resolve().parent
root = folder.parents[2]
dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=False)
assets = json.loads((root/'assets/audio/manifest.json').read_text())['assets']
rate = 22050
beds = {'vale-day':'study-vale-day-727', 'vale-night':'study-vale-night-727',
        'crypt':'studio-crypt-winter-estate-727', 'cellars':'studio-orchard-cellars-727',
        'treasury':'studio-orchard-cellars-727'}
cache = {}


def load(key):
    if key not in cache:
        if key in beds:
            path = folder/(key+'.mp3')
            start, end = 0, 72
        else:
            entry = assets[key]
            path = root/entry['src']
            assert hashlib.sha256(path.read_bytes()).hexdigest() == entry['sha256']
            start, end = entry['loop']['start'], entry['loop']['end']
        raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(path),
            '-ar',str(rate),'-ac','1','-f','f32le','-'])
        x = np.frombuffer(raw, '<f4')[round(start*rate):round(end*rate)]
        if key in beds:
            assert len(x) == 72*rate and .001 < x.std() and abs(x).max() < .25
            assert abs(x[-1]-x[0]) < .012
        cache[key] = x
    return cache[key]


def span(key, start, seconds):
    loop = load(key)
    return loop[(np.arange(round(rate*seconds))+round(start*rate)) % len(loop)]


def save(name, clips):
    data = np.concatenate(clips)
    assert np.isfinite(data).all() and abs(data).max() < 1
    subprocess.run(['ffmpeg','-v','error','-n','-f','f32le','-ar',str(rate),'-ac','1',
        '-i','-','-b:a','96k',str(dest/(name+'.mp3'))],input=data.astype('<f4').tobytes(),check=True)


# Consecutive 10 s pairs. Identical musical time and gain within each pair.
pairs = [('vale-day','place-vale',43,.74,.36), ('vale-day','millhaven-chamber',49,1,.36),
         ('vale-night','millhaven-night',2,1,.33), ('vale-night','night-vale',0,.58,.33),
         ('crypt','place-crypt',7,.74,.30), ('cellars','interior-side-vale-cellars',50,.74,.30),
         ('treasury','interior-supply-vale',50,.74,.30),
         ('treasury','interior-supply-vale',22,.74,.30)]
clips = []
for bed, score, start, gain, level in pairs:
    for key in [beds[bed],bed]:
        x = 3*(span(score,start,10)*.35*gain + span(key,start,10)*level)
        fade = np.linspace(0,1,rate//16)
        x[:len(fade)] *= fade
        x[-len(fade):] *= fade[::-1]
        clips.append(x)
save('pairs',clips)
# Listen through two returns of each environment with unchanged exploration music.
for bed, score, _, gain, level in [pairs[i] for i in [0,2,4,5,6]]:
    save(bed,[3*(span(score,0,150)*.35*gain + span(bed,0,150)*level)])
