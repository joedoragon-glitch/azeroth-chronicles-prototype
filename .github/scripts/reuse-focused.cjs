'use strict';
// Only a normal two-parent merge into the exact tested base is eligible.
// Read GitHub's step metadata. Never download or execute PR artifacts.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const workflow = '.github/workflows/focused-deploy.yml';
const sha = /^[a-f0-9]{40}$/;

function match(identity, env, get) {
  const [commit, base, head, tree, ...extra] = identity.split(' ');
  if (env.GITHUB_EVENT_NAME !== 'push' || env.GITHUB_REF !== 'refs/heads/main' ||
      extra.length || ![commit, base, head, tree].every(x => sha.test(x)) ||
      commit !== env.GITHUB_SHA || base !== env.CI_BASE_SHA) return null;
  const repo = env.GITHUB_REPOSITORY;
  const runs = get('workflows/focused-deploy.yml/runs?event=pull_request&head_sha=' + head + '&per_page=1');
  const run = runs.workflow_runs[0];
  if (!run || run.event !== 'pull_request' || run.path !== workflow ||
      run.head_sha !== head || run.head_repository?.full_name !== repo ||
      run.repository?.full_name !== repo || run.status !== 'completed' ||
      run.conclusion !== 'success' || !Number.isSafeInteger(run.id) ||
      !Number.isSafeInteger(run.run_attempt)) return null;
  const { jobs } = get('runs/' + run.id + '/attempts/' + run.run_attempt + '/jobs');
  const job = jobs.find(j => j.name === 'Focused validation');
  const passed = name => job.steps.some(s => s.name === name && s.conclusion === 'success');
  if (job?.conclusion !== 'success' || !passed('Check only impacted subsystems') ||
      !passed('Verify reproducible, offline-ready build') ||
      !passed('Validated ' + [base, head, tree].join(' '))) return null;
  return run.id;
}

function main(env = process.env) {
  let id;
  try {
    const identity = execFileSync('git', ['show', '-s', '--format=%H %P %T', 'HEAD'],
      { encoding: 'utf8' }).trim();
    id = match(identity, env, path => JSON.parse(execFileSync('gh',
      ['api', 'repos/' + env.GITHUB_REPOSITORY + '/actions/' + path],
      { encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'ignore'] })));
  } catch {
    console.log('Missing or unreadable validation metadata.');
  }
  if (!id) return console.log('Running focused tests on this push.');
  const url = env.GITHUB_SERVER_URL + '/' + env.GITHUB_REPOSITORY + '/actions/runs/' + id;
  const summary = 'Reusing focused tests from ' + url + ' for the same base, head and tree. Rebuilding the release package.';
  console.log(summary);
  fs.appendFileSync(env.GITHUB_STEP_SUMMARY, summary + '\n');
  fs.appendFileSync(env.GITHUB_OUTPUT, 'matched=true\n');
}
module.exports = { match };
if (require.main === module) main();
