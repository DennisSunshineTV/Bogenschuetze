// Lorians geheimes Versteck: Ausbauten, Vorbereitungen für Missionen, Lager und Erträge.
// Darf nichts aus koennen.js laden, weil gesamtwirkung() von hier liest.

/**
 * Ausbauten in Stufen. quest: Belohnung aus einer Nebenquest (stand.versteck), die die erste Stufe schenkt.
 * kosten: Material, Vorräte und Münzen; was nicht im Gepäck ist, kommt aus dem Lager.
 */
export const AUSBAUTEN = [
  {
    id: 'schlafkammer', name: 'Schlafkammer',
    grund: 'Ein Strohlager. Schlafen heilt und speichert.',
    stufen: [
      { text: 'Ein Bett mit dicken Fellen. Nach dem Schlafen bist du ausgeruht: +15 Lebensenergie für 30 Minuten.', kosten: { holz: 4, felle: 2, muenzen: 20 } },
      { text: 'Ein Vorhang gegen die Zugluft und eine Truhe am Fußende: ausgeruht +30 Lebensenergie.', kosten: { holz: 8, felle: 4, muenzen: 60 } },
    ],
  },
  {
    id: 'werkstatt', name: 'Werkstatt', quest: 'balken',
    grund: 'Eine einfache Werkbank für Pfeile, Seile und Fallen.',
    stufen: [
      { text: 'Ein Anbau aus Eichenbalken mit Hobelbank: Pfeile, die du im Versteck fertigst, fallen um die Hälfte zahlreicher aus.', kosten: { holz: 6, muenzen: 30 } },
      { text: 'Eine Schäftungslade und Trockengestelle: doppelt so viele Pfeile.', kosten: { holz: 10, steine: 3, muenzen: 80 } },
    ],
  },
  {
    id: 'schmiede', name: 'Schmiedeecke',
    grund: 'Ein Schleifstein. Verbesserungen kosten so viel wie beim Schmied.',
    stufen: [
      { text: 'Amboss und Esse: Verbesserungen im Versteck kosten 20 % weniger Münzen.', kosten: { steine: 4, holz: 4, muenzen: 50 } },
      { text: 'Ein Blasebalg aus Fell: 35 % weniger Münzen.', kosten: { steine: 6, felle: 3, muenzen: 100 } },
    ],
  },
  {
    id: 'lager', name: 'Vorratslager', quest: 'lager',
    grund: 'Eine Truhe: 10 Stück jeder Sorte.',
    stufen: [
      { text: 'Ein Schuppen mit Regalen: 25 Stück jeder Sorte.', kosten: { holz: 5, muenzen: 25 } },
      { text: 'Ein Keller unter dem Schuppen: 60 Stück jeder Sorte.', kosten: { holz: 8, steine: 4, muenzen: 70 } },
    ],
  },
  {
    id: 'kueche', name: 'Lagerküche', quest: 'kueche',
    grund: 'Nur der Kamin.',
    stufen: [
      { text: 'Kessel und Kräuterregal: Tränke brauchen hier ein Heilkraut weniger, und alle 10 Minuten Spielzeit kommt ein Brot ins Lager.', kosten: { holz: 4, steine: 2, muenzen: 40 } },
    ],
  },
  {
    id: 'garten', name: 'Kräutergarten',
    grund: 'Hinter der Hütte wächst nur Unkraut.',
    stufen: [
      { text: 'Beete hinter der Hütte: Alle 10 Minuten Spielzeit wachsen 2 Heilkräuter ins Lager.', kosten: { holz: 3, kraeuter: 2, muenzen: 15 } },
      { text: 'Ein Frühbeet unter Glas: 4 Heilkräuter.', kosten: { holz: 6, steine: 2, muenzen: 50 } },
    ],
  },
  {
    id: 'stollen', name: 'Fluchtstollen', quest: 'stollen',
    grund: 'Ein verschütteter Gang im Fels nördlich der Hütte.',
    stufen: [
      { text: 'Ein abgestützter Stollen mit zweitem Ausgang: Alle 10 Minuten bringt er 2 Feuersteine ins Lager.', kosten: { holz: 6, steine: 3, muenzen: 40 } },
    ],
  },
  {
    id: 'ausguck', name: 'Ausguck',
    grund: 'Von der Lichtung sieht man nur Bäume.',
    stufen: [
      { text: 'Ein Turm über den Wipfeln: Wer Karten studiert, sieht auch, wo noch versteckte Truhen liegen.', kosten: { holz: 8, seil: 1, muenzen: 45 } },
    ],
  },
]

