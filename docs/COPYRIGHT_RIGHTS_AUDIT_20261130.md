# Copyright and rights audit — 30 November 2026

Owner decision: Joel Pagola Mendoza; first publication 2026, United States; retain public repository, free personal play and link sharing; reserve eligible owned rights. Authorized audit, implementation and PR preparation only. No main merge, Pages/PWA publication, forum posting or rename authorized.

## Evidence at main `01124e960829fb13fb4b3fb3417bcf0297433329`

- Current recursive tracked tree (6,441 entries, not truncated) has no root LICENSE, LICENSE.md, LICENSE.txt, COPYING or COPYRIGHT.md. Main-reachable history queries for these five filenames returned empty. Copyright/license searches and matching commit history yielded audio provenance rather than a project-wide license. No matching open copyright-titled PR found. This is scoped to named paths, search results and main; not every historical branch, fork, renamed file, forum post or prior grant.
- AGENTS.md identifies the creator and AI-assisted sessions as confirmed active collaboration; this is not proof of title to every historical contribution. No transfer or release is inferred. BRAND_IDENTITY.md documents the independent title and legacy slug; trademark clearance is separate.
- scripts/vendor-pixi.cjs pins PixiJS 8.22.0 (SHA-256 06d9ef9823e743518793083c296d801e752db128cb1f519fbabe37e1259567ea). Exact tagged upstream MIT license retrieved from https://raw.githubusercontent.com/pixijs/pixijs/v8.22.0/LICENSE. No tracked vendor license file or publication copy step found. Include exact text and both notices in the future site package. CDN bytes could not be retrieved in this session, so embedded/transitive bundle notices remain unverified.
- package-lock.json: 48 non-root entries (MIT 16; Apache-2.0 16; LGPL-3.0-or-later 10; Apache-2.0 AND LGPL-3.0-or-later AND MIT 1; Apache-2.0 AND LGPL-3.0-or-later 3; ISC 1; 0BSD 1). scripts/site-assets.cjs and scripts/build.cjs define published inventory, not node_modules. No new redistribution of development tools.
- assets/audio/manifest.json: 148 entries, 84 music, 34 ambience, 30 effects. 97 explicitly marked CC0-1.0 (65 sample-based scores, 18 original scores, 14 procedural ambience); 20 environmental CC0/public-domain or source-recording declarations; 30 project-owned effects, one project-owned composition. Preserve manifest unchanged; do not retract prior CC0 or infer new dedication of complete mixes from source-only labels. Existing evidence: tools/audio/phase3-samples/README.md, tools/audio/phase3-sample-bank.json, docs/AUDIO_ENVIRONMENT.md, docs/AUDIO_AUTHORING.md, issues #709/#727/#673 and merged #711/#744/#740. Recorded source provenance and hashes are documented; individual upstream pages and recordings not independently reauthenticated in this audit.
- Visual records: assets/sprites/README.md, docs/SPRITE_ORIGINAL_MASTER_EXPORT_POLICY.md, docs/TERRAIN_TEXTURE_PIPELINE.md, docs/BRAND_IDENTITY.md. Procedural canon, generator originals, approval hashes and exports establish technical provenance, not human authorship or legal clearance. No tracked font binaries or minified JS files in tree; generated vendor is separate. Image-by-image external rights checks and complete historical branch review remain unverified.
- GitHub permissions and existing grants preserved. Guidance: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository ; CC0 https://creativecommons.org/publicdomain/zero/1.0/ .

## Acceptance gates

Root copyright/third-party notices, English/Spanish guides and brand policy, bilingual Help & Credits, and future site package notices. No new gameplay rules, save changes, asset bytes, audio catalog or renderer behavior. Runtime changes require a coherent versioned build, focused CI, EN/ES credits assertions and package notice checks. Exact pinned vendor transitive licenses and any uncertain external/historical rights remain unverified. Review remaining gaps and exact-head CI before merging. No physical-device or public-build acceptance asserted.

## Forum publication draft (not posted)

**Aviso de derechos de autor — So I Became the Dark Lord’s Problem (SIBDLP)**

Copyright © 2026 Joel Pagola Mendoza. Todos los derechos reservados respecto del contenido original protegido de mi titularidad, sin perjuicio de las licencias y permisos existentes.

SIBDLP es un videojuego independiente, publicado por primera vez en 2026 desde los Estados Unidos de América. Su contenido original susceptible de protección está amparado por la legislación estadounidense sobre derechos de autor (Título 17 del Código de los Estados Unidos) y las leyes y tratados internacionales aplicables, incluido el Convenio de Berna.

El juego es gratuito para disfrute personal. Se permite compartir sus enlaces oficiales. El acceso público al juego y al repositorio no concede una licencia general de código abierto ni convierte el juego en una obra de dominio público. La reproducción, redistribución, publicación de versiones derivadas y explotación comercial del contenido protegido requieren autorización, salvo los permisos existentes y las excepciones legales aplicables. Se respetan las licencias de terceros y las declaraciones CC0 aplicables.

