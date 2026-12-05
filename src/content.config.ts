import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const wissen = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/wissen' }),
  schema: z.object({
    title: z.string(),
    // Kurzer Titel für Suchergebnis und Browser-Tab; die Überschrift im Artikel bleibt `title`.
    seoTitle: z.string().max(60).optional(),
    description: z.string().max(160),
    pubDate: z.coerce.date(),
    // Datum der letzten fachlichen Prüfung durch Till; nur setzen, wenn sie stattgefunden hat.
    geprueft: z.coerce.date().optional(),
    lesedauer: z.string(),
    kategorie: z.string(),
    bild: z.string().optional(),
    entwurf: z.boolean().default(false),
  }),
});

export const collections = { wissen };
