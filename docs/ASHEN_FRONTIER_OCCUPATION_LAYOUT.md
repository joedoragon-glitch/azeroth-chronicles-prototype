**Regional composition.** Frontier composition checks the Burned Hamlet household props against final roads and footpaths after Emberwatch streets are placed. It keeps the original 60-unit road clearance where a safe plot exists. Completed scenes keep their saved coordinates. The historical minor anchor predates the current service placement.

> **Reference boundary — 19 October 2026:** Design/ownership rules below remain reference material where consistent with current source and later director decisions. Version numbers, asset counts, historical verification and next-stage instructions describe their own checkpoints. Development is paused; use [current state](DEVELOPMENT_STATE.md) and [the documentation index](DOCUMENTATION_INDEX.md) before any new work.

## Current draft #1068 · Frontier revision 13

This section supersedes earlier placement notes for the northeastern forts, Cinder Hold, the overlook and civilian dragon transport. The earlier compound image was a rendering study. Revision 13 implements the layout in the world generator, renderer and save migration.

The Ashen Warlord commands one walled base. The north bridge leads to the checkpoint gate at (1620, 750). The second gate at (2975, 1810) faces the pond road. The south curtain sits 40 units farther inland than the study so save restoration preserves every section. The game treats the perimeter as one defended area with the existing ranged rules. The orc camp, drill yard, command post, sheltered eggs and military launch equipment occupy its interior. The overlook, cache and night stalker spawn move north together.

The south bridge serves civilian travel at (2010, 2240) without requiring passage through the garrison. The carrier uses rust and olive colors, a harness and panniers. A large water tank serves the landing. The military hatchery keeps its own water supply. The through road bends between the two ponds before joining the Bastion approach.

The save decoder retains revision 12. A conflicting saved actor or building on the new wall line, or an incompatible previous road alignment, preserves the earlier perimeter on that save. The civilian stop still moves. Verify both travel directions, checkpoint discovery, Lyss's cage, blocked curtains, both open gates, night spawns and compact reload. Physical-device and earned campaign acceptance remain open.

### Inspection and quest continuity

The Cinder Warlord checks wagons at the repair yard, incoming supplies outside the north gate, the southern crossing and the workshop. He inspects the roads for the Ashen Warlord, who commands the garrison inside. Routine rounds stay outside the walls. Active combat retains its existing pursuit rules. The convoy inside the checkpoint is the receiving end of this route. Inspection stops do not add quest requirements or a new supply economy.

An Army Needs Supplies still credits the convoy, northern bridge and checkpoint in any order. A Different Kind of Flight uses the civilian landing, including previously accepted quests. The journal and both language versions point to the southern crossing. The shrine, hamlet, Lyss, Eren and Abyss Bastion retain their progression roles. The interior review under #1060 remains open.

### Siege direction from Joel · proposed gameplay

A defended stronghold should resist entry. Start with the two Frontier gates closed. Let the hero and companions target a gate with attacks and applicable skills while the garrison fires back. Give each gate its own visible HP bar. A breach opens that entrance to the party. The aim is a short assault using existing combat, with no separate siege mode required.

The current gates are open. Before enabling damage, settle durability, repair and persistence rules. Check companion targeting, projectiles, pathfinding after a breach, retreat, saves on either side, access to Lyss and campaign progression. Preserve the civilian transport route. Wider adoption at other fortresses remains undecided.

## Historical work log

# Ashen Frontier occupation/recovery layout pass

This pass keeps Ashen Frontier fully procedural and turns its existing ingredients into a clearer occupied-frontier identity. It introduces no sprites, no new rewards, no combat rebalance and no progression changes.

## Current lore-ground reconciliation — 30 October 2026, draft PR #698

The Frontier is a recovering occupied province, not uniformly scorched. Its current
`data.js` and `rules.frontierRecoveryScenes` explicitly place pioneer grasses,
young trees, poppies, repaired gardens and cool soil among charred ruins. The older
T004 uniform ash raster is therefore retired from active registration, preserving
its original and approval record as rollback history. The draft renderer adds
one restrained west-to-east cool-soil transition, feathered local moss-earth washes, fine mixed ash/sediment grain, and sparse rooted growth in those named
locations, with damage and military infrastructure still visible. The original
ravine, pools, roads, existing props and gameplay/collision geometry are untouched.