export const ausbauVon = (id) => AUSBAUTEN.find((a) => a.id === id)

/** Erreichte Stufe eines Ausbaus. Eine Quest schenkt die erste. */
export function ausbauStufe(s, id) {
  const a = ausbauVon(id)
  return Math.max(s.ausbau?.[id] ?? 0, a?.quest && s.versteck?.includes(a.quest) ? 1 : 0)
}

/** Lagerplatz je Sorte. */
export const LAGERPLATZ = [10, 25, 60]
/** Was ins Lager darf, in dieser Reihenfolge. */
export const LAGERBAR = [
  'pfeile', 'schwerpfeile', 'durchpfeile', 'brandpfeile', 'giftpfeile', 'seilpfeile', 'sternpfeile', 'bolzen',
  'holz', 'federn', 'steine', 'felle', 'seil', 'gift', 'erz', 'fallen',
  'kraeuter', 'traenke', 'nebeltraenke',
  'aepfel', 'brot', 'fleisch', 'fische', 'fischbraten', 'braten',
]
export const MATERIAL = ['holz', 'federn', 'steine', 'felle', 'seil', 'gift', 'erz', 'fische', 'fleisch']

/** Sekunden Spielzeit, nach denen Garten und Stollen wieder etwas bringen; höchstens drei Ernten auf einmal. */
export const ERNTE_ALLE = 600
export const ERNTE_MAX = 3
/** Was Garten, Stollen und Küche je Ernte bringen, nach Stufe. */
export const ERTRAG = { garten: ['kraeuter', [0, 2, 4]], stollen: ['steine', [0, 2]], kueche: ['brot', [0, 1]] }

/** Schlafen: Stunde nach dem Aufwachen. */
export const SCHLAF = [
  { id: 'morgen', name: 'Bis zum frühen Morgen schlafen', bis: 6.5 },
  { id: 'abend', name: 'Bis zum Abend schlafen', bis: 19 },
  { id: 'rast', name: 'Zwei Stunden rasten', dauer: 2 },
]
/** Wie lange und wie stark Lorian nach einer Nacht in der Schlafkammer ausgeruht ist. */
export const AUSGERUHT = { dauer: 1800, leben: [0, 15, 30] }

/**
 * Vorbereitungen für die nächste Mission. Eine gilt, bis Lorian ins Versteck zurückkehrt.
 * Die Wirkungen rechnet gesamtwirkung() wie Talente mit.
 */
export const VORBEREITUNGEN = [
  { id: 'leise', name: 'Leise Ausrüstung', text: 'Stiefel umwickelt, Schnallen gefettet: Wachen bemerken dich später.', kosten: { felle: 1 }, tarnung: 0.85 },
  { id: 'spitzen', name: 'Geschärfte Spitzen', text: 'Pfeile treffen 10 % härter.', kosten: { steine: 1 }, pfeil: 1.1 },
  { id: 'klinge', name: 'Vergiftete Klinge', text: 'Nahkampf trifft 12 % härter.', kosten: { gift: 1 }, hieb: 1.12 },
  { id: 'proviant', name: 'Verbände und Proviant', text: '+20 Lebensenergie, und du erholst dich außerhalb von Kämpfen weiter.', kosten: { kraeuter: 1, brot: 1 }, leben: 20, regen: 0.5 },
]
export const vorbereitungVon = (id) => VORBEREITUNGEN.find((v) => v.id === id)
