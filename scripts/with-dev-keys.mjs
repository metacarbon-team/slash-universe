#!/usr/bin/env node
// pnpm dev:keys and pnpm db:migrate:keys: a command on this machine, with the development keys kept
// in Vercel's Development environment. `vercel env run` fetches them and hands them to this script
// without writing a file. This checks they're development keys, drops Vercel's own variables, and
// starts the command with the rest.
//
//   node scripts/with-dev-keys.mjs pnpm dev     what pnpm dev:keys runs, inside vercel env run
//
// It never prints a key, only the names of the ones that are missing or wrong.
//
// Development keys are Config variables in Vercel, because a Secret one can't be read back: it would
// arrive here without its value. Preview and Production keys stay Secret.

import { spawn } from "node:child_process";

const POSTGRES = /^postgres(ql)?:\/\//;

/** What a local run needs, and what each must look like. */
const KEYS = {
  DATABASE_URL: { ok: (v) => POSTGRES.test(v), want: "a Postgres connection string" },
  DATABASE_URL_UNPOOLED: { ok: (v) => POSTGRES.test(v), want: "a Postgres connection string" },
  CLERK_SECRET_KEY: { ok: (v) => v.startsWith("sk_test_"), want: "a development key (sk_test_…)" },
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: { ok: (v) => v.startsWith("pk_test_"), want: "a development key (pk_test_…)" },
};

const command = process.argv.slice(2);
if (!command.length) {
  console.error("with-dev-keys: name the command to run, like pnpm dev.");
  process.exit(1);
}

const missing = Object.keys(KEYS).filter((name) => !process.env[name]);
const wrong = Object.entries(KEYS).filter(([name, key]) => process.env[name] && !key.ok(process.env[name]));

if (missing.length === Object.keys(KEYS).length) {
  console.error("with-dev-keys: no development keys came through. Run pnpm dev:keys, which fetches them with vercel env run, and check they're in Vercel's Development environment.");
  process.exit(1);
}
if (missing.length || wrong.length) {
  for (const name of missing) console.error(`with-dev-keys: ${name} isn't set.`);
  for (const [name, key] of wrong) console.error(`with-dev-keys: ${name} isn't ${key.want}.`);
  console.error("Add them to Vercel's Development environment as Config variables, not Secret ones, then run this again.");
  process.exit(1);
}

// Vercel's own variables would make the app act as a deployment: drafts in Blob, no localhost store,
// localhost left out of MCP's origins. The OIDC token would also reach the Development Blob store,
// which a local run doesn't use.
const env = { ...process.env };
for (const name of Object.keys(env)) {
  if (name === "VERCEL" || name.startsWith("VERCEL_") || name.startsWith("BLOB_")) delete env[name];
}

const child = spawn(command[0], command.slice(1), { stdio: "inherit", env, shell: process.platform === "win32" });
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
child.on("error", (error) => {
  console.error(`with-dev-keys: couldn't start ${command[0]}: ${error.message}`);
  process.exit(1);
});
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
