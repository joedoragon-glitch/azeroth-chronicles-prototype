"""Join offline review excerpts with editorial fades. Run after marches-review.py."""
import subprocess
import sys
from pathlib import Path
import numpy as np

root = Path(sys.argv[1])
route = [
    ('port', 9, 0), ('field', 2, 3.2), ('field6', 12, .5),
    ('mire-normal', 0, .7), ('mire-true', 10, .7), ('field', 28, 1.2),
    ('watch', 2, 1.2), ('landing', 10, 1.2), ('landing-guard', 20, .5),
    ('shore', 14, 1.2), ('port-night', 38, 3.2), ('archive', 6, 1.2),
    ('archive6', 16, .5), ('archive-normal', 0, .7), ('archive-true', 10, .7),
    ('archive-peace', 0, 1.2),
]
for bed in ['current','proposed']:
    if bed=='proposed' and not list(root.glob('*-proposed-A.mp3')):
        break
    for take in ['A','B']:
        audio = None
        for name, offset, fade in route:
            path = next(p for env in [bed,'current'] for tag in [take,'A']
                        if (p := root / f'{name}-{env}-{tag}.mp3').exists())
            raw = subprocess.check_output(['ffmpeg','-v','error','-ss',str(offset),
                                          '-i',path,'-t','10','-ar','44100','-ac','2','-f','f32le','-'])
            part = np.frombuffer(raw,'<f4').reshape(-1,2)
            if audio is None:
                audio = part.copy()
                continue
            n = round(44100*fade)
            audio[-n:] += np.linspace(0,1,n)[:,None]*(part[:n]-audio[-n:])
            audio = np.concatenate((audio,part[n:]))
        subprocess.run(['ffmpeg','-n','-v','error','-f','f32le','-ar','44100','-ac','2',
                        '-i','-','-b:a','192k',root / f'route-{bed}-{take}.mp3'],
                       input=audio.astype('<f4').tobytes(),check=True)
