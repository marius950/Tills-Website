import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import NichtGefunden from './NichtGefunden.astro';
import { hamburg, moelln } from '../config';

describe('NichtGefunden', () => {
  it('führt zurück zu Startseite, Terminbuchung und beiden Standorten', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(NichtGefunden);

    expect(html).toContain('<h1');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/terminbuchung/"');
    expect(html).toContain(`href="${hamburg.seite}"`);
    expect(html).toContain(`href="${moelln.seite}"`);
  });
});
