import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { checkBrands } from "./src/brands.js";

/** Refuse to build a pack that breaks the brand rule (Site plan: one brand). */
function tenantCheck() {
  return {
    name: "forecourt-tenant-check",
    buildStart() {
      const tenant = JSON.parse(readFileSync(new URL("./tenant.json", import.meta.url), "utf8"));
      const problem = checkBrands(tenant);
      if (problem) this.error(`tenant.json: ${problem}`);
    },
  };
}

export default defineConfig({
  plugins: [tenantCheck(), react()],
});
