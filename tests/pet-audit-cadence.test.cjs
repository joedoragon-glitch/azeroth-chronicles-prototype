'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { rules } = require('../src/prototype/engine.js');
const { selectTests } = require('../.github/scripts/focused-ci.cjs');
const audit = 'tools/pet-parity-audit-20261020/check.cjs';
assert(selectTests([audit]).tests.includes('tests/pet-audit-cadence.test.cjs'));
const rows = JSON.parse(execFileSync(process.execPath, [require.resolve('../' + audit), '--stats-only'], {
  encoding: 'utf8', env: { ...process.env, PET_AUDIT_BASELINE: '' },
}));
const roles = { soldier: 'melee', archer: 'ranged' };
for (const [family, def] of Object.entries(rules.petCompanions)) roles[family] = def.role;
assert.equal(rows.length, Object.keys(roles).length * 4);
for (const [name, role] of Object.entries(roles)) {
  const stats = rows.filter((row) => row.name === name);
  assert.deepEqual(stats.map((row) => row.level), [1, 10, 20, 30]);
  for (const { hit, basicDps } of stats) {
    const interval = role === 'melee' ? 0.75 : 0.85;
    assert.equal(basicDps, Math.round((hit / interval) * 100) / 100, name);
  }
}
console.log('PASS pet and troop basic DPS across 13 roles and four levels');
