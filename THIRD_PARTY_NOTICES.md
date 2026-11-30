# Third-party notices and existing permissions

This document supplements [Copyright and permitted use](COPYRIGHT.md). It does not change prior licenses, dedications, third-party rights or individual asset catalog declarations.

## PixiJS 8.22.0

Pinned UMD renderer from https://cdn.jsdelivr.net/npm/pixi.js@8.22.0/dist/pixi.min.js via `scripts/vendor-pixi.cjs`. Exact tagged upstream license: https://github.com/pixijs/pixijs/blob/v8.22.0/LICENSE. Preserve notices within the unmodified upstream bundle.

The MIT License

Copyright (c) 2013-2023 Mathew Groves, Chad Engler

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## Audio and existing public-domain declarations

The registered catalog at `assets/audio/manifest.json` contains 97 recordings marked CC0-1.0 (65 sample-based scores, 18 original scores, 14 procedural ambience tracks), and 20 environmental recordings with CC0/public-domain or CC0/public-domain source-recording declarations. These existing rights remain unchanged; no new CC0 grant or revocation is implied. See https://creativecommons.org/publicdomain/zero/1.0/.

Thirty handcrafted effects and one Millhaven composition carry project-owned declarations; catalog attribution is not a legal determination of copyrightability.

Recorded sample sources documented in the project:

- MarianBecher, tiny-orchestra 0.2.0, from VSCO-2 Community Edition (Versilian Studios / Samuel Gossner and contributors), CC0: https://github.com/MarianBecher/tiny-orchestra/blob/60f3d59d4a797e0b0815c8dbd23aaa3cd723eb6f/CREDITS.md
- Meta Open Sound, Meta Piano and nylon guitar, instrument-specific CC0: https://github.com/facebookincubator/Meta-open-sound/tree/251c0be57d5d1b3242b91f53e0cde62ab1cb42d9/systems/instruments
- Environmental source-recording credits: Wilfredor, Thimras, stephan, thore, Tvabutzku1234, chocoholic, VishwaJai, BMacZero, Ksd5 / Siddharth Patil. See catalog credits and the pinned source evidence described in `docs/AUDIO_ENVIRONMENT.md`.

Source-bank details: `tools/audio/phase3-samples/README.md` and `tools/audio/phase3-sample-bank.json`. The raw studio bank is not the registered runtime catalog.

## Development dependencies

The npm lockfile records development tools including Playwright, Prettier, Sharp and @napi-rs/canvas and their applicable MIT, Apache-2.0, LGPL-3.0-or-later, ISC, 0BSD and combined licenses. These tools are governed by upstream terms; the site inventory does not include node_modules. No general license for SIBDLP is implied.

## Review boundaries

No claim is made over third-party, CC0/public-domain or noncopyrightable material. Pinned vendor transitive notices and asset-level external rights remain verification items; see the repository audit at `docs/COPYRIGHT_RIGHTS_AUDIT_20261130.md`. This is not a comprehensive legal clearance certificate.
