// lastmod für die Sitemap: nur für Wissensartikel, weil nur dort ein belegtes Datum im
// Frontmatter steht. Läuft in astro.config.mjs, also ohne Zugriff auf astro:content.
import fs from 'node:fs';
import path from 'node:path';

interface SitemapEintrag {
  url: string;
  lastmod?: string;
}

const datumAus = (frontmatter: string, feld: string) =>
  frontmatter.match(new RegExp(`^${feld}:\\s*(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];

export const lastmodAusFrontmatter = (inhalt: string): string | undefined => {
  const frontmatter = inhalt.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const daten = [datumAus(frontmatter, 'pubDate'), datumAus(frontmatter, 'geprueft')].filter(
    (datum): datum is string => Boolean(datum)
  );
  // ISO-Daten lassen sich als Text vergleichen; das spätere Datum gilt.
  return daten.sort().at(-1);
};

export const artikelLastmod = (ordner: string): Map<string, string> => {
  const daten = new Map<string, string>();
  for (const datei of fs.readdirSync(ordner).filter((name) => name.endsWith('.md'))) {
    const lastmod = lastmodAusFrontmatter(fs.readFileSync(path.join(ordner, datei), 'utf-8'));
    if (lastmod) daten.set(datei.replace(/\.md$/, ''), lastmod);
  }
  return daten;
};

export const mitLastmod = <Eintrag extends SitemapEintrag>(
  eintrag: Eintrag,
  daten: Map<string, string>
): Eintrag => {
  const slug = eintrag.url.match(/\/wissen\/([^/]+)\/$/)?.[1];
  const lastmod = slug ? daten.get(slug) : undefined;
  return lastmod ? { ...eintrag, lastmod } : eintrag;
};
