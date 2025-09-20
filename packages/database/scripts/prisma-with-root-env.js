#!/usr/bin/env node
// Load root .env and execute prisma with passed args
const path = require('path');
const { spawnSync } = require('child_process');

// Load root .env manually (avoid requiring external dependency)
try {
  const envPath = path.resolve(__dirname, '../../../.env');
  const fs = require('fs');
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8');
    raw.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eq = trimmed.indexOf('=');
      if (eq === -1) return;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      // don't overwrite existing env vars
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    });
    console.log('Loaded env from', envPath);
  }
} catch (e) {
  // best-effort: if something fails, continue and let prisma error if env missing
  // eslint-disable-next-line no-console
  console.error('Failed to load root .env:', e && e.message ? e.message : e);
}

const args = process.argv.slice(2);

// Execute the local prisma binary (should be available in PATH when run via pnpm)
const res = spawnSync('prisma', args, { stdio: 'inherit' });
process.exit(res.status === null ? 1 : res.status);