**Native engineering art review, 31 October 2026:** Six real-game Canvas views at 150% zoom (Emberwatch, Burned Hamlet, western regrowth, northern ravine, checkpoint and night Bastion) were compared before/after on the same engine/world. The area transitions, subdued regrowth, road readability and preserved scarred areas were examined; an excessively smooth first pass was corrected by procedural ash/soil grain. The current PR's exact-head [12 focused checks and offline build](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41175895963) and [browser PWA update checks](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41175895959) passed on the pre-cleanup candidate. This is **not** owner-device acceptance or measured FPS; the final test-harness cleanup requires revalidation before merge.
Before release, inspect actual 150% day/night scenes and run the focused material,
rendering and reproducible offline checks. No broad terrain recoloring or green
meadow replacement is authorized by this focused reconstruction.

## Regional identity

Ashen Frontier is no longer treated as only a burned battlefield on the road to Dark Crown. The region now reads as land that was devastated first and then consolidated because stable roads, specialist labor, garrison rest points and reliable supply flow are more useful to the regime than permanent chaos.

The scars remain visible. Burned ground, ruined structures, charred vegetation and the ravine still communicate the earlier destruction. New procedural dressing is deliberately crude and functional rather than elegant reconstruction.

## Civilian recovery

### Emberwatch

Emberwatch remains the main surviving settlement. Its new livelihood layer mixes market activity, food preparation, supplies, fuel, carts and repair work with watch infrastructure. The visual message is a settlement that still functions, but under occupation control.

### Burned Hamlet

**Frontier revision 5, December 27.** Burned Hamlet now serves the southwest convoy crossroads. The doorway at (528, 2762) joins the patched houses and grain silo. Recovery and defeat return use the road at (425, 2760). The eastern approach remains contested by four orcs. Earlier district names on the recovery props describe their authoring history. They do not locate the active refuge.

The convoy watchpost is retired. The river watchpost at (1060, 1090) has a stone guardroom and a timber lookout in the nearby workshops’ palette. It stays decorative and leaves the Cinder Warlord, his guards and the road accessible. Revision 13 moves the civilian rider to (2010, 2240). Both returns from Dark Crown land at (2105, 2265). The incoming Ironroot caravan, Greenwood and the Marches ferry retain their positions.

Older v5 exports expand against the original ordered props and roads. The final layout updates the town placement used on NPC refresh and the saved minor refuge without teleporting the hero. Keep the original generation coordinates separate from the active port used for map guidance and discovery. See `tests/frontier-hamlet.test.cjs`.

## Occupation corridor

The Frontier road network now has its own version and reaches five dedicated functional spurs:

1. convoy service and supply handling;
2. northern ravine roadworks;
3. Cinder Warlord inspection/administrative ground;
4. checkpoint logistics supporting the Ashen Warlord;
5. the controlled approach to Abyss Bastion.

Burned Hamlet uses the existing southwest road. The roost spur extends north from its old endpoint. The field-boss checkpoint and Abyss Bastion routes remain intact. The Ruined Shrine, convoy and Orc bivouac are also connected into the practical road network instead of reading as isolated map decorations.

## Hierarchy

The Ashen Warlord remains the regional military governor and field boss. His checkpoint now has a visibly separate support/logistics sphere.

Cinder Warlord remains the roaming middle-management captain. The new inspection-yard and road-administration dressing reinforces his existing patrol/discipline role without changing his combat mechanics.

Abyss Dragon is the Dark Lord’s purple dragon and personal flying mount. The guarded Bastion approach provisions his air-superiority project: population growth, rider preparation and facilities under construction. Purple royal flight standards and saddle/harness equipment identify that purpose. This 8 October decision supersedes the earlier generic support/containment interpretation; see `ABYSS_AIR_SUPERIORITY_CANON.md`.

## Ordinary monster life

The pass preserves the existing Orc road fort, Raider drill redoubt and night Stalker cinder hold. These remain ordinary-monster centers of power with sleeping, cooking, training, storage, guarding and personal-use props. The Ruined Shrine interior also remains an Orc barracks conversion.

## Practical safeguards

- All new Frontier district props are procedural.
- New occupation/recovery props are decorative rather than new collision walls.
- Existing bosses, enemies, rewards, resources, quests and rescues are preserved.
- Frontier roads receive a save-safe version bump; existing saves regenerate only the road/layout presentation layer.
- Regression coverage checks route reachability, district identity, settlement history, Bastion/checkpoint separation, multiple monster strongholds and the night Stalker hold.

