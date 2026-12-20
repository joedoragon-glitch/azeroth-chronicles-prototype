'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { match } = require('../.github/scripts/reuse-focused.cjs');
const [commit, base, head, tree, other] = [...'abcde'].map(x => x.repeat(40));
const repo = 'test/game';
const env = { GITHUB_EVENT_NAME: 'push', GITHUB_REF: 'refs/heads/main',
  GITHUB_SHA: commit, CI_BASE_SHA: base, GITHUB_REPOSITORY: repo };
const identity = [commit, base, head, tree].join(' ');
const run = { event: 'pull_request', path: '.github/workflows/focused-deploy.yml',
  status: 'completed', conclusion: 'success', id: 42, run_attempt: 2,
  repository: { full_name: repo }, head_repository: { full_name: repo }, head_sha: head };
const names = ['Check only impacted subsystems', 'Verify reproducible, offline-ready build',
  'Validated ' + [base, head, tree].join(' ')];
const job = { name: 'Focused validation', conclusion: 'success',
  steps: names.map(name => ({name, conclusion: 'success'})) };
function lookup(change = {}, jobChange = {}) {
  return path => {
    if (path === 'workflows/focused-deploy.yml/runs?event=pull_request&head_sha=' + head + '&per_page=1')
      return { workflow_runs: [{ ...run, ...change }] };
    assert.equal(path, 'runs/42/attempts/2/jobs');
    return { jobs: [{ ...job, ...jobChange }] };
  };
}
assert.equal(match(identity, env, lookup()), 42);
for (const change of [{ event: 'push' }, { head_repository: null }, { head_sha: other },
  { repository: {full_name:'other/game'} }, { path: 'other.yml' }, { conclusion: 'failure' },
  { status: 'in_progress' }]) assert.equal(match(identity, env, lookup(change)), null);
for (const change of [{ CI_BASE_SHA: other }, { GITHUB_SHA: other },
  { GITHUB_REF: 'refs/heads/feature' }, { GITHUB_EVENT_NAME: 'pull_request' }])
  assert.equal(match(identity, {...env, ...change}, assert.fail), null);
for (const value of [[commit, base, tree], [commit, base, head, other, tree]])
  assert.equal(match(value.join(' '), env, assert.fail), null);
assert.equal(match(identity.replace(tree, other), env, lookup()), null);
assert.equal(match(identity, env, () => ({workflow_runs:[]})), null);
for (const step of job.steps) {
  const steps = job.steps.map(s => s === step ? {...s, conclusion:'skipped'} : s);
  assert.equal(match(identity, env, lookup({}, {steps})), null);
}
const workflow = fs.readFileSync('.github/workflows/focused-deploy.yml', 'utf8');
assert.equal(workflow.split("if: steps.reuse.outputs.matched != 'true'").length - 1, 2);
assert.match(workflow, /Verify reproducible, offline-ready build\n        run:/);
assert.match(workflow, /git show -s --format='%P %T' HEAD/);
console.log('PASS focused validation reuse requires successful identical PR evidence');
