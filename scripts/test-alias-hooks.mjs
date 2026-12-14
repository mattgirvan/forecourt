/**
 * Resolve hook for the unit tests only (registered by test-alias-register.mjs).
 *
 * Vite resolves the "@/..." alias and extensionless imports; plain node does
 * not, so src/lib/server/desk-scaffold.test.ts failed to load. This mirrors
 * Vite's rules for node --test and never runs in the site build or runtime.
 */
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve as resolvePath } from "node:path";

const SRC = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "src");
const EXTENSIONS = [".ts", ".tsx", ".mts", ".js", ".mjs"];

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function withExtension(path) {
  if (isFile(path)) return path;
  for (const ext of EXTENSIONS) if (isFile(path + ext)) return path + ext;
  for (const ext of EXTENSIONS) {
    const index = resolvePath(path, "index" + ext);
    if (existsSync(index) && isFile(index)) return index;
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  let target = null;
  if (specifier.startsWith("@/")) {
    target = resolvePath(SRC, specifier.slice(2));
  } else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    const candidate = resolvePath(dirname(fileURLToPath(context.parentURL)), specifier);
    if (!isFile(candidate)) target = candidate;
  }
  if (target) {
    const found = withExtension(target);
    if (found) return { url: pathToFileURL(found).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
