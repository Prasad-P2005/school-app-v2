#!/usr/bin/env node
// One-command setup for the school-app monorepo.
// Uses only Node built-ins so it runs on a fresh clone with `npm run setup`.
// Cross-platform (works on Windows PowerShell/cmd and POSIX shells).

import { spawnSync } from 'node:child_process';
import { existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const backend = join(root, 'backend');
const app = join(root, 'expo-app');

const step = (msg) => console.log(`\n[36m==>[0m ${msg}`);
const info = (msg) => console.log(`    ${msg}`);
const warn = (msg) => console.log(`[33m [!][0m ${msg}`);
const done = (msg) => console.log(`[32m [ok][0m ${msg}`);

function fail(msg) {
  console.error(`\n[31m [x] ${msg}[0m`);
  process.exit(1);
}

// Run a command, inheriting stdio. shell:true lets Windows resolve `npm` -> `npm.cmd`.
// The command is passed as one string (no separate args array) to avoid Node's
// DEP0190 warning; every command here is static and trusted.
function run(command, cwd) {
  const result = spawnSync(command, { cwd, stdio: 'inherit', shell: true });
  return result.status ?? 1;
}

function npmInstall(label, cwd) {
  step(`Installing ${label} dependencies...`);
  if (run('npm install', cwd) !== 0) fail(`npm install failed in ${label}`);
  done(`${label} dependencies installed`);
}

// Copy .env.example -> .env when .env is missing. Returns true if freshly created.
function ensureEnv(dir, label) {
  const envPath = join(dir, '.env');
  const examplePath = join(dir, '.env.example');
  if (existsSync(envPath)) {
    info(`${label}/.env already exists - leaving it untouched`);
    return false;
  }
  if (!existsSync(examplePath)) {
    info(`${label}/.env.example not found - skipping`);
    return false;
  }
  copyFileSync(examplePath, envPath);
  done(`Created ${label}/.env from .env.example`);
  return true;
}

console.log('\nSetting up school-app (backend + expo-app)\n');

// 1. Install dependencies (root gives us `concurrently` for `npm run dev`).
npmInstall('root', root);
npmInstall('backend', backend);
npmInstall('expo-app', app);

// 2. Create .env files where missing.
step('Preparing environment files...');
const backendEnvCreated = ensureEnv(backend, 'backend');
ensureEnv(app, 'expo-app');

// 3. Database migrate + seed (gated so we never crash against a placeholder DB).
step('Setting up the database...');
if (backendEnvCreated) {
  warn('Skipping DB migrate + seed: backend/.env was just created with placeholder values.');
  warn('Edit backend/.env (DATABASE_URL, BETTER_AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD),');
  warn('then run:  npm run db:setup');
} else {
  info('Running migrations...');
  if (run('npm run db:migrate', backend) !== 0) {
    warn('db:migrate failed. Check DATABASE_URL in backend/.env and that Postgres is reachable,');
    warn('then run:  npm run db:setup');
  } else {
    done('Migrations applied');
    info('Seeding admin user...');
    if (run('npm run seed:admin', backend) !== 0) {
      warn('seed:admin failed. Fix the issue above, then run:  npm run db:setup');
    } else {
      done('Admin user seeded');
    }
  }
}

// 4. Next steps.
console.log('\n[32mSetup complete.[0m Next steps:');
if (backendEnvCreated) {
  console.log('  1. Edit backend/.env with your real values');
  console.log('  2. Run:  npm run db:setup      (migrate + seed admin)');
  console.log('  3. Run:  npm run dev           (start backend + expo-app)');
} else {
  console.log('  - Run:  npm run dev            (start backend + expo-app)');
  console.log('  - Or:   npm run dev:backend / npm run dev:app   (one side at a time)');
}
console.log('');
