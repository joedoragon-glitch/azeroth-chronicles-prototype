# Flooded Marches · Musika's offline study

Base d95828e (dev.410). Review with #1073 and #1074. Keep this branch separate. Only one later integration PR should install the selected recordings, reconcile attribution, update the manifest and regenerate offline files. Never layer the edits twice.

## Listen and reproduce

The five stereo files here are the exact candidates. They use existing SIBDLP masters and the project's pinned [CC0 samples](../phase3-samples/README.md). Keep existing credits. No new field recordings. Keep the 150 ms handles and original loop points.

From the repository root, with Python 3, NumPy, SciPy, FFmpeg and the repository's Playwright setup, use a fresh output directory.

```sh
(cd tools/audio/marches-study && sha256sum -c SHA256SUMS)
python tools/audio/marches-review.py /tmp/marches
python tools/audio/marches-study/route.py /tmp/marches
python tools/audio/marches-study/levels.py
MARCH_STUDY=tools/audio/marches-study node tests/environment-727-stage6-browser.test.cjs
MARCH_STUDY=tools/audio/marches-study ENV727_FORCE_SAMPLE_RATE=48000 node tests/environment-727-stage6-browser.test.cjs
```

The render uses dev.410 as input. Re-encoding can vary by toolchain. Use the pinned MP3s for integration. An optional second directory argument to marches-review.py adds proposed 72-second beds with 150 ms handles named day, night, watch, archive and landing (.mp3). For handle-free files use the actual loop metadata before comparison.

Each 148-second comparison covers two 72-second returns plus four seconds. A is baseline music, B is revised. Identical variants collapse. Current and proposed refer to ambience. Route files use illustrative fades between excerpts. The game does its own scheduling. Offline comparisons use Music .35, Ambience 1 and common 2x monitoring gain before spatial processing and master. Bed levels in table order are .36, .33, .33, .28 and .30. Combat multiplies the bed by .45 and bosses by .25. Suffixes 1 and 6 represent nearby enemies. Scheduled details, interface, reverb, warnings and skill effects require gameplay checks.

## Musika's first listening decisions

| Scene and current bed | Decision and evidence |
|---|---|
| Reedport, Fisher Camp and crossings · study-march-day-727 | Refine place-march and action-march together. The day bell and combat glockenspiel double up around 2–11 seconds. Retain a softer bell over the bowed swells and add a lower plucked pulse. Keep the breath around 38–41 s. The rush still fills quiet landings. Refine settlement-march with cello and moving guitar under the working port's replies. |
| Lantern Shore · study-march-night-727 | Keep night-march. The lonely high voice fits displaced Wraiths. Low surge at 17–20 s and calls around 48 s belong to the environmental review. The settlement cue also plays at night at .58, including the four-second refuge hold. Test the return to open shore. |
| Sunken Archive · studio-archive-restoration-727 | Keep place-archive and action-archive for comparison. The exposed piano and string entry suggest careful salvage becoming urgent. Keep space around 11–14 s for handling. The Keeper's drowning predates the flood. Its cause is unknown. |
| Drowned Watchhouse · studio-drowned-watchhouse-727 | Refine interior-side-march-watchhouse with rocking guitar and harp around 3–9 s. Reed Beasts shelter above water among nests, fish racks and shells. The bow still leads. Water comes forward during the cadence. |
| Mirejaw's Treasury · studio-mirejaw-guarded-wet-store-727 | Refine interior-supply-march. Short paired attacks and a later third mark Direjaw's guarded provisions landing. Leave openings for the croaks at 12–22 s. Both small interiors retain a single music stem under pressure. |

Keep both normal and TRUE families (Mirejaw and the Keeper), all four peace tracks and the title. Mirejaw controls the shallows, while fishing outside his territory continues. Direjaw is a captain, with no separate boss cue here. See src/prototype/archive.js, rules.js, audio-production.js and the manifest director. No new lore or changes to routing, settings or gameplay.

## Verification boundaries

The unmodified Watchhouse audio failed the short desktop output comparison twice in the five-route subset. One sample measured music 2.07 dB below water. The original full-loop music RMS was 12.41 dB above water. This is window-sensitive. At unchanged gains, the candidate measures +12.15 dB overall. In a 144 s aligned comparison of 1 s windows sampled every 100 ms, the percentage with stronger water fell from 7.69% to 1.40% (Treasury 7.90% to 1.54%). The calculation truncates each source to full tenths of a second before repeating. This is a diagnostic, not a loudness target.

The test server serves study hashes alongside candidate files. The real loader rejects mismatches. Chromium passed five staged Campaign routes on desktop and emulated phone at 44.1 and 48 kHz, including source selection, decode budget and loop points. The final Watchhouse scene also passed the short graph, attenuation, pause, mute and warning duck checks. Short capture margins ranged from +8.42 to +10.67 dB. No blanket gain adjustment warranted.

These are offline listening and browser checks against existing beds. Independent environmental review, joint paired listening, live warning intelligibility, final offline update and physical devices remain separate. No merge or publication.
