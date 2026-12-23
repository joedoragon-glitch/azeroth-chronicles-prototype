# Regional release handoff · 22 December 2026

#971 uses published #914, including #965 and #957. Repeated reads use the current zone and roster. Preserve entry and restore repairs, arena transitions and the distinction between assigned and living companions. Keep current healer decisions. #979 and #981 require separate recovery. Do not import canceled #975.

Horizontal Fiscal Equalisation transfers actual HP lost on impact, capped by remaining target HP. Joel confirmed that a lethal hit still funds the transfer. Visible HP drains normally and death resolves at visible zero. No boss exemption or balance change. Superseded instant-HP assertions and fatal scenarios are retired. The older fatal counts are historical.

Preserve the Highlands den and rope when reconciling #968. Its Soldier, Archer and ferry references belong there. Keep the strict sprite checks and the Canvas fallback. #915 startup and physical-device acceptance remain separate.

## Historical measurements · 19 December 2026

Local comparisons use 19a11b9 as baseline, developer mode, constant random source 0.73 and 30 updates per second. Timings describe Node on one host. Device frame rate and battery impact remain unverified.

## Flooded Marches

A Mage moved east for 40 ticks, stood 15 units east and 5 south of the first living hostile for 40 ticks, then continued for 40 ticks after snapshot restore. Calls to zone() fell from 5,374 to 2,010. Ally healing and approach accounted for 1,493 and 1,489 redundant preparations respectively. Local tactical support accounted for another 382. The remaining calls include recurring update systems. They have not all been shown to be redundant.

All three decisions now read the current roster through liveZone(). No patient list persists between decisions. Serialized state matched every tick. In a separate 240-tick stationary run with living non-neutral melee enemies set to 35% maximum HP rounded up, both versions returned success 31 times for healing and 48 times for approach. Serialized state matched each tick including cooldowns, positions and HP. The obsolete five-second hybrid assertions also failed on main. The seven-second check remains in enemy-support-healing.test.cjs, with independent channel coverage in enemy-hybrid-self-healing.test.cjs.

## Dark Crown

Budgeted Cindermaw searches bypassed the line query shortlist and repeatedly scanned the full prop array. Each synchronous search advance now shares conservative 256-unit cell bounds for radius-15 probes. Exact collision, node budgets and probe budgets remain unchanged. No shortlist crosses a yield.

A stationary Ranger observed 2,100 ticks after entering Crown. Alternating baseline and candidate execution order each tick, cumulative advanceBudgetedRoute time for guard, selection and escort fell from 5,948 to 1,207 ms. Selection and guard dominated the cost. Only two calls were directly in escort mode. All 715 calls matched on mode, pending status and path. Serialized state matched every 30 ticks. The collision regression also compares against full scans after adding an obstacle.

## Sprite reference reconciliation

The strict pipeline failed on unchanged main 3b41e4f and the draft. The previous Paladin and Ranger reference hashes reproduce at add2270. Visual comparison of generation references shows the new closed rectangular Paladin helm and cross shield, and the Ranger's deeper hood, leather layers and bow. Current main and draft references match each other. The retained raster illustrations are distinct rollback assets. Neither PNG, catalog identity, runtime dimensions nor anchors changed. Updated only reference provenance and derived revisions for these two records. The strict sprite, scope and material checks pass locally.
