// Git blob IDs from mattgirvan/forecourt-desk at the recorded revision.
// Refresh only after validating a new install and an upgrade.
export const schemaSource = "e2cfee1a0be69935e2f1e6dc25046b1efa88ab19";
export const migrations: Record<string, string> = {
  "0001_core.sql": "4fe874ef11303ebf3fcd93dd24afcc35f96a3da0",
  "0002_roles.sql": "07767b56fd1330e599551d8cc667364649cfa137",
  "0003_sales_readiness_rls.sql": "0249664c1be7261cdcb2c34ecb2103188e5b8e0f",
  "0004_staff_me_and_read_own.sql": "483e57ce17b0a3d9ae698a96686ecd4e2b2c3bae",
  "0005_sites.sql": "31ca075ea5bbd0ce7722a13a6a8821ac568b5641",
  "0006_sites_admin.sql": "0b37a4c0e27204109afe08891815772c6e9e4bb4",
  "0007_forecourt_events.sql": "beafd692fbd0cce43249a8fd1f1ed566cb73d57e",
  "0008_first_deal_logged.sql": "a51455401f09df9782292c59fc169f5493cd918a",
  "0009_gp_privacy.sql": "81b9cbdefc1a6d92667faa426770ebc931963238",
  "0010_photo_status.sql": "7a48e16c3e082e60f4530727c132e0119976649b",
  "0011_body_fuel.sql": "34cd674db8238331e7b3fac4ea308ccdca94b722"
};

export function verifyDeskSchema(files: { name: string; type: string; sha: string }[]) {
  const actual = files.filter(f => /\.sql$/i.test(f.name));
  if (actual.length !== Object.keys(migrations).length ||
      !Object.entries(migrations).every(([name, sha]) => actual.some(f => f.name === name && f.type === "file" && f.sha === sha))) {
    throw new Error("Build paused. Migration files differ from the checked Desk release. Review before installing.");
  }
}

export function verifyBinding(raw: string, tenantId: number, repo: string) {
  const saved = JSON.parse(raw);
  if (saved?.tenantId !== tenantId || saved.repo !== repo || saved.schemaSource !== schemaSource) {
    throw new Error("Build paused. Repository belongs to a different file or release.");
  }
}
