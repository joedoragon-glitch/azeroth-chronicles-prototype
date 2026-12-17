#!/usr/bin/env python3
"""Issue #953 second audition: blend more of the already revised response
into the ordinary mix gradually, keeping the TRUE mix invariant in PCM.
No live assets or runtime changes."""
import hashlib
import json
from pathlib import Path
import runpy
import sys
import tempfile
import numpy as np

HERE = Path(__file__).resolve().parent
out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
# Re-render v1 from score and bank instead of re-encoding its lossy MP3s.
with tempfile.TemporaryDirectory(prefix="thorn-v1-") as temp:
    sys.argv = [str(HERE / "thornfang-953-preview.py"), temp]
    v1 = runpy.run_path(sys.argv[0], run_name="__main__")
    previous = json.loads((HERE / "thornfang-953-preview/evidence.json").read_text())
    for cue in ("boss-thorn", "boss-thorn-true"):
        assert v1["results"][cue]["sha256"] == previous["tracks"][cue]["sha256"], cue
    base, response = (v1["rendered"][p] for p in ("base","true"))
    rate, p2 = v1["rate"], v1["p2"]
    beat = 60/116
    t = np.arange(len(base))/rate/beat
    def smooth(x):
        x = np.clip(x,0,1)
        return x*x*(3-2*x)
    # Keep first two bars exactly ordinary; build through bars 3-5,
    # hold the fuller texture, taper into the next loop's opening.
    shape = smooth((t-8)/12)*smooth((64-t)/8)
    evidence = {}
    original_true = .78*base+.55*response
    for label,transfer in (("gentle",.54),("fuller",.88)):
        fraction = transfer*shape[:,None]
        # Move the response into base, leaving a complementary dynamic
        # stem. At TRUE gain .55 the two contributions sum to the original.
        new_base = base+(.55/.78)*fraction*response
        new_true = (1-fraction)*response
        normal = .78*new_base+.12*new_true
        true = .78*new_base+.55*new_true
        assert np.max(np.abs(true-original_true))<1e-12
        assert np.array_equal(normal[t<=8],(.78*base+.12*response)[t<=8])
        tracks = {}
        for name,wave in [(label+"-normal",normal),(label+"-base",new_base),
                          (label+"-response",new_true)]:
            info = p2.encode_stem(out,name,wave,rate,"ffmpeg",bitrate="192k")
            assert info["loop"] == previous["tracks"]["boss-thorn"]["loop"]
            assert info["decodedPeak"] < .98 and info["loopEdgeDelta"] < .005
            tracks[name]=info
        evidence[label]={"equivalentNormalResponseGain":.12+.43*transfer,
                         "trueMixMaxDifferencePCM":float(np.max(np.abs(true-original_true))),
                         "tracks":tracks}
    (out/"evidence.json").write_text(json.dumps({
        "source":"Reproduced exact v1 SHA256 masters",
        "rampBeats":[8,20],"loopTaperBeats":[56,64],
        "originalFirstTwoBarsUnchangedPCM":True,
        "candidates":evidence,
        "listening":"Owner review pending; not heard by assistant"
    },indent=2)+"\n")
print("PASS v1 master hashes, smooth blend, invariant TRUE mix, unchanged opening, decoded loop checks")
