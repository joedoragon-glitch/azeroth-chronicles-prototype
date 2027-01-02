/* Version-5 serialization, validation and restoration. Storage belongs to persistence.js. */
(function (root) {
  'use strict';
  // Select before copying. An unrelated cache, getter or circular reference on a
  // live entity must never be visited just because a new feature attached it.
  // Record fields are explicit. Dictionaries have game-defined IDs as keys.
  function scalar(value) {
    if (value !== null && typeof value === 'object') throw Error('Expected a save scalar');
    return value;
  }
  const list = (project) => (items) => (items == null ? items : items.map(project));
  const dictionary = (project) => (items) =>
    items == null
      ? items
      : Object.fromEntries(Object.keys(items).map((key) => [key, project(items[key])]));
  function record(names, children = {}) {
    const fields = new Set(names.split(/\s+/).filter(Boolean));
    return (value) => {
      if (value == null) return value;
      const out = {};
      for (const key of Object.keys(value)) {
        const select = Object.hasOwn(children, key) ? children[key] : fields.has(key) ? scalar : null;
        if (select && value[key] !== undefined) out[key] = select(value[key]);
      }
      return out;
    };
  }
  const values = list(scalar),
    flags = dictionary(scalar);
  const point = record('x y');
  const effects = list(record('type remaining seconds partyHeal lastBreath rangerTicks lingering tickAmount'));
  const charm = record('species role typeId typeName sourceEnemyId sourceZone');
  const order = record('type id cautious scouting group', {
    journey: record('returning', { points: list(point) }),
  });
  const control = { dizzyDebt: flags, controlRolls: dictionary(record('critical chance')) };
  const shared = { ...control, supportEffects: effects, oathHeals: effects, trapHits: flags, order };
  const hero = record(
    `class name customName customArmorName customWeaponName regnalName x y hp hpTarget hpDebt maxHp mp maxMp
  level xp gold power armor speed basicCd immune haste weapon armorTier tonic tonicBonus tonicStock weaponSelection potionCd
  slow slowStacks dizzy dizzyStacks rogueSlow talentPoints freeTalentResets shieldStance rogueEndureUsed hawkHealCd hawkRetreatCd
  rangerRefundDue legacyWeaponName legacyWeaponPower legacyEquipped`,
    {
      ...shared,
      skills: values,
      cd: values,
      chargedCd: values,
      talents: values,
      priorRangerRanks: values,
      reforges: flags,
      potions: flags,
      rangerLevels: flags,
      rangerGearTraining: record('heart pierce rain'),
    },
  );
  const companion = record(
    `id type name customName petFamily x y hp hpTarget hpDebt maxHp damage icon cd masteryPoints
  charmRingleaderTrained skill1Cd skill2Cd skill3Cd skillNightCd skillGlobalCd healCd manaCd survivalCd immune
  carry active charmSupportCd expeditionId slow slowStacks dizzy dizzyStacks rogueSlow survivalRetreat rangerRallyAttack rangerRallyMovement
  rangerRallyUntil rangerRallyZone mireBogExposure mireBogLastAt provokeCd`,
    {
      ...shared,
      masteryGuardianKeys: values,
      charmOrigin: charm,
    },
  );
  const firstRole = record(
    'name icon baseHp baseDamage level gold xp ranged hybrid shotRange shotSpeed projectileStyle projectileSlow meleeBalanceVersion',
  );
  const enemy = record(
    `aggro arenaFixture attackIndex awakenedGuard awakeningStatsLevel baseDamage baseHp captain
  captainAttackRate captainEnduranceVersion captainGuard captainMentor captainOpeningSummon
  captainOvertimeCd captainPatrolIndex captainPatrolWait captainPhase captainPhaseMove captainProfile
  captainPursuit captainReflect captainVisualIdol basicCd cd cinderInspectionPause cinderProtectionCd
  cinderReturn cinderStop crownAncestry crownTroop damage deathPaid defenderHomeVersion
  developerSummon dreadFeedCd eliteKey eliteNightBonus family fieldCaptain fieldCaptainVersion
  fightStart forcedRole form frenzy frozen gold guard guardianBalanceVersion healCd heroParticipated
  hp hpRollLeftAt hpTarget hpDebt hybrid hybridSelfHealCd icon id immune inspectionIndex
  inspectionValidatedIndex inspectionWait lastAttackIndex lastCaptainAttack level maxHp
  meleeBalanceVersion meleeBasicRange mohsTier mercyProvoked mini miniRewardVersion mountedCrownRider name
  neutral nightBalanceVersion nightOnly noProgress open owner pack phase projectileSlow
  projectileStyle quotaOvertime ranged rangedBalanceVersion reinforcement rematchTier respawn
  returning ringleaderHealthVersion rogueEmergencyReinforcement roomCaptain roomCaptainVersion
  emergencyStabilizationUsed mireLowestHpRatio supportHealCd areaHealCd
  roomGuard royalFormationUntil royalPrerogativeReadyAt royalTaxShield secondWindCancelled
  secondWindUsed shotRange shotSpeed sideDungeon site slow slowStacks specialCd species stronghold
  strongholdResident summon summonBalanceVersion summonCd surrendered thornGuideStep thornIntroRetreat
  thornLeg thornPause thornReturn treasurySummon trueEntourageSpawned trueHalfSummonWave trueSummon
  trueSummonRole type variant veraEquipment veraEscort veraHomePack visualScale x xp y basicDue pursuitBurst dizzy dizzyStacks`,
    {
      ...control,
      home: point,
      board: record('x y size beat phase timer'),
      cinderDestination: record('x y name i'),
      eliteNightBonus: record('hp damage'),
      veraEquipment: record('owner max remaining'),
      deathRoll: record('victim'),
      trapHits: flags,
    },
  );
  const works = record('tower roof scale length h d quay gate flip piers half');
  const npc = record(
    `bivouac context crownTravelHub direction family harbor hp hpTarget hpDebt hub icon id index interactionOnly
  internalSite kind lore maxHp mini name nameEs narrativeId portArt presentation routeAge routeId
  sideCodex sideDungeon sideExit thornFootprint thornReport thornTrail treasury treasuryBoss
  treasuryRecovery veraEquipment veraRepairDue veraRepairTarget veraRepairUntil watchExit workKind
  workstation x y`,
    { escortGuardIds: values, servicePoint: point, works },
  );
  const ends = record('material', { a: point, b: point });
  const prop = record(
    `ashRefugeDomestic axis belt bivouac carriage civicSceneRole coastalSwamp crownCivicForecourt
  crownDistrict crownExteriorMuster crownFoundryEquipment crownFoundryExterior crownFoundryRole
  crownIndustrialFreight crownPublicMinistry crownUtility decorative dungeonDistrict formal fortCorner
  frontierDistrict gardenAsset garunPreview garunTemporary gate gateWidth greenwoodAuthored
  greenwoodComposition greenwoodDistrict greenwoodFacility greenwoodField greenwoodGoblinShelter
  greenwoodInterior greenwoodInteriorAsset greenwoodKitchen greenwoodNature greenwoodNest
  greenwoodPublicLight greenwoodRefinement h highlandsNature householdPartition icon id industrialRole
  ironrootDistrict len linked marchRail mini miningFacility ownerPracticalLight picket poppyForm
  poppyScale portArt publicWorks r regimeHeraldry regionalDistrict regionalRecovery roadBlocker
  roadTrace roostWall scale sceneRole sideDungeon status stronghold strongholdDefenseStyle structure
  thermalPurpose tower treasuryBoss treeSpecies tributeScene visualScale w x y custom owned playerOwned`,
    {
      greenwoodWall: ends,
      marchSpan: ends,
      gardenPaths: list(record('w turf', { points: list(point) })),
      contour: list(point),
      geometry: works,
      works,
      span: values,
      roostEdges: values,
    },
  );
  const trap = record('kind index owner x y');
  const building =
    record(`id kind name icon theme x y progress queue queueType full upgradeProgress upgradePaid
  recoveryOnComplete dungeonEntrance interactionOnly`);
  const paths = list(list(point));
  const zone = record(
    `aestheticVersion appalachianSourceVersion appalachianVersion arenaStage ashRefugeDomesticVersion
  awakenedGuardWave boardPositionVersion cinderInspectionVersion clock coastalSwampVersion
  combatVersion creatureStrongholdsVersion crownCivicForecourtVersion crownFoundryExteriorVersion
  crownFoundryProductionVersion crownHabitatVersion crownIndustrialFreightVersion
  crownIndustrialVersion crownLayoutVersion crownSceneVersion deckRoadsVersion defenderLayoutVersion
  destinationLayoutVersion dungeonSpaceVersion dungeonVersion environmentCoherenceVersion
  fieldCaptainVersion finalStreetClearanceVersion flightProjectVersion abyssStage abyssElapsed frontierEdgeVersion
  frontierLayoutVersion frontierSceneVersion frontierVisualVersion greenwoodAttemptVersion
  greenwoodBankRevision greenwoodCompositionVersion greenwoodCompoundRevision greenwoodCountryVersion
  greenwoodDepartureClearanceVersion greenwoodEstateFacadeVersion greenwoodFreightDepotVersion
  greenwoodFrontageRoadVersion greenwoodFrontageVersion greenwoodGardenerHamletRevision
  greenwoodHomesteadPresentationVersion greenwoodHomesteadVersion greenwoodInteriorVersion
  greenwoodOwnerCompoundVersion greenwoodOwnerHomesteadLayoutVersion
  greenwoodRedesignScene greenwoodRefinementVersion greenwoodRoadBridgeVersion
  greenwoodRollbackVersion greenwoodSceneVersion greenwoodSourceVersion greenwoodTrailTextVersion
  greenwoodTreasuryYardLayoutVersion greenwoodWatermillVersion guardRewardsVersion
  guardianBalanceVersion guardianReinforcementTimer guardianReinforcementWave habitat harborVersion
  highlandsTreasuryFrontageVersion highlandsTributeVersion id interiorCoherenceVersion
  ironrootLifeVersion landmarkLayoutVersion landmarkRoadShoulderVersion lanternShoreVersion
  localSitesVersion marchWetlands marchCoastalRoadClearanceVersion marchFortVersion marchSceneryVersion
  marchTownRoadVersion meleeBalanceVersion millhavenOnboardingVersion miniReachabilityVersion
  minisVersion mirejawFloorVersion narrativeSceneVersion nightSpawned outdoorOccupationVersion
  ownerOccupiedEnvironmentVersion placesVersion rangedBalanceVersion recoveryAndHeatVersion
  reedportRefugeSpacingVersion reedportStandVersion regimeHeraldryVersion regionalHandoffVersion
  lateTributeVersion marchTributeVersion regionalStreetRollbackVersion regionalWorks exteriorPostsVersion resourceDepositsVersion resourceMiniRetiredVersion
  roadJunctionVersion roadLampVersion roadVersion roadsideLanternVersion room roostCourtVersion
  settlementLayoutVersion sideCleared sideGoldLeft sideXpLeft sideGoldPaid sideXpPaid sideSpeaker sideDungeon sideDungeonVersion sideEntranceVersion streetClearanceVersion
  strongholdCourtyardSpacingVersion supplierPositionVersion supplyRoomVersion
  townVisualClearanceVersion travelSafetyVersion treasury treasuryEntryVersion treasuryVersion
  tributeFortPlacementVersion watchhouseInteriorVersion watchhousePondVersion worldLifeVersion`,
    {
      greenwoodMigrationUnresolved: values,
      props: list(prop),
      enemies: list(enemy),
      npcs: list(npc),
      buildings: list(building),
      packTimers: flags,
      nodes: list(
        record(`amount concealedTribute context hidden icon id kind legacyCapacity name resourceGroup site siteName
  storageStyle tribute tributeId x y`),
      ),
      minis: list(record('id name type family site x y cleared', { trapPosts: list(trap) })),
      thornArrival: record('', { boss: enemy, captive: npc }),
      ownerDefensiveTraps: list(trap),
      roads: paths,
      footpaths: paths,
      greenwoodRoutes: list(record('kind width', { points: list(point) })),
      greenwoodRoadKinds: values,
      bridgeApproaches: list(record('id width', { west: point, east: point })),
      perimeters: list(record('id x y X Y')),
      crownIndustrialRoutes: list(record('id from to roadConnected')),
      crownTownPlacements: dictionary(values),
      frontierTownPlacements: dictionary(values),
      crownInheritedDecks: list(record('id x y w h')),
    },
  );
  const quest =
    record(`active count done paid closedByPeace captainBriefed recallPracticed barracksBriefed
  boardOpened storyViewed sideViewed mapOpened navigationUsed gatherStarted gatherDeposited`);
  const care = record('zone barracksId heroWounded', { companionIds: values });
  const site = record('zone id x y');
  const receipt = record('time type family form');
  const selectCampaign = record(
    `version mode phase clock nightmareIntroRemaining victoryDawnRemaining time mercyTime restCooldown lastDungeonDeathAt
  thornHeroInitiated valeFieldAwakened zone refuge nextId manaBalanceVersion talentBalanceVersion heroPassiveVersion
  rogueCharmFailures rogueFallenCharmSlotPolicy tributeRemainder endingAck awakeningAck throneClaimed finalRestCompleted
  expeditionRank expeditionSupportVersion companionVitalityRank companionCombatTraining squadDoctrine
  recallActive recallExpiresAt arenaRegion arenaStage awakeningLevel keeperEvidence keeperPact lastEdge rogueCharmRng
  skillBlockRngState skillEvasionRngState`,
    {
      hero,
      party: list(companion),
      zones: dictionary(zone),
      quests: dictionary(quest),
      normal: flags,
      true: flags,
      fieldBossKills: flags,
      earlyRoll: flags,
      origins: flags,
      late: flags,
      victories: flags,
      rescued: flags,
      legacyInventory: values,
      keys: flags,
      paid: flags,
      tickets: flags,
      recovery: flags,
      discovered: flags,
      criticalCodices: flags,
      gathered: flags,
      fountains: flags,
      appointments: flags,
      charmCaptures: dictionary(charm),
      pending: dictionary(
        record('kind count zone delay', {
          first: firstRole, base: enemy, nightBonus: record('hp damage'),
        }),
      ),
      treasuryRecovery: dictionary(
        record('crowns unlocked respawnAt captainVictories', { cachePoint: point }),
      ),
      resourceExpeditions: list(record('id region workerId startedAt finishAt wasActive')),
      recruitmentRequest: record('type zone barracksId'),
      companionCareRequests: record('credits pendingCredits creditRefund', {
        recovery: care,
        treatment: care,
        recoveryQueue: list(care),
      }),
      refugeSite: site,
      barracksRespawn: site,
      gatheringTarget: site,
      loot: list(record('id zone x y gold')),
      streak: record('key count', { first: firstRole }),
      fieldStreak: record('key count', { first: firstRole }),
      expeditionSkills: record('sharedTraining sharedStrength'),
      rangerSupport: record('heal mana'),
      rogueNicknameCursor: record('en es'),
      criticalStreams: record('party world'),
      challenge: record('nightmare succession pending gameOver', { fallen: values }),
      statistics: record('kills deaths goldEarned suppliesUsed', {
        bossSeconds: flags,
        events: (events) =>
          events.filter((e) => e?.type === 'rescue' || e?.type === 'bossDefeat').map(receipt),
      }),
    },
  );

  function install(
    Campaign,
    { D, R, classes, talentProfiles, talentMaxRanks, expeditionCeilings, dungeonIds },
  ) {
    const clone = (x) => JSON.parse(JSON.stringify(x)),
      clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
      dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    // Standalone simulation tools never load the browser storage graph.
    const layout = () => typeof module !== 'undefined' ? require('./save-layout.js') : root.PrototypeSaveLayout;
    function rangerLevelsFromPairs(h) {
      // Mainline v4 stored both forms under the native slot. The earlier #999
      // draft stored the new pairs by lesson, plus two grandfathered normal ranks.
      const prior = h.priorRangerRanks;
      return Object.fromEntries(R.rangerTraining.lessons.map(({ id, slot }) => {
        let rank = h.skills[(prior ? (id > 8 ? id - 8 : id) : slot) - 1];
        if (prior && (id === 6 || id === 7)) rank = Math.max(rank, prior[id - 6]);
        return [id, rank ? 1 + Math.ceil((rank - 1) * 5 / 7) : 0];
      }));
    }
    // Persist only native work orders with an actual local target and a
    // matching authenticated capture ledger. Existing Soldier/Archer recovery
    // camp behavior is unchanged. Upgrade payment is never recharged on load.
    const barracksWorkOrder = (u, s) => {
      if (
        s.recallActive ||
        u.active === false ||
        u.hp <= 0 ||
        !['soldier', 'archer'].includes(u.type) ||
        !['build', 'upgrade'].includes(u.order?.type)
      )
        return null;
      const origin = u.charmOrigin;
      const receipt = s.charmCaptures?.[u.id];
      const charmed =
        !!origin &&
        !!receipt &&
        Object.keys(origin).length === 6 &&
        Object.keys(receipt).length === 6 &&
        Object.keys(origin).every((key) => receipt[key] === origin[key]);
      if (origin && !charmed) return null;
      const camp = s.zones?.[s.zone]?.buildings?.find(
        (b) => b.id === u.order.id && b.kind === 'barracks',
      );
      if (!camp) return null;
      if (
        u.order.type === 'build' &&
        camp.progress < 4 &&
        (charmed || camp.recoveryOnComplete === true)
      )
        return { type: 'build', id: camp.id };
      if (
        u.order.type === 'upgrade' &&
        charmed &&
        camp.progress >= 4 &&
        !camp.full &&
        camp.upgradePaid === true
      )
        return { type: 'upgrade', id: camp.id };
      return null;
    };
    const gatheringOrder = (u, s) => {
      if (
        s.recallActive ||
        !(
          ['soldier', 'archer'].includes(u.type) ||
          (u.type === 'pet' && u.petFamily === R.gatheringTravel.petWorkerFamily)
        ) ||
        u.active === false ||
        !['gather', 'deposit'].includes(u.order?.type)
      )
        return null;
      const nodes = s.zones?.[s.zone]?.nodes;
      const node = Array.isArray(nodes) ? nodes.find((n) => n.id === u.order.id) : null;
      if (!node) return null;
      const journey = u.order.journey;
      const validJourney =
        journey &&
        typeof journey.returning === 'boolean' &&
        Array.isArray(journey.points) &&
        journey.points.length > 0 &&
        journey.points.length <= 512 &&
        journey.points.every(
          (p) =>
            p &&
            Number.isFinite(p.x) &&
            Number.isFinite(p.y) &&
            p.x >= 0 &&
            p.y >= 0 &&
            p.x <= 10000 &&
            p.y <= 10000,
        );
      return {
        type: u.order.type,
        id: node.id,
        ...(u.order.cautious === true ? { cautious: true } : {}),
        ...(u.order.scouting === true &&
        R.physicalScouting.includes(s.zone) &&
        node.hidden &&
        node.concealedTribute
          ? { scouting: true }
          : {}),
        ...(node.resourceGroup ? { group: node.resourceGroup } : {}),
        ...(validJourney
          ? {
              journey: {
                returning: journey.returning,
                points: journey.points.map((p) => ({ x: p.x, y: p.y })),
              },
            }
          : {}),
      };
    };
    class Save {
      snapshot() {
        if (this.heroRescue) throw Error('Wait for companion rescue to finish before saving.');
        const out = selectCampaign(this.s);
        for (const [key, wave] of Object.entries(out.pending))
          if (wave.kind !== 'dungeon' && this.s.pending[key].active) wave.active = true;
        // Scripted removals may have happened since the last combat step.
        for (const u of [out.hero, ...out.party]) {
          if (u.hp <= 0) { delete u.hpTarget; delete u.hpDebt; delete u.oathHeals; }
          else if (u.hpTarget >= u.hp) { delete u.hpTarget; delete u.hpDebt; }
        }
        out.recallActive = !!this.s.recallActive;
        if (out.recallActive)
          out.recallExpiresAt = Number.isFinite(this.s.recallExpiresAt)
            ? this.s.recallExpiresAt
            : this.s.time + R.companionRecall.durationSeconds;
        else delete out.recallExpiresAt;
        out.squadDoctrine = this.squadDefaultDoctrine();
        out.squadEngagement = null;
        out.squadBoss = false;
        out.heroTarget = null;
        // Movement paths and queued skill approaches are live instructions, not
        // saved permission to resume an invisible autopilot after loading.
        // Legacy hero attack orders are also transient: keep their code available
        // for explicit developer simulation, never resume one from a save.
        if (['skill-approach', 'move', 'attack'].includes(out.hero.order?.type)) out.hero.order = null;
        delete out.hero.path;
        delete out.holdFire;
        out.projectiles = [];
        out.hazards = [];
        // Temporary combat stances and wards do not survive save/import.
        // Saving during Shield Stance ends it with its normal cooldown.
        if ((out.hero.shieldStance || 0) > 0)
          out.hero.cd[2] = Math.max(out.hero.cd[2], this.skillCooldown(3));
        for (const unit of [out.hero, ...out.party]) {
          delete unit.wardUntil;
          delete unit.wardReduction;
          // Charged Ranger Skill 4 is an in-combat rally, never a saved stat.
          delete unit.rangerRallyUntil;
          delete unit.rangerRallyZone;
          delete unit.rangerRallyMovement;
          delete unit.rangerRallyAttack;
        }
        delete out.hero.shieldStance;
        delete out.hero.shieldRank;
        delete out.hero.silenceField;
        // Never serialize an invulnerability window tied to a live encounter
        // clock. The per-life spent flag remains to prevent reload retriggers.
        delete out.hero.rogueEndureUntil;
        // Companion song benefits never survive a save/restart boundary.
        for (const unit of out.party) {
          delete unit.rogueSharpRefrainUntil;
          delete unit.rogueSharpRefrainBonus;
        }
        this.clearEncounterUnits([out.hero, ...out.party]);
        out.party.forEach((u) => {
          delete u.path;
          u.order = gatheringOrder(u, out) || barracksWorkOrder(u, out);
        });
        for (const z of Object.values(out.zones)) {
          z.props = z.props.filter((p) => !p.garunTemporary && !p.garunPreview);
          for (const n of z.npcs) {
            if (['cage-thorn', 'cage-cindermaw'].includes(n.id)) {
              delete n.path;
              delete n.routeAge;
              delete n.veraRepairDue;
              delete n.veraRepairUntil;
              delete n.veraRepairTarget;
            }
          }
          z.enemies = z.enemies.filter((e) => !e.summon && !e.arenaFixture);
          for (const e of z.enemies) {
            if (e.family === 'thorn' && e.type === 'boss' && (e.aggro || e.returning))
              e.thornReturn = true;
            if (e.family === 'cindermaw' && e.type === 'boss' && (e.aggro || e.returning))
              e.cinderReturn = true;
            // Copy only the validated board beat: no live attack/motion receipts.
            const board = this.sentinelValidBoard(e, e.board, z.id)
              ? {
                  x: e.board.x,
                  y: e.board.y,
                  size: e.board.size,
                  beat: e.board.beat,
                  phase: e.board.phase,
                  timer: e.board.timer,
                }
              : null;
            if (e.hp <= 0 || e.hpTarget >= e.hp) { delete e.hpTarget; delete e.hpDebt; }
            const continuing = z.id === out.zone && this.continuingLeader(e);
            if (continuing) this.retireLeaderActions(e, false, [out.hero, ...out.party]);
            else this.clearEncounterState(e, [out.hero, ...out.party]);
            if (board && out.phase !== 'peace') e.board = board;
            e.telegraph = null;
            e.motion = null;
            e.sequence = [];
            e.rangedAim = null;
            delete e.supportHeal;
            delete e.areaHeal;
            if (!continuing) {
              delete e.supportHealCd;
              delete e.areaHealCd;
            }
            e.aggro = false;
            e.frenzy = false;
            delete e.path;
            delete e.idleWanderTarget;
            delete e.idleWanderWait;
            delete e.rogueDustCoverUntil;
            e.returning = 0;
            if (e.hp > 0 && !e.neutral) {
              if (
                !((['thorn', 'cindermaw'].includes(e.family) && e.type === 'boss') || e.veraEscort)
              )
                Object.assign(e, e.home);
              // Preserve the countdown through a save. Ordinary settled
              // enemies keep the established encounter reset contract.
              if (!continuing && e.hpTarget == null) {
                e.hp = e.maxHp;
                if (e.captainProfile === 'vale-mason') {
                  delete e.mohsTier;
                  e.captainPhase = false;
                }
                e.heroParticipated = false;
              }
              e.mercyProvoked = false;
            }
          }
        }
        return out;
      }
      static storageSnapshot(snapshot) {
        return layout() ? layout().pack(snapshot, Campaign) : snapshot;
      }
      static exportSnapshot(snapshot) {
        return Campaign.storageSnapshot(snapshot);
      }
      static validate(data) {
        if (data?.version !== 5) throw Error('Unsupported campaign version');
        const s = clone(data);
        if (
          !s ||
          !['normal', 'nightmare', 'developer', 'arena'].includes(s.mode) ||
          !['adventure', 'awakening', 'peace'].includes(s.phase) ||
          !Object.hasOwn(classes, s.hero?.class)
        )
          throw Error('Invalid save');
        layout()?.expand(s, Campaign);
        if (s.recallActive === undefined) s.recallActive = false;
        if (typeof s.recallActive !== 'boolean') throw Error('Invalid Recall order');
        if (s.recallActive) {
          // v4 legacy saves did not store a duration. Grant a fresh five
          // in-game seconds on restore rather than cancel a player's order.
          s.recallExpiresAt ??= s.time + R.companionRecall.durationSeconds;
          if (!Number.isFinite(s.recallExpiresAt) ||
              s.recallExpiresAt > s.time + R.companionRecall.durationSeconds + 1e-6)
            throw Error('Invalid Recall timer');
          if (s.recallExpiresAt <= s.time) s.recallActive = false;
        }
        if (!s.recallActive) delete s.recallExpiresAt;
        const validateName = (value) => {
          if (
            value !== undefined &&
            (typeof value !== 'string' ||
              !value ||
              Campaign.normalizeCharacterName(value) !== value)
          )
            throw Error('Invalid character name');
        };
        validateName(s.hero.customName);
        validateName(s.hero.regnalName);
        validateName(s.hero.customWeaponName);
        validateName(s.hero.customArmorName);
        // Legacy v4 saves simply start with no collected Codices. Claimed
        // entries cannot be injected for other dungeons or overwritten by bad
        // types; the campaign version is checked before reconstruction.
        s.criticalCodices ??= {};
        if (
          !s.criticalCodices ||
          typeof s.criticalCodices !== 'object' ||
          Array.isArray(s.criticalCodices) ||
          Object.entries(s.criticalCodices).some(
            ([id, claimed]) => !Object.hasOwn(R.criticalCodices, id) || claimed !== true,
          )
        )
          throw Error('Invalid critical Codex claims');
        // Existing v4 and prior draft saves retain the same isolated RNG sequence.
        // Validate both field names and reject conflicting dual fields.
        const validBlockRng = (state) => Number.isInteger(state) &&
          state >= 1 && state <= 0xffffffff;
        if (s.skillEvasionRngState !== undefined) {
          if (!validBlockRng(s.skillEvasionRngState) ||
              (s.skillBlockRngState !== undefined &&
                s.skillBlockRngState !== s.skillEvasionRngState))
            throw Error('Invalid skill block RNG state');
          s.skillBlockRngState = s.skillEvasionRngState;
          delete s.skillEvasionRngState;
        }
        if (s.skillBlockRngState !== undefined && !validBlockRng(s.skillBlockRngState))
          throw Error('Invalid skill block RNG state');
        // Independent Party and World streams are optional until opt-in.
        // Saving a game mid-combat stores RNG state, not transient receipts.
        if (s.criticalStreams !== undefined) {
          const state = s.criticalStreams;
          if (
            !state ||
            typeof state !== 'object' ||
            Array.isArray(state) ||
            Object.keys(state).length !== 2 ||
            !Object.hasOwn(state, 'party') ||
            !Object.hasOwn(state, 'world') ||
            Object.values(state).some((v) => !Number.isInteger(v) || v < 0 || v > 0xffffffff)
          )
            throw Error('Invalid independent critical RNG state');
        }
        if (s.hero.regnalName !== undefined && !s.throneClaimed)
          throw Error('Dark Lord name before claiming the throne');
        if (s.talentBalanceVersion === undefined) {
          const rank = Array.isArray(s.hero?.talents) ? s.hero.talents[2] || 0 : 0,
            p = talentProfiles[s.hero.class],
            delta = rank * (p.hp - 30);
          if (Number.isFinite(s.hero.maxHp) && Number.isFinite(s.hero.hp) && delta) {
            const missing = Math.max(0, s.hero.maxHp - s.hero.hp),
              alive = s.hero.hp > 0;
            s.hero.maxHp = Math.max(1, s.hero.maxHp + delta);
            s.hero.hp = alive ? Math.max(1, s.hero.maxHp - missing) : 0;
          }
          s.talentBalanceVersion = 1;
        }
        if (s.talentBalanceVersion !== 1) throw Error('Invalid talent balance version');
        // Existing v4 campaigns predate innate passives. Apply Paladin HP once,
        // preserving the amount already missing; other class bonuses are derived.
        if (s.heroPassiveVersion === undefined) {
          if (
            s.hero.class === 'paladin' &&
            Number.isInteger(s.hero.level) &&
            s.hero.level >= 1 &&
            Number.isFinite(s.hero.maxHp) &&
            Number.isFinite(s.hero.hp)
          ) {
            const bonus = R.balance.classPassives.paladin.hpPerLevel * s.hero.level;
            const missing = Math.max(0, s.hero.maxHp - s.hero.hp);
            const alive = s.hero.hp > 0;
            s.hero.maxHp += bonus;
            s.hero.hp = alive ? Math.max(1, s.hero.maxHp - missing) : 0;
          }
          s.heroPassiveVersion = 1;
        }
        if (s.heroPassiveVersion !== 1) throw Error('Invalid hero passive version');
        if (s.hero.freeTalentResets === undefined) s.hero.freeTalentResets = 2;
        if (Array.isArray(s.party))
          for (const u of s.party) if (u.active === undefined) u.active = true;
        if (s.mercyTime === undefined) s.mercyTime = 0;
        if (s.expeditionRank === undefined) {
          let inferred = 1;
          for (const [id, cap] of Object.entries(expeditionCeilings))
            if (s.rescued?.[id]) inferred = Math.max(inferred, cap);
          const active = Array.isArray(s.party)
            ? s.party.filter((u) => u.active !== false).length
            : 0;
          inferred = Math.max(
            inferred,
            active >= 6 ? 6 : active === 5 ? 5 : active === 4 ? 4 : active === 3 ? 2 : 1,
          );
          s.expeditionRank = inferred;
        }
        if (s.expeditionSkills === undefined)
          s.expeditionSkills = { sharedTraining: 0, sharedStrength: 0 };
        if (s.expeditionSupportVersion === undefined) {
          if (s.expeditionSkills.sharedTraining === 4) s.expeditionSkills.sharedTraining = 5;
          s.expeditionSupportVersion = 2;
        }
        if (s.expeditionSupportVersion !== 2) throw Error('Invalid Expedition support version');
        s.recruitmentRequest ??= null;
        if (s.recruitmentRequest !== null) {
          const r = s.recruitmentRequest;
          if (
            !r ||
            typeof r !== 'object' ||
            Array.isArray(r) ||
            !['soldier', 'archer'].includes(r.type) ||
            typeof r.zone !== 'string' ||
            !Object.hasOwn(s.zones || {}, r.zone) ||
            !(
              r.barracksId === null ||
              (typeof r.barracksId === 'string' &&
                r.barracksId.length > 0 &&
                r.barracksId.length <= 160)
            )
          )
            throw Error('Invalid pending recruitment');
        }
        s.companionCareRequests ??= { recovery: null, treatment: null };
        const care = s.companionCareRequests;
        if (
          !care ||
          typeof care !== 'object' ||
          Array.isArray(care) ||
          (care.creditRefund !== undefined && (!Number.isFinite(care.creditRefund) ||
            care.creditRefund < 0 || care.creditRefund > 1e9)) ||
          ['credits', 'pendingCredits'].some(k => care[k] !== undefined &&
            (!Number.isSafeInteger(care[k]) || care[k] < 0)) ||
          !Number.isSafeInteger((care.credits || 0) + (care.pendingCredits || 0)) ||
          Object.keys(care).some(
            (kind) => !['recovery', 'treatment', 'recoveryQueue', 'credits', 'pendingCredits', 'creditRefund'].includes(kind),
          )
        )
          throw Error('Invalid companion care requests');
        for (const kind of ['recovery', 'treatment']) {
          care[kind] ??= null;
          const r = care[kind];
          if (r === null) continue;
          if (
            !r ||
            typeof r !== 'object' ||
            Array.isArray(r) ||
            !Array.isArray(r.companionIds) ||
            (!r.companionIds.length && !(kind === 'treatment' && r.heroWounded === true)) ||
            (r.heroWounded !== undefined &&
              (kind !== 'treatment' || typeof r.heroWounded !== 'boolean')) ||
            r.companionIds.length > (kind === 'recovery' ? 1 : 200) ||
            new Set(r.companionIds).size !== r.companionIds.length ||
            r.companionIds.some((id) => typeof id !== 'string' || !id.length || id.length > 160) ||
            typeof r.zone !== 'string' ||
            !Object.hasOwn(s.zones || {}, r.zone) ||
            !(
              r.barracksId === null ||
              (typeof r.barracksId === 'string' &&
                r.barracksId.length > 0 &&
                r.barracksId.length <= 160)
            )
          )
            throw Error('Invalid companion care request');
        }
        // Older saves contain only recovery/treatment. Extra recovery requests
        // are optional, ordered, bound to exact companion IDs and bounded by
        // the existing 200-member company ceiling (never a new save schema).
        if (care.recoveryQueue !== undefined) {
          const additional = care.recoveryQueue;
          if (!Array.isArray(additional) || additional.length > 199 || !care.recovery)
            throw Error('Invalid companion recovery queue');
          const seen = new Set(care.recovery.companionIds);
          for (const r of additional) {
            if (
              !r ||
              typeof r !== 'object' ||
              Array.isArray(r) ||
              !Array.isArray(r.companionIds) ||
              r.companionIds.length !== 1 ||
              typeof r.companionIds[0] !== 'string' ||
              !r.companionIds[0].length ||
              r.companionIds[0].length > 160 ||
              seen.has(r.companionIds[0]) ||
              r.heroWounded !== undefined ||
              typeof r.zone !== 'string' ||
              !Object.hasOwn(s.zones || {}, r.zone) ||
              !(
                r.barracksId === null ||
                (typeof r.barracksId === 'string' &&
                  r.barracksId.length > 0 &&
                  r.barracksId.length <= 160)
              )
            )
              throw Error('Invalid companion recovery queue');
            seen.add(r.companionIds[0]);
          }
        }
        if (s.companionVitalityRank === undefined) s.companionVitalityRank = 0;
        if (s.companionCombatTraining === undefined)
          s.companionCombatTraining = (s.hero?.skills?.[1] || 0) > 0 ? 2 : 1;
        if (s.rangerSupport === undefined) s.rangerSupport = { heal: 1, mana: 1 };
        if (
          !Number.isInteger(s.companionVitalityRank) ||
          s.companionVitalityRank < 0 ||
          s.companionVitalityRank > 1000000
        )
          throw Error('Invalid Companion Vitality rank');
        if (
          !Number.isInteger(s.companionCombatTraining) ||
          s.companionCombatTraining < 1 ||
          s.companionCombatTraining > 2
        )
          throw Error('Invalid companion combat training');
        if (
          !s.rangerSupport ||
          !Number.isInteger(s.rangerSupport.heal) ||
          !Number.isInteger(s.rangerSupport.mana) ||
          s.rangerSupport.heal < 1 ||
          s.rangerSupport.heal > 2 ||
          s.rangerSupport.mana < 1 ||
          s.rangerSupport.mana > 2
        )
          throw Error('Invalid Ranger support training');
        const finite = (v, min, max) => {
          if (!Number.isFinite(v) || v < min || v > max) throw Error('Invalid save number');
        };
        const checkRolling = (u) => {
          if (u.hpTarget !== undefined) finite(u.hpTarget, 0, u.hp);
          if (u.hpDebt !== undefined) {
            if (u.hpTarget !== 0 || !(u.hp > 0 && u.maxHp > 0)) throw Error('Invalid overkill state');
            finite(u.hpDebt, 0, u.maxHp * R.balance.overkillFraction);
          }
          if (u.oathHeals === undefined) return;
          if (!Array.isArray(u.oathHeals) || u.oathHeals.length > 2)
            throw Error('Invalid oath healing');
          for (const h of u.oathHeals) {
            finite(h?.remaining, 0, 1e9);
            finite(h?.seconds, Number.MIN_VALUE, 5);
          }
        };
        checkRolling(s.hero);
        const checkTreatment = (e, unit) => {
          // Older saves cannot distinguish Party Heal from an ordinary single heal.
          if (e.partyHeal !== undefined && (e.partyHeal !== true || e.type !== 'health' ||
              s.hero.class !== 'ranger' || e.lastBreath !== undefined || e.rangerTicks !== undefined ||
              e.lingering !== undefined || e.tickAmount !== undefined))
            throw Error('Invalid Party Heal');
          if (e.lastBreath !== undefined || e.rangerTicks !== undefined ||
              e.lingering !== undefined || e.tickAmount !== undefined) {
            if (e.type !== 'health' || s.hero.class !== 'ranger') throw Error('Invalid Ranger treatment');
            if (e.lastBreath === true) {
              if (e.rangerTicks !== undefined || e.lingering !== undefined || e.tickAmount !== undefined)
                throw Error('Invalid emergency treatment');
              finite(e.remaining, 0, Math.max(1000, unit.maxHp * .36));
              finite(e.seconds, 0, 3);
              return;
            }
            if (e.lastBreath !== undefined || !Number.isInteger(e.rangerTicks) ||
                e.rangerTicks < 1 || e.rangerTicks > 5 ||
                (e.lingering !== undefined && e.lingering !== true)) throw Error('Invalid lingering treatment');
            finite(e.tickAmount, 0, 1000);
          }
          finite(e.remaining, 0, 1000);
          finite(e.seconds, 0, 5);
        };
        if (s.treasuryRecovery === undefined) s.treasuryRecovery = {};
        if (
          !s.treasuryRecovery ||
          typeof s.treasuryRecovery !== 'object' ||
          Array.isArray(s.treasuryRecovery)
        )
          throw Error('Invalid Treasury recovery balances');
        for (const [region, account] of Object.entries(s.treasuryRecovery)) {
          if (
            !D.regions.some((r) => r.id === region) ||
            !account ||
            typeof account !== 'object' ||
            Array.isArray(account) ||
            typeof account.unlocked !== 'boolean'
          )
            throw Error('Invalid Treasury recovery account');
          finite(account.crowns, 0, 1e9);
          finite(account.respawnAt, 0, 1e9);
          if (account.captainVictories !== undefined &&
              (!Number.isInteger(account.captainVictories) ||
               account.captainVictories < 0 || account.captainVictories > 3))
            throw Error('Invalid captain victory history');
          if (account.cachePoint !== undefined) {
            if (
              !account.cachePoint ||
              typeof account.cachePoint !== 'object' ||
              Array.isArray(account.cachePoint)
            )
              throw Error('Invalid Treasury recovery cache position');
            finite(account.cachePoint.x, 0, 5000);
            finite(account.cachePoint.y, 0, 5000);
          }
        }
        for (const field of [
          'level',
          'gold',
          'xp',
          'hp',
          'maxHp',
          'mp',
          'maxMp',
          'power',
          'armor',
          'speed',
          'x',
          'y',
        ])
          finite(s.hero[field], field === 'level' ? 1 : 0, field === 'level' ? 10000 : 1e9);
        if (
          s.hero.hp > s.hero.maxHp ||
          s.hero.mp > s.hero.maxMp ||
          !Array.isArray(s.hero.skills) ||
          s.hero.skills.length !== 8 ||
          s.hero.skills.some((v) => !Number.isInteger(v) || v < 0 || v > 8) ||
          s.hero.skills[0] < 1
        )
          throw Error('Invalid hero');
        if (s.hero.class === 'ranger') {
          const prior = s.hero.priorRangerRanks;
          if (prior !== undefined && (!Array.isArray(prior) || prior.length !== 2 ||
              prior.some(r => !Number.isInteger(r) || r < 0 || r > 8)))
            throw Error('Invalid prior Ranger ranks');
          if (s.hero.rangerLevels === undefined) s.hero.rangerLevels = rangerLevelsFromPairs(s.hero);
          const levels = s.hero.rangerLevels;
          if (!levels || typeof levels !== 'object' || Array.isArray(levels) ||
              Object.keys(levels).length !== R.rangerTraining.lessons.length ||
              R.rangerTraining.lessons.some(({id,teacher}) => !Number.isInteger(levels[id]) ||
                levels[id] < (teacher === 'start' ? 1 : 0) || levels[id] > 6))
            throw Error('Invalid Ranger skill levels');
          if (levels[2] || levels[10]) s.companionCombatTraining = 2;
          // Only the preceding draft already granted automatic equipment effects.
          // Ordinary v4 gear still works and its included lessons can be claimed.
          if (s.hero.rangerGearTraining === undefined) {
            const bow = prior ? s.hero.weapon || 0 : 0;
            s.hero.rangerGearTraining = {heart: bow, pierce: bow >= 2 ? bow : 0,
              rain: prior ? s.hero.armorTier || 0 : 0};
          }
          const training = s.hero.rangerGearTraining;
          if (!training || typeof training !== 'object' || Array.isArray(training) ||
              Object.keys(training).length !== 3 || training.pierce === 1 ||
              ['heart','pierce','rain'].some(key => !Number.isInteger(training[key]) ||
                training[key] < 0 || training[key] > (key === 'rain' ? s.hero.armorTier : s.hero.weapon)))
            throw Error('Invalid Ranger equipment training');
          // One retired lesson bought both Heartseeker and Arrow Rain. Freeze the
          // historical price here so later balance changes cannot alter refunds.
          const rank = s.hero.skills[4];
          const cost = !rank || s.mode === 'arena' ? 0 :
            (Array.isArray(s.legacyInventory) ? 0 : 400) + 40 * rank * (rank - 1);
          // V2 imports were given at least rank 1. Only count later upgrades
          // in existing converted saves. Zero is the durable paid marker.
          if (s.hero.rangerRefundDue === undefined && cost) s.hero.rangerRefundDue = cost;
          const due = s.hero.rangerRefundDue;
          if (due !== undefined && (!Number.isInteger(due) || due < 0 || due > cost))
            throw Error('Invalid Ranger training refund');
        }
        if (s.hero.rogueEndureUsed !== undefined && typeof s.hero.rogueEndureUsed !== 'boolean')
          throw Error('Invalid Rogue Endure state');
        if (s.hero.rogueEndureUntil !== undefined) throw Error('Invalid Rogue Endure timer');
        if (
          Array.isArray(s.party) &&
          s.party.some(
            (u) =>
              u &&
              (u.rogueSharpRefrainUntil !== undefined || u.rogueSharpRefrainBonus !== undefined),
          )
        )
          throw Error('Invalid saved temporary Rogue boon');
        // Older rosters may retain the core-only flag after learning hero Skill 2.
        // Repair the shared unlock without replacing units or resetting their cooldowns.
        if (s.hero.skills[1] > 0) s.companionCombatTraining = 2;
        finite(s.mercyTime, 0, 10);
        if (s.restCooldown !== undefined) finite(s.restCooldown, 0, 90);
        if (s.thornHeroInitiated !== undefined && typeof s.thornHeroInitiated !== 'boolean')
          throw Error('Invalid Thornfang introduction');
        // Old v4 campaigns did not store the first-kill boundary. Preserve
        // their established field behavior; new campaigns save an explicit fact.
        if (s.valeFieldAwakened === undefined)
          s.valeFieldAwakened =
            (s.statistics?.kills || 0) > 0 || s.hero.level >= R.fieldOnboarding.spawnLevel;
        if (typeof s.valeFieldAwakened !== 'boolean') throw Error('Invalid Vale first-kill state');
        for (const id of ['rest', 'minor']) {
          const value = s.discovered?.['vale:refuge-help:' + id];
          if (value !== undefined && typeof value !== 'boolean')
            throw Error('Invalid refuge guidance');
        }
        if (s.manaBalanceVersion !== undefined && s.manaBalanceVersion !== 1)
          throw Error('Invalid mana balance version');
        if (s.squadDoctrine !== undefined && !['focus', 'guard'].includes(s.squadDoctrine))
          throw Error('Invalid squad doctrine');
        if (
          s.squadEngagement !== undefined &&
          s.squadEngagement !== null &&
          !['field', 'boss'].includes(s.squadEngagement)
        )
          throw Error('Invalid squad engagement');
        if (s.squadBoss !== undefined && typeof s.squadBoss !== 'boolean')
          throw Error('Invalid squad boss context');
        if (s.heroTarget !== undefined && s.heroTarget !== null && typeof s.heroTarget !== 'string')
          throw Error('Invalid hero target');
        if (
          !Array.isArray(s.hero.cd) ||
          s.hero.cd.length !== 8 ||
          // Lasting Slow debt can legitimately exceed the base 60s window.
          // Use the same finite numeric ceiling as other persisted actor timers.
          s.hero.cd.some((v) => !Number.isFinite(v) || v < 0 || v > 1e9)
        )
          throw Error('Invalid cooldown');
        // Legacy v4 kept a single last-used-form cooldown. Preserve its remaining
        // charged lock, but never force a promoted normal Tap to wait that long.
        // Capture Skill 1's old timer before converting it into three forms.
        const legacyBasicRemaining = s.hero.cd[0];
        if (s.hero.chargedCd === undefined) {
          s.hero.chargedCd = s.hero.cd.slice();
          const reduction =
            1 -
            (R.resourceMode.manaEnabled
              ? 0
              : Math.min(5, s.hero.talents?.[1] || 0) * R.cooldownBalance.reductionPerTalentRank);
          s.hero.cd = s.hero.cd.map((remaining, i) =>
            Math.min(
              remaining,
              (i === 0 ? R.chargedSkills.first.normalSeconds : R.balance.skills.cooldowns[i + 1]) *
                reduction,
            ),
          );
        }
        if (
          !Array.isArray(s.hero.chargedCd) ||
          s.hero.chargedCd.length !== 8 ||
          s.hero.chargedCd.some((v) => !Number.isFinite(v) || v < 0 || v > 1e9)
        )
          throw Error('Invalid charged cooldowns');
        if (s.hero.class === 'ranger') {
          // A pre-split save paid for all routes on its single Hawk clock.
          for (const key of ['hawkRetreatCd', 'hawkHealCd']) {
            if (s.hero[key] === undefined) s.hero[key] = s.hero.chargedCd[0];
            finite(s.hero[key], 0, 1e9);
          }
        }
        if (s.hero.basicCd === undefined) s.hero.basicCd = legacyBasicRemaining;
        finite(s.hero.basicCd, 0, 1e9);
        // Strip transient fields from historical or interrupted exports.
        // Existing learned ranks and charged cooldowns remain in v4.
        if (['skill-approach', 'move', 'attack'].includes(s.hero.order?.type)) s.hero.order = null;
        delete s.hero.path;
        if ((s.hero.shieldStance || 0) > 0)
          s.hero.cd[2] = Math.max(
            s.hero.cd[2],
            (s.hero.class === 'paladin' ? R.heroTactics.paladin.shield.recovery : R.balance.skills.cooldowns[3]) *
              (1 -
                (R.resourceMode.manaEnabled
                  ? 0
                  : Math.min(5, s.hero.talents?.[1] || 0) *
                    R.cooldownBalance.reductionPerTalentRank)),
          );
        delete s.hero.shieldStance;
        delete s.hero.shieldRank;
        delete s.hero.silenceField;
        for (const unit of [s.hero, ...(Array.isArray(s.party) ? s.party : [])]) {
          delete unit.wardUntil;
          delete unit.wardReduction;
          // Charged Ranger Skill 4 is an in-combat rally, never a saved stat.
          delete unit.rangerRallyUntil;
          delete unit.rangerRallyZone;
          delete unit.rangerRallyMovement;
          delete unit.rangerRallyAttack;
        }
        if (!Number.isInteger(s.expeditionRank) || s.expeditionRank < 1 || s.expeditionRank > 6)
          throw Error('Invalid Expedition rank');
        if (
          !s.expeditionSkills ||
          typeof s.expeditionSkills !== 'object' ||
          Array.isArray(s.expeditionSkills) ||
          Object.keys(s.expeditionSkills).some((k) => !R.expeditionSupportSkills[k]) ||
          Object.keys(R.expeditionSupportSkills).some(
            (k) =>
              !Number.isInteger(s.expeditionSkills[k]) ||
              s.expeditionSkills[k] < 0 ||
              s.expeditionSkills[k] > R.expeditionSupportSkills[k].maxRank,
          )
        )
          throw Error('Invalid Expedition support skills');
        if (
          !Array.isArray(s.party) ||
          s.party.length > 200 ||
          s.party.filter((u) => u.active !== false).length >
            Campaign.expeditionPartyCapFor(s.hero.class, s.expeditionRank)
        )
          throw Error('Invalid party');
        const ids = new Set(D.bosses.map((b) => b.id));
        if (s.fieldBossKills !== undefined) {
          if (
            !s.fieldBossKills ||
            typeof s.fieldBossKills !== 'object' ||
            Array.isArray(s.fieldBossKills)
          )
            throw Error('Invalid field boss counters');
          for (const [id, v] of Object.entries(s.fieldBossKills))
            if (
              !ids.has(id) ||
              !(D.bosses.find((b) => b.id === id)?.kind === 'field' || id === 'darklord') ||
              !Number.isInteger(v) ||
              v < 0 ||
              v > 2
            )
              throw Error('Invalid field boss counter');
        }
        for (const field of ['normal', 'true', 'rescued', 'keys', 'late']) {
          if (!s[field] || typeof s[field] !== 'object') throw Error('Missing facts');
          for (const [id, v] of Object.entries(s[field]))
            if (!ids.has(id) || v !== true) throw Error('Invalid boss identity');
        }
        // Some historical v4 exports retain the authoritative facts but omit
        // the detailed victory map. Rebuild only that existing field so later
        // victories remain writable and old rewards are not announced again.
        if (s.victories === undefined)
          s.victories = Object.fromEntries(
            ['normal', 'true'].flatMap((form) =>
              Object.keys(s[form]).map((id) => [id + ':' + form, true]),
            ),
          );
        if (!s.victories || typeof s.victories !== 'object' || Array.isArray(s.victories))
          throw Error('Invalid victory history');
        for (const [key, v] of Object.entries(s.victories))
          if (
            !/^(.*):(normal|true)$/.test(key) ||
            !ids.has(key.split(':')[0]) ||
            v !== true ||
            !s[key.endsWith(':normal') ? 'normal' : 'true'][key.split(':')[0]]
          )
            throw Error('Invalid victory identity');
        for (const id of Object.keys(s.true))
          if (!s.normal[id]) throw Error('TRUE victory without normal victory');
        if (s.appointments === undefined) s.appointments = {};
        if (!s.appointments || typeof s.appointments !== 'object' || Array.isArray(s.appointments))
          throw Error('Invalid dungeon appointments');
        const appointmentChoices = new Set([
          ...D.bosses.filter((b) => b.kind === 'field').map((b) => 'field:' + b.id),
          ...Object.keys(R.roomCaptains).map((id) => 'captain:' + id),
          ...D.bosses.filter((b) => b.captive && s.rescued[b.id]).map((b) => 'specialist:' + b.id),
        ]);
        const appointed = Object.entries(s.appointments);
        if (
          appointed.length > dungeonIds.length ||
          new Set(appointed.map(([, id]) => id)).size !== appointed.length ||
          appointed.some(
            ([id, candidate]) =>
              !dungeonIds.includes(id) ||
              !s.true[id] ||
              !s.throneClaimed ||
              !appointmentChoices.has(candidate),
          )
        )
          throw Error('Invalid dungeon master selection');
        // Legacy v4 peaceful campaigns were already completed. Grandfather
        // them without forcing a new throne visit or replay of defeated bosses.
        if (s.throneClaimed === undefined) s.throneClaimed = s.phase === 'peace';
        if (typeof s.throneClaimed !== 'boolean' || (s.throneClaimed && !s.true.darklord))
          throw Error('Invalid coronation');
        if (s.phase === 'peace' && !s.throneClaimed) throw Error('Missing coronation');
        // Old v4 peaceful saves already displayed their ending before Rest
        // was introduced. Preserve that completed state, never replay credits.
        if (s.finalRestCompleted === undefined) s.finalRestCompleted = s.phase === 'peace';
        if (
          typeof s.finalRestCompleted !== 'boolean' ||
          (s.finalRestCompleted && s.phase !== 'peace')
        )
          throw Error('Invalid final Rest');
        if (s.phase !== 'adventure' && !s.true.darklord) throw Error('Invalid awakening');
        if (s.phase === 'peace' && !dungeonIds.every((id) => s.true[id]))
          throw Error('Invalid peace');
        if (s.phase === 'adventure' && s.true.darklord) throw Error('Missing awakening');
        const nightmare = s.mode === 'nightmare' || s.challenge?.nightmare === true;
        if (s.challenge?.nightmare !== undefined && typeof s.challenge.nightmare !== 'boolean')
          throw Error('Invalid Nightmare challenge');
        if (nightmare && !['normal', 'nightmare'].includes(s.mode))
          throw Error('Nightmare requires a campaign');
        // Missing fields belong to pre-twilight v4 runs; never grant a new grace
        // period or replay the victory dawn on an established save.
        for (const key of ['nightmareIntroRemaining', 'victoryDawnRemaining']) {
          if (s[key] === undefined) s[key] = 0;
          finite(s[key], 0, R.dayCycle.twilightSeconds);
          if (
            s[key] > 0 &&
            (!nightmare ||
              (key === 'nightmareIntroRemaining' ? s.phase === 'peace' : s.phase !== 'peace'))
          )
            throw Error('Invalid twilight state');
        }
        finite(s.clock, 0, 720);
        finite(s.time, 0, 1e12);
        if (s.lastDungeonDeathAt !== undefined) finite(s.lastDungeonDeathAt, 0, s.time);
        finite(s.nextId, 1, 1e9);
        if (s.mode === 'arena') {
          const stages = new Set([
            'hub',
            ...D.regions.flatMap((r) => [
              r.id + '-ordinary',
              r.id + '-guardians',
              ...(['march', 'frontier'].includes(r.id) ? [r.id + '-night'] : []),
            ]),
            ...D.bosses.flatMap((b) => ['boss-' + b.id, 'boss-' + b.id + '-true']),
          ]);
          if (s.zone !== 'arena') throw Error('Invalid combat arena world');
          // Content updates can rename or retire encounters. Keep the player's
          // hero, learned skills, talents, companions and arena save intact.
          // Only the obsolete location resets to the safe training hub.
          if (!stages.has(s.arenaStage)) {
            s.arenaStage = 'hub';
            s.arenaRegion = 0;
          }
        }
        const zones = new Set([
          ...(s.mode === 'arena' ? ['arena'] : []),
          ...D.regions.map((r) => r.id),
          ...dungeonIds,
          ...R.supplyRooms.map((r) => r.id),
          ...(R.sideDungeons || []).map((r) => r.id),
        ]);
        if (
          !zones.has(s.zone) ||
          !D.regions.some((r) => r.id === s.refuge) ||
          !s.zones ||
          Object.keys(s.zones).length > zones.size
        )
          throw Error('Invalid zone');
        for (const [id, z] of Object.entries(s.zones)) {
          if (
            !zones.has(id) ||
            (z.sideCleared !== undefined &&
              (typeof z.sideCleared !== 'boolean' || !R.sideDungeons.some(d => d.id === id))) ||
            !Array.isArray(z.enemies) ||
            z.enemies.length > 2000 ||
            !Array.isArray(z.npcs) ||
            z.npcs.length > 100
          )
            throw Error('Invalid population');
          if (z.sideGoldLeft !== undefined || z.sideXpLeft !== undefined || z.sideSpeaker !== undefined ||
              z.sideXpPaid !== undefined || z.sideGoldPaid !== undefined) {
            if (!R.sideDungeons.some(d => d.id === id) ||
                !Number.isSafeInteger(z.sideGoldLeft) || z.sideGoldLeft < 0 ||
                !Number.isSafeInteger(z.sideXpLeft) || z.sideXpLeft < 0 ||
                ((z.sideXpPaid !== undefined || z.sideGoldPaid !== undefined) &&
                  (!Number.isSafeInteger(z.sideXpPaid) || z.sideXpPaid < 0 ||
                   !Number.isSafeInteger(z.sideGoldPaid) || z.sideGoldPaid < 0)) ||
                (z.sideSpeaker !== undefined && (!z.sideCleared ||
                  (z.sideGoldLeft && z.sideXpLeft) ||
                  !z.enemies.some(e => e.id === z.sideSpeaker && e.surrendered))))
              throw Error('Invalid mini dungeon rewards');
          }
          if (z.thornArrival !== undefined) {
            const arrival = z.thornArrival;
            if (
              id !== 'vale' ||
              !arrival ||
              arrival.boss?.family !== 'thorn' ||
              arrival.boss.type !== 'boss' ||
              arrival.captive?.id !== 'cage-thorn' ||
              arrival.captive.kind !== 'cage' ||
              arrival.captive.family !== 'thorn' ||
              z.npcs.some((n) => n.id === 'cage-thorn')
            )
              throw Error('Invalid Thornfang arrival');
            finite(arrival.captive.x, 0, 1e9);
            finite(arrival.captive.y, 0, 1e9);
          }
          const seen = new Set();
          for (const e of [...z.enemies, ...(z.thornArrival ? [z.thornArrival.boss] : [])]) {
            if (e.introHeroProvoked !== undefined && typeof e.introHeroProvoked !== 'boolean')
              throw Error('Invalid opening provocation');
            if (
              e.thornIntroRetreat !== undefined &&
              (id !== 'vale' ||
                e.family !== 'thorn' ||
                e.type !== 'boss' ||
                !Number.isInteger(e.thornIntroRetreat) ||
                e.thornIntroRetreat < 0 ||
                e.thornIntroRetreat >= R.thornPatrol.route.length)
            )
              throw Error('Invalid Thornfang retreat');
            delete e.rogueDustCoverUntil;
            delete e.supportHeal;
            delete e.areaHeal;
            if (id === s.zone && (e.type === 'boss' || e.roomCaptain)) {
              for (const key of ['supportHealCd', 'areaHealCd'])
                if (e[key] !== undefined) finite(e[key], 0, 1e6);
              if (e.mireLowestHpRatio !== undefined) finite(e.mireLowestHpRatio, 0, 1);
              if (e.emergencyStabilizationUsed !== undefined &&
                  typeof e.emergencyStabilizationUsed !== 'boolean') throw Error('Invalid stabilization');
            } else {
              delete e.supportHealCd;
              delete e.areaHealCd;
            }
            if (seen.has(e.id) || (e.family && !ids.has(e.family))) throw Error('Invalid enemy');
            seen.add(e.id);
            for (const f of ['x', 'y', 'hp', 'maxHp', 'baseHp', 'baseDamage', 'gold', 'xp'])
              finite(e[f], 0, 1e9);
            if (e.rematchTier !== undefined &&
                (!Number.isInteger(e.rematchTier) || e.rematchTier < 0 || e.rematchTier > 2))
              throw Error('Invalid rematch tier');
            checkRolling(e);
            if (e.hpRollLeftAt !== undefined) finite(e.hpRollLeftAt, 0, s.time);
            if (e.hp > e.maxHp || !e.home) throw Error('Invalid enemy health');
            if (e.surrendered !== undefined &&
                (e.surrendered !== true || !e.neutral || e.hp <= 0 || !e.deathPaid ||
                 e.type !== 'mob' || e.summon || e.guard || e.roomCaptain || e.aggro || e.returning ||
                 ((e.captain || e.fieldCaptain) && !(z.id === 'vale' && e.captain && e.fieldCaptain &&
                   e.captainProfile === 'vale-mason' && s.discovered['vale:mason-spared'] &&
                   !e.pack && !e.developerSummon))))
              throw Error('Invalid surrendered enemy');
            if (e.surrendered) {
              delete e.hpTarget;
              delete e.hpDebt;
              delete e.hpRollLeftAt;
            }
            if (
              s.phase === 'peace' &&
              (!e.neutral || e.summon || e.guard || e.family === 'darklord')
            )
              throw Error('Invalid peaceful habitat');
          }
        }
        if (!s.challenge)
          s.challenge = { succession: false, fallen: [], pending: false, gameOver: false };
        const ch = s.challenge;
        ch.nightmare = nightmare;
        const classCount = Object.keys(classes).length;
        if (
          typeof ch.succession !== 'boolean' ||
          typeof ch.pending !== 'boolean' ||
          typeof ch.gameOver !== 'boolean' ||
          !Array.isArray(ch.fallen) ||
          ch.fallen.length > classCount ||
          new Set(ch.fallen).size !== ch.fallen.length ||
          ch.fallen.some((id) => !Object.hasOwn(classes, id))
        )
          throw Error('Invalid succession');
        if (
          (!ch.succession && (ch.fallen.length || ch.pending || ch.gameOver)) ||
          (ch.pending &&
            (!ch.fallen.includes(s.hero.class) ||
              ch.fallen.length < 1 ||
              ch.fallen.length >= classCount - 1 ||
              s.hero.hp !== 0)) ||
          (ch.gameOver && (ch.fallen.length !== classCount || ch.pending || s.hero.hp !== 0)) ||
          (ch.succession && !ch.pending && !ch.gameOver && ch.fallen.includes(s.hero.class))
        )
          throw Error('Invalid succession state');
        for (const f of ['immune', 'haste', 'potionCd', 'talentPoints', 'weapon', 'armorTier'])
          finite(s.hero[f], 0, f === 'weapon' || f === 'armorTier' ? 4 : 1e9);
        finite(s.hero.freeTalentResets, 0, 2);
        if (!Number.isInteger(s.hero.freeTalentResets))
          throw Error('Invalid free talent reset count');
        if (
          !Array.isArray(s.hero.talents) ||
          s.hero.talents.length !== 4 ||
          s.hero.talents.some((v, i) => !Number.isInteger(v) || v < 0 || v > (i === 3 ? 3 : 5))
        )
          throw Error('Invalid talents');
        for (const [k, v] of Object.entries(s.hero.potions || {})) {
          if (!['health', 'mana', 'greater_health', 'greater_mana'].includes(k))
            throw Error('Invalid legacy potion');
          finite(v, 0, 1e6);
          if (!Number.isInteger(v)) throw Error('Invalid potion count');
        }
        if (s.hero.potionEffect !== undefined) {
          delete s.hero.potionEffect;
        }
        if (s.hero.supportEffects === undefined) s.hero.supportEffects = [];
        if (!Array.isArray(s.hero.supportEffects) || s.hero.supportEffects.length > 20)
          throw Error('Invalid hero recovery effects');
        for (const e of s.hero.supportEffects) {
          if (!e || !['health', 'mana'].includes(e.type))
            throw Error('Invalid hero recovery effect');
          checkTreatment(e, s.hero);
        }

        // A standalone imported charmOrigin is never an entitlement. The
        // source and exact authored subtype must match a capture ledger.
        // Client-side structural checks cannot cryptographically sign saves.
        if (
          s.rogueCharmRng !== undefined &&
          (!Number.isInteger(s.rogueCharmRng) ||
            s.rogueCharmRng < 0 ||
            s.rogueCharmRng > 4294967295)
        )
          throw Error('Invalid Charm RNG state');
        // Accept legacy counters on import, then retire them without advancing Charm RNG.
        if (s.rogueCharmFailures !== undefined && (!Number.isInteger(s.rogueCharmFailures) ||
            s.rogueCharmFailures < 0 || s.rogueCharmFailures > 7))
          throw Error('Invalid Charm failure counter');
        delete s.rogueCharmFailures;
        for (let i = 1; i <= 3; i++) delete s.discovered['npe:v1:charmMiss' + i];
        // Legacy v4 campaigns have no nickname rotation yet.
        // Older version-4 runs retain the published default.
        s.rogueFallenCharmSlotPolicy ??= 'release';
        if (!['release', 'keep'].includes(s.rogueFallenCharmSlotPolicy))
          throw Error('Invalid Rogue fallen-Charm slot policy');
        s.rogueNicknameCursor ??= { en: 0, es: 0 };
        if (
          !s.rogueNicknameCursor ||
          typeof s.rogueNicknameCursor !== 'object' ||
          Array.isArray(s.rogueNicknameCursor) ||
          Object.keys(s.rogueNicknameCursor).length !== 2 ||
          Object.keys(s.rogueNicknameCursor).some(
            (key) => !Object.hasOwn(R.rogueCharmNicknames, key),
          ) ||
          Object.entries(R.rogueCharmNicknames).some(
            ([key, pool]) =>
              !Number.isInteger(s.rogueNicknameCursor[key]) ||
              s.rogueNicknameCursor[key] < 0 ||
              s.rogueNicknameCursor[key] >= pool.length,
          )
        )
          throw Error('Invalid Charm nickname rotation');
        const captures = s.charmCaptures ?? {};
        if (
          !captures ||
          typeof captures !== 'object' ||
          Array.isArray(captures) ||
          Object.keys(captures).length > 200
        )
          throw Error('Invalid charm provenance');
        const capturedSources = new Set(),
          capturedIds = new Set(),
          speciesNames = new Map([
            ...D.species.flat().map((row) => [row[0], row[1]]),
            ['wraith', 'Lantern wraith'],
            ['stalker', 'Ash stalker'],
          ]);
        const validateCapture = (u) => {
          const a = u.charmOrigin,
            record = captures[u.id];
          if (
            !a ||
            !record ||
            typeof a !== 'object' ||
            Array.isArray(a) ||
            typeof record !== 'object' ||
            Array.isArray(record) ||
            !['soldier', 'archer'].includes(u.type) ||
            Object.keys(a).length !== 6 ||
            Object.keys(record).length !== 6
          )
            throw Error('Invalid charm provenance');
          const speciesName = speciesNames.get(a.species),
            subtype = 'enemy:' + a.species + ':' + (u.type === 'archer' ? 'ranged' : 'melee'),
            variant = u.type === 'archer' ? R.rangedProfiles[a.species]?.variant : null,
            canonicalName = speciesName + (variant ? ' ' + variant : '');
          if (
            (a.species === 'wraith' && u.type !== 'archer') ||
            (a.species === 'stalker' && u.type !== 'soldier')
          )
            throw Error('Invalid night Charm role');
          if (
            !speciesName ||
            a.role !== u.type ||
            a.typeId !== subtype ||
            (u.type === 'archer' &&
              !R.rangedProfiles[a.species] &&
              !['archer', 'crownguard', 'wraith'].includes(a.species)) ||
            a.typeName !== canonicalName ||
            !/^enemy-[1-9]\d*$/.test(a.sourceEnemyId) ||
            !Object.hasOwn(s.zones, a.sourceZone) ||
            capturedSources.has(a.sourceEnemyId) ||
            s.zones[a.sourceZone].enemies.some((e) => e.id === a.sourceEnemyId) ||
            Object.keys(a).some((key) => record[key] !== a[key])
          )
            throw Error('Invalid charm provenance');
          capturedIds.add(u.id);
          capturedSources.add(a.sourceEnemyId);
        };
        const petFamilies = new Set();
        for (const u of s.party) {
          if (u.charmOrigin !== undefined) {
            validateCapture(u);
            const profile =
              R.balance.companions.charmed[u.charmOrigin.species]?.[
                u.type === 'archer' ? 'ranged' : 'melee'
              ];
            if (!profile) throw Error('Invalid charmed companion profile');
            u.damage = profile.damage;
            if (u.charmSupportCd === undefined) u.charmSupportCd = 0;
            finite(u.charmSupportCd, 0, 1000);
          } else if (u.charmSupportCd !== undefined) {
            throw Error('Invalid Charmed recovery cooldown');
          }
          u.order = gatheringOrder(u, s) || barracksWorkOrder(u, s);
          validateName(u.customName);
          if (u.type === 'pet') {
            if (
              !D.bosses.some((b) => b.id === u.petFamily) ||
              !Object.hasOwn(R.petCompanions, u.petFamily) ||
              !s.true[u.petFamily] ||
              petFamilies.has(u.petFamily)
            )
              throw Error('Invalid or duplicate boss pet');
            petFamilies.add(u.petFamily);
            u.name = R.petCompanions[u.petFamily].name;
            u.damage = R.balance.companions.petDamage;
            if (u.petFamily !== R.gatheringTravel.petWorkerFamily) {
              u.order = null;
              u.carry = 0;
            }
          } else if (u.petFamily !== undefined) throw Error('Pet identity on troop');
          if (
            !['worker', 'soldier', 'archer', 'pet'].includes(u.type) ||
            typeof u.id !== 'string' ||
            typeof u.active !== 'boolean'
          )
            throw Error('Invalid companion');
          if (u.survivalRetreat !== undefined && typeof u.survivalRetreat !== 'boolean')
            throw Error('Invalid companion survival retreat');
          // Dev.141's saved recovery lock is obsolete; health and tactical judgment own retreat.
          delete u.survivalRetreat;
          // An individual Mastery 0–III progress counter, capped at Tier III.
          // Older version-4 saves begin at zero; malformed saves cannot inject
          // free levels or infinite mastery progression.
          if (u.charmRingleaderTrained === undefined) u.charmRingleaderTrained = false;
          if (
            typeof u.charmRingleaderTrained !== 'boolean' ||
            (u.charmRingleaderTrained && !u.charmOrigin)
          )
            throw Error('Invalid individual Ringleader training');
          if (u.masteryPoints === undefined) u.masteryPoints = 0;
          if (
            !Number.isInteger(u.masteryPoints) ||
            u.masteryPoints < 0 ||
            u.masteryPoints > R.balance.companions.mastery.thresholds[2]
          )
            throw Error('Invalid companion mastery');
          if (u.masteryGuardianKeys === undefined) u.masteryGuardianKeys = [];
          if (
            !Array.isArray(u.masteryGuardianKeys) ||
            u.masteryGuardianKeys.length > 256 ||
            new Set(u.masteryGuardianKeys).size !== u.masteryGuardianKeys.length ||
            u.masteryGuardianKeys.some(
              (key) => typeof key !== 'string' || !/^[a-z0-9-]+:[a-z0-9-]+:-?\d+:-?\d+$/.test(key),
            )
          )
            throw Error('Invalid guardian mastery receipts');
          if (u.skill1Cd === undefined) u.skill1Cd = 0;
          if (u.skill2Cd === undefined) u.skill2Cd = 0;
          if (u.skill3Cd === undefined) u.skill3Cd = 0;
          if (u.skillNightCd === undefined) u.skillNightCd = 0;
          if (u.skillGlobalCd === undefined) u.skillGlobalCd = 0;
          if (u.healCd === undefined) u.healCd = 0;
          if (u.manaCd === undefined) u.manaCd = 0;
          if (u.provokeCd === undefined) u.provokeCd = 0;
          if (u.survivalCd === undefined) u.survivalCd = 0;
          if (u.immune === undefined) u.immune = 0;
          if (u.supportEffects === undefined) u.supportEffects = [];
          for (const f of [
            'x',
            'y',
            'hp',
            'maxHp',
            'damage',
            'cd',
            'skill1Cd',
            'skill2Cd',
            'skill3Cd',
            'skillNightCd',
            'skillGlobalCd',
            'healCd',
            'manaCd',
            'survivalCd',
            'provokeCd',
            'immune',
            'carry',
          ])
            finite(u[f], 0, 1e9);
          checkRolling(u);
          if (u.hp > u.maxHp || !Array.isArray(u.supportEffects) || u.supportEffects.length > 20)
            throw Error('Invalid companion health');
          for (const e of u.supportEffects) {
            if (!e || e.type !== 'health') throw Error('Invalid companion recovery effect');
            checkTreatment(e, u);
          }
        }
        if (Object.keys(captures).some((id) => !capturedIds.has(id)))
          throw Error('Invalid charm provenance');
        const typeCounts = new Map();
        for (const u of s.party)
          if (u.charmOrigin) {
            const key = u.charmOrigin.typeId;
            typeCounts.set(key, (typeCounts.get(key) || 0) + 1);
          }
        const captureQuota = Campaign.expeditionPartyCapFor('rogue', s.expeditionRank);
        if ([...typeCounts.values()].some((count) => count > captureQuota))
          throw Error('Invalid charm subtype quota');
        for (const [id, v] of Object.entries(s.earlyRoll || {}))
          if (!dungeonIds.includes(id) || typeof v !== 'boolean' || !s.normal[id])
            throw Error('Invalid TRUE roll');
        for (const [id, p] of Object.entries(s.pending || {})) {
          if (
            !p ||
            !['field', 'dungeon', 'mob'].includes(p.kind) ||
            (p.kind !== 'dungeon' && p.active !== undefined && typeof p.active !== 'boolean') ||
            ![1, 2].includes(p.count) ||
            (p.kind === 'dungeon' && !dungeonIds.includes(id)) ||
            (p.kind === 'field' && (!ids.has(id) || p.count !== 1)) ||
            (p.kind !== 'dungeon' && (!zones.has(p.zone) || !p.base || !Number.isFinite(p.delay)))
          )
            throw Error('Invalid pending elite');
        }
        // New quests must be readable on the very build that first adds them.
        const questContext = Object.create(Campaign.prototype);
        questContext.s = s;
        const knownQuests = new Set([
          ...questContext.questDefs(),
          ...questContext.additionalTutorialDefs(),
        ].map((q) => q.id));
        for (const [id, q] of Object.entries(s.quests || {}))
          if (
            !knownQuests.has(id) ||
            !q ||
            typeof q.active !== 'boolean' ||
            typeof q.done !== 'boolean' ||
            typeof q.paid !== 'boolean' ||
            (q.paid && !q.done) ||
            !Number.isFinite(q.count) ||
            q.count < 0 ||
            (q.captainBriefed !== undefined && typeof q.captainBriefed !== 'boolean') ||
            (q.recallPracticed !== undefined && typeof q.recallPracticed !== 'boolean') ||
            (q.barracksBriefed !== undefined && typeof q.barracksBriefed !== 'boolean') ||
            ['boardOpened', 'storyViewed', 'sideViewed', 'mapOpened', 'navigationUsed',
              'gatherStarted', 'gatherDeposited'].some(
              (flag) => q[flag] !== undefined && typeof q[flag] !== 'boolean',
            )
          )
            throw Error('Invalid quest');
        for (const [id, z] of Object.entries(s.zones)) {
          if (z.minis !== undefined) {
            if (
              !Array.isArray(z.minis) ||
              z.minis.length < 1 ||
              z.minis.length > 2 ||
              new Set(z.minis.map((m) => m.id)).size !== z.minis.length
            )
              throw Error('Invalid field dungeons');
            for (const m of z.minis) {
              const regionIndex = D.regions.findIndex((r) => r.id === id),
                family = D.bosses.find((b) => b.region === id && b.kind === 'field')?.id;
              if (
                regionIndex < 0 ||
                !(m.type === 'treasury' && id === 'vale' && m.id === 'field-thorn') &&
                  (!['field', 'resource'].includes(m.type) ||
                  m.id !== (m.type === 'field' ? 'field-' + family : 'resource-' + id)) ||
                typeof m.cleared !== 'boolean' ||
                !Array.isArray(m.trapPosts) ||
                m.trapPosts.length > 2
              )
                throw Error('Invalid field dungeon identity');
              finite(m.x, 0, 5000);
              finite(m.y, 0, 5000);
              for (const t of m.trapPosts) {
                finite(t.x, 0, 5000);
                finite(t.y, 0, 5000);
                finite(t.index, 100, 200);
                if (!['spikes', 'jet', 'seal'].includes(t.kind)) throw Error('Invalid field trap');
              }
            }
          }
          // Dark Crown's expanded defenses use 540 props. Keep a bounded
          // per-region allowance independent of resources and player buildings.
          if (!Array.isArray(z.props) || z.props.length > 640) throw Error('Invalid zone assets');
          for (const f of ['nodes', 'buildings'])
            if (!Array.isArray(z[f]) || z[f].length > 300) throw Error('Invalid zone assets');
          if (!z.packTimers || typeof z.packTimers !== 'object') throw Error('Invalid pack timers');
          finite(z.clock, 0, 1e12);
          for (const n of z.nodes) {
            if (n.legacyCapacity !== undefined) finite(n.legacyCapacity, 0, 900);
            finite(
              n.amount,
              0,
              Math.max(
                R.tributeTotal || 640,
                R.legacyResourceTotals?.[id] || 0,
                D.regions[D.regions.findIndex((r) => r.id === id)]?.resource || 0,
                n.legacyCapacity || 0,
              ),
            );
          }
          for (const e of z.enemies) {
            const homeLimit = id === 'abyss' ? R.dungeonSpace.abyss.size : 5000;
            finite(e.home.x, 0, homeLimit);
            finite(e.home.y, 0, homeLimit);
            for (const f of ['level', 'damage', 'respawn', 'cd', 'noProgress', 'attackIndex'])
              finite(e[f], 0, 1e9);
            if (
              !['normal', 'true', 'ringleader'].includes(e.form) ||
              !['mob', 'boss'].includes(e.type) ||
              (e.type === 'boss' && !ids.has(e.family))
            )
              throw Error('Invalid enemy role');
          }
        }
        if (
          !s.statistics ||
          !Array.isArray(s.statistics.events) ||
          s.statistics.events.length > 400 ||
          !s.statistics.bossSeconds
        )
          throw Error('Invalid report');
        if (
          !s.hero.reforges ||
          typeof s.hero.reforges !== 'object' ||
          !s.hero.potions ||
          s.hero.maxHp < 1 ||
          s.hero.maxMp < 1 ||
          !Number.isInteger(s.hero.level) ||
          s.hero.xp >= 120 * s.hero.level
        )
          throw Error('Invalid hero progression');
        for (const f of [
          'victories',
          'pending',
          'quests',
          'earlyRoll',
          'paid',
          'tickets',
          'recovery',
          'origins',
          'gathered',
          'discovered',
          'fountains',
        ])
          if (!s[f] || typeof s[f] !== 'object' || Array.isArray(s[f]))
            throw Error('Missing campaign facts');
        if (
          (s.fieldStreak !== undefined && (!s.fieldStreak ||
            ![0, 1].includes(s.fieldStreak.count) ||
            (s.fieldStreak.key !== null && typeof s.fieldStreak.key !== 'string'))) ||
          !s.streak ||
          ![0, 1].includes(s.streak.count) ||
          (s.streak.key !== null && typeof s.streak.key !== 'string') ||
          !Array.isArray(s.loot) ||
          s.loot.length > 5000
        )
          throw Error('Invalid reward state');
        for (const l of s.loot) {
          if (!zones.has(l.zone)) throw Error('Invalid loot location');
          for (const f of ['x', 'y', 'gold']) finite(l[f], 0, 1e9);
        }
        for (const first of [s.streak.first, s.fieldStreak?.first, ...Object.values(s.pending).map(p => p.first)]) {
          if (first === undefined) continue;
          if (!first || typeof first.name !== 'string' ||
              (first.ranged !== undefined && typeof first.ranged !== 'boolean') ||
              (first.hybrid !== undefined && typeof first.hybrid !== 'boolean'))
            throw Error('Invalid first Ringleader profile');
          for (const f of ['level', 'baseHp', 'baseDamage', 'gold', 'xp'])
            finite(first[f], 0, 1e9);
          for (const f of ['shotRange', 'shotSpeed', 'projectileSlow'])
            if (first[f] !== undefined) finite(first[f], 0, 1e9);
        }
        for (const p of Object.values(s.pending))
          if (p.kind !== 'dungeon') {
            for (const f of ['level', 'baseHp', 'baseDamage', 'gold', 'xp'])
              finite(p.base[f], 0, 1e9);
            if (!p.base.home) throw Error('Invalid elite home');
            const homeLimit = p.zone === 'abyss' ? R.dungeonSpace.abyss.size : 5000;
            finite(p.base.home.x, 0, homeLimit);
            finite(p.base.home.y, 0, homeLimit);
            if (p.nightBonus !== undefined) {
              if (!p.base.nightOnly || !p.nightBonus || typeof p.nightBonus !== 'object')
                throw Error('Invalid night elite');
              for (const f of ['hp', 'damage']) finite(p.nightBonus[f], 0.1, 1000);
            }
          }
        // Stock is optional on old saves. The active-effect flag stays separate.
        if (
          s.hero.tonicStock !== undefined &&
          (!Number.isInteger(s.hero.tonicStock) ||
            s.hero.tonicStock < 0 ||
            s.hero.tonicStock > 10000)
        )
          throw Error('Invalid preparation tonic stock');
        for (const f of ['weapon', 'armorTier', 'talentPoints', 'nextId'])
          if (!Number.isInteger(f === 'nextId' ? s[f] : s.hero[f]))
            throw Error('Invalid integer progression');
        if (
          s.hero.weaponSelection !== undefined &&
          s.hero.weaponSelection !== null &&
          s.hero.weaponSelection !== 'tier' &&
          !Object.prototype.hasOwnProperty.call(Campaign.legacyWeapons, s.hero.weaponSelection)
        )
          throw Error('Invalid weapon selection');
        for (const key of ['keeperPact', 'keeperEvidence'])
          if (s[key] !== undefined && typeof s[key] !== 'boolean')
            throw Error('Invalid Archive knowledge');
        if (s.awakeningAck !== undefined && typeof s.awakeningAck !== 'boolean')
          throw Error('Invalid awakening acknowledgement');
        if (
          s.awakeningLevel !== undefined &&
          (!Number.isInteger(s.awakeningLevel) ||
            s.awakeningLevel < 3 ||
            s.awakeningLevel > 10002 ||
            !s.true.darklord)
        )
          throw Error('Invalid awakening level');
        for (const z of Object.values(s.zones))
          if (z.awakenedGuardWave !== undefined && z.awakenedGuardWave !== s.awakeningLevel)
            throw Error('Invalid guardian return level');
        if (s.hero.slow !== undefined) finite(s.hero.slow, 0, 60);
        // Optional v4 fields. Keep legacy cooldowns as saved and validate
        // pending decisions without advancing either critical stream.
        const validClock = /^(?:(?:tap|hold)[0-7]|basicCd|cd|specialCd|skill[123]Cd|skillNightCd|skillGlobalCd|healCd|manaCd|survivalCd|provokeCd|charmSupportCd|supportHealCd|areaHealCd|hybridSelfHealCd|anastylosisCd|sabotageCd|rogue)$/;
        const checkControl = (unit, cap) => {
          if (unit.dizzy !== undefined) finite(unit.dizzy, 0, 60);
          if (unit.dizzyStacks !== undefined &&
              (!Number.isSafeInteger(unit.dizzyStacks) || unit.dizzyStacks < 0 || unit.dizzyStacks > cap))
            throw Error('Invalid Dizzy stacks');
          if (unit.slowStacks !== undefined &&
              (!Number.isSafeInteger(unit.slowStacks) || unit.slowStacks < 0))
            throw Error('Invalid Slow stacks');
          for (const field of ['controlRolls', 'dizzyDebt']) {
            const data = unit[field];
            if (data === undefined) continue;
            if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('Invalid control state');
            for (const [key, value] of Object.entries(data)) {
              // Independent reactive Hawk clocks accrue recovery debt through
              // controlTick, but never reserve a critical control roll.
              const hawkDebt =
                field === 'dizzyDebt' &&
                unit === s.hero &&
                unit.class === 'ranger' &&
                (key === 'hawkHealCd' || key === 'hawkRetreatCd');
              if (!validClock.test(key) && !hawkDebt) throw Error('Invalid control timer');
              if (field === 'dizzyDebt') finite(value, 0, Number.MAX_SAFE_INTEGER);
              else {
                if (!value || typeof value.critical !== 'boolean') throw Error('Invalid pending critical');
                finite(value.chance, 0, 1);
              }
            }
          }
        };
        for (const unit of [s.hero, ...s.party]) checkControl(unit, Campaign.rules.cooldownBalance.partyDizzyMaxStacks);
        for (const z of Object.values(s.zones))
          for (const unit of z.enemies || []) {
            // Earlier saves only had the shared action timer and a fourth-special flag.
            delete unit.basicDue;
            if (unit.basicCd !== undefined) finite(unit.basicCd, 0, 1e9);
            checkControl(unit, Campaign.rules.cooldownBalance.enemyDizzyMaxStacks);
          }
        // Optional v4 condition detail; older saves simply use ordinary Slow.
        for (const unit of [s.hero, ...s.party])
          if (unit.rogueSlow !== undefined) {
            finite(unit.rogueSlow, 0, 60);
            unit.rogueSlow = Math.min(unit.rogueSlow, Math.max(unit.slow || 0, unit.dizzy || 0));
          }
        if (s.refugeSite) {
          if (
            !D.regions.some((r) => r.id === s.refugeSite.zone) ||
            !['rest', 'minor'].includes(s.refugeSite.id)
          )
            throw Error('Invalid refuge');
          finite(s.refugeSite.x, 0, 5000);
          finite(s.refugeSite.y, 0, 5000);
        }
        // Optional v4 preference: old saves continue using the last refuge.
        if (s.barracksRespawn != null) {
          const selected = s.barracksRespawn;
          if (
            !selected ||
            typeof selected !== 'object' ||
            Array.isArray(selected) ||
            s.challenge?.succession ||
            !D.regions.some((r) => r.id === selected.zone) ||
            typeof selected.id !== 'string' ||
            selected.id.length < 1 ||
            selected.id.length > 100
          )
            throw Error('Invalid barracks recovery point');
          // A removed/unfinished barracks is never a dangerous or unusable spawn.
          if (
            !s.zones[selected.zone]?.buildings?.some(
              (b) => b.id === selected.id && b.kind === 'barracks' && b.progress >= 4,
            )
          )
            s.barracksRespawn = null;
        }
        const allIds = new Set();
        for (const u of s.party) {
          if (allIds.has(u.id)) throw Error('Duplicate companion');
          allIds.add(u.id);
        }
        let reservations = s.party.length + (s.recruitmentRequest ? 1 : 0);
        for (const z of Object.values(s.zones)) {
          for (const b of z.buildings) {
            if (b.full === undefined) b.full = true;
            if (b.upgradeProgress === undefined) b.upgradeProgress = b.full ? 4 : 0;
            if (b.upgradePaid === undefined) b.upgradePaid = !!b.full;
            finite(b.x, 0, 5000);
            finite(b.y, 0, 5000);
            finite(b.progress, 0, 4);
            finite(b.queue, 0, 4);
            finite(b.upgradeProgress, 0, 4);
            if (b.recoveryOnComplete !== undefined && typeof b.recoveryOnComplete !== 'boolean')
              throw Error('Invalid pending recovery camp');
            if (
              b.dungeonEntrance !== undefined &&
              (typeof b.dungeonEntrance !== 'string' ||
                !z.npcs.some((n) => n.kind === 'dungeon' && n.family === b.dungeonEntrance))
            )
              throw Error('Invalid dungeon camp entrance');
            if (typeof b.full !== 'boolean' || typeof b.upgradePaid !== 'boolean')
              throw Error('Invalid barracks state');
            if (b.queueType != null && !['soldier', 'archer'].includes(b.queueType))
              throw Error('Invalid recruitment queue type');
            if (b.queue > 0) reservations++;
          }
          for (const n of z.npcs) {
            const limit = z.id === 'abyss' ? R.dungeonSpace.abyss.size : 5000;
            finite(n.x, 0, limit);
            finite(n.y, 0, limit);
          }
          for (const v of Object.values(z.packTimers)) finite(v, 0, 1e9);
        }
        if (reservations > 200) throw Error('Recruitment reservations exceed save capacity');
        if (s.hero.legacyPotions) {
          if (!Array.isArray(s.hero.legacyPotions) || s.hero.legacyPotions.length > 10000)
            throw Error('Invalid legacy supplies');
          for (const p of s.hero.legacyPotions) {
            if (!['health', 'mana'].includes(p.type)) throw Error('Invalid supply type');
            finite(p.value, 1, 1000);
          }
        }
        s.resourceExpeditions ??= [];
        if (
          !Array.isArray(s.resourceExpeditions) ||
          s.resourceExpeditions.length > D.regions.length - 1
        )
          throw Error('Invalid resource expeditions');
        const expeditionRegions = new Set(),
          expeditionWorkers = new Set(),
          expeditionIds = new Set();
        for (const mission of s.resourceExpeditions) {
          const worker = mission && s.party.find((u) => u.id === mission.workerId);
          if (
            !mission ||
            typeof mission.id !== 'string' ||
            !/^resource-expedition-\d+$/.test(mission.id) ||
            !D.regions.some((r) => r.id === mission.region) ||
            !s.zones[mission.region] ||
            !worker ||
            !(
              ['soldier', 'archer'].includes(worker.type) ||
              (worker.type === 'pet' && worker.petFamily === R.gatheringTravel.petWorkerFamily)
            ) ||
            worker.active ||
            worker.order ||
            worker.expeditionId !== mission.id ||
            typeof mission.wasActive !== 'boolean' ||
            expeditionRegions.has(mission.region) ||
            expeditionWorkers.has(mission.workerId) ||
            expeditionIds.has(mission.id)
          )
            throw Error('Invalid resource expedition');
          finite(mission.startedAt, 0, 1e12);
          finite(mission.finishAt, mission.startedAt, 1e12);
          if (mission.finishAt - mission.startedAt > R.dayCycle.seconds)
            throw Error('Invalid resource expedition duration');
          expeditionRegions.add(mission.region);
          expeditionWorkers.add(mission.workerId);
          expeditionIds.add(mission.id);
        }
        for (const u of s.party)
          if (u.expeditionId !== undefined && !expeditionWorkers.has(u.id))
            throw Error('Orphan resource expedition worker');
        s.tributeRemainder ??= 0;
        finite(s.tributeRemainder, 0, 1);
        if (s.tributeRemainder >= 1) throw Error('Invalid tribute remainder');
        const gathering = s.gatheringTarget;
        s.gatheringTarget =
          gathering &&
          gathering.zone === s.zone &&
          typeof gathering.id === 'string' &&
          s.zones[s.zone]?.nodes.some(
            (n) =>
              n.id === gathering.id &&
              n.amount > 0 &&
              (!n.hidden ||
                s.discovered[s.zone + ':tribute:' + n.tributeId] ||
                (R.physicalScouting.includes(s.zone) &&
                  n.concealedTribute &&
                  s.party.some((u) => u.order?.id === n.id && u.order.scouting === true))),
          )
            ? { zone: s.zone, id: gathering.id }
            : null;
        return s;
      }
      static restore(data, random = Math.random) {
        const s = Campaign.validate(data),
          c = new Campaign(s.mode, s.hero.class, random, { deferZone: true });
        c.s = s;
        // Older saves carry the former Paladin base. Gear and reforges are separate.
        if (s.hero.class === 'paladin' && [8, 11].includes(s.hero.armor)) s.hero.armor = classes.paladin.armor;
        // Previous versions marked every notice active. Retain all progress
        // and paid/closed outcomes, but require an explicit choice for open work.
        if (!s.discovered['quests:manual-side']) {
          for (const q of c.questDefs()) {
            const p = s.quests[q.id];
            if (q.secondary && p && !p.paid && !p.done && !p.closedByPeace) p.active = false;
          }
          s.discovered['quests:manual-side'] = true;
        }
        // Only a complete, untouched pre-redistribution set can be repriced.
        // Never refill a depleted site or take value out of existing cargo.
        const formerTribute = {
          frontier: { 'convoy-tribute': 220, 'ravine-toll': 150, 'forest-levy': 150, 'overlook-cache': 120 },
          crown: { 'siege-war-chest': 220, 'crystal-shipment': 180, 'barracks-payroll': 140, 'southern-levy': 100 },
          vale: { 'orchard-stores': 170, 'woodland-cache': 180, 'pond-strongbox': 150, 'bridge-toll': 140 },
          highlands: { 'ore-shipment': 220, 'stone-toll': 160, 'timber-toll': 130, 'ogre-cache': 130 },
          march: { 'wagon-levy': 200, 'causeway-toll': 150, 'watchhouse-cache': 160, 'lantern-cache': 130 },
        };
        for (const [region, previous] of Object.entries(formerTribute)) {
          const nodes = s.zones[region]?.nodes, plans = R.tributePlans[region];
          if (!nodes) continue;
          const byId = new Map(nodes.map(n => [n.tributeId, n]));
          if (nodes.length === plans.length && !s.gathered?.[region] &&
              plans.every(p => byId.get(p.id)?.amount === previous[p.id])) {
            for (const p of plans) byId.get(p.id).amount = p.amount;
          } else if (region === 'highlands' &&
                     s.zones.highlands.highlandsTributeVersion !== R.highlandsTribute.version) {
            // The old layout infers discoveries from depletion. Compare preserved
            // balances against their original capacities, even on a later visit.
            for (const p of plans) {
              const n = byId.get(p.id);
              if (n?.tribute) n.legacyCapacity = previous[p.id];
            }
          }
        }
        c.clearEncounterUnits();
        c.hero.potions = { health: 0, mana: 0, greater_health: 0, greater_mana: 0 };
        delete c.hero.legacyPotions;
        for (const u of c.s.party)
          if (u.type === 'worker') {
            const ratio = u.maxHp ? clamp(u.hp / u.maxHp, 0, 1) : 0;
            u.type = 'soldier';
            u.maxHp = c.companionMaxHp('soldier');
            u.hp = Math.round(u.maxHp * ratio);
            u.damage = 12;
            u.icon = '⚔️';
            u.order = null;
          }
        c.s.squadDoctrine = c.squadDefaultDoctrine();
        c.s.squadEngagement = null;
        c.s.squadBoss = false;
        c.s.heroTarget = null;
        delete c.s.holdFire;
        c.normalizeManaProgression();
        c.s.clock %= 600;
        c.s.fieldBossKills = c.s.fieldBossKills || {};
        if (c.s.rescued.darklord && !c.s.rescued.cindermaw) {
          c.s.rescued.cindermaw = true;
          c.s.normal.cindermaw = true;
          c.s.keys.cindermaw = true;
          c.s.victories['cindermaw:normal'] = true;
          c.s.fieldBossKills.cindermaw = Math.max(1, c.s.fieldBossKills.cindermaw || 0);
          delete c.s.rescued.darklord;
        }
        for (const b of D.bosses.filter((b) => b.kind === 'field' || b.id === 'darklord')) {
          const required = b.id === 'darklord' ? 1 : 2,
            logged = (c.s.statistics?.events || []).filter(
              (ev) => ev.type === 'bossDefeat' && ev.family === b.id && ev.form === 'normal',
            ).length,
            known = c.s.normal[b.id] ? 1 : 0,
            done = c.s.true[b.id] ? required : 0,
            reconstructed = Math.min(
              required,
              Math.max(c.s.fieldBossKills[b.id] || 0, logged, known, done),
            );
          if (reconstructed > 0) c.s.fieldBossKills[b.id] = reconstructed;
          else delete c.s.fieldBossKills[b.id];
          if (reconstructed >= required && !c.s.true[b.id] && !c.s.pending[b.id]) {
            const ri = D.regions.findIndex((r) => r.id === b.region),
              home =
                c.s.zones[b.region]?.enemies.find((e) => e.family === b.id)?.home ||
                c.fieldCenter(ri);
            c.s.pending[b.id] = {
              kind: 'field',
              count: 1,
              zone: b.region,
              base: {
                family: b.id,
                form: 'normal',
                type: 'boss',
                home: { ...home },
                x: home.x,
                y: home.y,
              },
              delay: 5,
            };
            if (c.s.zone === b.region)
              c.notice(
                b.name + ' TRUE encounter restored from your saved boss defeats',
                4,
                '',
                'feedback',
              );
          }
          // Older saves omitted field wave.active. Continue could spawn another
          // TRUE boss each time. Keep the original encounter, or the paid
          // corpse with its Normal rematch timer if victory was already earned.
          const wave = c.s.pending[b.id];
          const zone = c.s.zones[b.region];
          if (!zone) continue;
          const actors = zone.enemies.filter(e => e.type === 'boss' && e.family === b.id &&
            e.form === 'true' && !e.summon && !e.developerSummon && !e.arenaFixture);
          const survivor = actors.find(e => e.hp > 0);
          if (wave?.kind === 'field' && wave.zone === b.region)
            wave.active = !!survivor;
          if (actors.length > 1 && survivor) {
            const paid = c.s.true[b.id] && actors.find(e => e.hp <= 0 && e.deathPaid);
            const keep = paid || survivor;
            zone.enemies = zone.enemies.filter(e =>
              e === keep || e.eliteKey !== b.id || !actors.includes(e) || e.hp <= 0);
            if (paid && wave?.kind === 'field') delete c.s.pending[b.id];
          }
        }
        // Pre-lifecycle saves keyed every wave by species alone. Move only
        // indoor mob locks and their actors together, leaving TRUE entries intact.
        if (c.isDungeon() && c.s.fieldStreak === undefined) {
          c.s.fieldStreak = { key: null, count: 0 };
          if (c.s.streak.key) c.s.streak.key = c.zoneId + ':' + c.s.streak.key;
        }
        for (const [key, wave] of Object.entries(c.s.pending)) {
          if (wave.kind !== 'mob' || !(dungeonIds.includes(wave.zone) ||
              c.sideDungeon(wave.zone) || c.supplyRoom(wave.zone))) continue;
          const scoped = wave.zone + ':' + (wave.base.family || wave.base.species);
          if (scoped === key) continue;
          for (const e of c.s.zones[wave.zone]?.enemies || [])
            if (e.eliteKey === key && e.form === 'ringleader') e.eliteKey = scoped;
          c.s.pending[scoped] = wave;
          delete c.s.pending[key];
        }
        // Older snapshots omitted the active flag. Preserve survivors without
        // replaying their wave or replacing a defeated member on Continue.
        for (const [key, wave] of Object.entries(c.s.pending)) {
          if (wave.kind === 'mob' && wave.active === undefined &&
              c.s.zones[wave.zone]?.enemies.some(e =>
                e.eliteKey === key && e.form === 'ringleader' && e.hp > 0 && !e.surrendered))
            wave.active = true;
        }
        if (c.s.awakeningAck === undefined) c.s.awakeningAck = c.s.phase !== 'awakening';
        if (c.s.phase === 'awakening' && !c.s.awakeningLevel) c.s.awakeningLevel = c.hero.level + 2;
        c.s.projectiles = [];
        c.s.hazards = [];
        c.messages = [];
        c.effects = [];
        if (s.mode === 'arena') {
          // Arena actors are deliberately transient test fixtures; restore the
          // selected stage without touching campaign world migrations.
          // Re-evaluate the stage's region against CURRENT game data on every
          // reload (a release can reorder/expand regions without an arena fork).
          c.s.arenaRegion =
            c.arenaStages().find((stage) => stage.id === c.s.arenaStage)?.region ?? 0;
          delete c.s.zones.arena;
          c.zone();
          c.syncCompanionLevelStats();
          return c;
        }
        // Older Lantern Shore spawns missed role assignment even in up-to-date
        // zones. Repair combat metadata without replaying balance or spawn logic.
        for (const e of c.s.zones.march?.enemies || [])
          if (e.nightOnly && e.species === 'wraith') c.configureNightRole(e, e.species);
        for (const streak of [c.s.streak, c.s.fieldStreak])
          if (streak?.key === 'wraith') c.configureNightRole(streak.first, 'wraith');
        for (const wave of Object.values(c.s.pending)) {
          if (wave.zone !== 'march' || !wave.base?.nightOnly || wave.base.species !== 'wraith') continue;
          c.configureNightRole(wave.base, 'wraith');
          c.configureNightRole(wave.first, 'wraith');
        }
        for (const z of Object.values(c.s.zones)) {
          // Before joining the old trio and sentry, attribute any legacy
          // shared timers to their original members. Individual clocks win.
          for (const hold of R.creatureStrongholds) {
            if (hold.region !== z.id || hold.guardCount !== 4 || hold.night) continue;
            const pack = 'stronghold-' + hold.id + '-0', solo = 'stronghold-' + hold.id + '-1';
            for (const e of z.enemies) {
              if (e.stronghold !== hold.id || (e.pack !== pack && e.pack !== solo)) continue;
              const elapsed = z.packTimers[e.pack];
              if (elapsed != null && (e.hp <= 0 || e.surrendered))
                z.packTimers[e.id] ??= Math.min(60, elapsed);
              e.pack = pack;
            }
            delete z.packTimers[pack];
            delete z.packTimers[solo];
            for (const wave of Object.values(c.s.pending))
              if (wave.zone === z.id && wave.base?.pack === solo) wave.base.pack = pack;
          }
          // Greenwood moves complete old groups before terrain can prune any identity.
          c.greenwoodMigrate?.(z);
          // Expand before old coordinates are filtered against the new floor.
          c.dungeonSpaceLayout(z);
          c.foundryFloor(z);
          c.crownFoundryExterior(z);
          z.enemies = z.enemies.filter((e) => !e.summon && !e.arenaFixture);
          c.crownSceneComposition(z);
          // Relocate complete Ironroot sites before the new shore/ravine can prune old records.
          c.highlandsLandscape(z);
          // Move authored Marches assets before new water can prune old exterior scenery.
          if (z.id === 'march' && !z.marchWetlands) {
            c.roadNetwork(z);
            c.marchCoastalLayout(z);
            c.lanternShoreLayout(z);
            c.marchSceneryLayout(z);
            // Early #968 review saves used a tighter turn beside the Treasury.
            if (z.marchFortVersion === 1) {
              const approach = z.roads.find((r) => r[0]?.x === 2520 && r[0].y === 520);
              if (approach?.[1]?.x === 2650 && approach[1].y === 760) approach[1].x = 2620;
            }
          }
          if(z.id==='march'){
            R.marches.apply(c,z,true);
            c.setSceneryTraversal(z);
          }
          z.props = z.props.filter(
            (p) =>
              !p.garunTemporary &&
              !p.garunPreview &&
              (z.id==='march'||(z.id === 'vale' &&
                z.greenwoodSourceVersion === 2 &&
                ((p.greenwoodFacility === 'weir' && p.r === 0) ||
                  p.playerOwned ||
                  p.owned ||
                  p.custom)) ||
                !c.blocked(p.x, p.y, z.id, p.r || 0, true)),
          );
          if(z.id!=='march') c.roadNetwork(z);
          for (const e of z.enemies) {
            c.restoreProjectileControl(e);
            if (e.family === 'thorn' && e.type === 'boss' && (e.aggro || e.returning))
              e.thornReturn = true;
            if (e.family === 'cindermaw' && e.type === 'boss' && (e.aggro || e.returning))
              e.cinderReturn = true;
            const board = c.sentinelValidBoard(e, e.board, z.id)
              ? {
                  x: e.board.x,
                  y: e.board.y,
                  size: e.board.size,
                  beat: e.board.beat,
                  phase: e.board.phase,
                  timer: e.board.timer,
                }
              : null;
            if (z.id === s.zone && c.continuingLeader(e)) c.retireLeaderActions(e);
            else c.clearEncounterState(e);
            // Pre-migration v5 captains reserved their next special on specialCd.
            // Keep the actual remaining recovery and its debt, never the interval.
            if (e.captain || e.roomCaptain) {
              e.specialCd = 0;
              if (e.dizzyDebt) delete e.dizzyDebt.specialCd;
              if (e.controlRolls?.specialCd) {
                e.controlRolls.cd = e.controlRolls.specialCd;
                delete e.controlRolls.specialCd;
              }
            }
            // Restore eligibility from retained hero wounds, never live orders or aggro.
            if (z === s.zones.vale && !s.valeFieldAwakened && e.type === 'mob' &&
                !e.neutral && e.heroParticipated === true && e.hp > 0 &&
                (e.hpTarget ?? e.hp) < e.maxHp)
              e.introHeroProvoked = true;
            if (board && s.phase !== 'peace') e.board = board;
            e.aggro = false;
            e.returning = 0;
            // Raw historical restores retain wounds/dead state; snapshot() owns
            // the ordinary resting-enemy serialization contract.
            // Rename the existing boss in historical saves; never change 'crypt'
            // save keys, rewards, quest/rescue flags or normal/TRUE progression.
            if (e.family === 'crypt' && e.type === 'boss')
              e.name = e.form === 'true' ? 'Lifebinder TRUE' : 'Lifebinder';
            if (e.family === 'thorn' && e.type === 'boss') {
              // Old saves persist both values. Preserve any encounter multiplier once.
              const formScale = e.form === 'true' ? 1.25 : 1;
              if (e.baseDamage === 10 * formScale) {
                const scale = e.damage / e.baseDamage;
                e.baseDamage = c.boss('thorn').damage * formScale;
                e.damage = e.baseDamage * scale;
              }
              const base = c.boss('thorn').hp * (e.form === 'true' ? 1.8 : 1),
                fraction = e.hp / e.maxHp,
                m = e.maxHp / e.baseHp;
              e.baseHp = base;
              e.maxHp = base * m;
              e.hp = e.maxHp * fraction;
            }
            const authoredResident = !!(e.mini || e.strongholdResident || e.sideDungeon);
            if (c.blocked(e.home.x, e.home.y, z.id, 15, authoredResident))
              e.home = c.safe(e.home.x, e.home.y, z.id);
            if (c.blocked(e.x, e.y, z.id, 15, authoredResident))
              Object.assign(e, c.safe(e.x, e.y, z.id));
          }
          for (const n of [...z.npcs, ...z.nodes, ...z.buildings])
            if (
              !(
                z.id === 'vale' &&
                z.greenwoodSourceVersion === 2 &&
                n.servicePoint &&
                !c.blocked(n.servicePoint.x, n.servicePoint.y, z.id)
              ) &&
              !(z.id==='march' && n.harbor) && c.blocked(n.x, n.y, z.id)
            )
              Object.assign(n, c.safe(n.x, n.y, z.id));
          // A new side dungeon can open in a region already visited. Refresh
          // entrances with the world builder without resetting the whole region.
          if (R.sideDungeons.some((d) => d.region === z.id &&
              !z.npcs.some((n) => n.id === d.site && n.sideDungeon && n.family === d.id)))
            delete z.sideEntranceVersion;
          if(z.id!=='march')c.authoredPlaces(z);
          c.ensureCriticalCodex(z);
          c.refreshSideRewards(z);
          c.migrateThornPatrol(z);
          c.migrateCinderInspection(z);
          c.clearVeraRepairs(z);
          c.frontierEdgeRedistribution(z);
          const families = new Set();
          z.enemies = z.enemies.filter((e) => {
            if (
              e.type !== 'boss' ||
              e.hp <= 0 ||
              !(c.boss(e.family).kind === 'field' || e.family === 'darklord')
            )
              return true;
            if (families.has(e.family)) return false;
            families.add(e.family);
            return true;
          });
          // An imported hero can be inside a Greenwood interior. Complete its
          // parent exterior before the exit action reads the entrance position;
          // enter() otherwise receives a stale pre-composition arrival point.
          if (z.id === 'vale' && R.greenwoodLayout?.version === 2) c.greenwoodFinish(z);
        }
        c.zone();
        c.refreshNPCs();
        c.syncDungeonMasterStation();
        c.initializeQuests();
        c.checkQuests();
        c.restoreWeaponSelection();
        c.syncCompanionLevelStats();
        // Reserves and expedition workers keep coordinates from their last map.
        // Match enter(): only actors present here need a legal arrival point.
        for (const u of [c.hero, ...c.activeParty()])
          if (c.blocked(u.x, u.y)) Object.assign(u, c.safe(u.x, u.y));
        if (c.s.phase === 'awakening') c.activatePending();
        c.syncTreasuryRecovery(c.zone());
        c.standDownRiders();
        c.advanceResourceExpeditions();
        c.settleRangerRefund();
        return c;
      }
    }
    for (const name of Object.getOwnPropertyNames(Save.prototype))
      if (name !== 'constructor')
        Object.defineProperty(
          Campaign.prototype,
          name,
          Object.getOwnPropertyDescriptor(Save.prototype, name),
        );
    for (const name of ['validate', 'restore', 'storageSnapshot', 'exportSnapshot'])
      Object.defineProperty(Campaign, name, Object.getOwnPropertyDescriptor(Save, name));
  }
  const api = { install };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PrototypeSave = api;
})(typeof window !== 'undefined' ? window : globalThis);
