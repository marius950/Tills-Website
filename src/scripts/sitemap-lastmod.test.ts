import { describe, expect, it } from 'vitest';
import { artikelLastmod, lastmodAusFrontmatter, mitLastmod } from './sitemap-lastmod';

describe('lastmodAusFrontmatter', () => {
  it('nimmt das Veröffentlichungsdatum, wenn kein Prüfdatum gesetzt ist', () => {
    expect(lastmodAusFrontmatter("---\ntitle: 'A'\npubDate: 2026-07-01\n---\nText")).toBe('2026-07-01');
  });

  it('nimmt das Prüfdatum, wenn es neuer ist', () => {
    const frontmatter = '---\npubDate: 2026-07-01\ngeprueft: 2026-12-01\n---\n';

    expect(lastmodAusFrontmatter(frontmatter)).toBe('2026-12-01');
  });

  it('liest nur das Frontmatter, nicht den Artikeltext', () => {
    const artikel = '---\npubDate: 2026-07-01\n---\ngeprueft: 2030-01-01\n';

    expect(lastmodAusFrontmatter(artikel)).toBe('2026-07-01');
  });

  it('liefert nichts, wenn kein Datum vorhanden ist', () => {
    expect(lastmodAusFrontmatter("---\ntitle: 'A'\n---\n")).toBeUndefined();
  });
});

describe('artikelLastmod', () => {
  it('liest für jeden Wissensartikel ein Datum aus dem Inhaltsordner', () => {
    const daten = artikelLastmod('src/content/wissen');

    expect(daten.get('was-kostet-osteopathie')).toBe('2026-08-03');
    expect(daten.size).toBeGreaterThanOrEqual(12);
  });
});

describe('mitLastmod', () => {
  const daten = new Map([['ruecken', '2026-07-01']]);

  it('ergänzt lastmod bei Wissensartikeln', () => {
    expect(mitLastmod({ url: 'https://www.example.de/wissen/ruecken/' }, daten)).toEqual({
      url: 'https://www.example.de/wissen/ruecken/',
      lastmod: '2026-07-01',
    });
  });

  it('lässt alle anderen Seiten unverändert', () => {
    const uebersicht = { url: 'https://www.example.de/wissen/' };
    const kontakt = { url: 'https://www.example.de/kontakt/' };

    expect(mitLastmod(uebersicht, daten)).toEqual(uebersicht);
    expect(mitLastmod(kontakt, daten)).toEqual(kontakt);
  });
});