## Phase 1 environmental composition review — 31 October 2026 (draft #732, evidence only)

**Owner's quality standard:** Evaluate the existing region from the perspectives of a game designer, photographer and person who could actually walk and live here. Judge material/geographical credibility, purposeful work and shelter, framing/depth/focal hierarchy, the rhythm between occupied and open areas, and the integrity of ordinary life alongside destruction. More props or effects are not necessarily better. **The owner reserves comprehensive road-network design for a separately guided discussion:** do not connect roads or broadly relocate established scenery simply to satisfy a connectivity count. Only assess a specific physical obstruction if it becomes evident in actual gameplay.

**Actual performed review:** The Phase 1 test in `tests/environment-phase1-regions.test.cjs` captures 30 source-native Canvas reference views at the game's 150% gameplay zoom across all five regions. The original [focused run #41227900417](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/actions/runs/41227900417) successfully produced and retained the 30 PNG views/checksums. Ashen Frontier subjects include Emberwatch, Burned Hamlet, the scarred crossing, the western recovering woodland, occupied checkpoint and Bastion approach. These are camera samples in isolated game Campaigns, **not** measured continuous human walk-throughs, full Pixi images or physical-device approval.

**Visual disposition:** The present Frontier convincingly distinguishes repaired domestic and supply spaces from scorched military infrastructure and recovering soil. The western recovery shot at (920,2120) shows repeated silhouettes of burned trunks with small new growth. Two bounded art experiments were considered in draft #732, and neither was accepted:
- The first attempted to vary the procedural `dead-tree` shape; the **entire 30-view before/after image set remained pixel-identical**, so it was removed as not demonstrating a real scenic improvement.
- The second attempted to vary only the small new-growth overlay on retained raster trunks, leaving approved base sprites unchanged; the **30-view before/after image set again remained pixel-identical**. Its new overlay-focused unit test also failed a required shape assertion. It too was **reverted, with its temporary test removed**. Do not call either candidate implemented or visually approved merely because its intermediate branch commits exist.

**Important cross-renderer discovery, not silently waived:** Source shows that Canvas's `frontierTreeShoots` layer for retained burned-tree rasters is still explicitly marked **not ported to Pixi** in `tools/webgl-pilot/native-sprite-adapter.js`, while PixiJS is now the default renderer. That is an existing, specific renderer-fidelity debt, not evidence that the Frontier's whole region looks different or that the current screenshot's tree family uses that raster route. It was transferred to the **existing #478 renderer parity work** in [the source-grounded follow-up](https://github.com/joedoragon-glitch/azeroth-chronicles-prototype/issues/478#issuecomment-6547365348) for a depth-correct, performance-bounded solution before Phase 4 atmosphere acceptance. Phase 1 must not ship a change visible only in backup Canvas, replace approved original artwork or silently add per-tree GPU textures.

**Phase 1 current result:** Design and native scene review are complete with **no accepted runtime or environment-art change**: world geometry, roads, props, tree sprites, encounters, saves and soundtrack remain as on source main. The results justify protecting the current region identity rather than running a speculative recoloring/roadside clutter campaign. Later owner-device and human traversal/artistic acceptance, and direct Pixi/Canvas source-image parity, remain separately unverified. Any future aesthetic improvement must be supported by an actual pixel delta in the intended active renderer, compositionally reviewed at gameplay scale, and retested without harming what is already successful.

## Outdoor recovery study · December 28, 2026 · #1060

Review baseline is dev.394 (8a0ecb1d). The owner chose Chattanooga and its surrounding Tennessee valley during occupation and early Reconstruction as the primary reference. Adapt the relationship between wooded slopes, repaired crossings, domestic work and military provisioning to this world. Keep the Verdun reference for old battlegrounds and the separate volcanic succession reference for cool ash. The regime, its coercion and Veyrith's project belong to the game. No new historical or geographical claim about the Bastion interior follows from the reference.

