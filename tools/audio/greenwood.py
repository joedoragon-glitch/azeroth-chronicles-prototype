"""Greenwood outdoor chamber arrangements. Run from the repo with an output directory.
Uses the existing CC0 bank, NumPy, SciPy and ffmpeg. No manifest or other cue writes.
"""
from pathlib import Path
import importlib.util
import subprocess
import sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve


def load(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


sampler = load('phase3-sampler').RecordedSampler(load('render-score'), 'ffmpeg')
rate = sampler.RATE
beat = 60 / 92
length = round(48 * beat * rate)
pad = round(.15 * rate)
# Retain the twelve Orchard Roads harmonies. Inner voices move by small steps.
chords = [(48,55,60,64), (43,55,59,62), (41,53,57,60), (48,55,60,64),
          (45,52,57,60), (41,53,57,60), (43,55,59,62), (48,55,60,64),
          (41,53,57,60), (45,52,57,60), (43,55,59,62), (48,55,60,64)]
# Onset in beats, sounding MIDI pitch and length. Leave air for the plucked replies.
roads = [
    [(0,72,.86),(1,74,.79),(2,76,.88),(3,79,1.28)],
    [(.5,76,.43),(1,74,1.48),(3,71,.75)],
    [(0,69,1.35),(1.5,72,.45),(2,77,1.28),(3.5,76,.43)],
    [(0,74,.87),(1,72,1.85)],
    [(.5,69,.5),(1,72,1.35),(2.5,71,.44),(3,69,.88)],
    [(0,65,1.6),(2,69,.65),(3,72,.78)],
    [(0,74,1.25),(1.5,71,.44),(2,67,1.46)],
    [(0,72,2.1)],
    [(0,77,.92),(1,76,.48),(1.5,74,.44),(2,72,1.7)],
    [(.5,69,.43),(1,72,.9),(2,76,1.4)],
    [(0,74,1.43),(1.5,72,.48),(2,71,.92),(3,67,.86)],
    [(0,72,2.52)]]
lanterns = [
    roads[0], [(1,74,1.7)], [(.5,69,.78),(2,72,1.6)], [],
    [(0,69,1.65),(2,72,.84),(3,71,.85)], [(0,69,2.35)],
    [(1,67,.79),(2,71,1.3)], [(0,72,2.45)],
    [(.5,72,1.2),(2,69,1.45)], [], [(0,67,1),(1,71,.88),(2,74,1.5)],
    [(0,72,2.8)]]
# The winter residence is unfinished. Echo the orchard greeting in fragments.
estate = [[(0,72,1.45),(2,74,1.25)], [], [(1,69,1.6)], [(0,67,2.15)],
          [(0,64,1.64),(2,69,1.35)], [], [(0,71,1.65),(2,74,1.38)], [],
          [(0,72,1.25),(2,69,1.58)], [(0,64,2.1)], [(1,67,.9),(2,71,1.45)], []]


def render(role, target, out):
    rng = np.random.default_rng(1701)
    mix = np.zeros((length, 2))
    sampler.cue = role + '-vale'

    def play(at, pitch, beats, kind, volume, pan=0):
        drum = kind in ('tom', 'frame', 'brush')
        wave = (sampler.drum(kind, rng) if drum else
                sampler.instrument(pitch, beats * beat, kind, rng)).copy()
        if kind in ('cello', 'flute'):
            count = min(len(wave), round(rate * (.16 if kind == 'cello' else .056)))
            wave[:count] *= np.linspace(0, 1, count)
        # Keep the character of the individual attacks without sample-volume jumps.
        wave *= volume / max(.0001, np.percentile(np.abs(wave), 98))
        start = round((at * beat + rng.uniform(-.009, .009)) * rate)
        mix[(start + np.arange(len(wave))) % length] += wave[:, None] * np.sqrt([1-pan, 1+pan])

    for bar, (bass, low, mid, top) in enumerate(chords):
        t = 4 * bar
        if role == 'action':
            # Pursuit sits below BOTH melodies. No competing treble answer.
            patterns = [
                [(0,.82),(1.5,.28),(2,.57),(3.5,.18)],
                [(0,.74),(.5,.17),(2,.58),(2.75,.23)],
                [(0,.79),(1,.21),(1.5,.19),(2,.54),(3.5,.22)],
                [(0,.71),(1.5,.19),(2,.43)]]
            for pos, level in patterns[bar % 4]:
                play(t+pos, 0, 0, 'tom' if pos in (0,2) else 'frame', level, -.06)
                play(t+pos, bass if pos in (0,2) else low, .46, 'guitar', level*.95, .12)
            for pos in ([1,3] if bar % 4 != 3 else [1]):
                play(t+pos, 0, 0, 'brush', .038, .22)
            continue
        day = role == 'place'
        dusk = role == 'night'
        melody = (roads if day else lanterns if dusk else estate)[bar]
        play(t, bass, 3.78, 'cello', .21 if day else .25, -.1)
        play(t, bass, 1.85, 'guitar', .48 if day else .36, .14)
        # C-G-C recalls the town arpeggio before sounding the major third.
        notes = [low,mid,top,mid] if bar % 2 == 0 else [mid,low,top,mid]
        rhythm = [.5,1.5,2.5,3.5] if day else [.65,2,3.35]
        if role == 'settlement':
            rhythm = [.5,2.5] if bar % 2 == 0 else [1,1.5,3]
        for j, pos in enumerate(rhythm):
            play(t+pos, notes[j], 1.38, 'harp', (.42,.31,.39,.29)[j], .24)
        if day or not melody:
            play(t+2, low, 1.3, 'guitar', .26, -.22)
        for j, (pos, pitch, dur) in enumerate(melody):
            lead = 'flute' if day or (dusk and bar in (4,5,10,11)) else 'piano'
            play(t+pos, pitch, dur, lead, (.55 if lead == 'flute' else .69) *
                 (.82 if j == len(melody)-1 else 1), -.14)
        if not melody or (day and bar in (3,7,11)):
            for pos, pitch in [(2.5,mid+12),(3.25,low+12)]:
                play(t+pos, pitch, .74, 'harp', .39, -.23)

    # Circular room tail and real audio handles across the registered loop.
    for channel in range(2):
        time = np.arange(rate) / rate
        room = rng.normal(size=rate) * np.exp(-time*6) * (time > .018)
        room *= (.10 if role == 'action' else .23) / np.linalg.norm(room)
        dry = mix[:,channel]
        wet = fftconvolve(dry, room)
        dry += wet[:length]
        dry[:len(wet)-length] += wet[length:]
    filt = butter(2, [45, 8100], btype='bandpass', fs=rate, output='sos')
    mix = sosfilt(filt, np.vstack((mix[-rate:],mix)), axis=0)[rate:]
    mix *= 10**(target/20) / np.mean(mix**2)**.5
    mix = .93*np.tanh(mix/.93)
    data = np.vstack([mix[-pad:],mix,mix[:pad]]).astype('<f4')
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','2',
                    '-i','pipe:0','-b:a','192k',str(out/(role+'-vale.mp3'))],
                   input=data.tobytes(),check=True)
    print(role, length, np.max(np.abs(data)))


if __name__ == '__main__':
    destination = Path(sys.argv[1])
    destination.mkdir(exist_ok=True, parents=True)
    for name, level in [('place',-19.6),('night',-20.5),('action',-24),('settlement',-21)]:
        render(name, level, destination)
    print('Large shifts',sampler.outliers)
