import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Check the release on supported Node.js versions and in real browsers.
 *
 * Nova invokes this from the root check in GitHub Actions before building
 * publishable artifacts. Local verification runs these checks directly.
 *
 * @since 0.0.0
 */
if (process.env['GITHUB_ACTIONS'] === 'true' && process.env['CLOCKATOO_COMPATIBILITY_CHECK'] !== '1') {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  const supportedMajors = [];

  for (const range of String(manifest.engines.node).split(' || ')) {
    const major = Number(range.slice(1));

    if (
      Number.isInteger(major) === false
      || major <= 0
      || range !== `^${String(major)}`
    ) {
      throw new Error(`Expected a Node.js major version range, got ${range}`);
    }

    supportedMajors.push(major);
  }

  const currentMajor = Number(process.versions.node.split('.')[0]);
  const sanitizedEnv = { ...process.env };

  for (const secretKey of [
    'CLOUDFLARE_DEPLOY_TOKEN',
    'DOCKERHUB_TOKEN',
    'GITHUB_TOKEN',
    'NOVA_WORKSPACE_RUNNER',
    'NPM_TOKEN',
    'PROJECT_CLOUDFLARE_DEPLOY_TOKEN',
    'PROJECT_DOCKERHUB_TOKEN',
    'SGS_PERSONAL_ACCESS_TOKEN',
  ]) {
    delete sanitizedEnv[secretKey];
  }

  const workspace = 'clockatoo-app-server';

  execFileSync('npm', [
    'run',
    'build',
    '--workspace',
    workspace,
  ], {
    env: sanitizedEnv,
    stdio: 'inherit',
  });
  execFileSync('npm', [
    'run',
    'selftest',
    '--workspace',
    workspace,
  ], {
    env: sanitizedEnv,
    stdio: 'inherit',
  });
  execFileSync('npm', [
    'exec',
    '--workspace',
    workspace,
    '--',
    'playwright',
    'install',
    '--with-deps',
  ], {
    env: sanitizedEnv,
    stdio: 'inherit',
  });
  execFileSync('npm', [
    'run',
    'test:e2e',
    '--workspace',
    workspace,
  ], {
    env: sanitizedEnv,
    stdio: 'inherit',
  });

  const scratch = mkdtempSync(join(tmpdir(), 'clockatoo-compatibility-'));
  const archive = join(scratch, 'release.tar');
  const hasLockfile = existsSync('package-lock.json');

  try {
    execFileSync('git', [
      'archive',
      `--output=${archive}`,
      'HEAD',
    ], { stdio: 'inherit' });

    for (const major of supportedMajors) {
      if (major === currentMajor) {
        continue;
      }

      const checkout = join(scratch, String(major));
      const compatEnv = {
        ...sanitizedEnv,
        CLOCKATOO_COMPATIBILITY_CHECK: '1',
        NOVA_SKIP_LINK: '1',
      };
      const npm = [
        'exec',
        '--yes',
        `--package=node@${major}`,
        '--',
      ];

      mkdirSync(checkout);
      execFileSync('tar', [
        '-xf',
        archive,
        '-C',
        checkout,
      ], { stdio: 'inherit' });

      if (hasLockfile === true) {
        copyFileSync('package-lock.json', join(checkout, 'package-lock.json'));
      }

      execFileSync('npm', [
        ...npm,
        'node',
        '-e',
        `if (Number(process.versions.node.split('.')[0]) !== ${String(major)}) process.exitCode = 1`,
      ], {
        cwd: checkout,
        env: compatEnv,
        stdio: 'inherit',
      });
      execFileSync('npm', [
        ...npm,
        'npm',
        (hasLockfile === true) ? 'ci' : 'install',
      ], {
        cwd: checkout,
        env: compatEnv,
        stdio: 'inherit',
      });
      execFileSync('npm', [
        ...npm,
        'npm',
        'run',
        'check',
        '--',
        '--exclude-workspace',
        'clockatoo-tool-docker',
      ], {
        cwd: checkout,
        env: compatEnv,
        stdio: 'inherit',
      });
      execFileSync('npm', [
        ...npm,
        'npm',
        'run',
        'build',
        '--workspace',
        workspace,
      ], {
        cwd: checkout,
        env: compatEnv,
        stdio: 'inherit',
      });
      execFileSync('npm', [
        ...npm,
        'npm',
        'run',
        'selftest',
        '--workspace',
        workspace,
      ], {
        cwd: checkout,
        env: compatEnv,
        stdio: 'inherit',
      });
    }
  } finally {
    rmSync(scratch, {
      force: true,
      recursive: true,
    });
  }
}
