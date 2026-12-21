'use strict';
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

// Diagnose approved-asset source drift without waiving the production gate.
// The mill PR modifies procedural visuals while retaining the prior cottage
// raster; record both hashes before the strict checker reports stale approval.
const pipeline = require('../scripts/sprite-pipeline.cjs');
const approvals = require('../tools/sprites/approved.json');
const cottage = pipeline.contractFor('prop:vale-cottage:vale');
const retained = approvals.assets[cottage.key];
if (retained && retained.canonHash !== cottage.canonHash)
  console.log('ARTWORK_CANON_DRIFT ' + JSON.stringify({
    key: cottage.key,
    approvedCanon: retained.canonHash,
    currentCanon: cottage.canonHash,
    approvedRasterHash: retained.output?.hash,
    recordedApproval: retained.review?.reference,
    selectedRepresentation: cottage.currentDesign?.selectedRepresentation,
    catalogUnchanged: retained.catalogHash === cottage.catalog.sourceHash,
  }));

// Retain only exact previously approved revisions not selected by the live
// renderer. A changed resolver, decision, catalog, revision or runtime fails closed.
const fs = require('node:fs');
const retention = require('../tools/sprites/retained-procedural-revisions.json');
const resolverHash = pipeline.hash(fs.readFileSync(path.join(root, 'src/prototype/sprites.js')));
for (const key of Object.keys(retention.revisions)) {
  const record = approvals.assets[key], contract = pipeline.contractFor(key);
  const allowed = (r, c, h = resolverHash) => pipeline.retainedProceduralRevision(r, c, retention, h);
  assert(allowed(record, contract), key);
  assert(!allowed({...record, revision: 'changed'}, contract));
  assert(!allowed({...record, catalogHash: 'changed'}, contract));
  assert(!allowed(record, {...contract, runtime: {...contract.runtime, anchorX: 0}}));
  assert(!allowed(record, {...contract, currentDesign: {...contract.currentDesign, selectedRepresentation: 'raster'}}));
  assert(!allowed(record, contract, 'changed'));
}
assert(!pipeline.retainedProceduralRevision(approvals.assets['prop:dead-tree:frontier'], pipeline.contractFor('prop:dead-tree:frontier'), retention, resolverHash));
console.log('PASS exact historical procedural retention; active raster gate unchanged');

// These are the real strict command-line validators, not mock approvals or
// compatibility bypasses. Keep every audit gate exercised by future art edits.
for (const [name, file, args] of [
  ['sprite pipeline', 'scripts/sprite-pipeline.cjs', ['check']],
  ['sprite scope', 'scripts/sprite-scope-audit.cjs', ['--check']],
  ['material pipeline', 'scripts/material-pipeline.cjs', ['check']],
]) {
  const output = cp.execFileSync(process.execPath, [file, ...args], {
    cwd: root,
    encoding: 'utf8',
    timeout: 120000,
  });
  assert(output.trim(), name + ' returned no result');
  console.log('PASS ' + name + ' strict CLI check');
}
