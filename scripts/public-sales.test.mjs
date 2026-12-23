import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = (path) => readFileSync(new URL("../src/" + path, import.meta.url), "utf8");

test("Public feature pages use the demo calendar, separate from kickoff", () => {
  const page = source("components/for/phrase-page.tsx");
  assert.match(page, /href=\{DEMO_BOOKING_URL\}/);
  assert.match(
    source("components/demo-trial-cta.tsx"),
    /DEMO_BOOKING_URL = "https:\/\/cal\.com\/matthew-girvan-i3mfm7\/forecourt-15-minute-look"/,
  );
  assert.match(source("routes/for/photo-status.tsx"), /Book a 15-minute demo/);
});

test("Published prices and examples reflect current VAT status", () => {
  assert.match(source("lib/legal.ts"), /Forecourt is not VAT registered\. No VAT is charged\./);
  for (const path of ["routes/pricing.tsx", "routes/terms.tsx"]) {
    assert.match(source(path), /LEGAL\.vat/);
  }
  for (const path of [
    "lib/seo.ts",
    "components/how-it-works/step-billing.tsx",
    "emails/content.ts",
    "lib/email/newsletter-list.generated.ts",
  ]) {
    assert.doesNotMatch(source(path), /inc(?:l\w*)?\.? VAT|VAT at 20%/i);
  }
});
