import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import ArtikelAutor from './ArtikelAutor.astro';
import { praxis } from '../config';

describe('ArtikelAutor', () => {
  it('nennt den Autor mit Link auf die Über-mich-Seite', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(ArtikelAutor);

    expect(html).toContain('href="/ueber-mich/"');
    expect(html).toContain(praxis.inhaber);
    expect(html).not.toContain('geprüft');
  });

  it('zeigt das Prüfdatum nur, wenn eines gesetzt ist', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(ArtikelAutor, {
      props: { geprueft: new Date('2026-12-01') },
    });

    expect(html).toContain('Zuletzt geprüft am');
    expect(html).toMatch(/<time datetime="2026-12-01"[^>]*>1\. Dezember 2026<\/time>/);
  });
});
