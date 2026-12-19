import { execFileSync } from "node:child_process";
import path from "node:path";

const DIR = path.join(process.cwd(), "scripts", "ingest");
const STEPS = [
  "scrape-github.mjs",
  "scrape-web-resources.mjs",
  "scrape-youtube.mjs",
  "synthesize-curriculum.mjs",
];

for (const step of STEPS) {
  const scriptPath = path.join(DIR, step);
  console.log(`\n>>> Running ${step}...`);
  execFileSync(process.execPath, [scriptPath], { stdio: "inherit" });
}

console.log("\n=== ALL CONTENT INGESTION STEPS FINISHED ===");
