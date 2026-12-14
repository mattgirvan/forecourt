/** Registers scripts/test-alias-hooks.mjs for node --test. See that file. */
import { register } from "node:module";

register("./test-alias-hooks.mjs", import.meta.url);
