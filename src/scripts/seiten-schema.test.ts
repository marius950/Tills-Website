import { describe, expect, it } from 'vitest';
import { artikelSchema, breadcrumbSchema, websiteSchema } from './seiten-schema';

const basis = 'https://www.example.de';

describe('websiteSchema', () => {
  it('beschreibt die Website mit Till Schneider als Herausgeber', () => {
    expect(websiteSchema(basis, 'Praxis Beispiel')).toEqual({
      '@type': 'WebSite',
      '@id': `${basis}/#website`,
      url: `${basis}/`,
      name: 'Praxis Beispiel',
      inLanguage: 'de-DE',
      publisher: { '@id': `${basis}/#till-schneider` },
    });
  });
});

describe('breadcrumbSchema', () => {
  it('stellt die Startseite voran und nummeriert fortlaufend', () => {
    const schema = breadcrumbSchema(basis, [
      { name: 'Wissen', pfad: '/wissen/' },
      { name: 'Rückenschmerzen', pfad: '/wissen/ruecken/' },
    ]);

    expect(schema['@type']).toBe('BreadcrumbList');
    expect(schema.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Startseite', item: `${basis}/` },
      { '@type': 'ListItem', position: 2, name: 'Wissen', item: `${basis}/wissen/` },
      { '@type': 'ListItem', position: 3, name: 'Rückenschmerzen', item: `${basis}/wissen/ruecken/` },
    ]);
  });
});

describe('artikelSchema', () => {
  const artikel = {
    pfad: '/wissen/ruecken/',
    titel: 'Rückenschmerzen im Alltag',
    beschreibung: 'Kurz erklärt.',
    veroeffentlicht: new Date('2026-07-01'),
  };

  it('verknüpft den Artikel mit Autor, Website und Seite', () => {
    const schema = artikelSchema(basis, artikel);

    expect(schema).toMatchObject({
      '@type': 'BlogPosting',
      '@id': `${basis}/wissen/ruecken/#article`,
      mainEntityOfPage: `${basis}/wissen/ruecken/`,
      headline: 'Rückenschmerzen im Alltag',
      description: 'Kurz erklärt.',
      datePublished: '2026-07-01',
      inLanguage: 'de-DE',
      author: { '@id': `${basis}/#till-schneider` },
      publisher: { '@id': `${basis}/#till-schneider` },
      isPartOf: { '@id': `${basis}/#website` },
    });
  });

  it('nennt ohne Prüfdatum kein Änderungsdatum und ohne Bild kein Bild', () => {
    const schema = artikelSchema(basis, artikel);

    expect(schema).not.toHaveProperty('dateModified');
    expect(schema).not.toHaveProperty('image');
  });

  it('übernimmt Prüfdatum und Bild, wenn sie gesetzt sind', () => {
    const schema = artikelSchema(basis, {
      ...artikel,
      geprueft: new Date('2026-12-01'),
      bild: '/images/ruecken.webp',
    });

    expect(schema).toMatchObject({
      dateModified: '2026-12-01',
      image: `${basis}/images/ruecken.webp`,
    });
  });
});
