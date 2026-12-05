import { describe, expect, it } from 'vitest';
import {
  beschreibePr,
  beschreibeZahlen,
  formatiereStand,
  hatNeueZahlen,
  holeGoogleZahlen,
  istVerschlechterung,
  liesGoogleAntwort,
} from './bewertungen-stand';
import type { BewertungsStand } from './bewertungen-stand';

const bisher: BewertungsStand = {
  placeId: 'ChIJ-test',
  schnitt: 5,
  anzahl: 19,
  stand: '29. Oktober 2026',
};

function antwortMit(status: number, inhalt: unknown): typeof fetch {
  return async () => new Response(JSON.stringify(inhalt), { status });
}

describe('liesGoogleAntwort', () => {
  it('übernimmt Schnitt und Anzahl aus der Places-Antwort', () => {
    expect(liesGoogleAntwort({ rating: 4.9, userRatingCount: 21 })).toEqual({
      schnitt: 4.9,
      anzahl: 21,
    });
  });

  it.each([
    ['kein Objekt', null],
    ['fehlende Bewertung', { userRatingCount: 21 }],
    ['Schnitt außerhalb von 1 bis 5', { rating: 7, userRatingCount: 21 }],
    ['Schnitt als Text', { rating: '4.9', userRatingCount: 21 }],
    ['Anzahl null', { rating: 4.9, userRatingCount: 0 }],
    ['Anzahl mit Nachkommastelle', { rating: 4.9, userRatingCount: 2.5 }],
  ])('lehnt ab: %s', (_fall, antwort) => {
    expect(() => liesGoogleAntwort(antwort)).toThrow();
  });
});

describe('formatiereStand', () => {
  it('schreibt das Datum wie auf der Website aus', () => {
    expect(formatiereStand(new Date('2026-12-07T05:00:00Z'))).toBe('7. Dezember 2026');
  });

  it('rechnet in Hamburger Zeit, nicht in UTC', () => {
    expect(formatiereStand(new Date('2026-12-06T23:30:00Z'))).toBe('7. Dezember 2026');
  });
});

describe('istVerschlechterung', () => {
  it('meldet einen gesunkenen Schnitt', () => {
    expect(istVerschlechterung(bisher, { schnitt: 4.9, anzahl: 20 })).toBe(true);
  });

  it('meldet eine gesunkene Anzahl', () => {
    expect(istVerschlechterung(bisher, { schnitt: 5, anzahl: 18 })).toBe(true);
  });

  it('bleibt ruhig bei gleichen oder besseren Zahlen', () => {
    expect(istVerschlechterung(bisher, { schnitt: 5, anzahl: 19 })).toBe(false);
    expect(istVerschlechterung(bisher, { schnitt: 5, anzahl: 22 })).toBe(false);
  });
});

describe('hatNeueZahlen', () => {
  it('erkennt eine geänderte Anzahl oder einen geänderten Schnitt', () => {
    expect(hatNeueZahlen(bisher, { schnitt: 5, anzahl: 20 })).toBe(true);
    expect(hatNeueZahlen(bisher, { schnitt: 4.9, anzahl: 19 })).toBe(true);
  });

  it('sieht bei gleichen Zahlen keinen Anlass für einen PR', () => {
    expect(hatNeueZahlen(bisher, { schnitt: 5, anzahl: 19 })).toBe(false);
  });
});

describe('beschreibeZahlen', () => {
  it('schreibt den Schnitt immer mit einer Nachkommastelle', () => {
    expect(beschreibeZahlen({ schnitt: 5, anzahl: 19 })).toBe('5,0 bei 19 Bewertungen');
  });
});

describe('beschreibePr', () => {
  it('nennt neue Zahlen im Titel', () => {
    const pr = beschreibePr(bisher, { ...bisher, anzahl: 21, stand: '7. Dezember 2026' });
    expect(pr.titel).toBe('chore: Google-Bewertungen aktualisiert (5,0 bei 21 Bewertungen)');
    expect(pr.text).toContain('| Anzahl | 19 | 21 |');
  });

  it('warnt deutlich, wenn die Zahlen gesunken sind', () => {
    const pr = beschreibePr(bisher, { ...bisher, schnitt: 4.8, anzahl: 20, stand: '7. Dezember 2026' });
    expect(pr.titel).toBe('chore: ACHTUNG, Google-Bewertungen gesunken (4,8 bei 20 Bewertungen)');
    expect(pr.text).toContain('| Schnitt | 5,0 | 4,8 |');
    expect(pr.text).toContain('Achtung');
  });
});

describe('holeGoogleZahlen', () => {
  it('fragt nur Schnitt und Anzahl ab und schickt den Schlüssel im Header', async () => {
    const aufrufe: { url: string; headers: Headers }[] = [];
    const fetchMitProtokoll: typeof fetch = async (url, init) => {
      aufrufe.push({ url: String(url), headers: new Headers(init?.headers) });
      return new Response(JSON.stringify({ rating: 5, userRatingCount: 19 }));
    };

    const zahlen = await holeGoogleZahlen('ChIJ-test', 'geheim', fetchMitProtokoll);

    expect(zahlen).toEqual({ schnitt: 5, anzahl: 19 });
    expect(aufrufe).toHaveLength(1);
    expect(aufrufe[0].url).toBe('https://places.googleapis.com/v1/places/ChIJ-test');
    expect(aufrufe[0].url).not.toContain('geheim');
    expect(aufrufe[0].headers.get('X-Goog-Api-Key')).toBe('geheim');
    expect(aufrufe[0].headers.get('X-Goog-FieldMask')).toBe('rating,userRatingCount');
  });

  it('meldet einen Fehler der Places API mit Status und Grund, ohne den Schlüssel', async () => {
    const fehler = { error: { status: 'PERMISSION_DENIED', message: 'Billing is not enabled.' } };

    const abruf = holeGoogleZahlen('ChIJ-test', 'geheim', antwortMit(403, fehler));

    await expect(abruf).rejects.toThrow('HTTP 403 (PERMISSION_DENIED): Billing is not enabled.');
    await expect(abruf).rejects.not.toThrow('geheim');
  });

  it('kommt auch mit einer Fehlerantwort ohne JSON zurecht', async () => {
    const kaputt: typeof fetch = async () => new Response('<html>Bad Gateway</html>', { status: 502 });

    await expect(holeGoogleZahlen('ChIJ-test', 'geheim', kaputt)).rejects.toThrow('HTTP 502');
  });
});
