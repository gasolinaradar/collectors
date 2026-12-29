import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ORG = process.env.COLLECTORS_ORG || 'gasolinaradar';
const BRANCH = process.env.COLLECTORS_BRANCH || 'main';

const REPOS = [
  'miterd-collector',
  'miteco-collector',
  'dgeg-collector',
  'plenergy-collector',
  'dgtEv-collector',
  'bonarea-collector',
  'andorra-collector',
  'repsol-collector',
  'ocm-collector',
  'ballenoil-collector',
  'osm-collector',
  'prixcarburants-collector',
  'petroprix-collector',
  'irve-collector',
  'collectors',
];

const USAGE = `Usage: npm run publish:all -- [--dry-run] [--skip-tests] [--only repo[,repo...]]

Clones the latest origin/${BRANCH} of every collector into a temp directory,
runs its tests and publishes it to npm when its version is not on npm yet.
The aggregator (collectors) is always published last.

  --dry-run      do everything except the final npm publish
  --skip-tests   skip npm ci / npm test and the prepublishOnly hook
  --only a,b     limit to the given repos`;

const args = process.argv.slice(2);
let dryRun = false;
let skipTests = false;
let only = [];

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--dry-run') dryRun = true;
  else if (arg === '--skip-tests') skipTests = true;
  else if (arg === '--only') only = (args[++i] || '').split(',').filter(Boolean);
  else if (arg === '-h' || arg === '--help') {
    console.log(USAGE);
    process.exit(0);
  } else {
    console.error(USAGE);
    process.exit(1);
  }
}

const isWindows = process.platform === 'win32';

function run(cmd, cmdArgs, { cwd, capture = false } = {}) {
  const result = spawnSync(cmd, cmdArgs, {
    cwd,
    encoding: 'utf8',
    shell: isWindows && cmd === 'npm',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
  return { ok: result.status === 0, stdout: (result.stdout || '').trim() };
}

if (!dryRun && !run('npm', ['whoami'], { capture: true }).ok) {
  console.error("Not logged in to npm: run 'npm login' first.");
  process.exit(1);
}

const work = mkdtempSync(join(tmpdir(), 'publish-all-'));
const published = [];
const skipped = [];
const failed = [];

function publishRepo(repo) {
  const dir = join(work, repo);
  const clone = run('git', [
    'clone',
    '--quiet',
    '--depth',
    '1',
    '--branch',
    BRANCH,
    `https://github.com/${ORG}/${repo}.git`,
    dir,
  ]);
  if (!clone.ok) return false;

  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const label = `${pkg.name}@${pkg.version}`;
  const sha = run('git', ['rev-parse', '--short', 'HEAD'], { cwd: dir, capture: true }).stdout;

  if (run('npm', ['view', label, 'version'], { capture: true }).ok) {
    console.log(`-- ${label} already on npm, skipping (${sha})`);
    skipped.push(label);
    return true;
  }

  const publishArgs = ['publish'];
  if (skipTests) {
    publishArgs.push('--ignore-scripts');
  } else if (
    !run('npm', ['ci', '--silent'], { cwd: dir }).ok ||
    !run('npm', ['test', '--silent'], { cwd: dir }).ok
  ) {
    return false;
  }

  if (dryRun) {
    if (!run('npm', [...publishArgs, '--dry-run'], { cwd: dir, capture: true }).ok) return false;
    console.log(`-- ${label} would be published (${sha})`);
  } else {
    if (!run('npm', publishArgs, { cwd: dir }).ok) return false;
    console.log(`-- ${label} published (${sha})`);
  }
  published.push(label);
  return true;
}

try {
  for (const repo of REPOS) {
    if (only.length && !only.includes(repo)) continue;
    console.log(`== ${repo}`);
    if (!publishRepo(repo)) {
      console.error(`!! ${repo} failed`);
      failed.push(repo);
      if (repo !== 'collectors') {
        console.error('Stopping before the aggregator is published.');
        break;
      }
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

console.log();
console.log(`${dryRun ? 'Would publish' : 'Published'}: ${published.join(' ') || 'none'}`);
console.log(`Skipped:   ${skipped.join(' ') || 'none'}`);
console.log(`Failed:    ${failed.join(' ') || 'none'}`);
process.exit(failed.length ? 1 : 0);
