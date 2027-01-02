/* Optional, read-only Archive reference. Figures come from live rules and Campaign queries. */
(function (root) {
  'use strict';
  // Archive prose belongs to the Keeper; shared encounter briefs are not dialogue.
  // Keeper history: verbatim EN manuscript passages; ES is paired in Narration.approved.
  const cragTechniques = [
    ["Hostile Takeover charges for 125% damage. A hit applies Weaken for 4s and gives Crag 25% movement Haste for 3s. Block the charge to stop him.", "Adquisición hostil carga e inflige un 125% de daño. Si acierta, aplica Debilitar durante 4s y otorga a Crag un 25% de Celeridad durante 3s. Bloquea la carga para detenerlo."],
    ["Margin Call marks 5 circles for 100% damage. Wither cuts healing by 30% for 5s. Each target hit shields Crag for 3% of his maximum HP, up to 15% for 6s.", "Llamada de margen marca 5 círculos e inflige un 100% de daño. Marchitamiento reduce la curación un 30% durante 5s. Por cada objetivo alcanzado, Crag obtiene un escudo del 3% de sus PV máximos, hasta un 15% durante 6s."],
    ["Bad Deal hits all around Crag for 100% damage, inflicts Dizzy for 3s and pushes you back up to 100 units. Every 50 units blocked by solid terrain add one basic attack of damage.", "Mal negocio inflige un 100% de daño a todos a su alrededor, provoca Mareo durante 3s y te empuja hasta 100 unidades. Cada 50 unidades que impida el terreno sólido añaden el daño de un ataque básico."],
    ["At 55% HP, Hostile Liquidation speeds Crag up. Emergency Liquidation grants a separate 10s shield worth 3% of his maximum HP per surviving guard, up to 15%. Compulsory Overtime sends those guards into battle with 6s of Haste. Later arrivals grant no extra shielding.", "Al llegar al 55% de PV, Liquidación hostil acelera a Crag. Liquidación de emergencia le da un escudo independiente de 10s que absorbe un 3% de sus PV máximos por guardia vivo, hasta un 15%. Horas extra obligatorias envía a esos guardias al combate con 6s de Celeridad. Los refuerzos posteriores no aumentan el escudo."],
  ];
  const keeperHistories = {
    thorn:
      "Thornfang trained as a Crown wilderness scout in professional canine handling, recall, scent work and pack welfare. He patrols the approaches to the Dark Lord's winter estate. Mira has accompanied these patrols as a paid instructor, though her service came without the freedom to leave. When a fight breaks off, he leads his pack toward the den. His tracks remain visible along the woodland paths.",
    crypt:
      'The Lifebinder and I traveled with the Dark Lord long before these garrisons. His work combines mortuary science and thanatology with the conservation and reuse of buildings. His skeletons endure and remain aware; they are not living people restored to life. I refuse to confuse the two, particularly when I record their names and allegiances. The Lifebinder’s bindings sustain work on the still-unfinished winter estate; Borin was compelled to contribute to its construction.',
    mire: "My maps show the Marches' principal waterways. Mirejaw knows bends and shallow channels they do not. His mud slows pursuers and helps his wounds close. Reedport and Fisher Camp still fish outside his territory; not every boat answers to him.",
    archive:
      'I belonged to the Dark Lord’s traveling company before I settled in the Archive. These days I keep records, sit on the council and fish when my duties allow. I drowned long ago; that is how I came by my name. The flooding of these shelves is a later calamity, and its cause remains unknown to me. Neri knows what can be done to preserve the damaged books.',
    ridge:
      'Ridge Tyrant can produce a figure for almost anything he argues: wages, repaired roads, minted crowns, caravans delivered. His title is Master of Coin; in practice, he directs the Crown’s economy and finances. Paying the specialists pressed into service was his proposal. They receive wages even when they cannot refuse the assignment. His contracted archers protect payrolls and mineral shipments, sometimes far beyond Ironroot. I keep copies of his accounts. One advantage of figures is that you can check them.',
    mine: "I knew Garun the Firstborn as our Ogre Bastion. During one expedition he held a collapsing mountain gate long enough to save the company. Garun has designed roads, bridges and fortresses, but perhaps his most remarkable work was himself. He designed his own stone body, fitted around a luminous heartstone, with golden eyes, an angular shell and a separate diamond core. All his own work. He would still rather inspect a bridge than endure another council meeting about construction.\nAt Colossus Mine, Ogre wardens and Crown riders on armored direwolves guard the site; the riders' bunks and their mounts' kennels share the working quarters. Ridge Tyrant, his captain and the crews manage the Mine’s accounts, wages and daily production. Garun is well paid, though the Mine has expenses he must meet. He spends spare crowns on little machines, strange ornaments and architectural experiments. I confess I enjoy seeing what he brings back.\nThe Mine’s records show fair payment for Dara’s repairs and unusual commissions, alongside the limited movement she could negotiate and Garun’s power to deny her departure while captive. Garun trusts the Dark Lord and is comfortable here; the Mine is his workshop and refuge as much as his post. Should the throne stand empty, the roads, strongholds and labor under his control could make him powerful. I suspect he would try to keep people safe by directing their movement. Whether they would welcome such protection is another matter.",
    warlord:
      'The Ashen Warlord commands the Orc warbands occupying the Frontier. Reports arriving here describe repaired crossings, supplied checkpoints and caravans reaching Emberwatch again. His patrols inspect the roads, collect Crown taxes and enforce military orders in occupied settlements. Work is paid; specialists recruited by force cannot simply walk away from their posts. Cinder Warlord inspects those routes for him. The approaches to Abyss Bastion’s unfinished air works remain guarded. Trade has resumed under military supervision.',
    abyss:
      'I remember Veyrith carrying the Dark Lord during our travels: a purple dragon, proud, disciplined and loyal. I see no reason to think the years have made him less so. He defends the proposed royal air force fiercely, convinced that control of the sky can secure the peace below. The hatchery, harness stations and launch platform at Abyss Bastion are being prepared for that purpose. The platform is unfinished, and there is no completed fleet yet.',
    citadel:
      'Veyra guarded the coastal roads before joining our company. She trained Goblins, Ogres, Humans and other irregular troops to drill together, maintain their equipment and take pride in their uniforms. Even as marshal, she still trains Crown soldiers herself. She still practices cosmetology; in her view, something useful should also look right. Garun shares her interest in design. I have heard their conversations on workmanship and proportion at length. She is loyal to the Dark Lord and wary of politics. Yet if his throne stood empty, her officers and disciplined garrisons could put the provinces under her command. I doubt she would enjoy governing them; a military administration might nevertheless be the result.',
    cindermaw:
      'The Dark Lord appointed Cindermaw because he could organize Ash beasts and administer territory. Crownwatch, Ash Refuge, the Crown Foundry, roads and supply lines fall under his ministry. These services provide food and shelter and employ paid workers. Some specialists serve by conscription, not choice. Cindermaw co-manages the Treasury with Dreadmaw, who guards its Inner Vault. The Treasury accounts record Vera’s wages as Master Smith and the restrictions imposed on her while captive. Those wages did not give her permission to leave.',
    darklord:
      'I traveled with the Dark Lord through victories that some towns celebrated and others mourned. There came a day when the last command from outside never received a successor. He made his own decisions then. Rival peoples began trading under his peace, and Crown roads now link more of the realm. Those roads also carry soldiers, tax revenues and specialists pressed into paid service.\nHe says, ‘Freedom has a price.’ I wrote that down. The accounts record wages for posts whose occupants cannot freely refuse the assignment.',
  };
  const keeperOffices = {
    'supply-crown':
      "Cindermaw's devoted disciple administers crops, livestock, meat, dairy, poultry, fisheries and their distribution across all five Crown provinces. He co-manages the whole Treasury with the Interior ministry and guards its Inner Vault. Ridge Tyrant oversees coin and accounts. I keep the records. The Lantern Wraiths have grown fond of Dreadmaw, and he returns their affection.",
    'vale-mason': "I met the Lifebinder’s pupil by the merchant wagon. I asked him how many emeralds he had in that crate. He looked offended. “Malachite,” he said. “Do you have any idea what that would have cost?” I made the mistake of asking him how much the malachite had cost.",
    'supply-vale':
      "Scornfang is Thornfang's Goblin disciple and Greenwood's Superintendent of Reclamation. He oversees decommissioning, remediation, salvage and relocation for the estate works. His authority belongs to that local office. The materials he recovers find their way into the estate's construction accounts. His Treasury is his reclamation office and private household, with receiving, cataloguing, equipment and guarded stores.",
    'supply-highlands':
      "Crag Tyrant is a horned humanoid mountain tyrant like his mentor, Ridge Tyrant. He guards the Treasury household, paid accounts, coin stores and its three separate caches. Crown riders on armored direwolves form his household security, with bunks, wolf bedding and saddle racks in their shared quarters. Wild Highland wolves keep their own dens. Crag regards steady wages and guarded shipments as sufficient reason for strict control. He answers to the Master of Coin; the mint and the province's government lie beyond his household duties.",
    'frontier-overseer':
      "Cinder Warlord inspects the Frontier on the Ashen Warlord's behalf. He visits roads, work details and occupied settlements, enforcing orders while markets and repair crews continue their work. His Mandatory Overtime can press up to seven nearby workers into a fight. Without workers present, there is no one for him to order forward.",
  };
  const keeperProvinces = {
    vale: 'My Greenwood records begin with Millhaven, Gardener Hamlet and the working mill, among farms and woodland roads. At the Forest Crypt, the Lifebinder—one of my old companions—oversees the Dark Lord’s unfinished winter residence. He works with skeletons who endure and remain aware, although they are not alive again. Every skeleton retains an identity; some still use their former names and loyalties.',
    highlands:
      "The Dark Lord seized Ironroot's silver-bearing and copper-bearing mountains long ago. Quarry Outpost retains its old name, though its workings now sort the ore sent to Stonecross. Silver and copper move separately under guard; the mint strikes crowns with the Dark Lord's portrait, and the Master of Coin records the wages and shipments. I compare incoming ore with the mint's output. Some residents welcome the reliable work. Others resent Crown ownership. Away from the roads, wolves hunt while Ogre households cook, work stone and gather at their hearths.",
    frontier:
      'Reports from the Ashen Frontier describe red poppies on disturbed earth and pale-trunk saplings rising among cooled ash and old blast scars. Gardens are returning beside damaged walls; the ravine and old battle sites remain scarred. Emberwatch and Burned Hamlet rebuild under the Warlord’s rule. The repaired crossings carry food and trade, while inspections and taxes remain enforced. Specialists pressed into Crown service receive wages, but cannot refuse their appointments. The Ruined Shrine barracks, the forts, the night Stalkers’ hold and the guarded route to Abyss Bastion remain parts of that occupation.',
    crown:
      "Crownwatch maintains homes, guarded transport and roads. The Citadel, Cindermaw's ministry and the barracks enforce Crown authority. Near the lava channels, heat exchangers and insulated flues carry volcanic warmth to glass and ceramic kilns, drying rooms, public baths and rooms used in winter. The Crown Foundry and the fortress roads employ paid crews. At the Crystal Deposit, workers extract valuable crystals and prepare them for shipment. These are all part of the Crown's functioning economy. The records also list taxes and wages paid to specialists conscripted into posts they cannot refuse.",
  };
  // Shared short definitions feed the optional quick reference; the third field
  // is expanded only by the Keeper's existing "Show me the figures" path.
  function slowDuration(seconds) {
    return Math.round(seconds * 100) / 100;
  }
  function petReference(game, family, slot, R) {
    return game.petSkillSummary(family, slot, true);
  }
  const enemyHealingText =
    'Wound a ranged healer and it may spend its next heal on itself. It can treat one target within 400 units every 7s. In combat, it looks for ordinary monsters below 60% HP and leaders below 70%. It checks healing Ringleaders first, then bosses, captains, other Ringleaders and ordinary troops. Over 5 seconds, ordinary monsters and Ringleaders recover 75% of the HP they were missing when treatment began. Captains recover half their missing HP. Bosses recover 5% of maximum HP, adjusted for the healer’s strength. Ranged Ringleaders also heal wounded allies and themselves within 400 units for 10% of each recipient’s maximum HP over 5 seconds, every 8s. A boss at 90% HP can already trigger this group heal. Hybrids keep their own recovery. Captains and bosses have separate abilities.';
  function conditionTopics(R) {
    const percent = (value) => Math.round(value * 10000) / 100,
      charge = R.chargedSkills;
    return [
      [
        'Skill Block',
        'A skill can reach its target and still be blocked. Blocking reduces damage by 75% and prevents effects from that hit. A block stops a straight attack or charge at the blocker. In a cone or circle, it protects only the blocker. Critical skill hits cannot be blocked.',
        'Hostile enemies block ordinary eligible skills: ' +
          percent(R.skillBlock.enemySingle) + '% against one target, or ' +
          percent(R.skillBlock.enemyArea) + '% per target in an area attack.\n' +
          'Against Ranger hero skills, enemy Skill Block is ' +
          percent(R.skillBlock.rangerSingle) + '% for one target and ' +
          percent(R.skillBlock.rangerArea) + '% per area target. Rogue Bard performances cannot be blocked (0%).\n' +
          'At night, hostile enemies gain +' + percent(R.skillBlock.nightEnemyBonus) +
          ' percentage points: ordinary skills become ' +
          percent(Math.min(1, R.skillBlock.enemySingle + R.skillBlock.nightEnemyBonus)) + '% / ' +
          percent(Math.min(1, R.skillBlock.enemyArea + R.skillBlock.nightEnemyBonus)) +
          '%; Ranger hero skills become ' +
          percent(Math.min(1, R.skillBlock.rangerSingle + R.skillBlock.nightEnemyBonus)) + '% / ' +
          percent(Math.min(1, R.skillBlock.rangerArea + R.skillBlock.nightEnemyBonus)) +
          '%. Lawfully Charmed monsters and boss pets gain that same night bonus (to ' +
          percent(Math.min(1, R.skillBlock.companionSingle + R.skillBlock.nightEnemyBonus)) + '% / ' +
          percent(Math.min(1, R.skillBlock.companionArea + R.skillBlock.nightEnemyBonus)) +
          '%). Soldiers and Archers do not.\n' +
          'Active lawful Soldiers, Archers, pets and Charmed companions block eligible hostile skills at ' +
          percent(R.skillBlock.companionSingle) + '% single-target and ' +
          percent(R.skillBlock.companionArea) +
          '% area per defender, including enemy Rogue maneuvers. The hero has no general Skill Block.\n' +
          'Skill Block excludes basics, combo finishers and critical hits. The Paladin separately blocks noncritical melee and ranged basic attacks at 20% at level 1, gaining 1 percentage point per level. A block prevents 75% of damage and linked effects. A block stops a straight attack or charge at the blocker. In a cone or circle, it protects only the blocker. A block reduces that impact’s damage by 75% and prevents its linked effects. Blocking Arcane Chain or Chainstorm redirects the remaining reachable hits to the blocker without another block roll. Casting still spends its cooldown even if all targets block.\n' +
          'Obstructed aim, misses, physical dodges, armor, wards and immunity are different from Skill Block.',
      ],
      [
        'Monsters after dark',
        'At night, wild monsters have more health, strike harder and fight faster. Legally Charmed monsters and unlocked boss pets keep that natural strength after recruitment, even while resting. The bonuses fade at dawn; ordinary Soldiers, Archers and heroes do not inherit them.',
        'Nighttime monster health and attack damage grow with qualifying boss victories.\n' +
          'Combat movement and ordinary attack speed begin at +' +
          percent(R.balance.nightTempo.baseBonus) + '%, rise by ' +
          percent(R.balance.nightTempo.perVictoryBonus) +
          ' percentage points per victory and cap at +' +
          percent(R.balance.nightTempo.maxBonus) + '%.\n' +
          'Against eligible skills, monster Skill Block gains +' +
          percent(R.skillBlock.nightEnemyBonus) +
          ' percentage points. Active Charmed monsters and boss pets block single-target enemy skills at ' +
          percent(Math.min(1, R.skillBlock.companionSingle + R.skillBlock.nightEnemyBonus)) +
          '% and area skills at ' +
          percent(Math.min(1, R.skillBlock.companionArea + R.skillBlock.nightEnemyBonus)) +
          '% per defender.\n' +
          'Basic automatic attacks and combo finishers are not Skill Block candidates; critical skill hits bypass it. Resting monsters keep boosted statistics but cannot block attacks until active. Ordinary troops never gain monster-night power.',
      ],
      [
        'Fortified enemies and covering fire',
        'Enemies sheltered inside a defended fort take ' +
          percent(1 - R.balance.fortifications.incomingMultiplier) +
          '% less damage. Ranged garrisons gain ' +
          percent(R.balance.fortifications.rangeMultiplier - 1) +
          '% reach and fire over their own walls. The shield beside an enemy’s health bar marks fort protection; leaving the defended area ends it.',
        'Enemy ranged shots can arc over low fences, carts, supplies, logs and interior screens. Tall obstacles, cliffs, room boundaries and unrelated fort walls remain solid. Fort protection applies to ordinary troops, officers and bosses inside the area; explicit piercing attacks bypass it. Aiming warnings and dodgeable flight remain. Hero and companion shots still use their normal obstruction rules.',
      ],
      [
        "Slow",
        "You move more slowly and deal 10% less damage per stack. Your cooldowns run normally.",
        "There is no stack limit. At ten stacks you deal no ordinary damage, but you can still heal, defend and inflict conditions. Critical attacks ignore the damage penalty. Each hit keeps the longer remaining duration.",
      ],
      [
        "Dizzy",
        "You move more slowly. Attacks and skills take longer to recover. Watch the maneuver. Crosswind causes Dizzy and Reedbank Mudscreen causes Slow, even for a Ringleader.",
        "The first stack reduces recovery speed to 65% for your party and 85% for enemies. Each hit adds 0.25s to the listed base duration. Each new stack adds 35% of that duration to recovering party actions and 15% to enemy actions. The added time remains after Dizzy ends. At four stacks on your party or six on enemies, further hits only refresh duration. Calls for help and summons ignore Dizzy.",
      ],
      [
        "Critical actions and control",
        "A critical skill or basic attack can be ready at its usual time despite Dizzy. During Concussion, cooldowns pause. You can still use a critical action if it is already ready.",
        "Use the skill as usual or leave it queued. Charged skills still need preparation. Silence blocks skills, but you can still use basic attacks. A critical cannot restore an interrupted action. Enemies follow the same rules. A critical enemy skill can also extend a condition, push you farther or drain more health.",
      ],
      [
        'Silence',
        'Silence prevents new specials and heals. Movement and ordinary attacks remain available. A maneuver lasts for its listed duration. In Silence Field, the Mage and companions recover 0.75s after release.',
        'The Mage’s Silence Field stays where cast for ' +
          R.heroTactics.mage.silence.duration +
          '–' +
          (Math.round((R.heroTactics.mage.silence.duration + 7 * R.heroTactics.mage.silence.durationStep) * 100) / 100) +
          ' seconds by rank. The Mage and companions share the first 0.75 seconds of Silence after release. Silence blocks new specials and heals. Companion charges pause and resume with their remaining preparation time. The warnings remain visible: enemy specials already being prepared wait rather than disappearing; projectiles, hazards, healing pulses and committed movement continue. It neither adds Slow nor freezes cooldown recovery. Leaving the field or its expiry ends Silence; damage immunity does not erase the field.',
      ],
      [
        'Interrupted charges',
        'HP damage can cancel an unfinished charged skill; brief retry recovery replaces its full cooldown.',
        'Companions and ordinary hero techniques prepare for ' +
          charge.holdSeconds +
          ' seconds; powerful hero skills can take longer, as shown in the Skill Journal. HP actually lost during preparation adds up: interruption needs at least ' +
          percent(charge.interrupt.hpFraction) +
          '% of maximum HP, with a minimum of ' +
          charge.interrupt.minimumHp +
          ' HP. Immunity and zero HP loss contribute nothing; lethal damage cancels an unreleased action. A failed preparation spends no full skill cooldown and has ' +
          charge.interrupt.recoverySeconds +
          ' seconds of charged retry recovery. Damage after completed preparation cannot retroactively interrupt it. The Mage’s Spell Interrupt cancels one currently prepared enemy special, including warned healing, but not basic attacks or Rogue maneuvers. Later queued attacks remain intact.',
      ],
      [
        'Weaken and Fracture',
        'Weaken reduces outgoing damage and healing; Fracture increases damage taken.',
        'Weaken reduces outgoing damage and healing by 10% per active stack, up to seven; stacks expire independently and excess applications do not refresh them. Mage Fracture is vulnerability, not Slow or Silence: the active percentages from Fracture, Rupture and Cataclysm add together, helping hero and companion hits. Each technique refreshes only its own duration, and expires independently. Charged Cataclysm gives a stronger but shorter burst window than the longer Skill 4 vulnerability.',
      ],
      [
        'Wither',
        'Wither reduces healing received. Fading Grasp and Ash Snare cause Wither without dealing damage.',
        'Damaging applications each deal their own damage over time. Healing reduction adds up to a maximum of 100%.',
      ],
      [
        'Concussion',
        'During Concussion, cooldowns pause. You can still use a critical action if it is already ready. Bosses are immune. Waterball protects preparation.',
        'Concussion cannot be reapplied during its effect or for 1.5 seconds after recovery.',
      ],
      [
        'Taunt',
        'Judgment draws ordinary attacks and newly selected offensive specials toward the Paladin when eligible.',
        'Judgment and Grand Judgment redirect new ordinary and eligible offensive special target choices while the Paladin is alive, reachable and visible. Boss taunt lasts 3 seconds for Judgment or 4 for Grand Judgment at every rank. Committed attacks, victim-specific mechanics and fixed patterns keep their native rules; area damage, phases, terrain and arena limits remain.',
      ],
      [
        'Armorbreaker',
        'Armorbreaker pierces one enemy and reduces its armor for the whole company, including pets. Repeated hits refresh the duration. The reduction never stacks.',
        'The split shield marks reduced armor. Captains and bosses lose the same percentage. Call Companion Rally to focus attacks while the shield is split. Shots that already ignore armor gain no extra damage.',
      ],
      [
        'Shadow Step and Companion Rally',
        'Leave a decoy and move faster. Rally speeds up your companions and directs them to your current target.',
        'Shadow Step grants 30% movement for 4–5.75 s and leaves a stationary decoy for 1.5–3.25 s. Enemies targeting you attack it instead. Existing attacks and area damage remain dangerous. Only bosses and captains you hit with a manual attack skill see through it. Basic shots, Resonant Shot, automatic Hawk and allies preserve the deception. Sela teaches Companion Rally separately. It needs living nearby allies with line of sight; with none it spends no cooldown. Rally reaches 350–490 units and grants 15–27% movement and 8–20% basic attack speed for 4–5.4 s. Allies follow your manual or automatic target as it changes. Without one they fight normally. Healing and survival take priority. It does not accelerate special preparation, special/healing cooldowns or grant a dash. Slow still reduces movement and recovery independently.',
      ],
      [
        'Shields, wards and immunity',
        'Shields and wards reduce damage; immunity blocks hits. Paladin protection is not invulnerability.',
        'Armor applies first. Protective music acts next. Each distinct ward then reduces the remaining damage in cast order. Recasting refreshes only that ward. Shield Stance applies last. Stance stops Skill 1 and reduces other outgoing damage to 60%; its cooldown starts when lowered or expired. It shortens new Slow and Dizzy effects and the delay from Dizzy by 35%–70% according to rank, without changing existing effects. Soldier survival guard grants actual immunity while active. Immunity blocks damage and on-hit Slow and Dizzy, but not solid terrain, or the area-based Silence restriction. No class’s Skill 8 grants immunity.',
      ],
      [
        'Dust and displacement',
        'Goblin dust blocks direct targeting; area attacks still work. Knockback can cause Concussion and terrain impact damage.',
        'Dust cover protects the caster from selection and incoming targeted shots, not area damage. A shove obeys terrain collision. Thornfang’s forced scatter briefly overrides movement commands; ordinary knockbacks can cause Concussion: movement and new noncritical attacks stop, unfinished preparation is interrupted, and cooldowns pause. Ongoing treatments continue. Concussion cannot refresh while active and grants 1.5s of protection after recovery. Damaging knockbacks and Implosion add 100% of the caster’s basic attack per 50 units of movement blocked by solid terrain after resistance. A blocked distance of 25 units adds 50%. Shield Reposition, Crosswind and Floodgate Turn use the same rule and deal no direct damage. Only Shield Reposition and Floodgate Turn cause Concussion on impact among these three. Invisible encounter limits and forced scatter cause no impact damage. Shield Stance reduces new displacement, Concussion duration and impact force. Scripted boss controls retain their own rules. Ground warning shapes show the affected area, while their label follows the caster; a warning alone applies no damage or condition.',
      ],
      [
        'Healing in battle',
        'Healing restores living actors; it does not revive fallen companions. Some enemies can heal their allies too.',
        enemyHealingText,
      ],
    ];
  }
  function sections(game, { D, R }) {
    const approvedNarrative = (
      typeof PrototypeNarration !== 'undefined' ? PrototypeNarration : require('./narration.js')
    ).approved;
    const number = (value) => Math.round(value * 100) / 100,
      percent = (value) => number(value * 100),
      mana = R.resourceMode?.manaEnabled !== false,
      allEnemies = Object.values(game.s.zones).flatMap((z) => z.enemies),
      profile = game.talentProfile(),
      support = R.rangerSupport,
      tactics = R.tacticalFoundation,
      burst = tactics.burstCompression,
      shelves = [];
    // Read-only passive reference derived from the combat rule table. This
    // augments existing entries; it creates no new Archive shelf or save key.
    const p = R.snapshotPassives,
      g = R.greenwoodPassives,
      m = R.marchesPassives,
      pc = (x) => percent(x) + '%',
      bossPassives = {
        thorn:
          'Rapid Deployment: Wolves move +' +
          pc(g.rapidDeployment.normal - 1) +
          ' (TRUE +' +
          pc(g.rapidDeployment.true - 1) +
          ').',
        crypt:
          'Structural Consolidation: reduction ' +
          pc(1 - g.structuralConsolidation.normal) +
          ' (TRUE ' +
          pc(1 - g.structuralConsolidation.true) +
          ').',
        mire:
          'Groundwater Recharge: heals ' +
          pc(m.groundwaterRecharge.normal) +
          ' max HP/s on own live mud (TRUE ' +
          pc(m.groundwaterRecharge.true) +
          ').',
        archive:
          'Emergency Stabilization: once below half HP, mitigation ' +
          pc(m.emergencyStabilization.normal.reduction) +
          ' for ' +
          m.emergencyStabilization.normal.duration +
          's (TRUE ' +
          pc(m.emergencyStabilization.true.reduction) +
          ' for ' +
          m.emergencyStabilization.true.duration +
          's).',
        ridge:
          'Contractual Protection: base mitigation ' +
          pc(p.ridge.baseline.normal) +
          ' + ' +
          pc(p.ridge.perArcher.normal) +
          ' per engaged summoned Archer within ' +
          p.ridge.radius +
          ' paces, max ' +
          p.ridge.maxArchers +
          ' (TRUE ' +
          pc(p.ridge.baseline.true) +
          ' + ' +
          pc(p.ridge.perArcher.true) +
          ' each).',
        mine:
          'Self-Assembly: core-closed mitigation ' +
          pc(p.mine.shellReduction.normal) +
          ' (TRUE ' +
          pc(p.mine.shellReduction.true) +
          '); core relock heals ' +
          pc(p.mine.repairFraction.normal) +
          ' max HP (TRUE ' +
          pc(p.mine.repairFraction.true) +
          '), ' +
          p.mine.repairCooldown +
          's cooldown.',
        warlord:
          'Chain of Command: base mitigation ' +
          pc(p.warlord.baseline.normal) +
          ' + ' +
          pc(p.warlord.perOrc.normal) +
          ' per engaged summoned Orc within ' +
          p.warlord.radius +
          ' paces, max ' +
          p.warlord.maxOrcs +
          '; those Orcs deal +' +
          pc(p.warlord.orcDamage.normal) +
          ' (TRUE ' +
          pc(p.warlord.baseline.true) +
          ' + ' +
          pc(p.warlord.perOrc.true) +
          ' per Orc, +' +
          pc(p.warlord.orcDamage.true) +
          ' Orc damage).',
        abyss:
          'Aerial Superiority: base mitigation ' +
          pc(p.abyss.baseline.normal) +
          '; after completed offensive flight ' +
          pc(p.abyss.reduction.normal) +
          ' for ' +
          p.abyss.duration +
          's (TRUE ' +
          pc(p.abyss.baseline.true) +
          ' / ' +
          pc(p.abyss.reduction.true) +
          ').',
        citadel:
          'Regimental Cohesion: base mitigation ' +
          pc(p.citadel.baseline.normal) +
          '; with active guarded Dress Ranks ' +
          pc(p.citadel.reduction.normal) +
          ' (TRUE ' +
          pc(p.citadel.baseline.true) +
          ' / ' +
          pc(p.citadel.reduction.true) +
          ').',
        cindermaw:
          'Emergency Provisioning: below ' +
          pc(p.cindermaw.threshold) +
          ' HP, self-regeneration ' +
          pc(p.cindermaw.soloRegen.normal) +
          ' max HP/s alone or ' +
          pc(p.cindermaw.bossRegen.normal) +
          '/s near Ash beasts, total cap ' +
          pc(p.cindermaw.bossHealCap.normal) +
          ' (TRUE ' +
          pc(p.cindermaw.soloRegen.true) +
          '/' +
          pc(p.cindermaw.bossRegen.true) +
          '/s, cap ' +
          pc(p.cindermaw.bossHealCap.true) +
          '); heals injured nearby Ash beasts.',
        darklord:
          "Veteran's Instinct: " +
          p.darklord.triggerHits +
          ' damaging hits within ' +
          p.darklord.window +
          's grant ' +
          pc(p.darklord.reduction.normal) +
          ' mitigation for ' +
          p.darklord.duration +
          's (TRUE ' +
          pc(p.darklord.reduction.true) +
          '); cooldown ' +
          p.darklord.cooldown +
          's. With living field companions, at least two distinct attackers must contribute.',
      },
      captainPassives = {
        'vale-mason': 'Mohs Hardness. Malachite gives him 4% protection. At 75%, 50% and 25% HP he adds quartz, corundum and diamond, bringing it to 11%, 20% and 30%. He keeps all three even if healed, until the fight resets. Piercing attacks bypass the protection.',
        'supply-vale':
          'Prolonged Exposure: regular Dizzy +' +
          pc(g.prolongedExposure.normal - 1) +
          ', phase +' +
          pc(g.prolongedExposure.phase - 1) +
          '.',
        'supply-march':
          'Strain Hardening: ' +
          pc(m.strainHardening.perHit) +
          ' mitigation per damaging hit, up to ' +
          pc(m.strainHardening.perHit * m.strainHardening.maxStacks) +
          ', refreshed for ' +
          m.strainHardening.duration +
          's.',
        'supply-highlands':
          'Hazard Pay: ' +
          pc(p.captains['supply-highlands'].baseline) +
          ' base protection plus ' +
          pc(p.captains['supply-highlands'].selfReduction) +
          ' with living nearby Treasury guards; guards deal +' +
          pc(p.captains['supply-highlands'].guardDamage) +
          '. Disgorgement gives Crag +1 damage for every 50 crowns you carry when he joins combat. The bonus stays fixed for the fight. You keep your crowns.' +
          '\n' + cragTechniques.map(pair => pair[0]).join('\n'),
        'frontier-overseer':
          'Escalating Enforcement: ' +
          pc(p.captains['frontier-overseer'].perHitReduction) +
          ' mitigation per real hit, max ' +
          pc(
            p.captains['frontier-overseer'].perHitReduction *
              p.captains['frontier-overseer'].maxStacks,
          ) +
          '; full stacks deal +' +
          pc(p.captains['frontier-overseer'].maxStackDamage) +
          '.',
        'supply-crown':
          'Broodward: ' +
          pc(R.roomCaptains['supply-crown'].summon.guardPerSummon) +
          ' protection per living broodling, max ' +
          pc(R.roomCaptains['supply-crown'].summon.guardCap) +
          '.',
      };
    shelves.push({
      title: 'Battle and protection',
      intro: 'Armor, openings and rogue tactics.',
      topics: [
        [
          'Steel, wounds and armor',
          'Armor takes the edge off a blow. Even a well-armored fighter can be wounded; immunity is what stops the hit entirely. Your companions rely on their own armor and any bonuses your training passes to them. Everyone loses up to 20% of maximum HP each second. Amber shows pending damage. Red means a fatal wound. Healing can still save you until the bar empties, even in town.',
          'Before shields and wards: max(3, incoming damage − armor × ' + number(game.armorEffectivenessFor(game.hero)) + '). Your armor: ' +
            number(game.armor()) +
            ', including equipment and reforges. Music, separate wards and Shield Stance then reduce damage in that order; immunity stops the hit.',
        ],
        [
          'Codices of the Unforeseen',
          'Five practical books are hidden in occupied side interiors. Each book you actually study permanently improves your own critical chance by 2 percentage points, or 3 for the Rogue. A critical execution enhances an authentic attack or effect; it never creates a hit that missed. The world has its own separate critical rules.',
          'Hero critical chance: ' + pc(game.criticalPartyChance('hero')) +
            '. Codices studied: ' + game.criticalCodexCount() + '/5.' +
            ' Base chance is 10% for heroes and allies and 20% for enemies.' +
            ' Each volume adds ' + pc(game.criticalCodexRate()) +
            ' to the hero, up to ' + pc(game.criticalCodexRate() * R.criticalCodexBalance.volumes) +
            ' total. Companions inherit a fraction through Shared Training.' +
            '\nLearned volumes: ' +
            (Object.entries(R.criticalCodices)
              .filter(([id]) => game.s.criticalCodices?.[id])
              .map(([, book]) => book.name).join(', ') || 'none yet') + '.',
        ],
        [
          'Why a great volley loses force',
          'Landing every blow at once gives less damage than you might expect. Your company’s blows are counted together against each foe, so another attacker does not bypass the reduction. Save your strongest volley for an exposed opening.',
          'Hits share a rolling ' +
            burst.windowSeconds +
            '-second total for each target. Below the threshold, damage is unchanged. Above it: threshold + tail × ln(1 + (raw damage − threshold) / tail). Each hit deals the increase in that total.\n\n' +
            Object.entries(burst.tiers)
              .map(
                ([tier, p]) =>
                  ({
                    ordinary: 'Ordinary',
                    guardian: 'Guardian',
                    ringleader: 'Ringleader',
                    captain: 'Captain',
                    boss: 'Normal boss',
                    trueBoss: 'TRUE boss',
                  })[tier] +
                  ': threshold ' +
                  percent(p.knee) +
                  '% of maximum HP; tail ' +
                  percent(p.tail) +
                  '%.',
              )
              .join('\n') +
            '\n\nDuring an opening, both figures are multiplied by ' +
            burst.openingMultiplier +
            '.',
        ],
        [
          'Openings and stubborn defenders',
          'The Ash Sentinel’s closed-armor multiplier is 65%; the Stone Colossus’s exposed-core multiplier is 125%. These apply before other passive defenses and burst compression, so they are not final damage percentages. Some captains gain protection from their followers. Clear the warning, then strike during the opening.',
        ],
        [
          'Enemies under pressure',
          'A wounded or outmatched foe may use rogue tactics: withdraw toward allies, slow a pursuer, shove attackers away or rally defenders. Chase blindly and you may gather a larger fight. Ordinary foes still show their marked Rogue warning. Guardians, ringleaders, captains and bosses instead show a moving cast bar: use real cover, or break pursuit if they draw in more enemies. Goblin dust breaks direct targeting, but area attacks can still reach the goblin.',
          'Ordinary creatures, guardians and ringleaders can seek help below ' +
            percent(tactics.woundedThreshold) +
            '% HP. A foe at least ' +
            tactics.heroLevelDisadvantageMinimum +
            ' level below you can react to that disadvantage; otherwise ' +
            tactics.simultaneousPressureSources +
            ' living attackers must focus it. Nearby companions do not count unless they are actually attacking that foe. Enemies ' +
            tactics.outlevelProtection +
            ' or more levels above you do not use rogue tactics.\n\n' +
            'At your level, summoning bosses and captains need at most ' +
            tactics.summonSupportThreshold +
            ' living summoned ally, with the next summoning not yet ready. Thornfang, Ashen Warlord, Dark Lord and Dreadmaw can also act cunningly under that same summon condition.\n\n' +
            'A retreat seeks reachable allies within ' +
            tactics.awarenessRadius +
            ' paces; one ally is enough. Continued pursuit can lead to another local retreat and more allies. Fleeing enemies can use their 1.2-second pursuit burst. Slow or Dizzy halves their speed even during the burst. The foe takes half damage while preparing to withdraw, withdrawing or making a tactical escape; that protection ends when it settles or abandons the retreat.\n\n' +
            'Ringleaders, captains and bosses have distinct basic maneuvers and stronger situational tricks. Watch the cast progress while they move: these are choices, not an automatic pair of attacks. Some commanders rally living troops or refill nearby defeated guard posts; their usual summoned creatures remain separate.',
        ],
      ],
    });
    shelves.push({
      title: 'Conditions and recovery',
      intro: 'Choose an effect; ask for figures when you want the full rule.',
      topics: conditionTopics(R),
    });
    shelves.push({
      title: 'Experience and discipline',
      intro: 'Level gains and training.',
      topics: [
        [
          'Why old enemies teach little',
          'Fighting beneath your level brings less experience and fewer crowns. Ordinary creatures also give less experience than their listed value. If you want to grow, seek a stronger opponent.',
          'Ordinary enemies give ' +
            percent(R.progression.ordinaryXpMultiplier) +
            '% of listed XP. A level advantage of 0 / 1 / 2 / 3 / 4 or more leaves ' +
            R.progression.levelGapRewards.map(percent).join(' / ') +
            '% of XP and crowns. Crowns do not take the ordinary-XP reduction. Both rewards round down.\n\nNext level: ' +
            game.xpRequired() +
            ' XP (' +
            R.balance.growth.xpPerLevel +
            ' × current level).',
        ],
        [
          'The next lesson',
          'Each level gives you a discipline point and more health. Strength, vitality and movement training improve different parts of your fighting ability.' +
            (mana
              ? ' Mana training improves recovery, not the size of your reserves.'
              : ' Cooldown training shortens the wait between skills.'),
          'Per level: 1 discipline point and ' +
            R.balance.growth.hpPerLevel +
            ' maximum HP.\nYour ' +
            game.hero.class +
            ': strength +' +
            profile.power +
            ' power; vitality +' +
            profile.hp +
            ' HP; movement +' +
            profile.speed +
            ' speed per rank. Rank limits: ' +
            R.balance.disciplines.maxRanks.join(' / ') +
            '.' +
            (mana
              ? ''
              : '\nCooldown training: ' +
                percent(R.cooldownBalance.reductionPerTalentRank) +
                '% of the original wait per rank, up to ' +
                percent(
                  R.cooldownBalance.reductionPerTalentRank * R.balance.disciplines.maxRanks[1],
                ) +
                '% reduction.'),
        ],
      ],
    });
    // Optional Keeper reference: one short tap/charge distinction per skill.
    // The Adventure → Hero Skills menu is the primary quick reference.
    const skills = {
      paladin: {
        1: 'You learned to handle your sword before these specialists were freed. Ordinary blows flow automatically; tap Radiant Strike for a focused holy shot that inflicts Concussion on eligible contact, or hold Radiant Cross for two cross-shaped pulses. A block stops only that arm for that pulse. The cross approaches the selected or nearest eligible enemy if needed, and releases in reach; manual movement cancels the approach. With no eligible enemy, it spends no cooldown. Both techniques improve with the same rank but recover independently.',
        2: 'Tap Sundering Strike: hit and weaken one enemy. Charge Holy Cleave: weaken a frontal group.',
        3: 'Tap Shield Stance: guard for 8s; basic attacks stop and other damage drops. Shorten new Slow and Dizzy effects and the delay from Dizzy by 35%–70%; existing effects stay. Tap again to lower. Charge Shield Bash: push nearby enemies.',
        4: 'Tap Judgment: a dodgeable holy shot taunts one foe for 4–7.5s (6s recovery). Charge Grand Judgment: group taunt for 6–13s (10s recovery). Boss taunts are fixed at 3s and 4s respectively. Independent recovery; new eligible boss specials can aim at the Paladin, while committed and fixed mechanics retain their rules.',
        5: 'Tap: holy area damage to 6 enemies. Charge Consecrated Wave: stronger holy damage and weaken up to 8.',
        6: 'Tap Vanguard Rush: approach and strike. Charge Vanguard Impact: rush, then push nearby enemies.',
        7: 'Tap: holy damage to 6 enemies. Charge Oath Strike: stronger holy damage and radial knockback of 150–220 units to up to 8.',
        8: 'Tap Sanctuary Oath: heal self 15%–22% and nearby companions 8%–15% over 3s; ward 20%–30.5%, status resistance 20%–41% for 5–8.5s. Charge Last Bastion: heal self 20%–30.5% and companions 12%–22.5% over 5s; ward 30%–44%, status resistance 30%–58% for 7–12.25s; shorten existing Slow, Dizzy and Concussion once. Separate cooldowns (14s/20s). Both heals continue together even after leaving range. No immunity or cooldown-debt refund.',
      },
      mage: {
        1: 'I see you already know the fundamentals of arcane combat. Your automatic attacks form a three-beat sequence; tap Arcane Beam to focus on one enemy, or hold Wide Arcane Beam to strike foes in a broad line until an obstacle or a block stops it.',
        2:
          'Tap Frost Bolt: damage and slow one foe for ' +
          slowDuration(R.heroTactics.mage.frostBolt.slow) +
          '–' +
          slowDuration(R.heroTactics.mage.frostBolt.slow + 7 * R.heroTactics.mage.frostBolt.slowStep) +
          's. Charge Frost Burst: slow nearby enemies for ' +
          slowDuration(R.chargedSkills.second.mage.slow) +
          '–' +
          slowDuration(R.chargedSkills.second.mage.slow + 7 * R.chargedSkills.second.mage.slowStep) +
          's.',
        3: 'Tap Spell Interrupt: a fast dodgeable bolt cancels one prepared special on contact (not basic attacks or Rogue maneuvers) and temporarily blocks reuse of that boss or captain skill. Charge Silence Field: silence enemies inside. The Mage and companions recover 0.75s after release.',
        4: 'Tap Arcane Fracture: a dodgeable bolt damages and increases incoming damage to one foe. Charge Arcane Rupture: group vulnerability. Both recover independently and stack with Cataclysm.',
        5: 'Tap Implosion: damage up to 6 enemies around the target, then pull them together. Charge Force Wave: push up to 8 enemies away from the Mage. Both can cause Concussion and recover independently.',
        6: 'Tap Earth Surge: dash to the foe and gain 25% Haste on hit. The target and foes in a 90° cone extending 120 units behind it take full damage, interruption and Weaken. Charge Arcane Compression: strike at close range, inflict Wither and reduce healing.',
        7: 'Arcane Chain reaches up to 3 foes. Charge Chainstorm for up to 5. Inside Waterball, Razor Current and Abyssal Torrent inflict Dizzy. Each stack slows recovery and adds time to recovering attacks. At six stacks, further hits only refresh the duration. The two spells recover independently. Each jump seeks the nearest new enemy in clear sight of the previous one. A block reduces that hit’s damage by 75% and stops its effects. The blocker takes the hits meant for other reachable enemies.',
        8: 'Tap Waterball: take 40–61% less damage for 5–8.5s while moving and attacking. Damage and Concussion cannot interrupt preparation. Water jets apply Dizzy per hit, including intercepted hits. Charge Arcane Cataclysm: hit up to 7 foes with brief 25–39% vulnerability.',
      },
      ranger: {
        1: 'A Ranger does not need a rescued instructor for the first lesson: arrows fly automatically in combat. Keep firing at the same target. The second arrow adds one stack of Slow on impact. The third automatic arrow triggers Resonant Shot on contact, dealing 55% of basic damage to other enemies around the impact. Silver Thread binds nearby foes, favoring healers, then leaders, then the closest. Abduction blocks new healing from allies and stops the enemy from receiving or granting leader auras. Recasting requires new targets. Only your approach shortens a thread. Pulling costs your speed boosts. Pulling the Stone Colossus breaks its thread immediately. Other threads snap if the enemy moves toward you by less than 50% of the intended pull distance for 1.5 s straight. The hawk intercepts retreats and strikes enemies who cast a heal. Hold to send it at a chosen foe. A hit can stop a retreat. Manual and anti-healer hits cause Dizzy and Wither for the same duration. Wither halves healing received, including healing already underway. Each launch mode starts its own 5s base cooldown even if blocked. The hawk flies over obstacles both ways and must return before another launch.',
        2: 'Tap Shadow Pin to hold one enemy in place. It can still fight and heal. Silver Thread skips it. Captains and bosses double recovery. Arrow Volley fires automatically with the next basic shot when ready. It leads each foe and shares arrows evenly, starting with your target and then the nearest enemies. Up to three arrows each. Independent cooldown.',
        3: 'Automatically treat one wounded patient over 5 s. Anyone below 30% health takes priority. If you and an ally are both below 30%, you heal first. Each lingering tick restores 5% of the original treatment once per second. Use Party Heal to treat yourself and wounded allies through obstacles over 5 s. Skip anyone already receiving Party Heal. No lingering ticks. If nobody qualifies, the skill stays ready. Each patient can receive one single-target heal and one Party Heal at the same time, in either order. A new treatment can start during lingering ticks without canceling them. Neither skill revives fallen allies.',
        4: 'Sela teaches Companion Rally separately. Tap Rally to focus nearby companions on your target and speed up movement and basic attacks. Hold for 0.35 s to Recall.',
        6: 'Orin teaches Shadow Step and Vaulting Shot. Leave a decoy and move faster, or shoot and leap backward.',
        7: 'Lyss teaches Repelling Shot and Armorbreaker. Push and concuss an enemy or reduce its armor for the whole party.',
        8: 'Each automatic arrow that hits calls nearby allies to take turns attacking the same foe. Echoes of Life shares part of the HP actually restored by Field Treatment, including lingering ticks, with other wounded allies free of primary treatment. Party Heal does not echo. Countermand reserves your hawk. It strikes once, follows the target and reverses leadership bonuses nearby. Each enemy starting a skill takes a hit, even if interrupted. Basic attacks are safe. If the target dies, the hawk favors your selection, then leaders, healers and nearby foes. Interception resumes on return. Independent recovery. Last Breath saves you and each nearby ally once at 1 HP, even when fighting alone. It restores a share of maximum HP over 3 s after any current treatment. You can still take damage.',
      },
      rogue: {
        1: "The Rogue's automatic bell strikes can Charm eligible monsters before damage. Tap Ding and Sting to harm nearby foes and strengthen allied basics; charge Raise a Racket for a wider performance.",
        2: "Lead Feet slows nearby foes while quickening the Rogue and her companions. Can't Dance inflicts Dizzy, reaches farther and strengthens the movement and recovery benefit.",
        3: "Beat Breaker interrupts enemy attacks and protects allied charged preparations. Shut the Band Up expands the interruption and briefly hushes eligible non-boss foes.",
        4: "Sour Note withers enemies while mending the Rogue and nearby allies. Rotten Chorus increases the withering and healing effects; it does not revive fallen companions.",
        5: "Sticky Shuffle creates a golden music field that follows the Rogue, slowing foes and protecting allies inside. Briar Boogie creates a wider violet field whose pulses deal damage and inflict Dizzy. Up to two fields can overlap.",
        6: "Stolen Beat delays hostile skills and accelerates recovery of allied specials. Time Out spreads a stronger delay and recharge effect.",
        7: "Wrong Foot pushes and weakens enemies while improving nearby allied attacks. Panic Party spreads a wider push, Weaken and allied damage benefit.",
        8: "Bad Bell Day damages enemies and boosts allied critical and special attacks. Last Laugh makes the blast stronger and briefly hushes eligible non-boss foes.",
      },
    };
    shelves.push({
      title: 'Your skills',
      intro:
        'Quick effects here; select a skill, then ask for figures. Hero Skills is also in the Adventure menu.',
      topics: game.hero.class === 'ranger' ? R.rangerTraining.lessons.map(({id}) => {
        const ref = typeof PrototypeSkillReference !== 'undefined'
          ? PrototypeSkillReference : require('./skill-reference.js');
        const level = game.skillLevel(id), info = ref.describe(game, id, level || 1);
        const figures = [info.auto, info.tap, info.charge].filter(Boolean).map(form =>
          form.metrics.map(metric => metric.label + ': ' + ref.value(metric)).join(' · '));
        return [info.name, (info.tap || info.charge).effect,
          (level ? 'Level ' + level + '/6' : 'Level 1 (not learned)') + '\n' + figures.join('\n')];
      }) : D.skills.map(([slot, title]) => {
        const rank = game.hero.skills[slot - 1] || 1,
          cooldown = (charged) =>
            game.skillCooldown
              ? game.skillCooldown(slot, charged)
              : R.balance.skills.cooldowns[slot],
          shape = R.chargedSkills.second[game.hero.class] || null,
          milestones = game.tacticMilestones ? game.tacticMilestones(rank) : Math.floor(rank / 2),
          labels = {
            paladin: {
              1: 'Radiant Strike / Radiant Cross',
              2: 'Sundering Strike',
              3: 'Shield Stance / Shield Bash',
              4: 'Judgment',
              5: 'Holy Area / Consecrated Wave',
              6: 'Vanguard Rush',
              7: 'Holy Assault / Oath Strike',
              8: 'Sanctuary Oath / Last Bastion',
            },
            mage: {
              1: 'Arcane Beam / Wide Arcane Beam',
              2: 'Frost Bolt',
              3: 'Spell Interrupt / Silence Field',
              4: 'Arcane Fracture',
              5: 'Implosion / Force Wave',
              6: 'Earth Surge',
              7: 'Arcane Chain / Chainstorm',
              8: 'Waterball / Arcane Cataclysm',
            },
            ranger: {
              1: 'Silver Thread / Hawk Interception',
              2: 'Shadow Pin / Arrow Volley',
              3: 'Field Treatment / Party Heal',
              4: 'Companion Rally',
              6: 'Shadow Step / Vaulting Shot',
              7: 'Repelling Shot / Armorbreaker',
              8: 'The Last Lesson / Countermand',
            },
            rogue: {
              1: "Ding and Sting / Raise a Racket",
              2: "Lead Feet / Can't Dance",
              3: "Beat Breaker / Shut the Band Up",
              4: "Sour Note / Rotten Chorus",
              5: "Sticky Shuffle / Briar Boogie",
              6: "Stolen Beat / Time Out",
              7: "Wrong Foot / Panic Party",
              8: "Bad Bell Day / Last Laugh",
            },
          },
          effects = {
            1: 'Automatic attacks build a same-target three-hit combo and finishing splash. Tap is an immediate focused attack. Charging uses the longer class technique, but Tap returns after its shorter cooldown; using Tap never extends Charged.',
            2: shape
              ? 'Charge this attack to spread it through a ' +
                shape.shape +
                (shape.slow ? ' and slow the foes it hits.' : '.')
              : '',
            ...skills[game.hero.class],
          };
        return [
          'Skill ' + slot + ' · ' + (labels[game.hero.class]?.[slot] || title),
          effects[slot],
          'Your ' +
            game.hero.class +
            ' · Rank ' +
            rank +
            (game.hero.skills[slot - 1] ? '' : ' (not learned)') +
            ': base recovery ' +
            number(cooldown(false)) +
            ' seconds' +
            (mana ? '; cost ' + game.skillManaCost(slot, rank, false) + ' MP' : '') +
            '.' +
            (slot === 1
              ? (() => {
                  const reference =
                    typeof PrototypeSkillReference !== 'undefined'
                      ? PrototypeSkillReference
                      : require('./skill-reference.js');
                  const info = reference.describe(game, slot, rank);
                  const show = (form) =>
                    form.metrics.map((m) => m.label + ': ' + reference.value(m)).join(' · ');
                  return (
                    '\nAutomatic basics: ' +
                    show(info.auto) +
                    '\nTap: ' +
                    show(info.tap) +
                    '\nCharged: ' +
                    show(info.charge) +
                    '\nCombo resets after ' +
                    R.basicAttackCombo.resetSeconds +
                    ' seconds without a compatible target.'
                  );
                })()
              : '') +
            (slot === 2 && shape
              ? '\nCharged ' +
                shape.shape +
                ': ' +
                (shape.range
                  ? 'reach ' + (shape.range + 5 * milestones)
                  : 'radius ' + (shape.radius + (shape.radiusStep || 5) * milestones)) +
                ' paces.' +
                (game.hero.class === 'mage' || game.hero.class === 'ranger'
                  ? ' Tap Slow: ' +
                    slowDuration(
                      game.hero.class === 'mage'
                        ? R.heroTactics.mage.frostBolt.slow + milestones * R.heroTactics.mage.frostBolt.slowStep
                        : R.heroTactics.ranger.pin.slow +
                            milestones * R.heroTactics.ranger.pin.slowStep,
                    ) +
                    ' seconds; charged Slow: ' +
                    slowDuration(
                      game.hero.class === 'mage'
                        ? shape.slow + shape.slowStep * milestones
                        : R.heroTactics.ranger.volley.slow +
                            milestones * R.heroTactics.ranger.volley.slowStep,
                    ) +
                    ' seconds on a fresh hit.'
                  : '')
              : '') +
            (slot >= 2 && slot <= 8
              ? '\nCharged recovery: ' +
                number(cooldown(true)) +
                ' seconds' +
                (mana ? '; cost ' + game.skillManaCost(slot, rank, true) + ' MP, rounded up' : '') +
                '.'
              : ''),
        ];
      }),
    });
    shelves.push({
      title: 'Companions and field bases',
      intro: 'Shared bonuses, Ranger care and TRUE boss pets.',
      topics: [
        [
          'Veteran troop techniques',
          'At Expedition Rank 4, troop training deepens: Soldiers protect themselves after a successful Power Strike; Rangers cover a close retreat with Triple Shot.',
          'Power Strike grants a self-only ' +
            percent(R.companionSkills.veteran.soldierWard) +
            '% ward for ' +
            R.companionSkills.veteran.soldierWardSeconds +
            ' seconds; it works alongside a Paladin ward. Soldier emergency immunity remains 2.5 seconds at half health or less, with 8-second recovery. A Ranger may launch its ready Triple Shot before falling back from an enemy within ' +
            R.companionSkills.veteran.coveringRange +
            ' units. At any range, each arrow that hits applies its own effect for 3 seconds. Armor Break cuts armor by 20%. Weaken cuts damage dealt and healing given by 10%. Wither cuts healing received by 25%.',
        ],
        [
          'TRUE boss pets',
          'Each TRUE boss victory permanently unlocks a miniature companion in Barracks → Company → Boss pet collection. Each pet replaces a normal companion slot; pets do not summon. Little Treasurer alone can gather tribute and join resource expeditions; other pets do not perform labor. Their natural monster-night strength remains after recruitment and fades at dawn.',
          'Recruitment is free, with one individual per boss. Resting and fallen pets remain in your company, retaining their health. Treat or recover them with the normal Barracks services; recruiting the same pet again cannot replace treatment. Pets inherit hero-level health, Companion Vitality and Expedition bonuses like troops. Ranged pets keep their distance when space permits and can attack while repositioning. Attacks need a clear line. Their first skill needs no further lessons. Learning your second hero skill from Mira in Millhaven also unlocks their charged second skill. Charge preparation, interruption, Slow and Silence affect them as they affect other companions. Pets share your company’s field limit.',
        ],
        ...game
          .petCollection()
          .filter((row) => row.state !== 'Locked')
          .map(({ boss, def, state }) => [
            def.name + ' · ' + state,
            'A miniature companion inspired by ' + boss.name + '.',
            def.first.name +
              ': ' +
              petReference(game, boss.id, 1, R) +
              '\n' +
              def.second.name +
              ': ' +
              petReference(game, boss.id, 2, R),
          ]),
        [
          'Shared lessons and equipment',
          'Shared Training passes discipline bonuses and innate stat growth to companions: Paladin health and armor effectiveness, Paladin basic block for melee companions only (base chance plus growth), Mage damage, Ranger speed and special cooldown reduction, and Rogue critical chance. In Succession, fallen classes contribute at the current hero’s level, to companions only. Shared Strength passes other health and damage bonuses, plus armor and reforges. Each lesson passes more as its rank rises.',
          Object.entries(R.expeditionSupportSkills)
            .map(
              ([id, def]) =>
                def.name +
                ': Rank ' +
                game.expeditionSupportRank(id) +
                '/' +
                def.maxRank +
                ' passes ' +
                percent(game.expeditionSupportRank(id) / def.maxRank) +
                '% of those bonuses.',
            )
            .join('\n') +
            '\nCompanion Vitality adds ' +
            percent(R.balance.companions.vitalityPerRank) +
            '% of base companion HP per rank.' +
            '\nEach companion adds 10% inheritance and 2% max HP per Mastery point through point 10, then 5% max HP per point through 18. Each inheritance track stops at 100%. Neri’s training adds to personal HP bonuses, even for future recruits.',
        ],
        [
          'A Ranger’s care',
          'Healers prioritize critical injuries below 30% HP, with the hero first within each urgency tier. Each patient can receive one single-target heal and one Party Heal at once. Lingering ticks allow a new treatment. Fallen allies cannot be revived. Recall brings companions back to your side; Barracks recovery brings back the fallen.' +
            (mana ? ' Rangers can also restore your mana.' : ''),
          'Automatic combat healing: hero below 70% HP, companions below 60%. Heal Rank ' +
            game.rangerSupportRank('health') +
            ': ' +
            support.healAmounts[game.rangerSupportRank('health') - 1] +
            ' HP over ' +
            support.duration +
            ' seconds; recovery ' +
            support.cooldown +
            ' seconds base per healer, reduced by Shared Training. Outside combat or with manual care, any wounded living ally can receive a first Heal.' +
            (mana
              ? '\nMana recovery begins at ' +
                percent(support.manaThreshold) +
                '% MP or less. Rank ' +
                game.rangerSupportRank('mana') +
                ': ' +
                support.manaAmounts[game.rangerSupportRank('mana') - 1] +
                ' MP over ' +
                support.duration +
                ' seconds.'
              : ''),
        ],
      ],
    });
    shelves.push({
      title: 'The Crown and its institutions',
      intro:
        'My records of the ministries, my former companions and the people living under Crown Peace.',
      topics: [
        ['Cindermaw — Interior and Welfare', keeperHistories.cindermaw],
        ['Dreadmaw — Agriculture', keeperOffices['supply-crown']],
        ['Lifebuilder — Merchant wagon', keeperOffices['vale-mason']],
        ['Scornfang — Reclamation', keeperOffices['supply-vale']],
        ['Ridge Tyrant — Master of Coin', keeperHistories.ridge],
        ['Crag Tyrant — Treasury captain', keeperOffices['supply-highlands']],
        ['Ashen Warlord — Frontier governor', keeperHistories.warlord],
        ['Cinder Warlord — Frontier inspector', keeperOffices['frontier-overseer']],
        ['Garun — the old roads', keeperHistories.mine],
        ['Veyrith — the unfinished sky', keeperHistories.abyss],
        ['Veyra — the common drill', keeperHistories.citadel],
        ['Whose peace?', approvedNarrative.K05.en],
        ...(game.s.throneClaimed
          ? [['The last mark — remembered at the throne', approvedNarrative.Throne_Keeper.en]]
          : []),
        [
          'Companions from the Barracks',
          'The Lifebinder and I were recruited from the Barracks too. Our disciplines belonged to different companion classes from the Soldiers and Rangers who enlist there today. You have not yet studied those disciplines.',
        ],
        ['The Lantern Wraiths’ migration', approvedNarrative.K06.en],
      ],
    });
    shelves.push({
      title: 'Adversaries and their attacks',
      intro:
        'My accounts of the great adversaries, their attacks and the creatures you have encountered.',
      topics: [
        [
          'The TRUE adversaries',
          'Field tyrants can return as TRUE after two qualifying defeats; the Dark Lord after one. A dungeon guardian has a one-in-three chance to return early, decided once after its normal defeat. Awakening calls the remaining undefeated dungeon guardians in their late TRUE form. Expect a warband as well as a stronger foe.',
        ],
        ...D.bosses.map((boss) => {
          const observed = allEnemies.filter((e) => e.type === 'boss' && e.family === boss.id),
            plans = R.attacks[boss.id] || [],
            recovery = R.bossRecovery[boss.id],
            restorative = R.enemySupportHealing.bosses[boss.id];
          return [
            boss.name,
            boss.place +
              '. ' +
              (keeperHistories[boss.id] || '') +
              '\n\nPassive — ' +
              bossPassives[boss.id] +
              (restorative
                ? '\n\nSupport — ' + restorative + ': gradual healing of injured living allies.'
                : '') +
              '\n\nAttacks: ' +
              plans
                .map(
                  (a, i) =>
                    (boss.attacks[i]?.split(':')[0] || 'Attack ' + (i + 1)) +
                    (a.species
                      ? ' — calls ' +
                        (boss.id === 'archive' && a.species === 'wraith'
                          ? 'drowned echoes'
                          : {
                              wolf: 'wolves',
                              crownguard: 'Crown soldiers',
                              mireling: 'mirelings',
                              wraith: 'Wraiths',
                              archer: 'archers',
                              ogre: 'Ogre wardens',
                              orc: 'Orc guards',
                              ashbeast: 'Ash beasts',
                              hatchling: 'dragon hatchlings',
                            }[a.species] || 'reinforcements')
                      : a.persistent
                        ? ' — leaves danger on the ground'
                        : (a.slow || a.slowDuration)
                          ? ' — inflicts Dizzy'
                          : ''),
                )
                .join('; ') +
              '.',
            'Normal daytime: Level ' +
              boss.level +
              ' · HP ' +
              boss.hp +
              ' · base damage ' +
              boss.damage +
              '.\n\n' +
              plans
                .map(
                  (a, i) =>
                    (boss.attacks[i]?.split(':')[0] || 'Attack ' + (i + 1)) +
                    ': ' +
                    ({
                      cone: 'frontal arc',
                      circle: 'circular area',
                      line: 'straight lane',
                      summon: 'reinforcements',
                      volley: 'projectile volley',
                      ring: 'expanding ring',
                      canister: 'scattered canisters',
                      formation: 'defensive formation',
                      'pattern-charge': 'linked charge lanes',
                      checkerboard: 'alternating marked ground',
                      sector: 'sweeping arc',
                    }[a.kind] || 'marked area') +
                    '; warning ' +
                    a.warning +
                    's; damage ×' +
                    a.coefficient +
                    (a.manaDrain && !mana && R.vitalitySiphon.bossFamilies.includes(boss.id)
                      ? '; draws back ' +
                        percent(R.vitalitySiphon.healFraction) +
                        '% of HP actually taken'
                      : a.manaDrain && mana
                        ? '; drains ' + percent(a.manaDrain) + '% of the hero’s maximum mana'
                        : '') +
                    '.',
                )
                .join('\n') +
              (boss.id === 'abyss'
                ? '\n\nScramble Order calls up to three dragon hatchlings. They use Talon Strike up close and spit fire from a distance with Strafing Fire. Break Turn covers their retreat. Wingman heals an ally and Hybrid Recovery heals the hatchling. TRUE Veyrith commands four hatchlings and two Ringleaders. Watch for Crosswind and Formation Recovery when the Ringleaders join the fight.'
                : '') +
              ((!mana || boss.id === 'darklord') && recovery
                ? '\n\n' +
                  recovery.name +
                  ': below ' +
                  percent(recovery.threshold || R.bossRecovery.threshold) +
                  '% HP, warning ' +
                  recovery.warning +
                  's; restores ' +
                  percent(recovery.healFraction) +
                  '% of maximum HP, up to missing health' +
                  (boss.id === 'darklord'
                    ? '; once per encounter. A hit from behind interrupts this recovery. Incoming damage multiplier while preparing: ' +
                      percent(recovery.damageMultiplier) +
                      '%.'
                    : '; recovery ' + recovery.cooldown + 's.')
                : '') +
              '\n\nSummon limit: ' +
              game.bossSummonCap({ family: boss.id, form: 'normal' }) +
              ' normal / ' +
              game.bossSummonCap({ family: boss.id, form: 'true' }) +
              ' TRUE.' +
              (observed.length
                ? '\n\nVisited encounters:\n' +
                  observed
                    .map(
                      (e) =>
                        e.form +
                        ' · Level ' +
                        e.level +
                        ' · HP ' +
                        number(e.maxHp) +
                        ' · damage ' +
                        number(e.damage),
                    )
                    .join('\n')
                : '\n\nNo visited encounter yet. These base figures change with night and TRUE form.'),
          ];
        }),
        [
          'Creatures encountered',
          'These figures belong to the creatures in places you have visited. Compare their level, maximum health and damage; guards, ringleaders and ranged creatures can differ.\n\n' +
            Object.entries(game.s.zones)
              .map(([id, z]) => {
                const unique = new Map();
                for (const e of z.enemies.filter(
                  (e) => e.type !== 'boss' && !e.summon && !e.neutral,
                )) {
                  const role =
                      e.roomCaptain || e.captain
                        ? 'captain'
                        : e.guard
                          ? 'guardian'
                          : e.form === 'ringleader'
                            ? 'ringleader'
                            : 'ordinary',
                    key = [
                      e.name,
                      e.species,
                      e.form,
                      role,
                      !!e.ranged,
                      e.level,
                      e.maxHp,
                      e.damage,
                    ].join(':');
                  if (!unique.has(key))
                    unique.set(
                      key,
                      e.name +
                        ' · ' +
                        role +
                        ' · ' +
                        e.form +
                        ' · ' +
                        (e.ranged ? 'ranged' : 'melee') +
                        '\nLevel ' +
                        e.level +
                        ' · HP ' +
                        number(e.maxHp) +
                        ' · damage ' +
                        number(game.enemyAttackDamage(e)) +
                        (role === 'captain' && captainPassives[e.captainProfile]
                          ? '\nPassive — ' + captainPassives[e.captainProfile]
                          : '') +
                        ((e.captain || e.roomCaptain) &&
                        R.enemySupportHealing.captains[e.captainProfile]
                          ? '\nSupport — ' + R.enemySupportHealing.captains[e.captainProfile]
                          : e.ranged && R.enemySupportHealing.species[e.species]
                            ? '\nSupport — ' + R.enemySupportHealing.species[e.species]
                            : ''),
                    );
                }
                const place =
                  D.regions.find((r) => r.id === id)?.name ||
                  D.bosses.find((b) => b.id === id)?.place ||
                  game.supplyRoom?.(id)?.name ||
                  game.sideDungeon?.(id)?.name ||
                  'Visited chamber';
                return unique.size ? place + '\n' + [...unique.values()].join('\n\n') : '';
              })
              .filter(Boolean)
              .join('\n\n'),
        ],
      ],
    });
    shelves.push({
      title: 'The provinces',
      intro: 'My notes on the five provinces.',
      topics: D.regions.map((region) => [
        region.name,
        region.id === 'march'
          ? approvedNarrative.R05.en +
            (game.s.keeperEvidence ? '\n\n' + approvedNarrative.R05_append.en : '')
          : keeperProvinces[region.id],
      ]),
    });
    if (game.s.keeperEvidence)
      shelves.push({
        title: 'The orders among the shelves',
        intro: 'My part in the capture.',
        topics: [['A prisoner for the Archive', approvedNarrative.P05.en]],
      });
    return shelves;
  }

  // A4: interface/reference localization, separate from the FINAL author-approved
  // narrative. Never translate or paraphrase the locked manuscript in this map.
  const spanishReference = Object.freeze({
    "Maximum hostile targets": "Máximo de objetivos hostiles",
    "Station lifetime": "Duración de la zona musical",
    "Your / companion boon": "Duración del refuerzo propio y aliado",
    "Preparation time": "Tiempo de preparación",
    "Concussion duration": "Duración de la Conmoción",
    "Dizzy": "Mareo",
    "Dizzy duration": "Duración del Mareo",
    "Enemy Dizzy": "Mareo del enemigo",
    "Dizzy per pulse": "Mareo por pulso",
    "Enemy Slow": "Ralentización enemiga",
    "Your / companion movement": "Movimiento propio y aliado",
    "Your / companion cooldown recovery": "Recuperación propia y aliada",
    "Enemy station pulse Slow": "Ralentización por pulso musical",
    "Inside Slow and Dizzy resistance": "Resistencia a Ralentización y Mareo dentro de la zona",
    "Inside received damage reduction": "Reducción del daño recibido dentro de la zona",
    "Station pulse damage": "Daño por pulso musical",
    "Maximum active stations": "Máximo de zonas activas",
    "Enemy damage per hit": "Daño por impacto enemigo",
    "Your / companion critical chance": "Probabilidad crítica propia y aliada",
    "Your / companion special damage": "Daño especial propio y aliado",
    "Eligible non-boss hush": "Silencio de enemigos aptos que no sean jefes",
    "Enemy wither budget": "Daño total de marchitamiento enemigo",
    "Wither duration": "Duración del marchitamiento",
    "Enemy healing reduced": "Reducción de la curación enemiga",
    "Your / companion heal budget": "Curación total propia y aliada",
    "Other incoming heals increased": "Aumento de otras curaciones recibidas",
    "Boss or captain skill suppression": "Bloqueo de habilidad de jefe o capitán",
    "Other interrupt recovery": "Recuperación de otras interrupciones",
    "Interrupted enemy cooldown": "Recuperación del enemigo interrumpido",
    "Party silence": "Silencio del grupo",
    "Concussion duration": "Duración de Conmoción",
    "Preparation time": "Tiempo de preparación",
    "Your / companion cast protection": "Protección de la preparación propia y aliada",
    "Enemy push": "Empuje enemigo",
    "Enemy Weaken": "Duración del debilitamiento enemigo",
    "Weaken stacks": "Acumulaciones de Debilitar",
    "Weaken duration": "Duración de Debilitar",
    "Area hit / radial knockback": "Golpe de área / empuje radial",
    "Oath Strike: wider damage and radial knockback": "Golpe del Juramento: daño más amplio y empuje radial",
    "Last Bastion: bigger blast, party healing over 5s, ward and partial cleanse": "Último Bastión: explosión mayor, curación de grupo durante 5 s, barrera y limpieza parcial",
    "Wards resist new Slow, Dizzy, knockback and Concussion. Last Bastion shortens existing Slow, Dizzy and Concussion without refunding debt. No immunity.": "Las barreras resisten nuevos efectos de Ralentización, Mareo, empujes y Conmociones. Último Bastión acorta la Ralentización, el Mareo y la Conmoción sin devolver la deuda de reutilización. Sin inmunidad.",
    "Enemy damage and healing reduced": "Reducción del daño y la curación del enemigo",
    "Your / companion outgoing damage": "Daño infligido propio y aliado",
    "Enemy cooldown debt": "Tiempo añadido a la recuperación enemiga",
    "Your / companion special recovery": "Recuperación especial propia y aliada",
    "Critical boon duration": "Duración del refuerzo crítico",
    "Critical enemy Slow": "Ralentización enemiga crítica",
    "Critical interrupt cooldown": "Recuperación tras interrupción crítica",
    "Critical enemy Hush": "Silencio enemigo crítico",
    "Critical heal budget": "Curación total crítica",
    "Critical damage reduction": "Reducción crítica de daño",
    "Critical cooldown debt": "Tiempo añadido crítico a la recuperación",
    "Critical outgoing damage bonus": "Bonificación crítica al daño infligido",
    "Critical Weaken duration": "Duración del debilitamiento crítico",
    'Skill Block': 'Bloqueo de habilidades',
    'Monsters after dark': 'Monstruos después del anochecer',
    'At night, wild monsters have more health, strike harder and fight faster. Legally Charmed monsters and unlocked boss pets keep that natural strength after recruitment, even while resting. The bonuses fade at dawn; ordinary Soldiers, Archers and heroes do not inherit them.':
      'De noche, los monstruos salvajes tienen más salud, causan más daño y combaten más rápido. Los monstruos encantados legítimamente y las mascotas de jefes conservan esa fuerza natural tras unirse a tu compañía, incluso en reserva. Las bonificaciones desaparecen al amanecer; los soldados, arqueros y héroes no las heredan.',
    'A skill can reach its target and still be blocked. Blocking reduces damage by 75% and prevents effects from that hit. A block stops a straight attack or charge at the blocker. In a cone or circle, it protects only the blocker. Critical skill hits cannot be blocked.':
      'Una habilidad puede alcanzar a su objetivo y aun así ser bloqueada. El bloqueo reduce el daño un 75 % e impide los efectos de ese impacto. Un bloqueo detiene un ataque en línea recta o una embestida. En un cono o círculo, solo protege a quien bloquea. Los impactos críticos de habilidades no se pueden bloquear.',
    'A wounded or outmatched foe may use rogue tactics: withdraw toward allies, slow a pursuer, shove attackers away or rally defenders. Chase blindly and you may gather a larger fight. Ordinary foes still show their marked Rogue warning. Guardians, ringleaders, captains and bosses instead show a moving cast bar: use real cover, or break pursuit if they draw in more enemies. Goblin dust breaks direct targeting, but area attacks can still reach the goblin.':
      'Un enemigo herido o superado puede recurrir a tácticas de retirada: buscar aliados, ralentizar a quien lo persigue, empujar a sus atacantes o reunir defensores. Perseguirlo sin cuidado puede atraer a más enemigos. Los adversarios comunes conservan su aviso marcado de táctica rebelde; guardianes, cabecillas, capitanes y jefes muestran una barra de preparación mientras se mueven. Busca cobertura real o rompe la persecución si llaman refuerzos. El polvo goblin impide fijar un objetivo directamente, pero los ataques de área pueden alcanzarlo.',
    'The Lifebinder and I were recruited from the Barracks too. Our disciplines belonged to different companion classes from the Soldiers and Rangers who enlist there today. You have not yet studied those disciplines.':
      'El Vinculador de Vida y yo también fuimos reclutados en el cuartel. Nuestras disciplinas pertenecían a clases de compañeros distintas de las de los soldados y exploradores que se alistan hoy. Todavía no has estudiado esas disciplinas.',
    'Field tyrants can return as TRUE after two qualifying defeats; the Dark Lord after one. A dungeon guardian has a one-in-three chance to return early, decided once after its normal defeat. Awakening calls the remaining undefeated dungeon guardians in their late TRUE form. Expect a warband as well as a stronger foe.':
      'Los tiranos de campo pueden volver en forma TRUE tras dos derrotas que cumplan los requisitos; el Dark Lord, tras una. Un guardián de mazmorra tiene una probabilidad de una entre tres de regresar antes, decidida una sola vez tras su derrota normal. El Despertar convoca a los guardianes restantes que aún no han sido derrotados en su forma TRUE tardía. Prepárate tanto para una tropa enemiga como para un rival más poderoso.',
    'These figures belong to the creatures in places you have visited. Compare their level, maximum health and damage; guards, ringleaders and ranged creatures can differ.\n\n':
      'Estas cifras corresponden a criaturas de lugares que ya has visitado. Compara su nivel, salud máxima y daño: los guardianes, cabecillas y combatientes a distancia pueden diferir.\n\n',

    'The Keeper’s shelves': 'Los estantes del Guardián',
    "The Rogue's automatic bell strikes can Charm eligible monsters before damage. Tap Ding and Sting to harm nearby foes and strengthen allied basics; charge Raise a Racket for a wider performance.": "Los golpes automáticos del cascabel de la pícara pueden encantar monstruos aptos antes de infligir daño. Ding and Sting daña a enemigos cercanos y fortalece los ataques básicos aliados; Raise a Racket amplía el efecto.",
    "Lead Feet slows nearby foes while quickening the Rogue and her companions. Can't Dance inflicts Dizzy, reaches farther and strengthens the movement and recovery benefit.": "Lead Feet ralentiza a enemigos cercanos y acelera a la pícara y a sus compañeros. Can't Dance causa Mareo, amplía el alcance y mejora el movimiento y la recuperación.",
    "Beat Breaker interrupts enemy attacks and protects allied charged preparations. Shut the Band Up expands the interruption and briefly hushes eligible non-boss foes.": "Beat Breaker interrumpe ataques enemigos y protege las habilidades cargadas del grupo. Shut the Band Up amplía la interrupción y silencia brevemente a enemigos aptos que no sean jefes.",
    "Sour Note withers enemies while mending the Rogue and nearby allies. Rotten Chorus increases the withering and healing effects; it does not revive fallen companions.": "Sour Note debilita a los enemigos mientras cura a la pícara y a sus aliados cercanos. Rotten Chorus aumenta esos efectos, pero no revive a los compañeros caídos.",
    "Sticky Shuffle creates a golden music field that follows the Rogue, slowing foes and protecting allies inside. Briar Boogie creates a wider violet field whose pulses deal damage and inflict Dizzy. Up to two fields can overlap.": "Sticky Shuffle crea una zona musical dorada que sigue a la Pícara, ralentiza a los enemigos y protege a los aliados dentro. Briar Boogie crea una zona violeta más amplia cuyos pulsos dañan y causan Mareo. Se pueden superponer hasta dos zonas.",
    "Stolen Beat delays hostile skills and accelerates recovery of allied specials. Time Out spreads a stronger delay and recharge effect.": "Stolen Beat retrasa las habilidades enemigas y acelera la recuperación de las habilidades especiales aliadas. Time Out amplía y refuerza ambos efectos.",
    "Wrong Foot pushes and weakens enemies while improving nearby allied attacks. Panic Party spreads a wider push, Weaken and allied damage benefit.": "Wrong Foot empuja y debilita a los enemigos, a la vez que mejora los ataques de los aliados cercanos. Panic Party amplía el empujón, el debilitamiento y el refuerzo aliado.",
    "Bad Bell Day damages enemies and boosts allied critical and special attacks. Last Laugh makes the blast stronger and briefly hushes eligible non-boss foes.": "Bad Bell Day daña a los enemigos y refuerza los ataques críticos y especiales aliados. Last Laugh intensifica la explosión y silencia brevemente a enemigos aptos que no sean jefes.",
    "Ding and Sting / Raise a Racket": "Ding and Sting / Raise a Racket",
    "Lead Feet / Can't Dance": "Lead Feet / Can't Dance",
    "Beat Breaker / Shut the Band Up": "Beat Breaker / Shut the Band Up",
    "Sour Note / Rotten Chorus": "Sour Note / Rotten Chorus",
    "Sticky Shuffle / Briar Boogie": "Sticky Shuffle / Briar Boogie",
    "Stolen Beat / Time Out": "Stolen Beat / Time Out",
    "Wrong Foot / Panic Party": "Wrong Foot / Panic Party",
    "Bad Bell Day / Last Laugh": "Bad Bell Day / Last Laugh",
    'Radiant Strike / Radiant Cross': 'Golpe radiante / Cruz radiante',
    'Arcane Beam / Wide Arcane Beam': 'Rayo arcano / Rayo arcano amplio',
    'Hawk Interception': 'Intercepción del halcón',
    'Hold to send the hawk over obstacles. It also intercepts retreats and attacks enemies who cast a heal. Each of the three orders recovers separately. Only manual and anti-healer hits cause Dizzy and Wither. While Dizzy from this hit, the target receives 50% less healing. The hawk must return before flying again.': 'Mantén pulsado para enviar al halcón por encima de los obstáculos. También intercepta retiradas y ataca a quien lance una cura. Cada orden tiene su propia recarga. Solo los ataques manuales y contra sanadores causan Mareo y Marchitamiento. Mientras dure ese Mareo, el objetivo recibe un 50 % menos de curación. El halcón debe regresar antes de volver a salir.',
    'Silver Thread / Hawk Interception': 'Hilo de plata / Intercepción del halcón',
    'Automatic attacks build a same-target three-hit combo and finishing splash. Tap is an immediate focused attack. Charging uses the longer class technique, but Tap returns after its shorter cooldown; using Tap never extends Charged.':
      'Los ataques automáticos forman un combo de tres golpes al mismo objetivo y daño de área final. Tocar ejecuta una técnica inmediata. La versión cargada tiene una recuperación más larga, pero la normal vuelve antes y usarla no retrasa la cargada.',
    'You learned to handle your sword before these specialists were freed. Ordinary blows flow automatically; tap Radiant Strike for a focused holy shot that inflicts Concussion on eligible contact, or hold Radiant Cross for two cross-shaped pulses. A block stops only that arm for that pulse. The cross approaches the selected or nearest eligible enemy if needed, and releases in reach; manual movement cancels the approach. With no eligible enemy, it spends no cooldown. Both techniques improve with the same rank but recover independently.':
      'Aprendiste a manejar la espada antes de rescatar a estos especialistas. Los golpes básicos son automáticos; toca Golpe radiante para un disparo sagrado que inflige Conmoción al impactar a un enemigo elegible, o mantén Cruz radiante para dos pulsos en forma de cruz. Un bloqueo solo detiene ese brazo durante ese pulso. La cruz se acerca al enemigo elegible seleccionado o más cercano si es necesario y se lanza al estar al alcance; el movimiento manual cancela el acercamiento. Sin un enemigo elegible, no consume su recarga. Ambas técnicas mejoran con el mismo rango, pero se recargan de forma independiente.',
    'I see you already know the fundamentals of arcane combat. Your automatic attacks form a three-beat sequence; tap Arcane Beam to focus on one enemy, or hold Wide Arcane Beam to strike foes in a broad line until an obstacle or a block stops it.':
      'Veo que ya conoces los fundamentos del combate arcano. Los ataques automáticos forman una secuencia de tres golpes; toca Rayo arcano para concentrarte en un enemigo o mantén Rayo arcano amplio para alcanzar a los enemigos en una línea ancha hasta que un obstáculo o un bloqueo detenga el rayo.',
    'A Ranger does not need a rescued instructor for the first lesson: arrows fly automatically in combat. Keep firing at the same target. The second arrow adds one stack of Slow on impact. The third automatic arrow triggers Resonant Shot on contact, dealing 55% of basic damage to other enemies around the impact. Silver Thread binds nearby foes, favoring healers, then leaders, then the closest. Abduction blocks new healing from allies and stops the enemy from receiving or granting leader auras. Recasting requires new targets. Only your approach shortens a thread. Pulling costs your speed boosts. Pulling the Stone Colossus breaks its thread immediately. Other threads snap if the enemy moves toward you by less than 50% of the intended pull distance for 1.5 s straight. The hawk intercepts retreats and strikes enemies who cast a heal. Hold to send it at a chosen foe. A hit can stop a retreat. Manual and anti-healer hits cause Dizzy and Wither for the same duration. Wither halves healing received, including healing already underway. Each launch mode starts its own 5s base cooldown even if blocked. The hawk flies over obstacles both ways and must return before another launch.':
      'Un explorador no necesita un instructor rescatado para la primera lección: sus flechas atacan automáticamente en combate. Sigue disparando al mismo objetivo. La segunda flecha aplica una acumulación de Ralentización al impactar. La tercera flecha automática activa Disparo resonante al impactar e inflige un 55% del daño básico a otros enemigos alrededor del impacto. Hilo de plata ata a enemigos cercanos. Secuestro bloquea nuevas curas de aliados e impide recibir u otorgar auras de liderazgo. Para repetir la habilidad necesitas otros objetivos. Prioriza a los sanadores, luego a los líderes y después a los más próximos. Solo tú puedes acortar el hilo al acercarte. Al tirar pierdes los aumentos temporales de velocidad. Tirar del Stone Colossus rompe su hilo al instante. Los demás hilos se rompen si durante 1,5 s seguidos el enemigo avanza hacia ti menos de la mitad de lo que tiras de él. El halcón intercepta retiradas y ataca a quien lance una curación. Mantén para elegir un enemigo. Un impacto puede detener la retirada. Los ataques manuales y contra sanadores causan Mareo y Marchitamiento durante el mismo tiempo. Marchitamiento reduce a la mitad la curación recibida, incluso si ya había comenzado. Cada modo inicia su propia recarga base de 5 s al despegar, incluso si bloquean el ataque. El halcón sobrevuela obstáculos en ambos sentidos y debe regresar antes de salir de nuevo.',
    'Automatic basics: ': 'Ataques básicos automáticos: ',
    'Tap: ': 'Normal: ',
    'Charged: ': 'Cargada: ',
    'Combo resets after ': 'El combo se reinicia tras ',
    ' seconds without a compatible target.': ' segundos sin un objetivo compatible.',
    'Basic attack interval': 'Intervalo del ataque básico',
    "Primary combo damage": "Daño del combo principal",
    "Secondary damage": "Daño secundario",
    "Secondary combo damage": "Daño a cada objetivo secundario por golpe",
    "Reach / normal pulse radius": "Alcance / radio del pulso normal",
    "Third-hit pulse radius": "Radio del pulso del tercer golpe",
    "Critical-only self / ally basic-damage bonus": "Bonificación al daño básico propio y aliado tras un crítico",
    "Critical-only boon duration": "Duración del refuerzo crítico",
    "Area radius": "Radio del área",
    "Maximum enemy hits": "Máximo de impactos enemigos",
    "Your / companion basic-hit bonus": "Bonificación a los golpes básicos del personaje y los compañeros",
    "Your / companion boon duration": "Duración del refuerzo propio y de los compañeros",
    'Combo damage': 'Daño del combo',
    'Arrow impact': 'Impacto de la flecha',
    'Damage per snapped thread': 'Daño por hilo roto',
    'Binding duration when rested': 'Duración sin cansancio',
    'Maximum bound enemies': 'Máximo de enemigos atados',
    'Secondary binding radius': 'Radio de vínculos secundarios',
    'Second arrow Slow duration': 'Duración de Ralentización de la segunda flecha',
    'Resonant Shot radius': 'Radio de Disparo resonante',
    'Third-hit splash': 'Daño de área del tercer golpe',
    'Third-hit splash reach': 'Alcance de área del tercer golpe',
    'Third-hit cleave angle': 'Ángulo de barrido del tercer golpe',
    'Base damage': 'Daño base',
    'Damage per pulse': 'Daño por pulso',
    'Damage per enemy': 'Daño por enemigo',
    'Initial target range': 'Alcance inicial',
    'Shadow Pin / Arrow Volley': 'Sombra clavada / Descarga de flechas',
    'Sela teaches Companion Rally separately. Tap Rally to focus nearby companions on your target and speed up movement and basic attacks. Hold for 0.35 s to Recall.': 'Sela enseña Arenga por separado. Pulsa Arenga para que los compañeros cercanos se concentren en tu objetivo y se muevan y ataquen más rápido. Mantén pulsado 0,35 s para reagrupar.',
    'Orin teaches Shadow Step and Vaulting Shot. Leave a decoy and move faster, or shoot and leap backward.': 'Orin enseña Paso sombrío y Disparo acrobático. Deja un señuelo y muévete más rápido o dispara y salta hacia atrás.',
    'Lyss teaches Repelling Shot and Armorbreaker. Push and concuss an enemy or reduce its armor for the whole party.': 'Lyss enseña Disparo repulsivo y Rompearmaduras. Empuja y causa Conmoción a un enemigo o reduce su armadura para todo el grupo.',
    'Companion Rally': 'Arenga',
    'Shadow Step / Vaulting Shot': 'Paso sombrío / Disparo acrobático',
    'Repelling Shot / Armorbreaker': 'Disparo repulsivo / Rompearmaduras',
    'Piercing Arrow / Armorbreaker': 'Flecha perforante / Rompearmaduras',
    'Tap Repelling Shot: push one enemy with an arrow. Vaulting Shot fires one arrow and leaps back. You can still take damage. Taut Silver Threads pull at leap speed. All threads snap on landing, even if blocked. Recovers independently.':
      'Toca para empujar a un enemigo con Disparo repulsivo. Disparo acrobático lanza una flecha y te hace saltar hacia atrás. Sigues expuesto al daño. Los hilos tensos arrastran al enemigo a la velocidad del salto. Todos se rompen al caer, incluso si algo te impide saltar. Se recarga por separado.',
    'Maximum flight path': 'Distancia máxima del halcón',
    'Flight speed (units/s)': 'Velocidad de vuelo (unidades/s)',
    'Flight lifetime': 'Duración del vuelo',
    'Dizzy stacks': 'Acumulaciones de Mareo',
    'Dizzy duration': 'Duración del Mareo',
    'Retreat lockout': 'Bloqueo de retirada',
    Pulses: 'Pulsos',
    Width: 'Anchura',
    Reach: 'Alcance',
    'Max targets': 'Máximo de objetivos',
    Arrows: 'Flechas',
    Cooldown: 'Recuperación',
    'Codices of the Unforeseen': 'Códices de lo Imprevisto',
    'Hero critical chance: ': 'Probabilidad crítica de tu personaje: ',
    '. Codices studied: ': '. Códices estudiados: ',
    ' Base chance is 10% for heroes and allies and 20% for enemies.':
      ' La probabilidad base es del 10 % para héroes y aliados y del 20 % para enemigos.',
    ' Each volume adds ': ' Cada volumen aporta ',
    ' to the hero, up to ': ' a tu personaje, hasta ',
    ' total. Companions inherit a fraction through Shared Training.':
      ' en total. Los compañeros heredan una parte mediante Entrenamiento compartido.',
    '\nLearned volumes: ': '\nVolúmenes aprendidos: ',
    'none yet': 'ninguno todavía',
    'The Art of Misdirection': 'El arte del engaño',
    'The Waterline Gambit': 'La táctica de la línea de agua',
    'The Measured Blow': 'El golpe medido',
    'The Feigned Opening': 'La apertura fingida',
    'The Final Adjustment': 'El último ajuste',
    'Five practical books are hidden in occupied side interiors. Each book you actually study permanently improves your own critical chance by 2 percentage points, or 3 for the Rogue. A critical execution enhances an authentic attack or effect; it never creates a hit that missed. The world has its own separate critical rules.':
      'Cinco libros prácticos se encuentran ocultos en interiores secundarios habitados. Cada libro estudiado aumenta de forma permanente en 2 puntos porcentuales (3 para la Pícara) tu probabilidad de crítico. Una ejecución crítica mejora un ataque o efecto real, pero nunca convierte en impacto un ataque fallido. El mundo aplica sus propias reglas independientes.',
    'Battle and protection': 'Combate y protección',
    'Conditions and recovery': 'Estados y recuperación',
    'Experience and discipline': 'Experiencia y disciplina',
    'Your skills': 'Tus habilidades',
    'Companions and field bases': 'Compañeros y bases de campaña',
    'The Crown and its institutions': 'La Corona y sus instituciones',
    'Adversaries and their attacks': 'Adversarios y sus ataques',
    'The provinces': 'Las provincias',
    'The orders among the shelves': 'Las órdenes entre los estantes',
    'Armor, openings and rogue tactics.':
      'Armadura, oportunidades de ataque y tácticas de retirada.',
    'Choose an effect; ask for figures when you want the full rule.':
      'Elige un efecto y solicita las cifras cuando quieras consultar la regla completa.',
    'Level gains and training.': 'Subidas de nivel y entrenamiento.',
    'Quick effects here; select a skill, then ask for figures. Hero Skills is also in the Adventure menu.':
      'Aquí encontrarás los efectos resumidos. Elige una habilidad y solicita sus cifras. Las habilidades de tu personaje también están en el menú de aventura.',
    'Shared bonuses, Ranger care and TRUE boss pets.':
      'Bonificaciones compartidas, cuidados de los exploradores y mascotas de jefes TRUE.',
    'My records of the ministries, my former companions and the people living under Crown Peace.':
      'Mis registros sobre los ministerios, mis antiguos compañeros y quienes viven bajo la Paz de la Corona.',
    'My accounts of the great adversaries, their attacks and the creatures you have encountered.':
      'Mis relatos sobre los grandes adversarios, sus ataques y las criaturas que has encontrado.',
    'My notes on the five provinces.': 'Mis notas sobre las cinco provincias.',
    'My part in the capture.': 'Mi participación en la captura.',
    'The TRUE adversaries': 'Los adversarios TRUE',
    'Creatures encountered': 'Criaturas encontradas',
    'Field adversaries': 'Adversarios de campo',
    'Dungeon guardians': 'Guardianes de mazmorra',
    'Offices and governors': 'Cargos y gobernadores',
    'People and records': 'Personas y registros',
    'Show me the figures': 'Muéstrame las cifras',
    'Return to the answer': 'Volver a la respuesta',
    'Another question': 'Otra pregunta',
    'All shelves': 'Todos los estantes',
    'Fortified enemies and covering fire': 'Enemigos fortificados y fuego de cobertura',
    Slow: 'Ralentización',
    Silence: 'Silencio',
    'Interrupted charges': 'Cargas interrumpidas',
    'Weaken and Fracture': 'Debilitar y Fractura',
    Dizzy: 'Mareo',
    Wither: 'Marchitamiento',
    Concussion: 'Conmoción',
    Taunt: 'Provocación',
    'Armorbreaker': 'Rompearmaduras',
    'Armorbreaker pierces one enemy and reduces its armor for the whole company, including pets. Repeated hits refresh the duration. The reduction never stacks.': 'Rompearmaduras perfora las defensas de un enemigo y reduce su armadura para toda la compañía, incluidas las mascotas. Cada nuevo impacto renueva la duración sin acumular la reducción.',
    'The split shield marks reduced armor. Captains and bosses lose the same percentage. Call Companion Rally to focus attacks while the shield is split. Shots that already ignore armor gain no extra damage.': 'El escudo partido indica que la armadura se ha reducido. Los capitanes y jefes pierden el mismo porcentaje. Usa Arenga para concentrar los ataques mientras dure el efecto. Los disparos que ya ignoran la armadura no infligen daño adicional.',
    'Shadow Step and Companion Rally': 'Paso sombrío y Arenga',
    'Shields, wards and immunity': 'Escudos, protecciones e inmunidad',
    'Dust and displacement': 'Polvo y desplazamiento',
    [enemyHealingText]:
      'Si hieres a un sanador que ataca a distancia, puede que use la próxima curación en sí mismo. Cada 7 s puede curar a uno solo en un radio de 400 unidades. En combate busca monstruos comunes con menos del 60 % de sus PV y líderes con menos del 70 %. Da prioridad a los cabecillas que curan, seguidos de los jefes, los capitanes, los demás cabecillas y las tropas comunes. En 5 segundos, los monstruos comunes y los cabecillas recuperan el 75 % de los PV que les faltaban al inicio de la curación. Los capitanes recuperan la mitad de los PV perdidos y los jefes un 5 % de sus PV máximos, ajustado según la fuerza del sanador. Cada 8 s, los cabecillas que atacan a distancia también pueden curarse a sí mismos y a sus aliados heridos en un radio de 400 unidades. Cada uno recupera el 10 % de sus PV máximos en 5 segundos. Basta con que un jefe baje al 90 % de sus PV para que se active esa curación de grupo. Los híbridos conservan su propia recuperación. Los capitanes y los jefes tienen habilidades propias.',
    'Healing in battle': 'Curación en combate',
    'Steel, wounds and armor': 'Acero, heridas y armadura',
    'Why a great volley loses force': 'Por qué una gran descarga pierde fuerza',
    'Openings and stubborn defenders': 'Oportunidades y defensores tenaces',
    'Enemies under pressure': 'Enemigos bajo presión',
    'Why old enemies teach little': 'Por qué los enemigos inferiores enseñan poco',
    'The next lesson': 'La siguiente lección',
    'Veteran troop techniques': 'Técnicas de tropas veteranas',
    'TRUE boss pets': 'Mascotas de jefes TRUE',
    'Shared lessons and equipment': 'Enseñanzas y equipo compartidos',
    'A Ranger’s care': 'Los cuidados de un explorador',
    'Cindermaw — Interior and Welfare': 'Cindermaw — Interior y Bienestar',
    'Dreadmaw — Agriculture': 'Dreadmaw — Agricultura',
    'Lifebuilder — Merchant wagon': 'Lifebuilder — Carreta de mercaderes',
    "I met the Lifebinder’s pupil by the merchant wagon. I asked him how many emeralds he had in that crate. He looked offended. “Malachite,” he said. “Do you have any idea what that would have cost?” I made the mistake of asking him how much the malachite had cost.": "Me encontré al discípulo del Lifebinder junto a la carreta. Le pregunté cuántas esmeraldas llevaba en aquella caja. Se ofendió. «Malaquita. ¿Tú tienes idea de lo que habría costado eso?». Cometí el error de preguntarle cuánto había costado la malaquita.",
    'Scornfang — Reclamation': 'Scornfang — Recuperación',
    'Ridge Tyrant — Master of Coin': 'Ridge Tyrant — Maestro de la Moneda',
    'Crag Tyrant — Treasury captain': 'Crag Tyrant — capitán del Tesoro',
    'Ashen Warlord — Frontier governor': 'Ashen Warlord — gobernador de la Frontera',
    'Cinder Warlord — Frontier inspector': 'Cinder Warlord — inspector de la Frontera',
    'Garun — the old roads': 'Garun — los caminos antiguos',
    'Veyrith — the unfinished sky': 'Veyrith — el cielo inacabado',
    'Veyra — the common drill': 'Veyra — el entrenamiento común',
    'Whose peace?': '¿La paz de quién?',
    'The last mark — remembered at the throne': 'La última marca — recordada ante el trono',
    'Companions from the Barracks': 'Compañeros del cuartel',
    'The Lantern Wraiths’ migration': 'La migración de los espectros de Lantern',
    'A prisoner for the Archive': 'Una prisionera para el Archivo',
    'The TRUE adversaries': 'Los adversarios TRUE',
    'Normal daytime': 'Normal de día',
    'No visited encounter yet. These base figures change with night and TRUE form.':
      'Aún no has visitado este encuentro. Estas cifras base cambian de noche y en forma TRUE.',
    'Visited encounters:': 'Encuentros visitados:',
    'A miniature companion inspired by ': 'Un compañero en miniatura inspirado en ',
    'Steel, wounds and armor': 'Acero, heridas y armadura',
    'The Ash Sentinel takes 65% damage while its armor is closed; the Stone Colossus takes 125% while its core is exposed. Some captains gain protection from their followers. Clear the warning, then strike during the opening.':
      'La centinela de ceniza recibe el 65 % del daño con su armadura cerrada; el Coloso de Piedra recibe el 125 % con el núcleo expuesto. Algunos capitanes reciben protección de sus seguidores. Esquiva la advertencia y golpea cuando se abra una oportunidad.',
    'Fighting beneath your level brings less experience and fewer crowns. Ordinary creatures also give less experience than their listed value. If you want to grow, seek a stronger opponent.':
      'Enfrentarte a enemigos de nivel inferior concede menos experiencia y coronas. Las criaturas comunes también otorgan menos experiencia que su valor indicado. Para progresar, busca rivales más fuertes.',
    'Each level gives you a discipline point and more health. Strength, vitality and movement training improve different parts of your fighting ability.':
      'Cada nivel concede un punto de disciplina y más salud. El entrenamiento de fuerza, vitalidad y movimiento mejora distintas capacidades de combate.',
    ' Mana training improves recovery, not the size of your reserves.':
      ' El entrenamiento de maná mejora la recuperación, no la capacidad de tus reservas.',
    ' Cooldown training shortens the wait between skills.':
      ' El entrenamiento de recuperación reduce la espera entre habilidades.',
    'Armor takes the edge off a blow. Even a well-armored fighter can be wounded; immunity is what stops the hit entirely. Your companions rely on their own armor and any bonuses your training passes to them. Everyone loses up to 20% of maximum HP each second. Amber shows pending damage. Red means a fatal wound. Healing can still save you until the bar empties, even in town.':
      'La armadura amortigua los golpes, pero incluso un combatiente bien protegido puede resultar herido. Solo la inmunidad bloquea completamente un impacto. Tus compañeros dependen de su propia armadura y de las bonificaciones que les transmite tu entrenamiento. Todos pierden hasta el 20 % de sus PS máximos por segundo. El ámbar indica daño pendiente y el rojo, una herida mortal. Mientras quede vida, una cura puede salvarte incluso en el pueblo.',
    'Landing every blow at once gives less damage than you might expect. Your company’s blows are counted together against each foe, so another attacker does not bypass the reduction. Save your strongest volley for an exposed opening.':
      'Golpear todos a la vez puede causar menos daño del esperado. Los impactos de tu compañía se acumulan por enemigo, así que otro atacante no evita esa reducción. Reserva la descarga más fuerte para una oportunidad clara.',
    'Move and recover skill cooldowns more slowly, including skills used while already slowed.':
      'El movimiento y la recuperación de las habilidades se ralentizan, incluso si la habilidad se utiliza bajo ese efecto.',
    'Silence prevents new specials and heals. Movement and ordinary attacks remain available. A maneuver lasts for its listed duration. In Silence Field, the Mage and companions recover 0.75s after release.':
      'El silencio impide iniciar habilidades especiales y curas. Puedes moverte y usar ataques normales. Cada maniobra indica su duración. En el Campo de silencio, la maga y sus compañeros se recuperan 0,75 s después del lanzamiento.',
    'HP damage can cancel an unfinished charged skill; brief retry recovery replaces its full cooldown.':
      'El daño a la salud puede interrumpir una habilidad cargada antes de completarse; una breve recuperación sustituye al tiempo completo de reutilización.',
    'Wither reduces healing received. Fading Grasp and Ash Snare cause Wither without dealing damage.':
      'Marchitamiento reduce la curación recibida. Presa espectral y Trampa de ceniza lo causan sin infligir daño.',
    'Damaging applications each deal their own damage over time. Healing reduction adds up to a maximum of 100%.':
      'Las variantes que infligen daño lo aplican por separado a lo largo del tiempo. La reducción de la curación se suma hasta un máximo del 100 %.',
    'During Concussion, cooldowns pause. You can still use a critical action if it is already ready. Bosses are immune. Waterball protects preparation.':
      'La Conmoción detiene los tiempos de reutilización. Si la acción crítica ya está disponible, puedes usarla. Los jefes son inmunes. Bola de Agua protege la preparación.',
    'Concussion cannot be reapplied during its effect or for 1.5 seconds after recovery.':
      'La Conmoción no se puede volver a aplicar mientras dure su efecto ni durante los 1,5 segundos posteriores a la recuperación.',
    'Weaken reduces outgoing damage and healing; Fracture increases damage taken.':
      'Debilitar reduce el daño que infliges y la curación que proporcionas; Fractura aumenta el daño recibido.',
    'Judgment draws ordinary attacks and newly selected offensive specials toward the Paladin when eligible.':
      'Juicio atrae hacia el paladín los ataques ordinarios y los nuevos especiales ofensivos cuando son elegibles.',
    'Leave a decoy and move faster. Rally speeds up your companions and directs them to your current target.':
      'Deja un señuelo y muévete más rápido. Arenga acelera a tus compañeros y los dirige hacia tu objetivo actual.',
    'Shields and wards reduce damage; immunity blocks hits. Paladin protection is not invulnerability.':
      'Los escudos y las protecciones reducen el daño; la inmunidad bloquea los impactos. La protección del paladín no es invulnerabilidad.',
    'Goblin dust blocks direct targeting; area attacks still work. Knockback can cause Concussion and terrain impact damage.':
      'El polvo goblin impide fijar el objetivo directamente, pero no bloquea ataques de área. Los empujones pueden causar Conmoción y daño por impacto contra el terreno.',
    'Healing restores living actors; it does not revive fallen companions. Some enemies can heal their allies too.':
      'La curación recupera a quienes siguen vivos; no resucita a los compañeros caídos. Algunos enemigos también curan a sus aliados.',
    'At Expedition Rank 4, troop training deepens: Soldiers protect themselves after a successful Power Strike; Rangers cover a close retreat with Triple Shot.':
      'En el rango 4 de Expedición, las tropas mejoran sus técnicas: si aciertan con Golpe potente, los soldados se protegen. Los Rangers pueden usar Disparo triple al retirarse de un enemigo cercano.',
    'Each TRUE boss victory permanently unlocks a miniature companion in Barracks → Company → Boss pet collection. Each pet replaces a normal companion slot; no pet summons or performs labor.':
      'Cada victoria contra un jefe TRUE desbloquea permanentemente un compañero en miniatura en Cuartel → Compañía → Colección de mascotas de jefes. Cada mascota ocupa una plaza normal y no invoca criaturas ni trabaja.',
    'Shared Training passes discipline bonuses and innate stat growth to companions: Paladin health and armor effectiveness, Paladin basic block for melee companions only (base chance plus growth), Mage damage, Ranger speed and special cooldown reduction, and Rogue critical chance. In Succession, fallen classes contribute at the current hero’s level, to companions only. Shared Strength passes other health and damage bonuses, plus armor and reforges. Each lesson passes more as its rank rises.':
      'Entrenamiento compartido transmite a los compañeros las bonificaciones de disciplina y el crecimiento innato: salud y eficacia de armadura del paladín, bloqueo de ataques básicos del paladín solo para compañeros cuerpo a cuerpo (probabilidad inicial y aumento por nivel), daño del mago, velocidad y reducción de recarga del explorador, y probabilidad crítica de la pícara. En Sucesión, las clases caídas contribuyen según el nivel del personaje actual, solo a los compañeros. Fuerza compartida transmite otras bonificaciones de salud y daño, además de armadura y reforjas. Cada mejora aumenta la proporción transmitida.',
    'Healers prioritize critical injuries below 30% HP, with the hero first within each urgency tier. Each patient can receive one single-target heal and one Party Heal at once. Lingering ticks allow a new treatment. Fallen allies cannot be revived. Recall brings companions back to your side; Barracks recovery brings back the fallen.':
      'Los sanadores priorizan heridas críticas por debajo del 30% de salud, con el personaje primero dentro de cada nivel de urgencia. Cada paciente puede recibir una cura individual y una Curación de grupo a la vez. Los pulsos posteriores permiten otro tratamiento. No revive a los caídos. Reagrupar acerca a los compañeros; la recuperación del cuartel devuelve a los caídos.',
    ' Rangers can also restore your mana.': ' Los exploradores también pueden restaurar tu maná.',
  });
  // Fixed skill descriptions are technical help rather than author-final lore.
  // Their ranks, costs and cooldowns still come from the English live rule path.
  const spanishSkillSummaries = Object.freeze({
    'Three normal strikes on the same foe build a finishing splash. Changing foes or waiting too long breaks the sequence; charging delivers a stronger strike.':
      'Tres golpes normales contra el mismo enemigo preparan un remate de área. Cambiar de objetivo o esperar demasiado rompe la secuencia; cargar el ataque produce un golpe más fuerte.',
    'Tap Sundering Strike: hit and weaken one enemy. Charge Holy Cleave: weaken a frontal group.':
      'Toque: Golpe Hendidor daña y debilita a un enemigo. Carga: Tajo Sagrado debilita a un grupo frontal.',
    'Tap Shield Stance: guard for 8s; basic attacks stop and other damage drops. Shorten new Slow and Dizzy effects and the delay from Dizzy by 35%–70%; existing effects stay. Tap again to lower. Charge Shield Bash: push nearby enemies.':
      'Toque: Postura de Escudo protege durante 8 s; detiene los ataques básicos y reduce el resto del daño infligido. Acorta la Ralentización, el Mareo y la demora de reutilización entre un 35 % y un 70 %; los efectos existentes se mantienen. Toca de nuevo para bajar el escudo. Carga: Golpe de Escudo empuja a enemigos cercanos.',
    'Tap Judgment: a dodgeable holy shot taunts one foe for 4–7.5s (6s recovery). Charge Grand Judgment: group taunt for 6–13s (10s recovery). Boss taunts are fixed at 3s and 4s respectively. Independent recovery; new eligible boss specials can aim at the Paladin, while committed and fixed mechanics retain their rules.':
      'Toque: Juicio lanza un disparo sagrado esquivable que provoca a un enemigo durante 4–7,5 s (6 s de recuperación). Carga: Gran Juicio provoca a un grupo durante 6–13 s (10 s de recuperación). La provocación de jefes dura 3 s y 4 s respectivamente en todos los rangos. Recuperaciones independientes; los nuevos especiales elegibles de jefes pueden apuntar al paladín, y los ataques ya iniciados y las mecánicas fijas conservan sus reglas.',
    'Tap: holy area damage to 6 enemies. Charge Consecrated Wave: stronger holy damage and weaken up to 8.':
      'Toque: daño sagrado de área a hasta 6 enemigos. Carga: Ola Consagrada causa más daño sagrado y debilita a un máximo de 8.',
    'Tap Vanguard Rush: approach and strike. Charge Vanguard Impact: rush, then push nearby enemies.':
      'Toque: Avance de Vanguardia se acerca y golpea. Carga: Impacto de Vanguardia se abalanza y luego empuja a enemigos próximos.',
    'Tap: holy damage to 6 enemies. Charge Oath Strike: stronger holy damage and radial knockback of 150–220 units to up to 8.':
      'Toque: daño sagrado a hasta 6 enemigos. Carga: Golpe del Juramento causa más daño sagrado y empuja radialmente de 150 a 220 unidades a un máximo de 8.',
    'Tap Sanctuary Oath: heal self 15%–22% and nearby companions 8%–15% over 3s; ward 20%–30.5%, status resistance 20%–41% for 5–8.5s. Charge Last Bastion: heal self 20%–30.5% and companions 12%–22.5% over 5s; ward 30%–44%, status resistance 30%–58% for 7–12.25s; shorten existing Slow, Dizzy and Concussion once. Separate cooldowns (14s/20s). Both heals continue together even after leaving range. No immunity or cooldown-debt refund.':
      'Toque: Juramento del Santuario cura al paladín un 15 %–22 % y a compañeros cercanos un 8 %–15 % durante 3 s; barrera del 20 %–30,5 % y resistencia a efectos del 20 %–41 % durante 5–8,5 s. Carga: Último Bastión cura al paladín un 20 %–30,5 % y a compañeros un 12 %–22,5 % durante 5 s; barrera del 30 %–44 % y resistencia del 30 %–58 % durante 7–12,25 s; acorta una vez la Ralentización, el Mareo y la Conmoción activos. Recuperaciones independientes (14/20 s). Ambas curaciones continúan a la vez aunque salgas del alcance. Sin inmunidad ni devolución de deuda de reutilización.',
    'Tap Frost Bolt: damage and slow one foe for 2–2.2s. Charge Frost Burst: slow nearby enemies for 3.2–4.2s.':
      'Toque: Proyectil de Escarcha daña y ralentiza a un enemigo durante 2–2.2 s. Carga: Explosión de Escarcha ralentiza a los enemigos próximos durante 3.2–4.2 s.',
    'Tap Spell Interrupt: a fast dodgeable bolt cancels one prepared special on contact (not basic attacks or Rogue maneuvers) and temporarily blocks reuse of that boss or captain skill. Charge Silence Field: silence enemies inside. The Mage and companions recover 0.75s after release.':
      'Toque: Interrupción de Hechizo lanza un proyectil rápido y esquivable que cancela una habilidad especial en preparación al impactar (no ataques básicos ni maniobras de pícaro) e impide temporalmente que el jefe o capitán vuelva a usar esa habilidad. Carga: Campo de Silencio silencia a los enemigos dentro del área. La maga y sus compañeros se recuperan 0,75 s después del lanzamiento.',
    'Tap Arcane Fracture: a dodgeable bolt damages and increases incoming damage to one foe. Charge Arcane Rupture: group vulnerability. Both recover independently and stack with Cataclysm.':
      'Toque: Fractura Arcana lanza un proyectil esquivable que daña y aumenta el daño recibido por un enemigo. Carga: Ruptura Arcana aplica vulnerabilidad a un grupo. Ambas se recuperan de forma independiente y se acumulan con Cataclismo.',
    'Tap Implosion: damage up to 6 enemies around the target, then pull them together. Charge Force Wave: push up to 8 enemies away from the Mage. Both can cause Concussion and recover independently.':
      'Toque: Implosión daña hasta a 6 enemigos alrededor del objetivo y luego los atrae hacia él. Carga: Ola de Fuerza aleja hasta a 8 enemigos de la maga. Ambas pueden causar Conmoción y se recuperan por separado.',
    'Tap Earth Surge: dash to the foe and gain 25% Haste on hit. The target and foes in a 90° cone extending 120 units behind it take full damage, interruption and Weaken. Charge Arcane Compression: strike at close range, inflict Wither and reduce healing.':
      'Toque: Embestida de Tierra te acerca al enemigo y otorga un 25 % de Celeridad al acertar. El objetivo y los enemigos en un cono de 90° de 120 unidades detrás de él reciben daño completo, interrupción y Debilitar. Carga Compresión Arcana: golpea de cerca, causa marchitamiento y reduce la curación.',
    'Arcane Chain reaches up to 3 foes. Charge Chainstorm for up to 5. Inside Waterball, Razor Current and Abyssal Torrent inflict Dizzy. Each stack slows recovery and adds time to recovering attacks. At six stacks, further hits only refresh the duration. The two spells recover independently. Each jump seeks the nearest new enemy in clear sight of the previous one. A block reduces that hit’s damage by 75% and stops its effects. The blocker takes the hits meant for other reachable enemies.':
      'Cadena Arcana alcanza hasta 3 enemigos. Carga Tormenta de Cadenas para alcanzar hasta 5. Dentro de Bola de Agua, Corriente Cortante y Torrente Abisal causan Mareo. Cada acumulación ralentiza la recuperación y añade tiempo a los ataques en recuperación. Tras seis acumulaciones, los golpes solo renuevan la duración. Los dos hechizos se recuperan por separado. Cada salto busca al enemigo nuevo más cercano con línea de visión desde el anterior. El bloqueo reduce un 75 % el daño de ese golpe e impide sus efectos. Quien bloquea recibe los golpes destinados a los demás enemigos al alcance.',
    'Tap Waterball: take 40–61% less damage for 5–8.5s while moving and attacking. Damage and Concussion cannot interrupt preparation. Water jets apply Dizzy per hit, including intercepted hits. Charge Arcane Cataclysm: hit up to 7 foes with brief 25–39% vulnerability.':
      'Toque: Bola de Agua reduce el daño recibido un 40–61 % durante 5–8,5 s mientras te mueves y atacas. El daño y la Conmoción no interrumpen la preparación. Los chorros causan Mareo por impacto, incluidos los interceptados. Carga: Cataclismo Arcano golpea hasta a 7 enemigos y causa vulnerabilidad breve del 25–39 %.',
    'Tap Shadow Pin to hold one enemy in place. It can still fight and heal. Silver Thread skips it. Captains and bosses double recovery. Arrow Volley fires automatically with the next basic shot when ready. It leads each foe and shares arrows evenly, starting with your target and then the nearest enemies. Up to three arrows each. Independent cooldown.':
      'Toca Sombra clavada para inmovilizar a un enemigo. Puede seguir luchando y curando. Hilo de plata lo excluye. Contra capitanes y jefes, la recuperación tarda el doble. La Descarga de flechas se activa automáticamente con el siguiente disparo básico cuando está lista. Anticipa el movimiento de cada enemigo y reparte las flechas por igual, primero al objetivo y luego a los más cercanos a él. Máximo de tres por enemigo. Recuperación independiente.',
    'Automatically treat one wounded patient over 5 s. Anyone below 30% health takes priority. If you and an ally are both below 30%, you heal first. Each lingering tick restores 5% of the original treatment once per second. Use Party Heal to treat yourself and wounded allies through obstacles over 5 s. Skip anyone already receiving Party Heal. No lingering ticks. If nobody qualifies, the skill stays ready. Each patient can receive one single-target heal and one Party Heal at the same time, in either order. A new treatment can start during lingering ticks without canceling them. Neither skill revives fallen allies.':
      'Tratas automáticamente a un herido durante 5 s. Tienen prioridad los heridos con menos del 30 % de salud. Si tú y un aliado están por debajo del 30 %, te curas primero. Después del tratamiento, el paciente recibe un pulso por segundo, cada uno del 5 % de la cura original. Usa Curación de grupo para curarte y tratar a tus aliados heridos durante 5 s, incluso tras obstáculos. Se omite a quienes ya reciben Curación de grupo. No deja pulsos posteriores. Si nadie necesita la cura o puede recibirla, la habilidad sigue disponible. Cada paciente puede recibir una cura individual y una Curación de grupo a la vez, en cualquier orden. Puede recibir otro durante los pulsos posteriores sin perderlos. Ninguna de las dos habilidades revive a los caídos.',
    'Tap Shadow Step to leave a decoy and move 30% faster. Manual skill hits break the trick for the boss or captain hit. Hold for Companion Rally. Nearby allies follow your target, move 15–27% faster and use basic attacks 8–20% faster for 4–5.4 s.':
      'Toca para usar Paso sombrío. Dejas un señuelo y te mueves un 30 % más rápido. Solo te descubre el jefe o capitán al que aciertes con una habilidad manual. Mantén pulsado para usar Arenga. Durante 4–5,4 s, los aliados cercanos siguen a tu objetivo, se mueven un 15–27 % más rápido y aceleran sus ataques básicos un 8–20 %.',
    'Tap Heartseeker. Damage peaks at 20% HP or less. Damage and healing already applied count even while the HP bar is moving. Hold for Arrow Rain. It strikes over obstacles around your release point. Arrows hit whoever stands where they land. Each enemy can take one hit and one Slow stack per cast. Move freely after release. A sudden turn can dodge the arrows. No targets, no cooldown.':
      'Toca para disparar Buscacorazones. El daño es máximo con un 20 % de PV o menos. Cuentan el daño y las curas ya aplicados, aunque la barra de vida siga moviéndose. Mantén pulsado para usar Lluvia de flechas. Salva obstáculos y cae alrededor del punto de disparo. Las flechas alcanzan a quien esté donde caen. Cada enemigo puede recibir un golpe y una acumulación de Ralentización por lanzamiento. Puedes moverte tras disparar. Un giro brusco permite esquivar las flechas. Sin objetivos, no hay tiempo de recarga.',
    'Tap Repelling Shot: push one enemy with an arrow. Vaulting Shot fires one arrow and leaps back. You can still take damage. Taut Silver Threads pull at leap speed. All threads snap on landing, even if blocked. Recovers independently. Repelling Shot also causes Concussion.':
      'Toca para empujar a un enemigo con Disparo repulsivo. Disparo acrobático lanza una flecha y te hace saltar hacia atrás. Sigues expuesto al daño. Los hilos tensos arrastran al enemigo a la velocidad del salto. Todos se rompen al caer, incluso si algo te impide saltar. Se recarga por separado. Disparo repulsivo también causa Conmoción.',
    'Tap Piercing Arrow. The arrow leads a moving target and flies straight through enemies. The first hit deals full damage. Each later hit deals 70% of the previous one. The arrow ignores armor. Obstacles and successful blocks stop it. A blocker takes 25% of the damage for that hit. Aim within 480. The arrow travels up to 750 and can hit 2 to 5 enemies by rank. Hold for Armorbreaker. One piercing hit reduces armor by 30–65% for 4–5.4 s. The whole company benefits.':
      'Toca para usar Flecha perforante. La flecha anticipa el movimiento del objetivo y atraviesa enemigos en línea recta. El primer impacto inflige todo el daño y cada impacto posterior inflige el 70 % del anterior. La flecha ignora la armadura. Los obstáculos y los bloqueos la detienen. Quien la bloquea recibe el 25 % del daño de ese impacto. Apunta a un máximo de 480 unidades. La flecha recorre hasta 750 y puede alcanzar de 2 a 5 enemigos según el rango. Mantén pulsado para usar Rompearmaduras. Un impacto perforante reduce la armadura entre un 30 y un 65 % durante 4–5,4 s. Toda la compañía se beneficia.',
    'Each automatic arrow that hits calls nearby allies to take turns attacking the same foe. Echoes of Life shares part of the HP actually restored by Field Treatment, including lingering ticks, with other wounded allies free of primary treatment. Party Heal does not echo. Countermand reserves your hawk. It strikes once, follows the target and reverses leadership bonuses nearby. Each enemy starting a skill takes a hit, even if interrupted. Basic attacks are safe. If the target dies, the hawk favors your selection, then leaders, healers and nearby foes. Interception resumes on return. Independent recovery. Last Breath saves you and each nearby ally once at 1 HP, even when fighting alone. It restores a share of maximum HP over 3 s after any current treatment. You can still take damage.':
      'Cada flecha automática que acierta hace que los aliados cercanos se turnen para atacar al mismo enemigo. Ecos de vida comparte parte de los PV que realmente restaura Cura de campaña, incluidos sus pulsos, con otros heridos sin tratamiento principal. Curación de grupo no genera ecos. Contraorden reserva tu halcón. Golpea una vez, sigue al objetivo e invierte las bonificaciones de liderazgo cercanas. Golpea a cada enemigo que inicie una habilidad, aunque se interrumpa. Los ataques básicos no provocan represalias. Si el objetivo muere, da prioridad a tu selección, luego a líderes, sanadores y enemigos cercanos. La intercepción se reanuda al volver. Recarga independiente. Último aliento te salva una vez con 1 PV, incluso en solitario. También salva una vez a cada aliado cercano. Restaura parte de los PV máximos durante 3 s al terminar cualquier tratamiento en curso. Sigues expuesto al daño.',
  });
  // Technical lines are generated from current rules. Preserve every numeric
  // token and formula while translating recurring labels and explanations.
  // Fixed explanatory fragments flank numbers derived at runtime. Translate
  // the clauses around those numbers; never copy a cached combat value.
  const technicalClauses = [
    ['Damage per arrow: ', 'Daño por flecha: '],
    ['blockable shot; effects require contact', 'disparo bloqueable; los efectos requieren contacto'],
    [' seconds on a ', ' segundos, con una recuperación de '],
    ['% over ', '% durante '],
    [' seconds, with a ', ' segundos, con un intervalo de '],
    ['Nighttime monster health and attack damage grow with qualifying boss victories.\n', 'La salud y el daño de los monstruos nocturnos aumentan con las victorias válidas contra jefes.\n'],
    ['Combat movement and ordinary attack speed begin at +', 'El movimiento en combate y la velocidad de los ataques normales comienzan con un +'],
    ['%, rise by ', ' %, aumentan '],
    [' percentage points per victory and cap at +', ' puntos porcentuales por victoria, hasta un máximo de +'],
    ['%.\nAgainst eligible skills, monster Skill Block gains +', ' %.\nContra las habilidades válidas, el bloqueo de habilidades de los monstruos aumenta '],
    [' percentage points. Active Charmed monsters and boss pets block single-target enemy skills at ', ' puntos porcentuales. Los monstruos encantados y las mascotas de jefes activos bloquean habilidades enemigas de un solo objetivo con un '],
    ['% and area skills at ', ' % y las habilidades de área con un '],
    ['% per defender.\n', ' % por defensor.\n'],
    ['Basic automatic attacks and combo finishers are not Skill Block candidates; critical skill hits bypass it. Resting monsters keep boosted statistics but cannot block attacks until active. Ordinary troops never gain monster-night power.', 'Los ataques básicos automáticos y los remates de combo no pueden bloquearse con esta mecánica; los impactos críticos de habilidades la eluden. Los monstruos en reserva conservan sus atributos mejorados, pero no bloquean ataques hasta volver al grupo activo. Las tropas ordinarias nunca reciben el poder nocturno de los monstruos.'],
    [' Their natural monster-night strength remains after recruitment and fades at dawn.', ' Su fuerza natural nocturna permanece tras reclutarlos y desaparece al amanecer.'],
    ['Hostile enemies block ordinary eligible skills: ', 'Los enemigos bloquean habilidades válidas ordinarias con una probabilidad de '],
    ['% against one target, or ', '% contra un objetivo, o '],
    ['% per target in an area attack.\n', '% por objetivo en un ataque de área.\n'],
    ['Against Ranger hero skills, enemy Skill Block is ', 'Contra las habilidades del explorador, la probabilidad de bloqueo del enemigo es del '],
    ['% for one target and ', '% contra un objetivo y del '],
    ['% per area target. Rogue Bard performances cannot be blocked (0%).\n', '% por objetivo de área. Las interpretaciones musicales de la pícara no se pueden bloquear (0%).\n'],
    ['At night, hostile enemies gain +', 'De noche, los enemigos obtienen +'],
    [' percentage points: ordinary skills become ', ' puntos porcentuales: contra habilidades ordinarias pasan a '],
    ['%; Ranger hero skills become ', '%; contra las habilidades del explorador pasan a '],
    ['%. Lawfully Charmed monsters and boss pets gain that same night bonus (to ', '%. Los monstruos encantados legítimamente y las mascotas de jefes reciben esa misma bonificación nocturna (hasta '],
    ['%). Soldiers and Archers do not.\n', '%). Los soldados y arqueros no la reciben.\n'],
    ['Active lawful Soldiers, Archers, pets and Charmed companions block eligible hostile skills at ', 'Los soldados, arqueros, mascotas y compañeros encantados legítimos que estén activos bloquean habilidades enemigas válidas con una probabilidad del '],
    ['% single-target and ', '% contra un solo objetivo y del '],
    ['% area per defender, including enemy Rogue maneuvers. The hero has no general Skill Block.\n', '% por defensor en ataques de área, incluidas las maniobras rebeldes enemigas. Tu personaje no tiene bloqueo general de habilidades.\n'],
    ['Skill Block excludes basics, combo finishers and critical hits. The Paladin separately blocks noncritical melee and ranged basic attacks at 20% at level 1, gaining 1 percentage point per level. A block prevents 75% of damage and linked effects. A block stops a straight attack or charge at the blocker. In a cone or circle, it protects only the blocker. A block reduces that impact’s damage by 75% and prevents its linked effects. Blocking Arcane Chain or Chainstorm redirects the remaining reachable hits to the blocker without another block roll. Casting still spends its cooldown even if all targets block.\n', 'El bloqueo de habilidades excluye los ataques básicos, los remates de combo y los críticos. El paladín tiene un 20 % de probabilidad de bloquear ataques básicos no críticos cuerpo a cuerpo y a distancia en el nivel 1. Gana 1 punto porcentual por nivel. El bloqueo evita el 75 % del daño e impide los efectos asociados. Un bloqueo detiene un ataque en línea recta o una embestida. En un cono o círculo, solo protege a quien bloquea. Un bloqueo reduce un 75 % el daño de ese impacto e impide sus efectos. Quien bloquea Cadena Arcana o Tormenta de Cadenas recibe los golpes restantes que alcanzarían a otros enemigos, sin poder volver a bloquearlos. La habilidad consume su recuperación habitual aunque todos los objetivos la bloqueen.\n'],
    ['Obstructed aim, misses, physical dodges, armor, wards and immunity are different from Skill Block.', 'La puntería obstruida, los fallos, las esquivas físicas, la armadura, las protecciones y la inmunidad son distintos del bloqueo de habilidades.'],

    [
      'Enemies sheltered inside a defended fort take ',
      'Los enemigos protegidos dentro de un fuerte defendido reciben un ',
    ],
    [
      '% less damage. Ranged garrisons gain ',
      '% menos de daño. Las guarniciones a distancia obtienen un ',
    ],
    [
      '% reach and fire over their own walls.',
      '% más de alcance y disparan por encima de sus propios muros.',
    ],
    [
      'The shield beside an enemy’s health bar marks fort protection; leaving the defended area ends it.',
      'El escudo junto a la barra de salud enemiga indica protección del fuerte; esta termina al salir de la zona defendida.',
    ],
    [
      'Enemy ranged shots can arc over low fences, carts, supplies, logs and interior screens.',
      'Los disparos a distancia del enemigo pueden superar cercas bajas, carros, provisiones, troncos y separadores interiores.',
    ],
    [
      'Tall obstacles, cliffs, room boundaries and unrelated fort walls remain solid.',
      'Los obstáculos altos, acantilados, límites de salas y muros de otros fuertes siguen bloqueando los disparos.',
    ],
    [
      'Fort protection applies to ordinary troops, officers and bosses inside the area; explicit piercing attacks bypass it.',
      'La protección del fuerte se aplica a tropas, oficiales y jefes dentro de la zona; los ataques perforantes indicados la atraviesan.',
    ],
    [
      'Aiming warnings and dodgeable flight remain.',
      'Permanecen las advertencias de apuntado y los proyectiles esquivables.',
    ],
    [
      'Hero and companion shots still use their normal obstruction rules.',
      'Los disparos de tu personaje y de sus compañeros siguen sus reglas normales de obstrucción.',
    ],
    [
      'Heroes and companions recover cooldowns at ',
      'Los héroes y compañeros recuperan sus reutilizaciones al ',
    ],
    [
      '% of normal speed; enemies, captains and bosses at ',
      '% de la velocidad normal; enemigos, capitanes y jefes al ',
    ],
    [
      '%. Allied movement is normally 65%, or ',
      '%. El movimiento aliado suele quedar al 65 %, o al ',
    ],
    [
      '% under stronger Rogue snares; ordinary enemy pursuit is 50%.',
      '% bajo las trampas de pícaro más fuertes; la persecución enemiga normal queda al 50 %.',
    ],
    ['The longest remaining Slow wins.', 'Prevalece la ralentización de mayor duración restante.'],
    [
      'Recovery returns to normal when Slow ends.',
      'La recuperación vuelve a la normalidad cuando termina la ralentización.',
    ],
    [
      'Slow does not lengthen charge preparation, warnings or healing pulses, and does not prevent skills.',
      'La ralentización no alarga la preparación de cargas, las advertencias ni los pulsos de curación, y no impide usar habilidades.',
    ],
    [
      'The Mage’s Silence Field stays where cast for ',
      'El Campo de Silencio del grupo permanece donde se lanzó durante ',
    ],
    [
      ' seconds by rank. The Mage and companions share the first 0.75 seconds of Silence after release. Silence blocks new specials and heals. Companion charges pause and resume with their remaining preparation time.',
      ' segundos según el rango. La maga y sus compañeros comparten los primeros 0,75 segundos de Silencio tras el lanzamiento. El Silencio impide iniciar habilidades especiales y curaciones. Las cargas de los compañeros se pausan y luego se reanudan con el tiempo de preparación restante.',
    ],
    [
      'The warnings remain visible: enemy specials already being prepared wait rather than disappearing;',
      'Las advertencias siguen visibles: los especiales enemigos que ya se preparaban esperan en lugar de desaparecer;',
    ],
    [
      'projectiles, hazards, healing pulses and committed movement continue.',
      'los proyectiles, peligros, pulsos de curación y movimientos ya iniciados continúan.',
    ],
    [
      'It neither adds Slow nor freezes cooldown recovery.',
      'No aplica ralentización ni detiene la recuperación de habilidades.',
    ],
    [
      'Leaving the field or its expiry ends Silence; damage immunity does not erase the field.',
      'El Silencio termina al salir del campo o cuando expira; la inmunidad al daño no elimina el campo.',
    ],
    [
      'Companions and ordinary hero techniques prepare for ',
      'Los compañeros y las técnicas normales del héroe se preparan durante ',
    ],
    [
      ' seconds; powerful hero skills can take longer, as shown in the Skill Journal. HP actually lost during preparation adds up: interruption needs at least ',
      ' segundos; las habilidades poderosas del héroe pueden tardar más, como indica el Diario. El daño real a los PV durante la preparación se acumula: la interrupción exige al menos un ',
    ],
    ['% of maximum HP, with a minimum of ', '% de los PV máximos, con un mínimo de '],
    [
      ' HP. Immunity and zero HP loss contribute nothing; lethal damage cancels an unreleased action.',
      ' PV. La inmunidad y una pérdida nula de PV no contribuyen; el daño letal cancela una acción aún no ejecutada.',
    ],
    [
      'A failed preparation spends no full skill cooldown and has ',
      'Una preparación fallida no consume el tiempo completo de reutilización y tiene ',
    ],
    [' seconds of charged retry recovery.', ' segundos de recuperación antes de volver a cargar.'],
    [
      'Damage after completed preparation cannot retroactively interrupt it.',
      'El daño posterior a una preparación completa no puede interrumpirla retroactivamente.',
    ],
    [
      'The Mage’s Spell Interrupt cancels one currently prepared enemy special, including warned healing, but not basic attacks or Rogue maneuvers. Later queued attacks remain intact.',
      'Interrupción de Hechizo de la maga cancela una habilidad especial enemiga en preparación, incluida la curación advertida, pero no ataques básicos ni maniobras de pícaro. Los ataques posteriores en cola se mantienen.',
    ],
    [
      'Weaken reduces outgoing damage and healing by 10% per active stack, up to seven; stacks expire independently and excess applications do not refresh them.',
      'Debilitar reduce el daño que infliges y la curación que proporcionas un 10 % por acumulación activa, hasta siete; las acumulaciones caducan por separado y las aplicaciones sobrantes no las renuevan.',
    ],
    [
      'Mage Fracture is vulnerability, not Slow or Silence:',
      'Fractura de la maga es vulnerabilidad, no Ralentización ni Silencio:',
    ],
    [
      'the active percentages from Fracture, Rupture and Cataclysm add together, helping hero and companion hits.',
      'los porcentajes activos de Fractura, Ruptura y Cataclismo se suman y mejoran los golpes de tu personaje y sus compañeros.',
    ],
    [
      'Each technique refreshes only its own duration, and expires independently.',
      'Cada técnica renueva solo su propia duración y termina de forma independiente.',
    ],
    [
      'Judgment and Grand Judgment redirect new ordinary and eligible offensive special target choices while the Paladin is alive, reachable and visible.',
      'Juicio y Gran Juicio redirigen la selección de nuevos objetivos de ataques ordinarios y especiales ofensivos elegibles mientras el paladín está vivo, es alcanzable y visible.',
    ],
    [
      'Boss taunt lasts 3 seconds for Judgment or 4 for Grand Judgment at every rank.',
      'La provocación de jefes dura 3 segundos con Juicio o 4 con Gran Juicio en todos los rangos.',
    ],
    [
      'Committed attacks, victim-specific mechanics and fixed patterns keep their native rules; area damage, phases, terrain and arena limits remain.',
      'Los ataques ya iniciados, las mecánicas con víctimas específicas y los patrones fijos conservan sus reglas; se mantienen el daño de área, las fases y los límites del terreno y la arena.',
    ],
    [
      'Shadow Step grants 30% movement for 4–5.75 s and leaves a stationary decoy for 1.5–3.25 s. Enemies targeting you attack it instead. Existing attacks and area damage remain dangerous. Only bosses and captains you hit with a manual attack skill see through it. Basic shots, Resonant Shot, automatic Hawk and allies preserve the deception.',
      'Paso sombrío aumenta tu velocidad un 30 % durante 4–5,75 s y deja un señuelo inmóvil durante 1,5–3,25 s. Quienes te tenían en la mira lo atacan. Los ataques ya iniciados y el daño de área siguen siendo peligrosos. Solo te descubren los jefes y capitanes a los que aciertes con una habilidad ofensiva manual. Los disparos básicos, el disparo resonante, el halcón automático y tus aliados no te delatan.',
    ],
    [
      'Sela teaches Companion Rally separately. It needs living nearby allies with line of sight; with none it spends no cooldown.',
      'Sela enseña Arenga por separado. Necesita aliados vivos cercanos con línea de visión; sin ellos no consume reutilización.',
    ],
    [
      'Rally reaches 350–490 units and grants 15–27% movement and 8–20% basic attack speed for 4–5.4 s. Allies follow your manual or automatic target as it changes. Without one they fight normally. Healing and survival take priority.',
      'Arenga alcanza 350–490 unidades. Durante 4–5,4 s, aumenta la velocidad de movimiento un 15–27 % y la de los ataques básicos un 8–20 %. Los aliados te siguen al cambiar de objetivo, tanto manual como automático. Sin objetivo luchan como de costumbre. Curar y ponerse a salvo tienen prioridad.',
    ],
    [
      'It does not accelerate special preparation, special/healing cooldowns or grant a dash.',
      'No acelera la preparación de especiales ni la recuperación de estos o de curación, ni concede una embestida.',
    ],
    [
      'Dizzy still slows movement and recovery.',
      'El Mareo sigue reduciendo la velocidad de movimiento y la de recuperación.',
    ],
    ['Armor applies first.', 'La armadura se aplica primero.'],
    [
      'Protective music acts next. Each distinct ward then reduces the remaining damage in cast order. Recasting refreshes only that ward. Shield Stance applies last.',
      'Después actúa la música protectora. Cada barrera distinta reduce el daño restante en orden de aplicación. Repetir una barrera solo la renueva a ella. La Postura de Escudo se aplica al final.',
    ],
    [
      'Stance stops Skill 1 and reduces other outgoing damage to 60%; its cooldown starts when lowered or expired. It shortens new Slow and Dizzy effects and the delay from Dizzy by 35%–70% according to rank, without changing existing effects.',
      'La postura detiene la habilidad 1 y reduce al 60 % el resto del daño infligido; su reutilización empieza al bajar o terminar la postura. Acorta la Ralentización, el Mareo y la demora de reutilización entre un 35 % y un 70 % según el rango, sin cambiar los efectos existentes.',
    ],
    [
      'Soldier survival guard grants actual immunity while active.',
      'La guardia de supervivencia del soldado concede inmunidad real mientras está activa.',
    ],
    [
      'Immunity blocks damage and on-hit Slow and Dizzy, but not solid terrain, or the area-based Silence restriction.',
      'La inmunidad bloquea daño, Ralentización y Mareo por impacto, pero no terreno sólido ni el Silencio de área.',
    ],
    ['No class’s Skill 8 grants immunity.', 'La habilidad 8 de ninguna clase concede inmunidad.'],
    [
      'Dust cover protects the caster from selection and incoming targeted shots, not area damage.',
      'La cobertura de polvo impide seleccionar al lanzador como objetivo y recibir disparos dirigidos, pero no daño de área.',
    ],
    ['A shove obeys terrain collision.', 'Un empujón respeta las colisiones del terreno.'],
    [
      'Thornfang’s forced scatter briefly overrides movement commands;',
      'La dispersión forzada de Thornfang anula brevemente las órdenes de movimiento;',
    ],
    [
      'ordinary knockbacks can cause Concussion: movement and new noncritical attacks stop, unfinished preparation is interrupted, and cooldowns pause. Ongoing treatments continue. Concussion cannot refresh while active and grants 1.5s of protection after recovery. Damaging knockbacks and Implosion add 100% of the caster’s basic attack per 50 units of movement blocked by solid terrain after resistance. A blocked distance of 25 units adds 50%. Shield Reposition, Crosswind and Floodgate Turn use the same rule and deal no direct damage. Only Shield Reposition and Floodgate Turn cause Concussion on impact among these three. Invisible encounter limits and forced scatter cause no impact damage. Shield Stance reduces new displacement, Concussion duration and impact force. Scripted boss controls retain their own rules.',
      'los empujones ordinarios pueden causar Conmoción: detienen el movimiento y los ataques nuevos que no sean críticos, interrumpen la preparación incompleta y detienen la recuperación de las habilidades. Los tratamientos en curso continúan. No se renueva mientras está activa y concede 1,5 s de protección al terminar. Los empujones con daño e Implosión añaden un 100 % del ataque básico del lanzador por cada 50 unidades de desplazamiento que impida el terreno sólido tras aplicar la resistencia. Si impide 25 unidades, añaden un 50 %. Recolocación del escudo, Viento cruzado y Giro de compuerta siguen la misma regla y no infligen daño directo. De las tres, solo Recolocación del escudo y Giro de compuerta causan Conmoción al chocar. Los límites invisibles del encuentro y la dispersión forzada no causan daño por impacto. La Postura de Escudo reduce los nuevos desplazamientos, la duración de Conmoción y la fuerza del impacto. Los controles especiales de los jefes mantienen sus reglas.',
    ],
    [
      'Ground warning shapes show the affected area, while their label follows the caster;',
      'Las marcas de advertencia en el suelo muestran el área afectada y su etiqueta sigue al lanzador;',
    ],
    [
      'a warning alone applies no damage or condition.',
      'una advertencia por sí sola no causa daño ni estados.',
    ],
    [
      'Hero skill healing is separate from Ranger support over time.',
      'La curación por habilidades de tu personaje es independiente del apoyo gradual de exploradores.',
    ],
    [
      'Eligible ranged enemies and selected captains/bosses treat injured living allies in an area, with eligible leaders included.',
      'Los enemigos a distancia habilitados y ciertos capitanes o jefes curan a aliados vivos heridos dentro de un área, incluidos líderes que cumplen las condiciones.',
    ],
    ['Base enemy support restores ', 'El apoyo enemigo básico restaura un '],
    ['% of the recipient’s maximum HP over ', '% de los PV máximos del destinatario durante '],
    [
      ' seconds, with their strength varying by encounter, beginning at ',
      ' segundos, con potencia variable por encuentro, a partir de ',
    ],
    ['% HP or less on a ', '% de PV o menos, con una reutilización de '],
    [
      's cooldown. Allies arriving to regroup can receive care at ',
      ' s. Los aliados que llegan a reagruparse pueden recibir curación a ',
    ],
    [
      '% HP or less, even before the healer joins combat.',
      '% de PV o menos, incluso antes de que el sanador entre en combate.',
    ],
    [
      'Dizzy delays the next skill, not ongoing healing pulses.',
      'El Mareo retrasa la siguiente habilidad, no los pulsos de curación en curso.',
    ],
    [
      'Siphon instead heals from HP actually taken;',
      'Drenar cura según los PV realmente arrebatados;',
    ],
    [
      'each leader’s own recovery techniques work separately.',
      'las técnicas de recuperación de cada líder actúan por separado.',
    ],
    ['Ordinary enemies give ', 'Los enemigos comunes conceden el '],
    ['% of listed XP.', '% de la experiencia indicada.'],
    [
      'A level advantage of 0 / 1 / 2 / 3 / 4 or more leaves ',
      'Una ventaja de nivel de 0 / 1 / 2 / 3 / 4 o más deja un ',
    ],
    [
      '% of XP and crowns. Crowns do not take the ordinary-XP reduction.',
      '% de experiencia y coronas. Las coronas no reciben la reducción propia de XP de enemigos comunes.',
    ],
    ['Both rewards round down.', 'Ambas recompensas se redondean hacia abajo.'],
    ['Next level: ', 'Siguiente nivel: '],
    [' × current level).', ' × nivel actual).'],
    ['Per level: 1 discipline point and ', 'Por nivel: 1 punto de disciplina y '],
    [' maximum HP.', ' PV máximos.'],
    ['strength +', 'fuerza +'],
    ['power; vitality +', 'poder; vitalidad +'],
    [' HP; movement +', ' PV; movimiento +'],
    [' speed per rank. Rank limits: ', ' velocidad por rango. Límites de rango: '],
    ['Cooldown training: ', 'Entrenamiento de recuperación: '],
    [
      '% of the original wait per rank, up to ',
      '% de la espera original por rango, hasta una reducción del ',
    ],
    ['% reduction.', '%.'],
    ['Your armor: ', 'Tu armadura: '],
    ['including equipment and reforges.', 'incluidos equipo y reforjas.'],
    [
      'Music, separate wards and Shield Stance then reduce damage in that order;',
      'La música, cada barrera y la Postura de Escudo reducen el daño en ese orden;',
    ],
    ['immunity stops the hit.', 'la inmunidad detiene el impacto.'],
    ['Hits share a rolling ', 'Los impactos comparten una ventana móvil de '],
    ['-second total for each target.', ' segundos por objetivo.'],
    ['Below the threshold, damage is unchanged.', 'Por debajo del umbral, el daño no cambia.'],
    [
      'Above it: threshold + tail × ln(1 + (raw damage − threshold) / tail).',
      'Por encima: umbral + cola × ln(1 + (daño bruto − umbral) / cola).',
    ],
    [
      'Each hit deals the increase in that total.',
      'Cada impacto inflige el incremento correspondiente de ese total.',
    ],
    [
      'During an opening, both figures are multiplied by ',
      'Durante una oportunidad, ambas cifras se multiplican por ',
    ],
    [
      'Ordinary creatures, guardians and ringleaders can seek help below ',
      'Criaturas comunes, guardianes y cabecillas pueden solicitar ayuda por debajo de ',
    ],
    ['A retreat seeks reachable allies within ', 'Una retirada busca aliados alcanzables en '],
    [
      'Continued pursuit can lead to another local retreat and more allies. Fleeing enemies can use their 1.2-second pursuit burst. Slow or Dizzy halves their speed even during the burst.',
      'Perseguirlos puede provocar otra retirada local y atraer más aliados. Al huir, pueden acelerar durante 1,2 segundos como al perseguirte. La lentitud o el mareo reducen su velocidad a la mitad incluso al acelerar.',
    ],
    [
      'The foe takes half damage while preparing to withdraw, withdrawing or making a tactical escape;',
      'El enemigo recibe la mitad del daño al prepararse para retirarse, retirarse o escapar tácticamente;',
    ],
    [
      'that protection ends when it settles or abandons the retreat.',
      'esa protección termina al detenerse o abandonar la retirada.',
    ],
  ];
  const technicalPhrases = [
    [' · ', ' · '],
    ['Skill ', 'Habilidad '],
    [' questions', ' preguntas'],
    ['Your ', 'Tu '],
    ['Normal daytime: Level ', 'Normal de día: nivel '],
    ['Level ', 'Nivel '],
    ['Rank ', 'Rango '],
    [' (not learned)', ' (sin aprender)'],
    ['HP', 'PV'],
    [' MP', ' PM'],
    ['damage', 'daño'],
    ['maximum health', 'salud máxima'],
    ['maximum HP', 'PV máximos'],
    ['max HP', 'PV máximos'],
    ['base damage', 'daño base'],
    ['recovery ', 'recuperación '],
    ['Charged recovery:', 'Recuperación cargada:'],
    ['Charge ', 'Carga '],
    ['Charged ', 'Cargado '],
    ['Tap ', 'Toque '],
    [' seconds', ' segundos'],
    [' second', ' segundo'],
    [' paces', ' pasos'],
    ['radius ', 'radio '],
    ['reach ', 'alcance '],
    ['cooldown', 'tiempo de reutilización'],
    ['warning ', 'advertencia '],
    ['Summon limit:', 'Límite de invocación:'],
    [' normal / ', ' normal / '],
    [' (TRUE ', ' (TRUE '],
    ['normal speed', 'velocidad normal'],
    [' below ', ' por debajo de '],
    [' above ', ' por encima de '],
    [' allies', ' aliados'],
    [' enemies', ' enemigos'],
    ['companion', 'compañero'],
    ['attack', 'ataque'],
    ['healing', 'curación'],
    ['Armor ', 'Armadura '],
    ['before defenses', 'antes de las defensas'],
    [' per rank', ' por rango'],
    ['No visited encounter yet.', 'Aún no has visitado este encuentro.'],
    [
      'These base figures change with night and TRUE form.',
      'Estas cifras base cambian de noche y en forma TRUE.',
    ],
    ['Visited encounters:', 'Encuentros visitados:'],
    ['Ordinary', 'Común'],
    ['Guardian', 'Guardián'],
    ['Ringleader', 'Cabecilla'],
    ['Captain', 'Capitán'],
    ['Normal boss', 'Jefe normal'],
    ['TRUE boss', 'Jefe TRUE'],
    ['Passive — ', 'Pasiva — '],
    ['Support — ', 'Apoyo — '],
    ['Attacks:', 'Ataques:'],
    ['Attack ', 'Ataque '],
    ['threshold ', 'umbral '],
    ['tail ', 'cola '],
    ['frontal arc', 'arco frontal'],
    ['circular area', 'área circular'],
    ['straight lane', 'línea recta'],
    ['reinforcements', 'refuerzos'],
    ['projectile volley', 'descarga de proyectiles'],
    ['expanding ring', 'anillo expansivo'],
    ['scattered canisters', 'recipientes dispersos'],
    ['defensive formation', 'formación defensiva'],
    ['linked charge lanes', 'carriles de carga enlazados'],
    ['alternating marked ground', 'suelo marcado alternado'],
    ['sweeping arc', 'arco de barrido'],
    ['marked area', 'área marcada'],
    ['slow', 'ralentizar'],
    ['immunity', 'inmunidad'],
    ['summons', 'invocaciones'],
    ['ranged', 'a distancia'],
    ['melee', 'cuerpo a cuerpo'],
    ['ordinary', 'común'],
    ['ringleader', 'cabecilla'],
    ['captain', 'capitán'],
    ['guardian', 'guardián'],
    ['damage ×', 'daño ×'],
    ['heals ', 'cura '],
    ['HP or less', 'PV o menos'],
    ['MP or less', 'PM o menos'],
    ['over ', 'durante '],
    ['per living', 'por cada '],
    ['at your level', 'a tu nivel'],
  ];
  const archiveTechnicalCopy = [
    // Whole metric labels precede shorter Archive terms.
    ["Basic attack interval: ", "Intervalo de ataque básico: "],
    ["Binding with one Tired stack: ", "Vínculo con un nivel de Cansancio: "],
    ["Binding with two Tired stacks: ", "Vínculo con dos niveles de Cansancio: "],
    ["Preparation time: ", "Tiempo de preparación: "],
    ["Initial target range: ", "Alcance inicial del objetivo: "],
    ["Maximum flight path: ", "Recorrido máximo del halcón: "],
    ["Root duration: ", "Duración de la inmovilización: "],
    ["Cooldown against captains and bosses: ", "Recuperación contra capitanes y jefes: "],
    ["Damage per arrow: ", "Daño por flecha: "],
    ["Maximum arrows per enemy: ", "Máximo de flechas por enemigo: "],
    ["Radius: ", "Radio: "],
    ["Primary healing: ", "Curación principal: "],
    ["Treatment duration: ", "Duración del tratamiento: "],
    ["Lingering ticks: ", "Pulsos posteriores: "],
    ["Healing per tick: ", "Curación por pulso: "],
    ["Total including lingering healing: ", "Curación total con los pulsos posteriores: "],
    ["Healing per ally: ", "Curación por aliado: "],
    ["Movement speed: ", "Velocidad de movimiento: "],
    ["Duration: ", "Duración: "],
    ["Companion movement: ", "Velocidad de movimiento de los compañeros: "],
    ["Companion basic attack speed: ", "Velocidad de ataque básico de los compañeros: "],
    ["Damage at full HP: ", "Daño con todos los PV: "],
    ["Damage at 20% HP or less: ", "Daño con un 20 % de PV o menos: "],
    ["Time to impact: ", "Tiempo hasta el impacto: "],
    [" · Slow duration: ", " · Duración de Ralentización: "],
    ["Push distance: ", "Distancia de empuje: "],
    ["Concussion duration: ", "Duración de Conmoción: "],
    ["Maximum leap distance: ", "Distancia máxima del salto: "],
    ["Leap duration: ", "Duración del salto: "],
    ["First hit damage: ", "Daño del primer impacto: "],
    ["Aim range: ", "Alcance al apuntar: "],
    ["Total flight distance: ", "Recorrido total: "],
    ["Damage retained per hit: ", "Daño que conserva tras cada impacto: "],
    ["Armor reduction: ", "Reducción de armadura: "],
    ["Armor reduction duration: ", "Duración de la reducción de armadura: "],
    ["Follow-up attackers: ", "Atacantes de apoyo: "],
    ["Emergency treatment duration: ", "Duración de la cura de emergencia: "],
    ["Arrival damage: ", "Daño al llegar: "],
    ["Retaliation damage: ", "Daño por represalia: "],
    ["% bonus", "% adicional"],
    ["% max HP", "% de los PV máximos"],

    ['Exact calculation', 'Cálculo exacto'],
    ['Automatic combat healing: hero below 70% HP, companions below 60%. Heal Rank ', 'Curación automática en combate: personaje por debajo del 70% de salud, compañeros por debajo del 60%. Rango de Curación '],
    [
      ' Manual care can treat any wounded living ally.',
      ' La curación manual puede atender a cualquier aliado vivo herido.',
    ],
    [
      'On the first Slow hit, heroes and companions recover cooldowns at ',
      'En el primer impacto de Ralentización, héroes y compañeros recuperan sus habilidades al ',
    ],
    ['Each successful Slow hit adds ', 'Cada impacto efectivo de Ralentización añade '],
    [
      's to its authored duration. The longest remaining duration wins, not the sum.',
      ' s a su duración prevista. Prevalece la mayor duración restante; no se suman.',
    ],
    [
      'Recovery speed is the first-hit rate / (1 + (stacks - 1) × stack penalty): ',
      'La velocidad de recuperación es la tasa del primer impacto / (1 + (acumulaciones - 1) × penalización por acumulación): ',
    ],
    [' for allies; ', ' para aliados; '],
    [' for enemies. ', ' para enemigos. '],
    [
      'Eligible Slow hits add their adjusted duration × ',
      'Los impactos de Ralentización que cumplen los requisitos añaden su duración ajustada × ',
    ],
    [
      '% to eligible recovering allied cooldowns, or ',
      '% a los tiempos de reutilización aliados aplicables que aún se recuperan, o un ',
    ],
    [
      '% for enemies. Ready skills gain no debt.',
      '% para enemigos. Las habilidades ya listas no reciben deuda.',
    ],
    [
      ' stacks: later hits refresh duration but do not increase the stack or add cooldown debt. ',
      ' acumulaciones: los impactos posteriores renuevan la duración sin aumentar las acumulaciones ni añadir demora a las habilidades. ',
    ],
    [
      'For heroes and companions, Slow stops accumulating at ',
      'Para héroes y compañeros, la Ralentización deja de acumularse al llegar a ',
    ],
    [
      'Enemy Slow has no stack ceiling. ',
      'La Ralentización aplicada a los enemigos no tiene límite de acumulaciones. ',
    ],
    [
      'The Ash Sentinel’s closed-armor multiplier is 65%; the Stone Colossus’s exposed-core multiplier is 125%. These apply before other passive defenses and burst compression, so they are not final damage percentages. Some captains gain protection from their followers. Clear the warning, then strike during the opening.',
      'El multiplicador de armadura cerrada de Ash Sentinel es del 65 %; el del núcleo expuesto de Stone Colossus es del 125 %. Se aplican antes de otras defensas pasivas y de la compresión de daño acumulado, así que no representan porcentajes finales de daño. Algunos capitanes reciben protección de sus seguidores. Esquiva la advertencia y golpea durante la oportunidad.',
    ],
    [' per engaged summoned Archer within ', ' por arquero invocado en combate dentro de '],
    [' per engaged summoned Orc within ', ' por orco invocado en combate dentro de '],
    [' paces, max ', ' pasos, máximo '],
    ['; those Orcs deal +', '; esos orcos causan un +'],
    [
      's. With living field companions, at least two distinct attackers must contribute.',
      ' s. Con compañeros vivos en el campo, deben participar al menos dos atacantes distintos.',
    ],
    [
      'Tap Frost Bolt: damage and slow one foe for ',
      'Toque: Proyectil de Escarcha daña y ralentiza a un enemigo durante ',
    ],
    [
      's. Charge Frost Burst: slow nearby enemies for ',
      ' s. Carga: Explosión de Escarcha ralentiza a los enemigos próximos durante ',
    ],
    [': base recovery ', ': reutilización básica '],
    [' seconds. Charged total damage: ×', ' segundos. Daño cargado total: ×'],
    [' Root duration: ', ' Duración de la inmovilización: '],
    [' Tap Slow: ', ' Ralentización al toque: '],
    [' seconds; charged Slow: ', ' segundos; ralentización cargada: '],
    [' seconds on a fresh hit.', ' segundos en un impacto sin ralentización previa.'],
    [
      'Each TRUE boss victory permanently unlocks a miniature companion in Barracks → Company → Boss pet collection. Each pet replaces a normal companion slot; pets do not summon. Little Treasurer alone can gather tribute and join resource expeditions; other pets do not perform labor.',
      'Cada victoria contra un jefe TRUE desbloquea permanentemente un compañero en miniatura en Cuartel → Compañía → Colección de mascotas de jefes. Cada mascota ocupa una plaza normal y no invoca criaturas. Solo Little Treasurer puede recoger tributos y participar en expediciones de recursos; las demás mascotas no realizan trabajos.',
    ],
    [
      ' seconds of Slow on a real hit. Normal cooldown, Silence, line of sight and terrain still apply. Ranger care and charged second attacks have their own recovery and interruption rules.',
      ' segundos de Ralentización al impactar. Siguen vigentes la reutilización normal, Silencio, línea de visión y terreno. Los cuidados del explorador y los segundos ataques cargados tienen reglas propias de recuperación e interrupción.',
    ],
    ['In combat, healing begins at ', 'En combate, la curación comienza al '],
    [
      ' seconds per Ranger. Outside combat, any wounded living ally can receive care.',
      ' segundos por explorador. Fuera de combate se puede atender a cualquier aliado vivo herido.',
    ],
    ['% of maximum HP, up to missing health', '% de los PV máximos, hasta la salud que falta'],
    [
      '; once per encounter. A hit from behind interrupts this recovery. Incoming damage multiplier while preparing: ',
      '; una vez por encuentro. Un impacto por detrás interrumpe esta recuperación. Multiplicador del daño recibido durante la preparación: ',
    ],
    ['Charged circle', 'Carga circular'],
    ['Charged cone', 'Carga en cono'],
    ['Charged line', 'Carga en línea'],
    [' · up to 1 target(s)', ' · hasta 1 objetivo'],
    [
      'Move and recover skill cooldowns more slowly. Repeated Slow hits suppress recovery further and add lasting cooldown debt.',
      'El movimiento y la recuperación de habilidades se ralentizan. Los impactos repetidos de Ralentización reducen aún más la recuperación y añaden una deuda de reutilización que persiste.',
    ],
    [
      '% under stronger Rogue snares; ordinary enemy pursuit is 50%. Every Slow hit adds ',
      '% bajo las trampas de pícaro más fuertes; la persecución enemiga normal queda al 50 %. Cada impacto de Ralentización añade ',
    ],
    [
      's to its authored duration; Ringleader Rogue snares last 2.95s.',
      ' s a su duración prevista; las trampas de pícaro de los cabecillas duran 2.95 s.',
    ],
    [
      'The longest remaining duration wins, but overlapping hits increase recovery suppression and add debt to unfinished skill cooldowns.',
      'Prevalece la mayor duración restante, pero los impactos superpuestos reducen más la recuperación y añaden deuda a los tiempos de reutilización aún pendientes.',
    ],
    [
      'Stack strength clears when Slow expires; accumulated cooldown debt remains.',
      'La intensidad acumulada se borra cuando termina la Ralentización; la deuda de reutilización acumulada permanece.',
    ],
    [
      'Preparation, warnings and healing pulses are not delayed, and skills are never outright blocked by Slow.',
      'La preparación, las advertencias y los pulsos de curación no se retrasan, y la Ralentización nunca bloquea por completo las habilidades.',
    ],
    ['Active', 'Activo'],
    [', self-regeneration ', ', regeneración propia del '],
    [
      'Before shields and wards: max(3, incoming damage − armor × ',
      'Antes de escudos y barreras: max(3, daño recibido − armadura × ',
    ],
    ['% of maximum HP; tail ', '% de los PV máximos; cola '],
    [
      'Charged Cataclysm gives a stronger but shorter burst window than the longer Skill 4 vulnerability.',
      'Cataclismo cargado ofrece una oportunidad más intensa pero más breve que la vulnerabilidad prolongada de la habilidad 4.',
    ],
    ['% HP. A foe at least ', '% de PV. Un enemigo al menos '],
    [
      ' level below you can react to that disadvantage; otherwise ',
      ' nivel por debajo de ti puede reaccionar a esa desventaja; de lo contrario, ',
    ],
    [
      ' living attackers must focus it. Nearby companions do not count unless they are actually attacking that foe. Enemies ',
      ' atacantes vivos deben concentrarse en él. Los compañeros cercanos solo cuentan si realmente atacan a ese enemigo. Los enemigos ',
    ],
    [
      ' or more levels above you do not use rogue tactics.',
      ' o más niveles por encima de ti no usan tácticas de pícaro.',
    ],
    [
      'At your level, summoning bosses and captains need at most ',
      'A tu nivel, los jefes y capitanes invocadores necesitan como máximo ',
    ],
    [
      ' living summoned ally, with the next summoning not yet ready.',
      ' aliado invocado vivo, con la siguiente invocación aún en recuperación.',
    ],
    [
      ' and Dreadmaw can also act cunningly under that same summon condition.',
      ' y Dreadmaw también pueden actuar con astucia bajo esa misma condición de invocación.',
    ],
    [' paces; one ally is enough.', ' pasos; basta con un aliado.'],
    [
      'Ringleaders, captains and bosses have distinct basic maneuvers and stronger situational tricks. Watch the cast progress while they move: these are choices, not an automatic pair of attacks. Some commanders rally living troops or refill nearby defeated guard posts; their usual summoned creatures remain separate.',
      'Cabecillas, capitanes y jefes tienen maniobras básicas propias y recursos situacionales más potentes. Observa la preparación mientras se mueven: son decisiones, no una pareja automática de ataques. Algunos mandos reúnen tropas vivas o reponen puestos cercanos de guardias derrotados; sus criaturas invocadas habituales siguen siendo independientes.',
    ],
    ['Power Strike grants a self-only ', 'Golpe potente concede solo al soldado una barrera del '],
    ['% ward for ', '% durante '],
    [
      ' seconds; it works alongside a Paladin ward. Soldier emergency immunity remains 2.5 seconds at half health or less, with 8-second recovery. A Ranger may launch its ready Triple Shot before falling back from an enemy within ',
      ' segundos; actúa junto con la barrera del paladín. La inmunidad de emergencia del soldado sigue durando 2,5 segundos con la mitad de salud o menos, con 8 segundos de recuperación. Un Ranger puede usar Disparo triple si está listo antes de retirarse de un enemigo situado a menos de ',
    ],
    [
      ' units. At any range, each arrow that hits applies its own effect for 3 seconds. Armor Break cuts armor by 20%. Weaken cuts damage dealt and healing given by 10%. Wither cuts healing received by 25%.',
      ' unidades. A cualquier distancia, cada flecha que acierta aplica su efecto durante 3 segundos. La primera reduce la armadura un 20%. Debilitamiento reduce el daño infligido y la curación realizada un 10%. Marchitamiento reduce la curación recibida un 25%.',
    ],
    [
      'Recruitment is free, with one individual per boss. Resting and fallen pets remain in your company, retaining their health. Treat or recover them with the normal Barracks services; recruiting the same pet again cannot replace treatment. Pets inherit hero-level health, Companion Vitality and Expedition bonuses like troops. Ranged pets keep their distance when space permits and can attack while repositioning. Attacks need a clear line. Their first skill needs no further lessons. Learning your second hero skill from Mira in Millhaven also unlocks their charged second skill. Charge preparation, interruption, Slow and Silence affect them as they affect other companions. Pets share your company’s field limit.',
      'El reclutamiento es gratuito, con un individuo por jefe. Las mascotas en descanso o caídas siguen en tu compañía y conservan su salud. Trátalas o recupéralas mediante los servicios normales del cuartel; volver a reclutar la misma mascota no sustituye el tratamiento. Heredan salud según el nivel de tu personaje, Vitalidad de Compañeros y bonificaciones de Expedición, como las tropas. Las mascotas a distancia se separan del enemigo cuando hay espacio y pueden atacar mientras se recolocan. Sus ataques requieren una línea despejada. La primera habilidad no necesita más lecciones. Aprender tu segunda habilidad con Mira en Millhaven también desbloquea su segunda habilidad cargada. Preparación, interrupción, Ralentización y Silencio les afectan como a los demás compañeros. Comparten el límite de integrantes en el campo de tu compañía.',
    ],
    ['A miniature companion inspired by ', 'Un compañero en miniatura inspirado en '],
    ['Shared Training', 'Entrenamiento compartido'],
    ['Shared Strength', 'Fuerza compartida'],
    [' passes ', ' transmite un '],
    ['% of those bonuses.', '% de esas bonificaciones.'],
    ['Each companion adds 10% inheritance and 2% max HP per Mastery point through point 10, then 5% max HP per point through 18. Each inheritance track stops at 100%. Neri’s training adds to personal HP bonuses, even for future recruits.',
      'Cada compañero gana un 10% de herencia y un 2% de PV máximos por punto de maestría hasta el punto 10. Después gana un 5% de PV máximos por punto hasta el 18. Cada categoría de herencia tiene un límite del 100%. El entrenamiento de Neri se suma a los PV de cada compañero, incluidos los futuros reclutas.'],
    ['Companion Vitality adds ', 'Vitalidad de Compañeros añade un '],
    ['% of base companion HP per rank.', '% de los PV básicos del compañero por rango.'],
    ['Healing begins at ', 'La curación comienza al '],
    ['% HP or less. Heal Rank ', '% de PV o menos. Rango de curación '],
    [' seconds base per healer, reduced by Shared Training. Outside combat or with manual care, any wounded living ally can receive a first Heal.', ' segundos de recarga base por sanador, reducidos por Entrenamiento compartido. Fuera de combate o con curación manual, cualquier aliado vivo herido puede recibir una primera Curación.'],
    ['Mana recovery begins at ', 'La recuperación de maná comienza al '],
    ['% MP or less. Rank ', '% de PM o menos. Rango '],
    [' HP over ', ' PV durante '],
    [' MP over ', ' PM durante '],
    ['; cost ', '; coste '],
    [' MP, rounded up', ' PM, redondeado hacia arriba'],
    ['Combo expires after ', 'El combo caduca tras '],
    [' seconds. Charged damage: ×', ' segundos. Daño cargado: ×'],
    [' Slow lasts ', ' La Ralentización dura '],
    ['Sword Combo', 'Combo de Espada'],
    ['Sundering Strike', 'Golpe Hendidor'],
    ['Shield Stance / Shield Bash', 'Postura de Escudo / Golpe de Escudo'],
    ['Judgment', 'Juicio'],
    ['Holy Area / Consecrated Wave', 'Área Sagrada / Ola Consagrada'],
    ['Vanguard Rush', 'Avance de Vanguardia'],
    ['Holy Assault / Oath Strike', 'Asalto Sagrado / Golpe del Juramento'],
    ['Sanctuary Oath / Last Bastion', 'Juramento del Santuario / Último Bastión'],
    ['Arcane Combo', 'Combo Arcano'],
    ['Frost Bolt', 'Proyectil de Escarcha'],
    ['Spell Interrupt / Silence Field', 'Interrupción de Hechizo / Campo de Silencio'],
    ['Arcane Fracture', 'Fractura Arcana'],
    ['Implosion / Force Wave', 'Implosión / Ola de Fuerza'],
    ['Earth Surge', 'Embestida de Tierra'],
    ['Arcane Chain / Chainstorm', 'Cadena Arcana / Tormenta de Cadenas'],
    ['Waterball / Arcane Cataclysm', 'Bola de Agua / Cataclismo Arcano'],
    ['Bow Combo', 'Combo de Arco'],
    ['Shadow Pin', 'Sombra clavada'],
    ['Field Treatment / Party Heal', 'Cura de campaña / Curación de grupo'],
    ['Shadow Step', 'Paso sombrío'],
    ['Decoy duration', 'Duración del señuelo'],
    ['Shadow Step / Rally', 'Paso sombrío / Arenga'],
    ['Heartseeker / Arrow Rain', 'Buscacorazones / Lluvia de flechas'],
    ['Arrow Volley', 'Descarga de flechas'],
    [' arrows · radius ', ' flechas · radio '],
    [' · reach ', ' · alcance '],
    ['Repelling Shot / Vaulting Shot', 'Disparo repulsivo / Disparo acrobático'],
    ['Echoes of Life', 'Ecos de vida'],
    ['Last Breath', 'Último aliento'],
    ['Armorbreaker', 'Rompearmaduras'],
    ['Piercing Arrow', 'Flecha perforante'],
    ['The Last Lesson / Countermand', 'La última lección / Contraorden'],
    ['Rapid Deployment: Wolves move +', 'Despliegue Rápido: los lobos se mueven un +'],
    ['Structural Consolidation: reduction ', 'Consolidación Estructural: reducción del '],
    ['Groundwater Recharge: heals ', 'Recarga Subterránea: cura un '],
    [' max HP/s on own live mud', ' de los PV máximos/s sobre su propio lodo activo'],
    [
      'Emergency Stabilization: once below half HP, mitigation ',
      'Estabilización de Emergencia: al bajar por primera vez de la mitad de PV, mitigación del ',
    ],
    ['Contractual Protection: base mitigation ', 'Protección Contractual: mitigación básica del '],
    [
      ' per living Archer under his command, max three',
      ' por arquero vivo bajo su mando, máximo tres',
    ],
    [' each).', ' cada uno).'],
    [
      'Self-Assembly: core-closed mitigation ',
      'Autoensamblaje: mitigación con el núcleo cerrado del ',
    ],
    ['); core relock heals ', '); volver a cerrar el núcleo cura un '],
    [' max HP (TRUE ', ' de los PV máximos (TRUE '],
    ['Chain of Command: base mitigation ', 'Cadena de Mando: mitigación básica del '],
    [
      ' per nearby Orc under his command; those Orcs deal +',
      ' por orco cercano bajo su mando; esos orcos causan un +',
    ],
    [' per Orc, +', ' por orco, +'],
    [' Orc damage).', ' de daño de orco).'],
    ['Aerial Superiority: base mitigation ', 'Superioridad Aérea: mitigación básica del '],
    ['; after completed offensive flight ', '; tras completar un vuelo ofensivo, '],
    ['Regimental Cohesion: base mitigation ', 'Cohesión del Regimiento: mitigación básica del '],
    ['; with active guarded Dress Ranks ', '; con formación protegida activa de Dress Ranks, '],
    ['Emergency Provisioning: below ', 'Aprovisionamiento de Emergencia: por debajo de '],
    [' HP, self-regeneration ', ' PV, regeneración propia del '],
    [' max HP/s alone or ', ' de los PV máximos/s en solitario o '],
    ['/s near Ash beasts, total cap ', '/s cerca de bestias de ceniza, límite total del '],
    ['/s, cap ', '/s, límite del '],
    ['); heals injured nearby Ash beasts.', '); cura a bestias de ceniza heridas cercanas.'],
    ["Veteran's Instinct: ", 'Instinto de Veterano: '],
    [' damaging hits within ', ' impactos dañinos en '],
    ['s grant ', ' s conceden una mitigación del '],
    [' mitigation for ', ' durante '],
    [' for ', ' durante '],
    ['); cooldown ', '); reutilización de '],
    ['s cooldown.', ' s de reutilización.'],
    ['Prolonged Exposure: regular Dizzy +', 'Exposición Prolongada: Mareo regular +'],
    [', phase +', ', en fase +'],
    ['Mohs Hardness. Malachite gives him 4% protection. At 75%, 50% and 25% HP he adds quartz, corundum and diamond, bringing it to 11%, 20% and 30%. He keeps all three even if healed, until the fight resets. Piercing attacks bypass the protection.',
      'Dureza de Mohs. La malaquita le da un 4% de protección. Al quedarle un 75%, un 50% y un 25% de vida añade cuarzo, corindón y diamante. Así llega al 11%, al 20% y al 30% de protección. Aunque lo curen, conserva lo ganado hasta que se reinicie el combate. Los ataques perforantes ignoran esta protección.'],
    ['Strain Hardening: ', 'Endurecimiento por Esfuerzo: '],
    [' mitigation per damaging hit, up to ', ' de mitigación por impacto dañino, hasta '],
    [', refreshed for ', ', renovada durante '],
    [
      'Disgorgement gives Crag +1 damage for every 50 crowns you carry when he joins combat. The bonus stays fixed for the fight. You keep your crowns.',
      '«Devolución de ganancias ilícitas» otorga a Crag +1 de daño por cada 50 coronas que lleves cuando entre en combate. La bonificación se mantiene durante la pelea. Conservas tus coronas.',
    ],
    ...cragTechniques,
    ['Hazard Pay: ', 'Pago por Riesgo: '],
    [' base protection plus ', ' de protección básica más '],
    [
      ' with living nearby Treasury guards; guards deal +',
      ' con guardias del Tesoro vivos cercanos; los guardias causan un +',
    ],
    ['Escalating Enforcement: ', 'Imposición Creciente: '],
    [' mitigation per real hit, max ', ' de mitigación por impacto real, máximo '],
    ['; full stacks deal +', '; con todas las acumulaciones causa un +'],
    ['Broodward: ', 'Protección de la Prole: '],
    [' protection per living broodling, max ', ' de protección por cría viva, máximo '],
    [' — calls drowned echoes', ' — invoca ecos ahogados'],
    [' — calls wolves', ' — invoca lobos'],
    [' — calls mirelings', ' — invoca criaturas del lodazal'],
    [' — calls Wraiths', ' — invoca espectros'],
    [' — calls archers', ' — invoca arqueros'],
    [' — calls Crown soldiers', ' — invoca soldados de la Corona'],
    [' — calls Ogre wardens', ' — invoca guardianes ogros'],
    [' — calls Orc guards', ' — invoca guardias orcos'],
    [' — calls Ash beasts', ' — invoca bestias de ceniza'],
    [' — calls reinforcements', ' — llama refuerzos'],
    [' — leaves danger on the ground', ' — deja un peligro en el suelo'],
    [' — inflicts Dizzy', ' — causa Mareo'],
    [': gradual healing of injured living allies.', ': curación gradual de aliados vivos heridos.'],
    ['; draws back ', '; recupera un '],
    ['% of HP actually taken', '% de los PV realmente arrebatados'],
    ['; drains ', '; drena un '],
    ['% of the hero’s maximum mana', '% del maná máximo de tu personaje'],
    ['s; restores ', ' s; restaura un '],
    [
      '% of maximum HP, up to missing health; recovery ',
      '% de los PV máximos, hasta la salud que falta; reutilización de ',
    ],
    ['TRUE', 'TRUE'],
    ['normal', 'normal'],
    ['paladin', 'paladín'],
    ['mage', 'maga'],
    ['rogue', 'pícara'],
    ['ranger', 'explorador'],
    ['Recruitable', 'Disponible para reclutar'],
    ['With you', 'Contigo'],
    ['Resting', 'En descanso'],
    ['Fallen', 'Caído'],
    ['single target', 'objetivo único'],
    ['circle', 'círculo'],
    ['cone', 'cono'],
    ['line', 'línea'],
    [' reach', ' de alcance'],
    ['× companion attack', '× ataque de compañero'],
    ['% damage against targets at or below ', '% de daño contra objetivos al '],
    ['% HP', '% de PV'],
    [' · up to ', ' · hasta '],
    [' target(s)', ' objetivos'],
    ['s recovery', ' s de recuperación'],
    [' · Slow ', ' · Ralentización '],
    [' · self-heal ', ' · curación propia del '],
    [' · self-ward ', ' · barrera propia del '],
    [' · heals one wounded ally within ', ' · cura a un aliado herido a menos de '],
    [
      '% of the pet’s maximum HP; clear line required',
      '% de los PV máximos de la mascota; requiere una línea despejada',
    ],
    ['-radius splash around the aimed enemy', ' de radio de área alrededor del enemigo elegido'],
    [
      '° fan from the pet toward the aimed enemy',
      '° de abanico desde la mascota hacia el enemigo elegido',
    ],
    [
      '-wide strip from the pet through the aimed enemy',
      ' de ancho de franja desde la mascota a través del enemigo elegido',
    ],
    [' · hits the aimed enemy only', ' · solo golpea al enemigo elegido'],
    [
      ' · dodgeable shot; effects require contact',
      ' · disparo esquivable; los efectos requieren contacto',
    ],
    [
      ' · clear line required; aim stays locked during the second skill’s 0.65s interruptible hold',
      ' · requiere una línea despejada; la puntería queda fijada durante los 0.65 s de preparación interrumpible de la segunda habilidad',
    ],
    ['Visited chamber', 'Sala visitada'],
    ['XP', 'XP'],
    [
      "Cindermaw's devoted disciple administers crops, livestock, meat, dairy, poultry, fisheries and their distribution across all five Crown provinces. He co-manages the whole Treasury with the Interior ministry and guards its Inner Vault. Ridge Tyrant oversees coin and accounts. I keep the records. The Lantern Wraiths have grown fond of Dreadmaw, and he returns their affection.",
      'El devoto discípulo de Cindermaw administra los cultivos, el ganado, la carne, los lácteos, las aves de corral, la pesca y su distribución en las cinco provincias de la Corona. Comparte la gestión de todo el Tesoro con el ministerio del Interior y protege su Cámara Interior. Ridge Tyrant supervisa las monedas y las cuentas. Yo conservo los registros. Los Lantern Wraiths le han tomado cariño a Dreadmaw, y él les corresponde.',
    ],
    [
      "Scornfang is Thornfang's Goblin disciple and Greenwood's Superintendent of Reclamation. He oversees decommissioning, remediation, salvage and relocation for the estate works. His authority belongs to that local office. The materials he recovers find their way into the estate's construction accounts. His Treasury is his reclamation office and private household, with receiving, cataloguing, equipment and guarded stores.",
      'Scornfang es el discípulo goblin de Thornfang y el superintendente de Recuperación de Greenwood. Supervisa el desmantelamiento, la restauración del terreno, el rescate de materiales y los traslados para las obras de la residencia. Su autoridad pertenece a ese cargo local. Los materiales recuperados figuran en las cuentas de construcción de la residencia. Su Tesoro es su oficina de recuperación y su vivienda, con recepción, catalogación, herramientas y almacenes vigilados.',
    ],
    [
      "Crag Tyrant is a horned humanoid mountain tyrant like his mentor, Ridge Tyrant. He guards the Treasury household, paid accounts, coin stores and its three separate caches. Crown riders on armored direwolves form his household security, with bunks, wolf bedding and saddle racks in their shared quarters. Wild Highland wolves keep their own dens. Crag regards steady wages and guarded shipments as sufficient reason for strict control. He answers to the Master of Coin; the mint and the province's government lie beyond his household duties.",
      'Crag Tyrant es un tirano montañés humanoide con cuernos, como su mentor, Ridge Tyrant. Protege a los residentes del Tesoro, las cuentas pagadas, las reservas de monedas y sus tres depósitos separados. Jinetes de la Corona sobre lobos gigantes acorazados forman su guardia, con literas, lechos para lobos y soportes de monturas en los alojamientos compartidos. Los lobos salvajes de las Highlands mantienen sus propias guaridas. Crag considera los salarios estables y los cargamentos protegidos razones suficientes para imponer un control estricto. Responde ante el Maestro de la Moneda; la ceca y el gobierno provincial quedan fuera de sus funciones domésticas.',
    ],
    [
      "Cinder Warlord inspects the Frontier on the Ashen Warlord's behalf. He visits roads, work details and occupied settlements, enforcing orders while markets and repair crews continue their work. His Mandatory Overtime can press up to seven nearby workers into a fight. Without workers present, there is no one for him to order forward.",
      'Cinder Warlord inspecciona la Frontier en nombre de Ashen Warlord. Recorre caminos, grupos de trabajo y asentamientos ocupados, imponiendo órdenes mientras mercados y cuadrillas de reparación siguen trabajando. Mandatory Overtime puede obligar a hasta siete trabajadores cercanos a combatir. Sin trabajadores presentes, no tiene a quién ordenar avanzar.',
    ],
  ];
  function translateArchiveLabel(value) {
    if (typeof value !== 'string') return value;
    return Object.prototype.hasOwnProperty.call(spanishReference, value)
      ? spanishReference[value]
      : value;
  }
  // Match source text once. Never feed Spanish output back through an English
  // glossary, or partially translate an English sentence before matching it.
  // A healing amount is not a duration. Capture the live figures as one
  // clause so the generic duration word "for" cannot change their meaning.
  const petHealPattern =
    / · heals one wounded ally within (\d+(?:\.\d+)?) for (\d+(?:\.\d+)?)% of the pet’s maximum HP; clear line required/;
  let archiveTranslation;
  let namedTranslation;
  function namedCatalog(names) {
    const base = translationCatalog();
    if (!names.length) return base;
    const key = [...new Set(names)].filter(Boolean).sort().join('\0');
    if (namedTranslation?.key === key) return namedTranslation;
    const entries = new Map(base.entries);
    for (const name of key.split('\0')) entries.set(name, name);
    namedTranslation = { key, entries, pattern: translationPattern(entries) };
    return namedTranslation;
  }
  function translationPattern(entries) {
    const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const keys = [...entries.keys()].sort((a, b) => b.length - a.length);
    return new RegExp(
      petHealPattern.source +
        '|' +
        keys
          .map(
            (key) =>
              (/^[A-Za-z]/.test(key) ? '(?<![A-Za-zÁ-ÿ])' : '') +
              escape(key) +
              (/[A-Za-z]$/.test(key) ? '(?![A-Za-zÁ-ÿ])' : ''),
          )
          .join('|'),
      'g',
    );
  }
  // Proper names are source identities, not technical sentence fragments.
  function translationNames(game, { D, R }) {
    return [
      ...D.bosses.flatMap((b) => [b.name, b.place, ...b.attacks.map((a) => a.split(':')[0])]),
      ...D.regions.map((r) => r.name),
      ...Object.values(R.petCompanions).flatMap((p) => [p.name, p.first.name, p.second.name]),
      ...Object.values(R.bossRecovery)
        .map((p) => p.name)
        .filter(Boolean),
      ...['species', 'captains', 'bosses'].flatMap((key) =>
        Object.values(R.enemySupportHealing[key]),
      ),
      ...Object.entries(game.s.zones)
        .flatMap(([id, z]) => [
          game.supplyRoom?.(id)?.name,
          game.sideDungeon?.(id)?.name,
          ...z.enemies.map((e) => e.name),
        ])
        .filter(Boolean),
    ];
  }
  function translationCatalog() {
    if (archiveTranslation) return archiveTranslation;
    const approved = (
      typeof PrototypeNarration !== 'undefined' ? PrototypeNarration : require('./narration.js')
    ).approved;
    const entries = new Map([
      ...technicalPhrases,
      ...technicalClauses,
      ...Object.entries(spanishReference),
      ...Object.entries(spanishSkillSummaries),
      ...archiveTechnicalCopy,
      ["Slow", "Ralentización"],
      ["You move more slowly and deal 10% less damage per stack. Your cooldowns run normally.", "Te mueves más despacio e infliges un 10 % menos de daño por acumulación. Tus habilidades se recuperan a la velocidad habitual."],
      ["There is no stack limit. At ten stacks you deal no ordinary damage, but you can still heal, defend and inflict conditions. Critical attacks ignore the damage penalty. Each hit keeps the longer remaining duration.", "No hay límite de acumulaciones. Con diez, tus ataques normales dejan de hacer daño. Aún puedes curar, defenderte y causar efectos. Los críticos ignoran la reducción de daño. Cada golpe conserva la mayor duración restante."],
      ["Dizzy", "Mareo"],
      ["You move more slowly. Attacks and skills take longer to recover. Watch the maneuver. Crosswind causes Dizzy and Reedbank Mudscreen causes Slow, even for a Ringleader.", "Te mueves más despacio. Tus ataques y habilidades tardan más en recuperarse. Fíjate en la maniobra. Viento cruzado causa Mareo y Cortina de barro del juncal causa Ralentización, incluso si la usa un cabecilla."],
      ["The first stack reduces recovery speed to 65% for your party and 85% for enemies. Each hit adds 0.25s to the listed base duration. Each new stack adds 35% of that duration to recovering party actions and 15% to enemy actions. The added time remains after Dizzy ends. At four stacks on your party or six on enemies, further hits only refresh duration. Calls for help and summons ignore Dizzy.", "La primera acumulación reduce la velocidad de recuperación al 65 % en tu grupo y al 85 % en los enemigos. Cada impacto suma 0,25 s a la duración base. Cada acumulación nueva añade el 35 % de esa duración a las acciones que se recuperan en tu grupo y el 15 % en los enemigos. Ese tiempo adicional se mantiene al terminar el Mareo. A partir de cuatro acumulaciones en tu grupo o seis en los enemigos, los impactos solo renuevan la duración. El Mareo no retrasa las llamadas de auxilio ni las invocaciones."],
      ["Critical actions and control", "Críticos y control"],
      ["A critical skill or basic attack can be ready at its usual time despite Dizzy. During Concussion, cooldowns pause. You can still use a critical action if it is already ready.", "Un ataque básico o una habilidad crítica puede estar disponible a la hora habitual incluso con Mareo. La Conmoción detiene los tiempos de reutilización. Si la acción crítica ya está disponible, puedes usarla."],
      ["Use the skill as usual or leave it queued. Charged skills still need preparation. Silence blocks skills, but you can still use basic attacks. A critical cannot restore an interrupted action. Enemies follow the same rules. A critical enemy skill can also extend a condition, push you farther or drain more health.", "Usa la habilidad como siempre o déjala en cola. Las habilidades cargadas aún necesitan preparación. El Silencio bloquea las habilidades, pero puedes seguir usando ataques básicos. Un crítico no recupera una acción interrumpida. Los enemigos siguen las mismas reglas. Una habilidad crítica enemiga también puede prolongar un estado, empujarte más lejos o absorber más vida."],

    ]);
    for (const pair of Object.values(approved)) {
      entries.set(pair.en, pair.es);
      entries.set(pair.es, pair.es);
    }
    archiveTranslation = { entries, pattern: translationPattern(entries) };
    return archiveTranslation;
  }
  function translateArchive(value, names = []) {
    if (typeof value !== 'string') return value;
    const { entries, pattern } = namedCatalog(names);
    return value.replace(pattern, (source) =>
      entries.has(source)
        ? entries.get(source)
        : source.replace(
            petHealPattern,
            ' · cura a un aliado herido dentro de $1 por una cantidad equivalente al $2% de los PV máximos de la mascota; requiere una línea despejada',
          ),
    );
  }
  const api = {
    translationNames,
    sections,
    conditionTopics,
    translateArchive,
    translateArchiveLabel,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeArchive = api;
})(typeof window !== 'undefined' ? window : globalThis);
