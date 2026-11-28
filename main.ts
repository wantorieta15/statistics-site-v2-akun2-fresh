// TalaStat 2 — hand-in program, rewritten by the reviser (Node 22, stdlib only).
//
// Job: stage the finished site into the output directory and write the
// dossier the judge reads. The site itself lives in app/ (static files,
// eight pages, three calculators); the proof it renders lives in
// screenshots/ (four real headless-Chromium renders). The dossier is
// produced by the vendored make.fun library, which is used as-is — the
// scorer runs the same library, so the dossier bytes come out identical.
//
// Local check (MAKEFUN_OUTPUT_DIR stands in for /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice: the two runs must produce byte-identical output.

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Folder this file lives in, and where the entry goes.
const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Scorer caps taken from the kit's reference gate. Only text_max_bytes
// changes the dossier bytes; the other limits reject an entry the scorer
// would reject anyway — more than 4 screenshots, one over 256 KiB, more
// than 993 files or 16 MiB under app/.
const GATE = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

// Copy a single file or directory entry into place, creating parents first.
function copyEntry(source, dest) {
  if (statSync(source).isDirectory()) {
    mkdirSync(dest, { recursive: true });
    for (const child of readdirSync(source)) {
      copyEntry(join(source, child), join(dest, child));
    }
    return;
  }
  mkdirSync(join(dest, ".."), { recursive: true });
  writeFileSync(dest, readFileSync(source));
}

// Stage the site, then the screenshots when the folder is present.
// copyEntry creates every parent directory on the way, so no separate
// mkdir for the output directory is needed.
copyEntry(join(here, "app"), join(outDir, "app"));

const shots = join(here, "screenshots");
if (existsSync(shots)) {
  copyEntry(shots, join(outDir, "screenshots"));
}

// Build the dossier straight into dossier.json (plain write, no temp file).
const dossier = buildDossier(outDir, GATE);
const dossierPath = join(outDir, "dossier.json");
writeFileSync(dossierPath, dossier);
console.log("wrote " + dossierPath);
