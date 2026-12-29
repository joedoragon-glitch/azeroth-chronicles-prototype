# Sound design and audio production — current game

[Playback behavior](#how-sound-reacts-to-gameplay) · [Production](#how-to-create-or-change-a-sound) · [Listening room](../tools/audio/index.html) · [Creative reference](AUDIO_SOUND_PASS.md)

**Open playback report [#1009](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/1009).** On dev.347 sound stopped during play. Music returned after backgrounding, returning to the title and choosing Continue. The original phone failure remains unconfirmed. [PR #1013](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1013) addresses a reproducible partial soundtrack failure and combat overload separately. A running, unmuted context cannot establish audible output.

## What the game sounds like

The score is **original, warm-fantasy instrumental music**, composed and rendered from the project's own recipes. Flutes, plucked strings, piano, cello, horns, bells, bowed layers and restrained percussion distinguish locations without burying combat and interface sounds. These aren't licensed commercial soundtrack recordings or live orchestral performances.

The **current production manifest** [`assets/audio/manifest.json`](../assets/audio/manifest.json) contains:

| Registered audio | Count | Role |
| --- | ---: | --- |
| **Music** | **85** | Five outdoor regions, main dungeons, quieter interiors, situation variants, boss and TRUE-form themes, title/defeat/finale |
| **Environmental recordings** | **35** | Woodland, marsh, wind, interior, mine and other background textures |
| **Recorded effects** | **30** | Action and interface sounds, alongside retained synthesized effects |
| **Total** | **150** | Local catalog with source paths, credits, hashes and routing |

The soundtrack is mapped across **19 places** (five regions, five main dungeons, four treasuries and five side interiors). **Eleven boss families** have their own music and normal/TRUE arrangements. The 150 figure is a **registered asset count**, not proof that every gameplay action produces a distinct recording or every mix has been approved on physical devices.

## Flooded Marches

Reedwater and combat share a 14-bar clock at 82 BPM. A nearby refuge selects the settlement cue even at night, with a four-second hold. Return to open shore for the solitary night theme. The Archive keeps its piano and action pair. Drowned Watchhouse and Mirejaw’s Treasury have separate 12-bar, 82 BPM music loops and no extra action stem. Both retain environmental attenuation during encounters. [Current recordings and timings](AUDIO_ENVIRONMENT.md#flooded-marches).

## Greenwood interiors

The Forest Crypt keeps its 84 BPM exploration and action stems synchronized. Cello and harp sustain the middle phrase, with a guitar answer in combat. The Old Orchard Cellars and Scornfang’s Treasury keep separate 92 BPM scores and now have [distinct environments](AUDIO_ENVIRONMENT.md#greenwood). The former uses a rocking guitar accompaniment, the latter shorter pairs of notes. Their combat transitions attenuate the room without adding another music layer. Lifebinder, TRUE, global peace and the exterior scores retain their existing recordings.

## Title and Millhaven music · #972 · dev.329 published

The owner approved the [three exact recordings](../tools/audio/title-town-revisions.json) for integration. The title uses the approved 80 BPM piano arrangement of *The Unfinished Road*. Before liberation, calm outdoor Millhaven uses `millhaven-chamber` by day and `millhaven-night` at night. Both masters include the reviewed attenuation. Ordinary town crossings fade over 3.2 seconds. Combat, estate, liberation and the original synth fallback retain priority under their existing conditions. Candidate B and the original Phase 6 title are historical. Keep the reviewed MP3s when regenerating older scores. [Publication history](DEVELOPMENT_STATE.md#publication-history) records deployment. Device listening remains separate.

## Thornfang #953 owner-approved Candidate B

The revised base and complementary TRUE response retain existing director gains (base .78, ordinary response .12, TRUE response .55), 116 BPM and the shared 16-bar loop. The ordinary arrangement gains accompaniment progressively through beats 8–20, tapering during beats 56–64. The previous TRUE combination is invariant before MP3 encoding. The owner accepted the audition, not yet live-device playback. [Exact sources and evidence](../tools/audio/thornfang-revisions.json). No runtime changes or other boss/music changes.

## Greenwood travel · dev.306 published · 17 December 2026

Greenwood uses its live town and winter estate footprints. A rest NPC and the four-second refuge hold no longer suppress night music. Preserve the 700-unit combat observation radius, 2.5-second release hold, boss precedence and existing settings. The following local rules supersede the original #785 travel timing within Greenwood.

- An ordinary crossing into or out of Millhaven starts the incoming arrangement at its opening and fades over 3.2 seconds, even at matching tempos. The previous short town fade no longer applies. A transition into the outdoor combat mix uses the existing two-second fade. The day and night town masters already include their level adjustment. Do not reduce them a second time.
- Outside town, the Greenwood road, dusk and estate variations share a 12-bar clock at 92 BPM. Continue at the corresponding loop offset with a two-beat crossfade. The encounter part follows that same offset. Ordinary engagement within the same field arrangement adjusts gain without restarting the recording.
- A separate entrance gain protects the handoff from combat automation. Initialize gain before scheduling playback so an early update cannot expose a silent encounter at unity. Other regions and special transitions retain their own fades.
- Regression route from the audit uses a normal Paladin at (425,440), east at 300 units/s after 2.1 seconds. At night the old selector entered daylight at 6.00 s, then night at 6.94 s. With one controlled nearby hostile at 6.86 s the revised route keeps the night group throughout. The browser regression in [Phase 7](../tests/audio-phase7-browser.test.cjs) also checks the actual silent gain, group survival through refuge expiration and phase at dawn.

The original environmental test timed out at startup in run #49997658961. The [combined Greenwood review](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/1092) subsequently exercised five routes in Chromium on desktop and an emulated phone at 44.1 and 48 kHz. Use `GREENWOOD_ONLY=1 node tests/environment-727-stage6-browser.test.cjs` and repeat with `ENV727_FORCE_SAMPLE_RATE=48000`. These checks stage Campaign scenes. Physical-device listening and ordinary campaign travel remain separate.

## Musical identity by place

The source catalog uses the names and instruments below. The original 65 non-Crown IDs retain their place identities across arrangement revisions. Millhaven has two additional IDs. The [26-family canon sound bible](AUDIO_SOUND_PASS.md#approved-phase-1-sound-bible--26-musical-identities--65-cues) sets the new composition direction. The Dark Crown and Citadel rows remain **unmodified deferred placeholders**:

| Location | Music and atmosphere |
| --- | --- |
| Greenwood Vale | **Orchard Roads** — flute, harp and a welcoming woodland character |
| Flooded Marches | **Reedwater** — piano, bells and uncertain marsh colors |
| Ironroot Highlands | **Payday on the Ridge** — horn and dulcimer |
| Ashen Frontier | **Embers Still Warm** — cello and guitar |
| Dark Crown | **Roads Beneath the Banner** — restrained minor cello/piano |
| Forest Crypt | **The Unfinished Retreat** — a former companion's still-unfinished winter estate and complex work crews |
| Sunken Archive | **Restoration After Rain** — delicate, working restoration |
| Colossus Mine | **Veins and Old Stone** — measured labor and deep stone |
| Abyss Bastion | **Purple Wings** — the Dark Lord's dragon project |
| Citadel of Ashes | **The Machinery of Rule** — controlled, formal power |

Use the [manifest](../assets/audio/manifest.json) for registered names, loops, gains and routing. The original score book predates the replacement recordings.

## Approved music scope and future Dark Crown integration

The current [music director](../assets/audio/manifest.json) stays active so existing saves and scenes do not lose sounds. The [source-based Phase 0A audit and owner decisions](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/673) defined **65 completed replacement cues, now integrated and published**: four outdoor families × five cues (20), four dungeons × three (12), seven Treasuries/side interiors × two (14), eight bosses × normal/TRUE (16), and three narrative cues (3). **The 18 existing Crown-associated cues in seven families stay unchanged, registered and playable** during this project. The then-existing **18 environmental beds and 30 one-shot effects** were preserved, unchanged, outside this music-replacement scope.

**Dark Crown is an extension seam, not discarded work.** Its seven reserved musical identities—Crown outdoors, Citadel of Ashes, Cindermaw's Treasury, Ruined Foundry, Veyra/Ash Sentinel, Cindermaw and Dark Lord—will receive a **focused future symphonic treatment after the owner finishes the fifth region's worldbuilding**. This composition phase should reuse the same musical production toolkit, source-controlled cue recipes and audio contracts, permit a partial render that preserves unchanged Crown asset hashes, and preserve enough budget/instrumental/motivic flexibility to integrate the new fifth region without rewriting the finished 65 cues by default. The prior owner choice for a subtle *former-companions leitmotif* and a title/finale thematic transformation are optional bridges; **they do not authorize composing Crown lore or a Dark Lord theme early**. See the future [Crown extension contract in #673](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/673).

**State semantics:** A `peace-*` cue does **not** start after a single region boss falls. Game `peace` is the global post-throne ending state, requiring the qualifying TRUE Dark Lord, throne claim and five dungeon TRUE victories. The `finale` special is a bounded event in that global state, and the owner selected **fragile relief with remaining uncertainty** for global-peace music. Outside Greenwood, outdoor settlement selection can precede night. In Greenwood use the town and estate rules above. Additive combat and TRUE layers must remain aligned to their base.

## How sound reacts to gameplay

- **Exploration and combat:** Scene and place select the score. Where a synchronized action layer exists, combat raises it without restarting the underlying tune. The Cellars and Scornfang’s Treasury have no action stem. Their ordinary exploration music uses .74 by day and .58 at night. Bosses and TRUE forms use dedicated layers; transitions crossfade instead of piling tracks on top of one another.
- **Surroundings:** An independent environmental recording follows the region, interior and day/night context. Combat and boss activity lower its gain so danger signals remain audible. The background’s combat reduction holds for 2.5 seconds after nearby engagement ends. Scheduled details use the current nearby count, so a distant ordinary enemy alone no longer suppresses them. Optimization Mode can turn off optional ambience without changing game rules.
- **Combat attention.** The [game loop](../src/prototype/app.js) delivers presentation events to the [audio mixer for combat](../src/prototype/audio-effects.js) in batches. The renderer keeps the complete batch. Manual selection takes precedence, with a short fade for the previous target. Repeated automatic basics raise focus on their actual target. Area contacts alone never select a target. Direct threats, hits on the hero, warnings, leaders and characteristic companion actions stand out. Similar peripheral sounds share representatives by material and phase as nearby engagement rises. Selection favors closer sources and rotates comparable ones. A companion’s fall, including a Charmed ally’s, receives a distinct cue only at the end of the health roll. Ordinary simultaneous disengagements share a cue even when engagement has just dropped to zero.
- **Healing.** A transient identity links the recipients of one support release or Stay Alive impact. One chime represents that action, favoring the hero or focused patient. Every successful recipient still gets the original treatment and visual event. Separate casts retain separate identities. The presentation identity never enters statistics or saves.
- **Capacity.** The [shared pool](../src/prototype/audio-mixer.js) retains a provisional ceiling of 64. Priority 0 has an admission threshold of 56 and priorities 1 and 2 have 60. Important cues can displace lower-priority effects. Danger and interface feedback can use the remaining four places. Music and looping ambience are ineligible for replacement. The old blanket 38-source checks have been removed. Short, cue-specific cooldowns still apply.
- **Recovery.** [Production selection](../src/prototype/audio-production.js) checks current group membership including the quiet combat layer. A missing part retires the surviving group and requests synchronized playback under bounded retry rules. In a visible, active, unmuted game the [runtime](../src/prototype/audio-runtime.js) samples clock progress twice per second. A sustained stall permits two recovery attempts before relying on user activation. Only elapsed audio time can expire finite sources with overdue callbacks. Inspect the playtest report’s audio.playback history, live and expected layers, source ages, deadlines, replacement and retry counts. Compare against the intended scene, mute and pause state. Test physical output separately.
- **Focused checks.** Run `node tests/audio-attention.test.cjs` and `node tests/audio-recovery-browser.test.cjs`. The latter uses Playwright and optional CHROMIUM_EXECUTABLE with silent buffers. Check title → Continue, interruptions and listening on iOS independently.

- **Enemy cast warnings.** [Cast intake](../src/prototype/audio-enemy.js) shares one warning across casts within two seconds. [Effect routing](../src/prototype/audio-effects.js) tries the warning and dangerous windup bindings before a single filtered noise burst. Keep warning priority and ducking even under voice pressure. In a staged Chromium test, a critical warning and companion Piercing Volley about 120 ms apart could sound like one impact even with music and ambience muted. Check actual encounter timing before changing effects. Leave regional gains alone for this finding.
- **Movement, attacks and menus:** Footsteps reflect actual hero movement and surface type. Enemy warnings, hero/companion actions and interface choices use recorded or synthesized effects with timing and priority limits. Menus soften music/ambience, suppress world effects and keep interface feedback audible.
- **Starting, pausing and fallback:** Browser sound requires an eligible user gesture to unlock. Ordinary manual pause stops simulation while the soundtrack can continue. Hidden pages and emergency recovery can suspend audio. Check [app.js](../src/prototype/app.js) and [audio-runtime.js](../src/prototype/audio-runtime.js) separately. Local files are precached for offline-ready use; if a recording fails to load or decode, its procedural fallback remains available. Recorded music/environment use bounded retries, not perpetual per-frame restarts.
- **Mixes and sliders:** **Game and settings → Music and sound** provides five native range sliders (Master, Music, Ambience, Effects and Interface) and a native labeled mute checkbox; checking/unchecking it preserves the selected channel levels. **Published fresh/missing-preference defaults: Master 33%, Music 35%, Ambience 100%, Effects 100%, Interface 100%, mute off.** The former 100% music default is historical; existing explicit 100% remains valid. These are starting slider positions, not claims of equal measured loudness; scene-specific gains and phone mixing still apply. Existing saved player preferences must not be reset. The optional phone profile attenuates music to 85% and ambience to 65% of their reference bus levels, increasing the relative music-over-ambience gain by about 2.33 dB, and centers recorded panning; it's a listening policy, **not proof of real-phone mastering**.

Title playback requires an eligible gesture. Keep the fallback independent of the saved campaign. Continue requests the saved scene. Succession deaths can trigger Defeat before final exhaustion. Regular respawns and Arena recovery are distinct. Finale is bounded and gives way to global peace music.

## How to create or change a sound

**Production authority:** [`assets/audio/manifest.json`](../assets/audio/manifest.json) defines the active audio IDs, files, music locations, boss cues, effects, gains and credits. The game loads the generated [`audio-library.js`](../src/prototype/audio-library.js); **don't hand-edit the generated file**.

1. **Read the game story, actual cue route and the approved creative identity first.** For the original 65-ID commission, use the [26-family sound bible](AUDIO_SOUND_PASS.md) and [#673](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/673), not old soundtrack adjectives as canon. Internal production audio listening is the engineering team's responsibility where verified playback is available; **never demand the owner auditions unfinished music or plays through the campaign**.

2. Identify the [exact recording source](AUDIO_AUTHORING.md#find-the-source-before-rendering), including revisions after the soundtrack integration. Preserve the master, rights and hashes.

3. **Keep the contract consistent.** Reuse stable IDs if replacing a sound, keep location/boss/event mappings correct, and ensure synchronized stem loops share compatible tempo and duration. The [authoring guide](AUDIO_AUTHORING.md) explains render/register/bind commands, safe replacements, and manifest regeneration.
4. **Verify the candidate internally without involving the owner.** Run `npm run audio:check`, affected tests and relevant packaging/browser checks according to the change. Use independently verified internal playback if available to check warning intelligibility, transitions and levels; **record any unperformed listening honestly**. Updating descriptions alone does not generate new sound; hashes and waveforms do not demonstrate artistic quality.
5. **Release only by the normal authorized process.** Asset changes need consistent manifest hashes, generated resources, version and offline cache. Keep candidate sounds on their branch until approved; do not revive an old Stage 5 checklist or run the full browser suite merely because this document was refreshed.

The [decoded cache](../src/prototype/audio-assets.js) defaults to 128 MiB with a 96 MiB released-buffer target and a maximum explicit setting of 192 MiB. Keep active loops pinned. The [mixer](../src/prototype/audio-mixer.js) reserves priority within 64 voices. See [packaging limits](AUDIO_AUTHORING.md#replacement-release-and-resource-contracts).

## Shareable soundtrack links

The dedicated [Game Sound Library](../tools/audio/index.html) is the canonical player for sharing an individual game track. Send a link to the **room**, not a `raw.githubusercontent.com` MP3 URL: iOS browsers may present the raw URL as a file attachment or suggest a video app instead of playing audio.

- **Recorded music**: `tools/audio/index.html?track=millhaven-chamber` (daytime Millhaven), `?track=millhaven-night` (nighttime Millhaven), `?track=title` (*The Unfinished Road*); `?track=place-vale` (Orchard Roads outside town); `?track=settlement-vale` (relocated Forest Crypt approach recording). Any registered music ID is supported. The room resolves the exact manifest entry, selects the recording, shows a prominent Play button and never starts sound automatically.
- **Original synthesized location music**: `tools/audio/index.html?legacy=vale`. The room configures the original procedural score with the recording toggle off; this is not an MP3 download. Other valid location IDs can use the same `legacy=` parameter.
- The listening room has **Copy listening-room link** for recorded music and **Copy original synthesized music link** in the scene mixer. Invalid or ambiguous links present an error instead of silently selecting unrelated audio. The user must tap **Play** once on iPhone to unlock Web Audio.

## Soundtrack listening room — practical guide

The [soundtrack listening room](https://joedoragon-glitch.github.io/azeroth-chronicles-prototype/tools/audio/index.html) is a **separate, read-only player**. The earlier interface was published in dev.210; the **complete 131-recording room, including all 65 new songs**, was integrated in [PR #740](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/740), passed [Chromium desktop/phone-emulated and offline tests #41242212837](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41242212837) and published in dev.248. Consult [Development state](DEVELOPMENT_STATE.md) for exact release evidence and verify installed caches separately on each device.

In the revised interface:

1. **Hear a game scene:** choose a place, an appropriate situation (exploration, combat, settlement, night or liberated world), or a boss and Normal/TRUE form, then press **Play this scene**. The same registered source music, synchronized action/TRUE layers and environmental rules are used without starting a saved campaign. The main title, defeat and finale are available under *Other game moments*.
2. **Browse individual recordings:** filter the full current catalog by **85 music tracks**, **35 environmental beds** or **30 sound effects**; search by name or stable ID, inspect the recording, then press **Play selected recording**. This plays a file by itself, which is different from the combined scene soundtrack. Where appropriate, **Play with paired layer** auditions the music together with its synchronized combat/TRUE part.
3. **Reuse a creative brief:** the selected production asset displays its natural-language guide and exact recipe owner. **Copy creative brief** copies text for a composer or later development session; it does not change or regenerate audio.
4. **Optional advanced tools:** expand **Advanced listening tools** for temporary volume/mix adjustments, diagnostic test tones, musical-bar transition timing, waveform measurements, live engineering data and a downloadable local JSON report. These are troubleshooting and sound-production aids, **not a sound-quality score or public feedback submission**.

Audio begins only after the user chooses to play something. **Pause** and **Stop audio** appear near the top, rather than hiding among diagnostics. No campaign saves or local game preferences are read or written by the standalone room. **The former standalone bootstrap omission #647 is resolved in the integrated Phase 8 room**: the complete browser script graph, playback and offline reopening passed [single-browser acceptance #41242212837](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41242212837). The older standalone [draft #650](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/650) is not a separate release prerequisite. Older dedicated Chromium desktop/phone, decoded-recording, and offline-reopen checks passed for a then-current candidate ([evidence #40761403220](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/40761403220)), but real-device listening remains unverified. Focused source/build checks alone cannot certify perceived sound quality or hardware behavior.

For creative decisions about *why* each composition exists, see [Soundtrack and sound identity](AUDIO_SOUND_PASS.md); for adding, replacing or regenerating a file, see [Audio authoring](AUDIO_AUTHORING.md).

## Technical acceptance, optional listening and device boundaries

The [source sound library](../tools/audio/index.html) exposes all **150 registered assets** without accessing campaign saves. The 65 newly authored tracks and all 18 original Crown references can be auditioned by exact ID, with mixed scene previews for boss/TRUE and action layers. The earlier standalone bootstrap defect [#647](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/647), partial offline-service-worker problem [#699](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/699), and source-only candidate status are superseded by the actual [Chromium/whole-library/offline release test #41242212837](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41242212837) and [successful Pages publication #41242493774](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41242493774). This is the live music, not a candidate preview.

**The original dev.248 soundtrack integration is technically closed.** The owner began a limited Millhaven listening session on 31 October and reported the title/mixing issues now tracked in #751. Individual composition Keep/Revise verdicts and a verified repaired-device listening pass remain open; neither is silently granted. The owner's iPhone/Chromebook installed-cache behavior, sustained real-device resource use, physical-speaker balance and subjective fatigue remain unverified and can be reviewed later without reopening this completed technical integration. If a concrete defect is subsequently observed, track its exact scene, cue ID and device. The independent [environmental sound redesign #727](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/727) was **not** included in the earlier soundtrack PR #740, but was subsequently integrated separately through merged PR #744. Its recordings are untouched by #751.

## Technical owners and reference documents

| What you need | Source |
| --- | --- |
| Live cue inventory, credits and event/scene mapping | [Audio manifest](../assets/audio/manifest.json) |

| Composer recipes and artistic rationale | [Recording sources](AUDIO_AUTHORING.md), [soundtrack design](AUDIO_SOUND_PASS.md) |

| Rendering, importing, registration and release steps | [Audio authoring](AUDIO_AUTHORING.md) |
| Environmental cue selection | [Environment reference](AUDIO_ENVIRONMENT.md), [`audio-environment.js`](../src/prototype/audio-environment.js) |
| Combat music selection and stem intensity | [`audio-production.js`](../src/prototype/audio-production.js) |
| Runtime, recorded transport and mix | [`audio.js`](../src/prototype/audio.js), [`audio-runtime.js`](../src/prototype/audio-runtime.js), [`audio-recordings.js`](../src/prototype/audio-recordings.js), [`audio-mixer.js`](../src/prototype/audio-mixer.js) |
| Build, release and device evidence | [Development state](DEVELOPMENT_STATE.md) |

**Historical specification:** The earlier [v0.8.89 recorded playback and audition document](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/3765ed3bbbf67385561ba47b46887eda6ccf3e7c/docs/AUDIO_PLAYBACK.md) preserves the old API details, original empty-library phase and then-planned soundtrack pilot. It is **not** the current sound-production status.

## Published 65-track soundtrack / deferred artistic audition (31 October 2026)

**Verified release:** [PR #740](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/pull/740) merged on [main@63b432e](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/commit/63b432e02e81f1087c66f0f161a180d368e46e65). [Main workflow #41242493774](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41242493774) passed both focused checks and Pages deployment of dev.248. All 65 authored replacements now occupy their exact established IDs; 18 untouched Crown originals and the entire 18 ambience / 30 effect recording library were retained. The creator has **deferred** musical listening; creative approval and installed-device confirmation have not been claimed.

**Evidence:** [Release-candidate Chromium QA #41241778216](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41241778216) passed the 65 exact audio files, real title/menu/Continue transitions, normal/TRUE pairs, warning ducking and Finale, all 131 cached audio recordings and offline reload, and separate sound-library Chromium desktop/phone emulation. It does not certify hearing, device-native Safari/PWA behavior or artistic acceptance. A tested no-WebAudio fallback allows Continue to remain synchronous when sound cannot be initialized; after that correction, general-focused native game/save/menu regressions passed, and [exact-head general focused QA #41242217799](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41242217799), [PWA update #41242217802](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41242217802) and [soundtrack QA #41242212837](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41242212837) all **passed** before merging.

See the [historical playback record](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/blob/e05cab4559ec88e397f0411a9e2ddf481f01093a/docs/AUDIO_PLAYBACK.md) for the pre-release holds, #727 technical trials, original Millhaven placement and #751/#753 title recovery. These checkpoints preserve earlier evidence. Later recording approvals apply only to the selected versions.

## 14 December 2026 — comparative acceptance and release decision (#928)

Owner requested a bounded, agile conclusion rather than further exhaustive testing. [No-deployment audit #49452696181](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49452696181) (test-only branch head `140a1417`, source baseline `1d2b4d61`) passed all three jobs: 103 decoded assets, 85 source scenarios/170 profile rows, 62 browser scenarios per profile/124 total. Each row compares 100/50/35/25% music. Foundry measured music-over-bed desktop 22.37/17.95/14.90/11.93 dB; emulated phone 24.63/20.25/17.24/14.22 dB. At 35%, warning-to-music margins in Foundry +2.62/+4.33 dB desktop/phone, TRUE Dark Lord +2.55/+3.33 dB. All sampled output peaks below digital clipping; isolated persistence, live signals, ducking passed. These are short-window graph samples, not physical-device hearing, exact psychoacoustic masking, or earned campaign certification.

Residual balance review: phone side-highlands-signal 22.10 dB and supply-highlands 21.82 dB at 35%; the 20 dB review flag is not a validated perceptual threshold. Defer local bed refinement and native listening, do not alter global ambience, mobile mix, assets or 25% alternative now. Approved 35% is a material improvement and sufficient for this development release; no known material functional blocker from comparative tests. The audio catalog/production/environment/mixer/manifest baseline blobs were verified unchanged on dev.298. Reuse the successful audit; do not rerun the expansive matrix absent audio-path changes.

**Final release receipt (15 December 2026):** PR #928 merged at `ece55b0b4a3dedb091068231fa0e50178e3bdf43`. Exact dev.302 PR [focused #49510616772](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49510616772), [owner defaults/title #49510616781](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49510616781) and [PWA #49510616793](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49510616793) succeeded. [exact-main focused validation and Pages #49513807820](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/49513807820) passed focused validation, reproducible offline build and Pages deployment. This closes the default-mix release workstream on the owner's accepted evidence. Do not resume the old exhaustive matrix, 25% alternative, global gain changes or phone-profile redesign without a new scoped decision or demonstrated defect. Residual phone Highlands measurements and actual-device listening remain unverified perceptual acceptance, not a failed release gate.
