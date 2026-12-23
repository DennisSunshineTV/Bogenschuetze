// Inventar, Nahrung und Handwerk: was Lorian mit sich trägt, isst und selbst herstellt.

/** Fächer im Inventar, in dieser Reihenfolge. */
export const FAECHER = [
  { id: 'waffen', name: 'Waffen' },
  { id: 'boegen', name: 'Bögen' },
  { id: 'pfeile', name: 'Pfeile' },
  { id: 'ruestungen', name: 'Rüstungen' },
  { id: 'kleidung', name: 'Kleidung' },
  { id: 'traenke', name: 'Heiltränke' },
  { id: 'nahrung', name: 'Nahrung' },
  { id: 'material', name: 'Materialien' },
  { id: 'quest', name: 'Questgegenstände' },
]

/** Lebensenergie, die ein Bissen zurückgibt. Gebratenes sättigt mehr als Rohes. */
export const NAHRUNG = { aepfel: 12, fleisch: 10, fische: 15, brot: 25, fischbraten: 35, braten: 50 }

/** Vorräte im Inventar: Fach, Zeichen und Erklärung. Pfeile stehen in bogen.js. */
export const VORRAETE = {
  kraeuter: { fach: 'traenke', zeichen: 'kraut', farbe: '#6fbf6a', text: 'Heilt sofort etwas Lebensenergie (H). Am Lagerfeuer Zutat für Tränke.' },
  traenke: { fach: 'traenke', zeichen: 'trank', farbe: '#e0524a', text: 'Füllt die Lebensenergie ganz auf (U).' },
  nebeltraenke: { fach: 'traenke', zeichen: 'trank', farbe: '#9fb4d8', text: 'Gegner sehen dich eine Weile nur aus der Nähe (O).' },
  aepfel: { fach: 'nahrung', zeichen: 'apfel', farbe: '#d9534a', text: 'Ein Happen für unterwegs.' },
  brot: { fach: 'nahrung', zeichen: 'brot', farbe: '#c98a4b', text: 'Sättigt gut. Gibt es beim Wirt und beim Händler.' },
  fische: { fach: 'nahrung', zeichen: 'fisch', farbe: '#7fb7d8', text: 'Roh essbar, gebraten am Lagerfeuer viel besser. Händler kaufen Fisch.' },
  fischbraten: { fach: 'nahrung', zeichen: 'fisch', farbe: '#d8964a', text: 'Am Lagerfeuer gebraten.' },
  fleisch: { fach: 'nahrung', zeichen: 'fleisch', farbe: '#c8645a', text: 'Von erlegten Tieren. Roh kaum nahrhaft, am Lagerfeuer wird ein Braten daraus.' },
  braten: { fach: 'nahrung', zeichen: 'fleisch', farbe: '#b8743a', text: 'Am Lagerfeuer gebraten: das Beste, was die Wildnis bietet.' },
  fallen: { fach: 'waffen', zeichen: 'falle', farbe: '#b0b8c0', text: 'Mit L vor dir auslegen. Wer hineintritt, wird verletzt und festgehalten. Mit E wieder aufheben.' },
  holz: { fach: 'material', zeichen: 'holz', farbe: '#b8874f', text: 'Für Pfeile, Bolzen und Fallen.' },
  federn: { fach: 'material', zeichen: 'feder', farbe: '#ece6da', text: 'Für Pfeile. Bogenschützen tragen welche bei sich, Händler verkaufen sie.' },
  steine: { fach: 'material', zeichen: 'stein', farbe: '#a8a29a', text: 'Spitzen für schwere Pfeile, Durchschlagspfeile und Bolzen.' },
  felle: { fach: 'material', zeichen: 'fell', farbe: '#a87b52', text: 'Für Brandpfeile, Seile, den Köcher und Polster. Händler zahlen gut.' },
  seil: { fach: 'material', zeichen: 'seil', farbe: '#c9a87a', text: 'Für Fallen und Seilpfeile. Am Lagerfeuer aus Fell gedreht.' },
  gift: { fach: 'material', zeichen: 'trank', farbe: '#7fcf5a', text: 'Macht aus Holzpfeilen Giftpfeile. Moorechsen, Spione und Kräuterhändler haben es.' },
  erz: { fach: 'material', zeichen: 'erz', farbe: '#8fa3b5', text: 'Für die vierte Verbesserung beim Schmied.' },
}

/** Was erlegte Tiere und manche Gegner zusätzlich bei sich haben. */
export const ZUSATZBEUTE = {
  bogen: { federn: 3 }, banditbogen: { federn: 3 }, elitebogen: { federn: 4 }, spaeher: { federn: 2 },
  spion: { gift: 1 }, hauptmann: { seil: 1 }, bandit: { aepfel: 1 }, schwert: { brot: 1 }, wache: { aepfel: 1 },
  hirsch: { fleisch: 2 }, eber: { fleisch: 2 }, wolf: { fleisch: 1 }, baer: { fleisch: 3 },
  echse: { gift: 1 }, moorbestie: { gift: 2, fleisch: 2 },
}

/**
 * Handwerk am Lagerfeuer neben den Pfeilen (REZEPTE in bogen.js).
 * gruppe: Abschnitt im Fenster. gibt: Vorrat. stueck: Ausrüstung, die es nur einmal gibt.
 */
export const HANDWERK = [
  { id: 'seildrehen', gruppe: 'material', gibt: { seil: 2 }, aus: { felle: 1 }, text: 'Aus Fellstreifen gedreht: für Fallen und Seilpfeile' },
  { id: 'falle', gruppe: 'material', gibt: { fallen: 1 }, aus: { holz: 2, seil: 1 }, text: 'Mit L auslegen: verletzt und hält fest, wer hineintritt' },
  { id: 'fischbraten', gruppe: 'kochen', gibt: { fischbraten: 1 }, aus: { fische: 1 }, text: `Gibt ${NAHRUNG.fischbraten} Lebensenergie statt ${NAHRUNG.fische} (K)` },
  { id: 'braten', gruppe: 'kochen', gibt: { braten: 1 }, aus: { fleisch: 1 }, text: `Gibt ${NAHRUNG.braten} Lebensenergie statt ${NAHRUNG.fleisch} (K)` },
  { id: 'befiederung', gruppe: 'verbesserung', stueck: 'befiederung', aus: { federn: 12, holz: 2 } },
  { id: 'sehne', gruppe: 'verbesserung', stueck: 'sehne', aus: { seil: 2, felle: 1 } },
  { id: 'wetzstein', gruppe: 'verbesserung', stueck: 'wetzstein', aus: { steine: 4, holz: 1 } },
  { id: 'lederpolster', gruppe: 'verbesserung', stueck: 'lederpolster', aus: { felle: 4, seil: 1 } },
]

/** Abschnitte am Lagerfeuer. */
export const WERKBANK = [
  { id: 'pfeile', name: 'Pfeile fertigen' },
  { id: 'material', name: 'Seile und Fallen' },
  { id: 'kochen', name: 'Kochen' },
  { id: 'trank', name: 'Tränke brauen' },
  { id: 'verbesserung', name: 'Ausrüstung verbessern' },
]

/** Schaden einer zuschnappenden Falle. Ahnungslose trifft sie wie jeder Überfall härter. */
export const FALLE = { schaden: 30, halten: 8, hoechstens: 3 }

/** Gesammelte Gegenstände, die zu einer Aufgabe gehören. */
export const QUESTSACHEN = ['schluessel', 'dokument', 'steckbrief', 'lilie']
