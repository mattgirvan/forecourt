// Run with Node 24 from a clean checkout. Build in a disposable directory.
// No deployment, db:migrate, inherited credentials or requests to hosted services.
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { projectRoot } from "./with-app-env.mjs";

const src = projectRoot();
const cwd = mkdtempSync(join(tmpdir(), "forecourt-rehearsal-"));
const env = {
  HOME: cwd,
  PATH: process.env.PATH,
  VITE_SUPABASE_URL: "https://rehearsal.invalid",
  VITE_SUPABASE_ANON_KEY: "offline-fixture",
  VITE_AUTH_ENABLED: "true",
};
try {
  for (const path of [
    "src",
    "public",
    "scripts",
    "server",
    "supabase",
    "migrations",
    "tenants",
    "package.json",
    "package-lock.json",
    "vite.config.ts",
    "tsconfig.json",
    "vercel.json",
  ]) {
    cpSync(join(src, path), join(cwd, path), { recursive: true });
  }
  mkdirSync(join(cwd, ".grok"));
  cpSync(join(src, ".grok/app-env.json"), join(cwd, ".grok/app-env.json"));
  symlinkSync(join(src, "node_modules"), join(cwd, "node_modules"), "junction");
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build"], {
    cwd,
    env,
    stdio: "inherit",
  });
  execFileSync(process.execPath, ["scripts/enquiry-fixture.mjs"], { cwd, env, stdio: "inherit" });
  execFileSync(process.execPath, ["scripts/pilot-fixture.mjs"], { cwd, env, stdio: "inherit" });
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