This first visual pass uses Greenwood's connected land cover, the Marches' regional plant silhouettes and Ironroot's distinction between working buildings and homes. The existing 3,400-unit map accommodates the changes. Timber porches, chimneys and siding distinguish repaired homes from ruins. Town houses have dormers, hamlet houses have braced gables, workshops have open bays and refuges have a raised roof lantern. Selected windows use the existing light system. Keep the current outdoor night gradient. Retain the former recovery patches as vegetation and add a soil wash at the active southwest crossroads. Burned trunks and logs survive among younger trees. The east stays comparatively exposed.

Compare a fresh Normal Paladin, constant random source 0.73, direct Frontier entry, paused with companions hidden at 960 × 540 and 1.25×. Use clock 150 and 470 at Emberwatch (650,410), its refuge (350,700), Burned Hamlet (425,2760), western woodland (770,2210), supply road (2150,2800) and Bastion approach (2900,2860). The review camera places the hero at the sample, without testing movement. Check roof labels, light placement and terrain continuity. Existing roads, collision, site anchors, saved records, encounters and interior architecture stay unchanged.

### Northwest owner markup · draft #1068, second pass

This pass supersedes the first study's placement freeze. The L-shaped streets remain. Household plots and the market use the existing town blocks, with a straighter southeast connection. The tribute moves to Cinder Hold at (1880,2140). The supply convoy and escort move together to the eastern road. Two independent patrols and the detached pair also cross the river. Twelve soldiers change home positions, with no roster increase. The inspection captain still visits town. If existing player construction blocks a station, its formation retains its previous post.

Frontier scenery reference 6 decodes prior v5 layouts at their own revision before relocation. Preserve all IDs, tribute balances and respawn clocks. Revision 6 is a regional map revision only. Check occupied posts, convoy discovery, collection and reload alongside tests/frontier-recovery-art.test.cjs and tests/frontier-hamlet.test.cjs.

Use Chattanooga valley oak and hickory silhouettes with occasional redcedar, river birch and willow near the channel, low brush, grasses and the retained memorial poppies. Burn scars alternate with shoots, charcoal and fallen wood. Homes are roughly one fifth larger with porch and gable variants, closed chimney caps and the earlier roof colors. Outdoor household gardens reuse the Millhaven crop painter. Preserve dedicated field and interior treatments. Review the new arrangement at daytime and night before owner acceptance.

### Northeast owner markup · draft #1068, third pass

Blue 1 concerns the Raider drill redoubt. The east wall moves from x=3200 to x=3300, with four 50-unit infill posts. The gate stays centered at (3075,800). If a saved player, companion, soldier or building occupies the expansion line, preserve the original closed ring and gate instead. Blue 2 concerns the Warlord checkpoint. End the rendered masonry at the piers and towers, clear the growth between the two stone corners and stand the nearest sentry back from the entrance. Both passages and the prisoner remain in place.

The tent, kitchen and inspection table belonged to separate camp and road layouts. Separate the inspection station from the redoubt repair supplies. The former riverbank fountain was solid scenery with no healing action. Its circular obstacle and water supply now sit together at (2660,300) as a pumped cistern for the roost. The apron uses existing flight equipment, a warming station and a nest. No new dragon actors, travel destinations or Bastion interior edits. Keep the poppies and soften plant shadows in the shared ground presentation.

Frontier map revision 7 preserves the earlier layout references for v5 delta decoding. Check tests/frontier-roost.test.cjs for occupied expansion, transport and rescue access and tests/regional-fort-art.test.cjs for the gate and wall chain. Owner review and real GPU/device acceptance are pending.

### Southwest markup · draft #1068, fourth pass

This interpretation of the numbered image awaits owner review. Keep the Burned Hamlet refuge, loading apron and grain-store footprint. A lower timber granary replaces the painted cylinder and English label. Complete the porch edges and remove detached shadow ovals under buildings, flags and laundry. Move the repair materials to the hamlet and stack spare stakes for transport. Clear the Ruined Shrine entrance and separate the southern inspection tent, stove and standard.

At Cinder Hold, end the wall art at its gate piers and tower faces. Retain the physical perimeter, night residents, tribute and overlook. Remove the loose skull and move the exterior embers into the yard. Frontier scenery revision 8 retains the prior references for older v5 saves. Check the revision 7 round trip, gate, poppies and site access in tests/frontier-hamlet.test.cjs.

### Southern quadrants · draft #1068, fifth pass

