"""Offline Flooded Marches audition. Python 3, NumPy, FFmpeg. Use the pinned baseline."""
from pathlib import Path
import json
import subprocess
import sys
from functools import lru_cache
import numpy as np

here = Path(__file__).resolve().parent
root = here.parents[2]
dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=False)
manifest = json.loads((root/'assets/audio/manifest.json').read_text())
R = 22050
routes = dict(day='march', night='march-night', archive='archive',
              watchhouse='side-march-watchhouse', treasury='supply-march')
env = manifest['director']['environment']
rules = {r['id']:r for r in env['rules']}


@lru_cache(None)
def decode(key):
    if key in routes:
        path, start, end = here/(key+'.mp3'), 0, 72
    else:
        spec = manifest['assets'][key]
        path = root/spec['src']
        start, end = spec['loop']['start'], spec['loop']['end']
    raw = subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-ar',str(R),
                                   '-ac','1','-f','f32le','-'])
    x = np.frombuffer(raw,'<f4')
    if key in routes:
        assert len(x)==72*R and abs(x[0]-x[-1])<.01
    return x[round(R*start):round(R*end)]


def part(key, t, length):
    x = decode(key)
    return x[(np.arange(R*length)+round(t*R))%len(x)]


def mix(scene, score, t, length, new=True, gain=.74, enemies=0, boss=None):
    rule = rules[routes[scene]]
    level = rule['gain']
    music = part(score,t,length)*gain
    if boss:
        music = .78*part(score,t,length)+boss*part(score+'-true',t,length)
        level *= env['bossGain']
    elif enemies:
        level *= env['combatGain']
        if score in ('place-march','place-archive'):
            amt = min(.55,.28+.045*enemies)
            music = music*(1-.65*amt/.55)+amt*part(score.replace('place','action'),t,length)
    return 2*(music*.35+level*part(scene if new else rule['asset'],t,length))


def save(name, x):
    assert abs(x).max()<1 and np.isfinite(x).all()
    subprocess.run(['ffmpeg','-v','error','-n','-ar',str(R),'-ac','1','-f','f32le',
                    '-i','-','-b:a','96k',str(dest/(name+'.mp3'))],
                   input=x.astype('<f4').tobytes(),check=True)


scores = ['place-march','night-march','place-archive','interior-side-march-watchhouse','interior-supply-march']
for scene,score in zip(routes,scores):
    save(scene,mix(scene,score,0,150,gain=.58 if scene=='night' else .74))

pairs = [('day','settlement-march',9,.62),('day','place-march',45,.74),
         ('night','night-march',14,.58),('night','settlement-march',43,.58),
         ('archive','place-archive',0,.74),('archive','place-archive',26,.58),
         ('watchhouse',scores[3],15,.74),('treasury',scores[4],12,.74)]
clips = []
for scene,score,t,gain in pairs:
    for new in (False, True):
        clip = mix(scene,score,t,10,new,gain)
        ramp = np.linspace(0,1,800)
        clip[:800] *= ramp
        clip[-800:] *= ramp[::-1]
        clips.append(clip)
save('pairs',np.concatenate(clips))
clips = []
for scene,score in zip(routes,scores):
    for enemies in ([1,3,6] if scene in ('day','archive') else [1]):
        clips.append(mix(scene,score,12,7,enemies=enemies,gain=.58 if scene=='night' else .74))
for scene,score in [('day','boss-mire'),('archive','boss-archive')]:
    for weight in (.12,.55):
        clips.append(mix(scene,score,6,7,boss=weight))
save('pressure',np.concatenate(clips))
seq = None
for scene,score in [('day','settlement-march'),('day',scores[0]),('watchhouse',scores[3]),
                    ('day',scores[0]),('treasury',scores[4]),('night',scores[1]),
                    ('archive',scores[2]),('night','settlement-march'),('day','peace-march')]:
    x = mix(scene,score,12,10,gain=.58 if scene=='night' else .62 if score=='settlement-march' else .74)
    if seq is None:
        seq=x
    else:
        n = int(2.5*R)
        seq[-n:] += np.linspace(0,1,n)*(x[:n]-seq[-n:])
        seq=np.concatenate([seq,x[n:]])
save('route',seq)
