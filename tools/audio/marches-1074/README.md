# Flooded Marches · environment study

Offline candidates for #1074 with Musika’s #1094 at 6354005. Use dev.410 d95828e as the source baseline. No runtime changes. All five files are already trimmed, 72 seconds each, mono 44.1 kHz MP3 at 96 kb/s. Use start 0 and end 72. Retain current IDs, routing, gains, fades and localization. Update duration, hashes, source attribution, loop metadata and catalog together at integration. Do not overwrite any historical source ledger. The music files keep their own handles.

| File | Existing asset ID | Gain | Sources and listening landmarks |
|---|---|---:|---|
| day.mp3 | study-march-day-727 | .36 | Thimras CC0 water from the original master, lowered and filtered. OpenAI Sound shoreline and reeds. Ripples and reeds around 11–18 s. Check the largest splash near 51 s. |
| night.mp3 | study-march-night-727 | .33 | Project CC0 env-marsh-night plus OpenAI Sound marsh dusk, reeds and shore. No old night field excerpt. One distant low call near 4 s. Compare 17–20 and 45–51 s. |
| archive.mp3 | studio-archive-restoration-727 | .33 | Project CC0 env-archive and filtered original master (Thimras, stephan, CC0). OpenAI Sound paper and water. Sheltered handling at 11, 28 and 59 s, quiet water at 40 s. |
| watchhouse.mp3 | studio-drowned-watchhouse-727 | .28 | Project CC0 env-cellar and original master (Thimras, Ksd5 / Siddharth Patil, CC0). Preserve water drops near 18 and 23 s. OpenAI Sound reeds and shoreline evoke nests above the water. |
| treasury.mp3 | studio-mirejaw-guarded-wet-store-727 | .30 | Project CC0 env-home and original master (Thimras, Ksd5 / Siddharth Patil, CC0). Preserve croaks near 12–22 and 64–70 s. OpenAI Sound handling and water near 34 and 42 s. |

Credit SIBDLP environmental studio and generated OpenAI Sound details on **all five**. Do not label these new composites wholly CC0. Paper and wooden handling come from the project’s Greenwood raw foley take, edited separately. No music, speech or external recordings added to these environment files. Source WAV and continuation files retained privately. The pinned MP3s are the review masters.

## Reproduce

Run from the root with Python 3, NumPy and FFmpeg and a fresh output directory.

```sh
(cd tools/audio/marches-1074 && sha256sum -c SHA256SUMS)
python tools/audio/marches-1074/review.py /tmp/march-baseline
```

Every 20 s in pairs.mp3 compares the current then proposed background over unchanged music. Day settlement, field, night shore, night settlement, Archive day/night, Watchhouse and Treasury. Other files include 150 s mixes, combat pressure and an illustrative route. Reference .35 music, ambience 1 and common 2× monitor gain before master. No live transport, reverb, procedural details or effects in these renders.

For #1094’s original review script at 6354005 use an absolute ENV path to this directory. Match its watch and landing labels. The following adapter wraps 150 ms from each end for that script only, without another lossy encode. FFmpeg detects temporary PCM by content. No adapter for production or readers that already handle start 0.

```sh
d=$(mktemp -d)
mkdir "$d/beds"
for n in day night archive watchhouse treasury; do
  case "$n" in watchhouse) k=watch ;; treasury) k=landing ;; *) k=$n ;; esac
  ffmpeg -v error -i "$ENV/$n.mp3" -af 'aloop=loop=2:size=3175200,atrim=start_sample=3168585:end_sample=6357015,asetpts=PTS-STARTPTS' -f wav "$d/beds/$k.mp3"
done
python tools/audio/marches-review.py "$d/mixes" "$d/beds"
python tools/audio/marches-study/route.py "$d/mixes"
```

## Source WAV hashes

```
9a0a7484582a960dd27dc38ff14f471ea45171db461107d26dce620184070f6f  shore.wav
c4d51dc7ef4424a5f8f52480a068d6c8d3153e9166a579505993700ce2b7a8d7  rushes.wav
3f55742e90c573e95a4f5d3894575d19824de49e8343f96cf3038eaa0aac3751  dusk.wav
719fa44a94d4bdfcc4ca849a299a17428e1b91f1b57fb528f5783ecb04a19d06  paper.wav
```
