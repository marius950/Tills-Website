// Bausteine für das JSON-LD-@graph in Base.astro: Website, Brotkrumen und Wissensartikel.
// Die @id-Anker (#till-schneider, #website) müssen zu den Knoten in Base.astro passen.

export interface Krume {
  name: string;
  pfad: string;
}

export interface ArtikelAngaben {
  pfad: string;
  titel: string;
  beschreibung: string;
  veroeffentlicht: Date;
  geprueft?: Date;
  bild?: string;
}

const personRef = (basis: string) => ({ '@id': `${basis}/#till-schneider` });
const websiteRef = (basis: string) => ({ '@id': `${basis}/#website` });

// Frontmatter-Daten sind Mitternacht UTC; der ISO-Tag vermeidet Zeitzonen-Verschiebungen.
const isoTag = (datum: Date) => datum.toISOString().slice(0, 10);

export const websiteSchema = (basis: string, name: string) => ({
  '@type': 'WebSite',
  ...websiteRef(basis),
  url: `${basis}/`,
  name,
  inLanguage: 'de-DE',
  publisher: personRef(basis),
});

export const breadcrumbSchema = (basis: string, krumen: Krume[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Startseite', pfad: '/' }, ...krumen].map((krume, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: krume.name,
    item: `${basis}${krume.pfad}`,
  })),
});

export const artikelSchema = (basis: string, artikel: ArtikelAngaben) => ({
  '@type': 'BlogPosting',
  '@id': `${basis}${artikel.pfad}#article`,
  mainEntityOfPage: `${basis}${artikel.pfad}`,
  headline: artikel.titel,
  description: artikel.beschreibung,
  datePublished: isoTag(artikel.veroeffentlicht),
  // Ohne Prüfdatum kein dateModified: ein erfundenes Änderungsdatum wäre eine falsche Angabe.
  ...(artikel.geprueft && { dateModified: isoTag(artikel.geprueft) }),
  ...(artikel.bild && { image: `${basis}${artikel.bild}` }),
  inLanguage: 'de-DE',
  author: personRef(basis),
  publisher: personRef(basis),
  isPartOf: websiteRef(basis),
});
