// Logik der Bewertungs-Automatik: Schnitt und Anzahl aus der Places API (New) lesen und daraus
// den Stand für src/data/bewertungen-stand.json sowie den Text des automatischen PRs bauen.
// Wird von scripts/bewertungen-aktualisieren.ts direkt mit Node ausgeführt, deshalb keine
// Astro-Importe und keine TypeScript-Konstrukte, die Node nicht einfach entfernen kann.

export interface BewertungsStand {
  placeId: string;
  schnitt: number;
  anzahl: number;
  stand: string;
}

export interface GoogleZahlen {
  schnitt: number;
  anzahl: number;
}

export interface PrBeschreibung {
  titel: string;
  text: string;
}

const PLACES_API = 'https://places.googleapis.com/v1/places';
const ZEITLIMIT_MS = 15_000;

const standFormat = new Intl.DateTimeFormat('de-DE', {
  dateStyle: 'long',
  timeZone: 'Europe/Berlin',
});

export function formatiereStand(datum: Date): string {
  return standFormat.format(datum);
}

function formatiereSchnitt(schnitt: number): string {
  return schnitt.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function liesGoogleAntwort(antwort: unknown): GoogleZahlen {
  if (typeof antwort !== 'object' || antwort === null) {
    throw new Error('Die Antwort der Places API ist kein Objekt.');
  }
  const { rating, userRatingCount } = antwort as Record<string, unknown>;
  if (typeof rating !== 'number' || rating < 1 || rating > 5) {
    throw new Error('Die Places API liefert keinen gültigen Sternschnitt (rating).');
  }
  if (typeof userRatingCount !== 'number' || !Number.isInteger(userRatingCount) || userRatingCount < 1) {
    throw new Error('Die Places API liefert keine gültige Anzahl (userRatingCount).');
  }
  return { schnitt: rating, anzahl: userRatingCount };
}

async function liesFehlergrund(antwort: Response): Promise<string> {
  try {
    const inhalt = (await antwort.json()) as { error?: { status?: string; message?: string } };
    const status = inhalt.error?.status ? ` (${inhalt.error.status})` : '';
    const grund = inhalt.error?.message ? `: ${inhalt.error.message}` : '';
    return `${status}${grund}`;
  } catch {
    return '';
  }
}

export async function holeGoogleZahlen(
  placeId: string,
  apiKey: string,
  fetchFn: typeof fetch = fetch,
): Promise<GoogleZahlen> {
  // Der Schlüssel geht im Header mit, damit er nie in einer URL und damit in keinem Log landet.
  const antwort = await fetchFn(`${PLACES_API}/${encodeURIComponent(placeId)}`, {
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'rating,userRatingCount',
    },
    signal: AbortSignal.timeout(ZEITLIMIT_MS),
  });
  if (!antwort.ok) {
    throw new Error(`Places API antwortet mit HTTP ${antwort.status}${await liesFehlergrund(antwort)}`);
  }
  return liesGoogleAntwort(await antwort.json());
}

export function hatNeueZahlen(bisher: GoogleZahlen, neu: GoogleZahlen): boolean {
  return neu.schnitt !== bisher.schnitt || neu.anzahl !== bisher.anzahl;
}

export function istVerschlechterung(bisher: GoogleZahlen, neu: GoogleZahlen): boolean {
  return neu.schnitt < bisher.schnitt || neu.anzahl < bisher.anzahl;
}

export function beschreibeZahlen(zahlen: GoogleZahlen): string {
  return `${formatiereSchnitt(zahlen.schnitt)} bei ${zahlen.anzahl} Bewertungen`;
}

function baueTitel(bisher: BewertungsStand, neu: BewertungsStand): string {
  if (istVerschlechterung(bisher, neu)) {
    return `chore: ACHTUNG, Google-Bewertungen gesunken (${beschreibeZahlen(neu)})`;
  }
  return `chore: Google-Bewertungen aktualisiert (${beschreibeZahlen(neu)})`;
}

function baueHinweis(bisher: BewertungsStand, neu: BewertungsStand): string {
  if (istVerschlechterung(bisher, neu)) {
    return '**Achtung:** Schnitt oder Anzahl sind gesunken. Bitte vor dem Mergen im Google-Profil nachsehen, was passiert ist.';
  }
  return 'Es gibt neue Zahlen im Google-Profil. Die Zitate bleiben von Hand ausgewählt und ändern sich nicht.';
}

export function beschreibePr(bisher: BewertungsStand, neu: BewertungsStand): PrBeschreibung {
  const text = [
    'Automatischer Abgleich mit dem Google-Unternehmensprofil (Places API).',
    '',
    '| | bisher | neu |',
    '|---|---|---|',
    `| Schnitt | ${formatiereSchnitt(bisher.schnitt)} | ${formatiereSchnitt(neu.schnitt)} |`,
    `| Anzahl | ${bisher.anzahl} | ${neu.anzahl} |`,
    `| Stand | ${bisher.stand} | ${neu.stand} |`,
    '',
    baueHinweis(bisher, neu),
    '',
    'Mit dem Merge geht der neue Stand über Vercel live.',
  ].join('\n');

  return { titel: baueTitel(bisher, neu), text };
}