Enlaces actuales, sujetos a verificación antes de publicar o tras el cambio de nombre:

- https://joedoragon-glitch.github.io/azeroth-chronicles-prototype/
- https://joedoragon-glitch.github.io/azeroth-chronicles-prototype/phone.html
- https://github.com/joedoragon-glitch/azeroth-chronicles-prototype

## Reconciliation and targeted verification — 30 November 2026

Initial PR head `0ad57e3780508f8d385a42b47faa7eead9b0a5f4`: focused/build #46416912789, menu UX #46416912924, PWA #46416912797 and Pixi #46416912801 all succeeded. Main advanced through docs-only #919 to `4956574be47bea51d5fb54c310d8ceb1bc7990a4`; retain its corrections and the published dev.291 receipt. Exact new head requires fresh checks. Dedicated no-deploy audit will inspect the hash-verified vendor bytes, source map dependency inventory, upstream lock and package license texts. Do not confuse previous CI with new-head evidence.

### External audio provenance recheck

Opened pinned upstream LICENSE files for tiny-orchestra (60f3d59d4a797e0b0815c8dbd23aaa3cd723eb6f) and Meta Piano/nylon guitar (251c0be57d5d1b3242b91f53e0cde62ab1cb42d9); all three explicitly CC0 1.0. Inspected the seven environmental study ledgers (environment-regional-studies, curated-pilots, 727 outdoor/dungeon/side/treasury studies and outdoor expansion). The ten distinct recorded source evidence pages agree with the recorded rights declarations: OpenGameArt Blacksmith's Hammer (VishwaJai, CC0); Park ambiences (Thimras, CC0) and Mechanical Sounds (BMacZero, CC0) verified via indexed first-party page excerpts because direct access was blocked; Wikimedia Commons Creaky wooden swivel chair (chocoholic, PD), Book paper pages assorted (stephan, PD), Howling wind (CC0), Wood and cutlery (thore, PD), Swale (CC0), Leaves falling from the trees during autumn in the forest (CC0), Creaky wooden casket (stephan, PD). Individual binary re-download not performed in this session; earlier pinned hashes and CI evidence remain the identity records. No conflicting rights declaration identified. The remaining historical human authorship/chain-of-title questions are outside a blanket clearance claim and explicitly excluded by the scoped copyright statement.

### Exact vendor discovery

[Targeted audit #46419361675](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/46419361675) verified the pinned bundle SHA-256 and identified six actual source-map dependencies: @pixi/colord, earcut, eventemitter3, ismobilejs, parse-svg-path, tiny-lru. Embedded legal comment identified tiny-lru 11.4.7 BSD-3-Clause. Audit stopped because the published @pixi/colord 2.9.6 tarball lacks a license file despite MIT metadata. Corrected the audit to retrieve the exact upstream fork license at the npm release gitHead; a fresh run is needed. No change to the bundle or runtime.

### Vendor notice remediation — successful exact-bundle audit

[Run #46419780831](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/46419780831) passed at `adcc46c3bfce8bd15ff8b711853115afdf51a16b`. SHA-256 matches the existing pinned distribution; source-map paths resolve exact root lock entries; all six npm archive integrities match tagged upstream lock values. Full notices: @pixi/colord 2.9.6 MIT (upstream release gitHead 5344fbf77b736f81cd33c21050021bc09bc9dd1d; missing from npm archive), earcut 3.0.2 ISC, eventemitter3 5.0.1 MIT (not unrelated nested 4.0.7), ismobilejs 1.1.1 MIT, parse-svg-path 0.2.0 MIT, tiny-lru 11.4.7 BSD-3-Clause. All exact texts incorporated into THIRD_PARTY_NOTICES.md; code bytes unchanged. Verification now asserts that the distributed notices contain every audited license text. This resolves the known bundled-dependency notice omission; no blanket legal clearance is claimed. The remaining inherent ownership gaps (unknown historical grants or unverified human creative contribution) are not treated as positive ownership claims or revocations. Existing documented rights remain intact.

Reconciled-head WebKit menu test #46419361547 had a timeout waiting for Ranger sprite preview during Spanish character selection (line 202), not a failure in the copyright screen; English and Chromium passed. No gameplay/test timeout weakening; assess fresh exact-head runs before merge. Earlier passing and failed evidence retained.

### Focused test ownership correction

Final-notice head `f6b6cfdc3b7c29e0281c8b56ebccb213e9d87bd6` passed the [exact-bundle notice comparison #46419953503](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/46419953503). [Focused run #46419953451](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/46419953451) had zero failed test/syntax checks but correctly failed closed because the new audit script lacked a focused regression owner. Added a narrow offline unit test for source-map path/lock resolution and fail-closed exact-license comparison, and mapped it explicitly. Dedicated network audit remains separate. No coverage guard disabled, no runtime/gameplay changes. Final new-head checks required.
