#!/usr/bin/env python3
"""Issue #953 listening candidate only. Render from the existing CC0 score bank.
No live assets, manifest, mixer, version or gameplay changes."""
import copy
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import importlib.util
def load(name):
    spec = importlib.util.spec_from_file_location(name, HERE / (name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

score = json.loads((HERE / "phase5-scores.json").read_text())
old = next(f for f in score["families"] if f["key"] == "thorn")
new = copy.deepcopy(old)
# Retain the first four legacy bars. Dorian tonic, subdominant, flat VII and
# minor dominant frame a repeated hunting motif, with measured variation.
new["harmony"][4:] = [0,3,6,4, 0,3,4,0, 0,3,4,0]
new["energy"][4:] = [.81,.86,.91,.76, .86,.94,1.02,.65, .9,1.04,.91,.65]
new["leadBars"][4:] = [
    [[0,0,.84],[1,0,.84],[2,3,.84],[3,5,.84]],
    [[0,5,.84],[1,3,.70],[2,0,1.55]],
    [[0,-2,.84],[1,2,.84],[2,5,.84],[3,2,.84]],
    [[0,7,.84],[1,5,.70],[2,2,1.55]],
    [[0,0,.84],[1,0,.84],[2,3,.84],[3,7,.84]],
    [[0,5,.84],[1,7,.70],[2,9,.84],[3,5,.84]],
    [[0,7,.84],[1,5,.70],[2,2,.84],[3,-2,.84]],
    [[0,0,1.55],[2,3,.84],[3,0,.65]],
    [[0,0,.84],[1,0,.84],[2,3,.84],[3,5,.84]],
    [[0,5,.84],[1,9,.84],[2,7,.70],[3,5,.84]],
    [[0,7,.84],[1,5,.70],[2,2,.84],[3,-2,.84]],
    [[0,0,1.55],[2,3,.84],[3,0,.65]],
]
# Chordal responses in the gaps rather than a second competing tune.
# Keep original written register and the original four-bar TRUE opening.
new["trueBars"][4:] = [
    [[1.45,0,.42],[3.35,3,.40]],
    [[1.45,0,.48],[3.15,5,.52]],
    [[1.45,-2,.45],[3.15,2,.51]],
    [[1.45,2,.46],[3.05,7,.68]],
    [[1.45,0,.42],[3.35,3,.40]],
    [[1.45,0,.44],[3.35,5,.40]],
    [[1.45,2,.44],[3.35,7,.40]],
    [[1.7,0,.54],[3.35,3,.40]],
    [[1.45,0,.42],[3.35,3,.40]],
    [[1.45,0,.44],[3.35,5,.40]],
    [[1.45,2,.44],[3.35,7,.40]],
    [[1.7,0,.54],[3.35,0,.40]],
]
new["trueChordAnchors"] = [3,4]
new["trueHarmonicAdaptations"] = {k:v for k,v in old["trueHarmonicAdaptations"].items() if int(k)<=4}
new["harmonicReview"] = {
    "tension":"Keep the chromatic historical opening, then develop a repeated Dorian motif over tonic, subdominant, flat seventh and minor dominant chords.",
    "cadence":"The final two phrases return to D minor, allowing the recurring opening to resume in the same musical identity.",
    "registerAndTrue":"Retain the first four bars of the existing layer, then use sparse chordal offbeat replies instead of a competing melody."
}
assert new["leadBars"][:4] == old["leadBars"][:4]
assert new["trueBars"][:4] == old["trueBars"][:4]
assert new["harmony"][:4] == old["harmony"][:4]
assert new["energy"][:4] == old["energy"][:4]
scale = (0,2,3,5,7,9,10)
for i in range(4,16):
    chord = {scale[(new["harmony"][i]+n)%7] for n in (0,2,4)}
    assert new["leadBars"][i][0][1]%12 in chord, i
    assert all(p%12 in chord for _,p,_ in new["trueBars"][i]), i

p5 = load("phase5-compose")
p2 = load("phase2-composer")
sampler = load("phase3-sampler").RecordedSampler(p2.load_renderer(), "ffmpeg")
out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
manifest = json.loads((ROOT / "assets/audio/manifest.json").read_text())
results, originals, rendered = {}, {}, {}
for part, cue in [("base","boss-thorn"),("true","boss-thorn-true")]:
    entry = manifest["assets"][cue]
    path = ROOT / entry["src"]
    assert hashlib.sha256(path.read_bytes()).hexdigest() == entry["sha256"]
    sampler.cue = cue
    played = []
    wave, rate = p5.render_part(new, part, score["formerCompanions"], sampler, played)
    assert p5.note_events(new, part) == played
    guard = round(entry["loop"]["start"]*rate)
    raw = subprocess.check_output(["ffmpeg","-v","error","-i",str(path),"-f","f32le","-ac","2","-ar",str(rate),"pipe:1"])
    original = np.frombuffer(raw,dtype="<f4").reshape(-1,2)[guard:guard+len(wave)].astype(np.float64)
    assert original.shape == wave.shape
    boundary = round(16*60/new["bpm"]*rate)
    # Match the new continuation's level to the old opening, then keep the
    # original decoded opening up to a short crossfade in the final rest.
    ratio = np.sqrt(np.mean(original[:boundary]**2))/np.sqrt(np.mean(wave[:boundary]**2))
    wave *= min(ratio,.85/np.max(np.abs(wave)))
    fade = round(.10*rate)
    blend = np.linspace(0,1,fade)[:,None]
    wave[:boundary-fade] = original[:boundary-fade]
    wave[boundary-fade:boundary] = original[boundary-fade:boundary]*(1-blend)+wave[boundary-fade:boundary]*blend
    assert np.array_equal(wave[:boundary-fade],original[:boundary-fade])
    info = p2.encode_stem(out,cue,wave,rate,"ffmpeg",bitrate="192k")
    assert info["channels"]==2 and info["loopEdgeDelta"]<.005
    assert info["loop"]=={"start":guard/rate,"end":(guard+len(wave))/rate}
    results[cue]=info
    originals[part]=original
    rendered[part]=wave
# Both ordinary and TRUE preview mixes use the game's stated relative stem
# gains. This is offline audition, not a simulation of the complete game bus.
for name,layers,gain in [
    ("original-normal",originals,.12),
    ("revised-normal",rendered,.12),
    ("revised-true",rendered,.55),
]:
    mix=.78*layers["base"]+gain*layers["true"]
    assert np.max(np.abs(mix))<.98
    results[name]=p2.encode_stem(out,name,mix,rate,"ffmpeg",bitrate="192k")
(out/"candidate-score.json").write_text(json.dumps(new,indent=2)+"\n")
(out/"evidence.json").write_text(json.dumps({
    "issue":953,"scope":"preview only; no game changes",
    "openingPreservedDecodedSeconds":(boundary-fade)/rate,
    "tracks":results,"provenance":sampler.snapshot(),
    "listening":"Not heard by assistant; owner audition pending"
},indent=2)+"\n")
print("PASS original opening PCM, harmonic arrivals, synchronized loop, decoded MP3 and mix checks")
