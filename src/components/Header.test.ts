import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Header from './Header.astro';
import { moelln } from '../config';

const festeLeiste = async (pfad: string) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Header, {
    request: new Request(`https://www.example.de${pfad}`),
  });
  const treffer = html.match(/<a href="([^"]+)" class="[^"]*sticky-cta[^"]*"[^>]*>([^<]+)<\/a>/);
  return { html, ziel: treffer?.[1], text: treffer?.[2].trim() };
};

describe('Header', () => {
  it('führt in der festen Leiste standardmäßig zur Terminbuchung', async () => {
    const { ziel, text } = await festeLeiste('/ueber-mich/');

    expect(ziel).toBe('/terminbuchung/');
    expect(text).toBe('Termin buchen');
  });

  it.each([moelln.seite, '/wissen/osteopathie-moelln-umland/'])(
    'bietet auf %s den direkten Anruf in Mölln an',
    async (pfad) => {
      const { ziel, text } = await festeLeiste(pfad);

      expect(ziel).toBe(moelln.telefonLink);
      expect(text).toBe('Jetzt anrufen');
    }
  );

  it('lädt das verkleinerte Logo statt der großen PNG-Datei', async () => {
    const { html } = await festeLeiste('/');

    expect(html).toContain('src="/images/praxis-logo-klein.webp"');
    expect(html).not.toContain('praxis-logo.png');
  });
});
