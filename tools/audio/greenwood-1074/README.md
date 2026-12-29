# Greenwood environment listening study · #1074

Offline only, based on dev.408 c5f1934. Five 72-second mono MP3s, 44.1 kHz at 96 kb/s. Loop the decoded files from 0–72 seconds. Already trimmed for the optional second argument of #1089. No production guards, runtime routing, mixer, generated catalog or save changes. Discarding this branch restores the full baseline.

Run `python tools/audio/greenwood-1074/review.py /tmp/vale-review` from the root with FFmpeg and NumPy and a fresh destination. In pairs.mp3 every 20 s is ten seconds of the original followed by ten of the candidate. Compare roads at 0, Millhaven at 20, Millhaven night at 40, roads night at 60, Crypt at 80, Cellars at 100 and Treasury at 120 and 140. The other renders cover 150 seconds each with current music. Reference music .35 and ambience 1, authored gains, common 3× audition gain, mono without final compressor, spatial processing, details or combat effects.

For the joint music review use a checkout of #1089 at 05b051d6. Pass this branch’s absolute crypt.mp3 path after a fresh output directory to tools/audio/crypt-study.py. Compare the two resulting files at 0, 19, 38 and 57 seconds. That study only revises a passage.

| File | Current rule and gain | Source and treatment |
|---|---|---|
| vale-day.mp3 | vale .36 | Thimras CC0 woodland from study-vale-day-727. Dynamic reduction above 1.05 kHz, strongest during the 40–57 s chorus. |
| vale-night.mp3 | vale-night .33 | CC0 env-woodland-night plus newly generated distant crickets and leaves. Two short suspect sounds excluded before layering. Keep runtime insect detail for comparison. |
| crypt.mp3 | crypt .30 | CC0 env-retreat and env-citadel with selected new stone, wood and desk movements. Separated light contacts near 11 and 14 s, leaving the bell room. |
| cellars.mp3 | side-vale-cellars .30 | CC0 env-cellar with restrained brazier and household movement at 21 and 53 s. |
| treasury.mp3 | supply-vale .30 | CC0 env-home and env-mine plus handling of paper, desk and ledger around 6, 24, 39 and 58 s. Separate from the family shelter. |

The legacy env sources are the project’s procedural recordings. Additional nonmusical material was generated with OpenAI Sound on 29 December 2026 for this study. These mixes do not inherit blanket CC0 status. Preserve authorship and confirm distribution and credits before integrating. Original WAVs and continuation files kept privately. No external music in these masters. SHA-256 below identifies the source WAVs in forest, estate, hearth and paper order, followed by the candidate hashes.

```
b3f5363ff2386991b113f9a6c72b5108b1a72ef846e56c19674d1a51cf752fd7  forest.wav
64d096c7319bc40a5daf35b2b813c892b69071fbd8128fe1eaf057b9b9082562  estate.wav
8732d85a3242aff7a9029c14c85b3137ab14dd0f3f04e71c86121da4e0a1fb59  room.wav
719fa44a94d4bdfcc4ca849a299a17428e1b91f1b57fb528f5783ecb04a19d06  paper.wav
64115b264bf064a816358c9ba5c6a4b7ca5e090f4b74aabae5b6517f0a1c624e  cellars.mp3
fcf1e53e970969e8ee23dcc7d6cbb3cef291628ab53fd878e0fc917b5c7e1611  crypt.mp3
d0eba7b00a2c71364edc916bd03753a9ec49fbcdab04e252b05bfd0b3329c030  treasury.mp3
fe5d2b59f4d10add861dd0e206cd8a54e9d907a3d803247bff875c9c61cef164  vale-day.mp3
46755dc32f2baa56dd468770fb914b9d0c399f8582fbc4e08390eeec12748d92  vale-night.mp3
```