The southwest building is interpreted as the Ruined Shrine, pending owner review. Extend the hamlet road to its entrance at (425,3210), 450 units from the existing defeat return. Keep the refuge, encounter roster and flight requirements unchanged. Revision 9 preserves the old shrine site when saved construction obstructs the new entrance or exit. The hamlet test resumes a revision 8 save inside the shrine, checks the 12 enemies and returns through the exit at (470,3245).

Remove the duplicate tan checkpoint flags, hanging chain, stray barricades, redundant fire and outdoor bone piles. Keep the poppies visible and group the enlarged flight harness and anchor by the landing area. Suppress the extra watchpost ground shadow. Canvas day and night captures are available for review. Physical iPad acceptance remains open.

### Connected tree habitats · draft #1068, sixth pass

Keep the approved southwest river terrace. Extend recovering ground through the western woodland and along the supply road, with smaller surviving verges beside the roost and flight yard. The strip between the stone forts joins the two southeast rain pools. Each pool uses its own footprint for soil cover and irregular shoreline grasses. Retain the exposed ravine, scorched yards, deadwood and poppies.

This changes procedural terrain only. The existing trees, collision shapes, encounters, saves and lights keep their positions and behavior. The ground and recovery art checks cover the pond margins, dry controls and living trees on the test map. All four quadrants were reviewed in Canvas by day and night. Owner device review remains open.

### Emberwatch fields and river · draft #1068, seventh pass

The [Tipton Place reference](https://www.nps.gov/places/tipton-place.htm) informs the porch proportions. The porch has its own shallow roof beneath the raised eaves. Both end posts clear the window openings. The smaller guardroom lookout stays decorative. The existing rest stop with the roof lantern remains near the caravan at (200,720).

The terrain layer draws the fields, short rails, watering trough, soil grains and poppy drifts. Both renderers skip the corresponding loose details and keep the original poppy IDs. Keep the two wells and leave the roads open. Western redcedars, younger hardwoods and resprouting snags share the existing tree positions. Revision 10 relocates loose tools, carts and bank dressing. Older saved references retain their own layout through revision 9.

The deep river still uses the original blocking geometry. The new shallow edges are walkable. Both decks span the wider banks. An experimental widening of the blocked area changed roads and enemy placement during world generation and was discarded. The hamlet regression covers revision 9 restoration and both crossings. Day and night northwest renders are Canvas reviews. Device acceptance is pending.

### Burned Hamlet and Ruined Shrine · draft #1068, southwest follow-up

The red-roofed cottage loses its cross-braced gable. The green markup identified the Ruined Shrine. Its broken stone entrance, ring emblem, steps and tended offering basin suggest the preserved ritual furnishings inside the orc barracks. The entrance still leads to the same 12 enemies and Scornfang papers. The Paladin and other dungeon entrances are unchanged.

The overlapping repair brace and foundation are retired from the outdoor drawing. The [Cable Mill corn crib at Cades Cove](https://irma.nps.gov/DataStore/FileSource/Get/2196011?filename=GRSM_Cable_Mill_20130628.PDF) informs the raised log store on piers with its pitched shingle roof. Short rows fit behind the cottages and larger plots follow the cart apron. Revision 11 moves only loose yard details, including both clotheslines. Revision 10 remains available to decode the preceding draft.

A variable band of soil and grass follows both shores. The western shelf widens downstream of the southern bridge. Its pebbles and lighter water mark walkable shallows. The deep collision line, road crossings and Cinder Hold remain unchanged. Revision 13 below implements the subsequent compound study.

### Frontier roads · draft #1068, southeast follow-up

Revision 12 assigns 84-unit carriage roads and 54-unit service lanes by endpoint pair in either direction. Reordering the saved roads no longer changes their width. Keep the carriage road continuous from Emberwatch across both bridge decks, through the Warlord checkpoint and to the Abyss Bastion approach. Cinder Hold has a separate court entrance off the southern junction. Both forts retain their walls and gates. The pond camp, inspection post, drill yards and flight yard have their own branches.

The Frontier street audit checks 30 connected routes and zero blocked segments. The hamlet test covers width continuity, revision 11 migration and compact save restoration. A saved building in the realigned corridor keeps the previous network together so a partial reroute cannot strand a branch. The historical street fixture stays unchanged.

The wider road and lantern suites still expect a blocked Dark Crown road and three legacy Greenwood lanterns. The preceding draft also has zero of each. These checks remain open outside Frontier.
