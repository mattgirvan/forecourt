import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const files = [
  "src/routes/index.tsx",
  "src/routes/how.tsx",
  "src/routes/contact.tsx",
  "src/routes/pricing.tsx",
  "src/lib/seo.ts",
  "src/components/home-scroll-scenes.tsx",
  "src/components/home-crm-comparison.tsx",
  "src/emails/content.ts",
  "src/lib/email/templates.ts",
  "docs/photo-demo-campaign.md",
  ...["src/routes/for", "src/emails/text"].flatMap((dir) =>
    readdirSync(dir).map((f) => dir + "/" + f),
  ),
];
test("Public copy avoids retired slogans and repeated long openings", () => {
  const seen = new Map();
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    assert.doesNotMatch(
      source,
      /beside (?:your|the) crm|keeps the floor moving|shout across the showroom|where the keys went|fewer laps of the car park|lost (?:the|your) keys|keys (?:are )?on the hook/i,
      file,
    );
    for (const [, line] of source.matchAll(
      /(?:subject|lead|line|preview|h1|title)["']?\s*[:=]\s*"([^"\n]+)"/g,
    )) {
      const words = line.toLowerCase().match(/[a-z]+/g) ?? [];
      if (words.length < 10) continue;
      const opening = words.slice(0, 10).join(" ");
      assert.ok(!seen.has(opening), file + " repeats " + seen.get(opening) + ": " + opening);
      seen.set(opening, file);
    }
  }
});
