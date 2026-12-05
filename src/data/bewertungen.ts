// Google-Bewertungen für die Website, ohne Drittscript auf der Seite.
// Quelle: Google-Unternehmensprofil „Osteopathie Till Schneider" (Hamburg).
//
// Schnitt, Anzahl und Stand stehen in bewertungen-stand.json. Die Datei nicht von Hand pflegen:
// .github/workflows/bewertungen.yml gleicht sie wöchentlich mit Google ab und öffnet bei neuen
// Zahlen einen PR.
// Sobald das Mölln-Profil Bewertungen hat, muss die Automatik beide Profile zusammenrechnen
// (Anzahl addieren, Schnitt gewichtet mitteln), bisher liest sie nur Hamburg.
//
// Zitate: von Hand ausgewählt. Wörtliche Auszüge, Auslassungen mit „…" gekennzeichnet, nur
// Vorname + Initiale. Keine Aussagen über Heilerfolge zitieren (Heilmittelwerbegesetz), nur
// Erfahrung und Umgang.

import bewertungsStand from './bewertungen-stand.json';

export interface Bewertung {
  name: string;
  datum: string;
  text: string;
}

export const googleBewertungen = {
  schnitt: bewertungsStand.schnitt,
  anzahl: bewertungsStand.anzahl,
  stand: bewertungsStand.stand,
  profilUrl: `https://www.google.com/maps/place/?q=place_id:${bewertungsStand.placeId}`,
  bewertenUrl: `https://search.google.com/local/writereview?placeid=${bewertungsStand.placeId}`,
  zitate: [
    {
      name: 'A. T.',
      datum: 'Oktober 2026',
      text: 'Supernetter, zugewandter, kompetenter Osteopath. … Klare Empfehlung.',
    },
    {
      name: 'Jan P.',
      datum: 'August 2026',
      text: 'Ich habe kurzfristig einen Termin wegen akuter Beschwerden bekommen.',
    },
    {
      name: 'Florian J.',
      datum: 'August 2026',
      text: 'Er hört aufmerksam zu und geht sehr professionell und einfühlsam auf die Beschwerden ein.',
    },
    {
      name: 'Alexandra H.',
      datum: 'September 2026',
      text: 'Ich war heute zur osteopathischen Behandlung in der neuen Praxis und habe mich von Anfang an sehr wohl und gut aufgehoben gefühlt.',
    },
  ] as Bewertung[],
};
