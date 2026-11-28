// TalaStat 2 — hand-in program (Node 22, standard library only).
//
// What it does: gathers this folder's app/ (the static site) and screenshots/
// (four real renders of it) into the output directory and writes
// output/dossier.json, the summary the judge reads: the screenshots, the
// first load's files and bytes, and the source outline. The dossier is built
// by the vendored make.fun library, untouched, so the scorer's own copy
// writes the exact same bytes.
//
// Run it locally with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice: both runs must write byte-identical output.

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Copy one tree into another, file by file, creating folders as needed.
function mirrorTree(fromDir, toDir) {
  mkdirSync(toDir, { recursive: true });
  for (const name of readdirSync(fromDir)) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    if (statSync(from).isDirectory()) {
      mirrorTree(from, to);
    } else {
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, readFileSync(from));
    }
  }
}

mkdirSync(outDir, { recursive: true });
mirrorTree(join(repoRoot, "app"), join(outDir, "app"));

const shotsDir = join(repoRoot, "screenshots");
if (existsSync(shotsDir)) {
  mirrorTree(shotsDir, join(outDir, "screenshots"));
}

// The scorer's own caps (from the kit's reference gate): only text_max_bytes
// shapes the bytes; the rest refuse an entry the scorer would refuse — more
// than 4 screenshots or one over 256 KiB; more than 993 entries or 16 MiB
// under app/.
const dossierText = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossierText);
console.log("wrote " + join(outDir, "dossier.json"));
