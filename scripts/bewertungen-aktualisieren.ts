// Gleicht src/data/bewertungen-stand.json mit dem Google-Unternehmensprofil ab.
// Aufruf: node scripts/bewertungen-aktualisieren.ts [--dry-run]
// Braucht GOOGLE_PLACES_API_KEY in der Umgebung. Läuft in .github/workflows/bewertungen.yml.

import { appendFile, readFile, writeFile } from 'node:fs/promises';
// Node führt die Datei ohne Build aus und verlangt deshalb die Endung .ts im Import.
import {
  beschreibePr,
  beschreibeZahlen,
  formatiereStand,
  hatNeueZahlen,
  holeGoogleZahlen,
} from '../src/lib/bewertungen-stand.ts';
import type { BewertungsStand, PrBeschreibung } from '../src/lib/bewertungen-stand.ts';

const STAND_DATEI = new URL('../src/data/bewertungen-stand.json', import.meta.url);

async function meldeAnGithub(pr: PrBeschreibung): Promise<void> {
  const ausgabeDatei = process.env.GITHUB_OUTPUT;
  if (!ausgabeDatei) {
    return;
  }
  // Mehrzeilige Werte brauchen bei GitHub Actions eine Begrenzung, die im Text nicht vorkommt.
  const grenze = `ENDE_${crypto.randomUUID()}`;
  await appendFile(ausgabeDatei, `titel=${pr.titel}\ntext<<${grenze}\n${pr.text}\n${grenze}\n`);
}

async function aktualisiere(): Promise<void> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_PLACES_API_KEY fehlt in der Umgebung.');
  }
  const nurPruefen = process.argv.includes('--dry-run');

  const bisher = JSON.parse(await readFile(STAND_DATEI, 'utf8')) as BewertungsStand;
  const zahlen = await holeGoogleZahlen(bisher.placeId, apiKey);
  if (!hatNeueZahlen(bisher, zahlen)) {
    process.stdout.write(`Unverändert bei Google: ${beschreibeZahlen(zahlen)}. Nichts zu tun.\n`);
    return;
  }
  const neu: BewertungsStand = { ...bisher, ...zahlen, stand: formatiereStand(new Date()) };
  const pr = beschreibePr(bisher, neu);

  process.stdout.write(`${pr.titel}\n\n${pr.text}\n`);
  if (nurPruefen) {
    process.stdout.write('\nNur geprüft (--dry-run), nichts geschrieben.\n');
    return;
  }
  await writeFile(STAND_DATEI, `${JSON.stringify(neu, null, 2)}\n`);
  await meldeAnGithub(pr);
}

try {
  await aktualisiere();
} catch (fehler) {
  process.stderr.write(`Abgleich fehlgeschlagen: ${fehler instanceof Error ? fehler.message : String(fehler)}\n`);
  process.exitCode = 1;
}
