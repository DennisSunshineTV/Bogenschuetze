// Kapitel 4: Texte, Orte, Aufgaben, Gegner und Fundsachen. Norden ist -z, Maße in Metern.
// Die Felder sind in kapitel1.js bis kapitel3.js erklärt. Zusätzlich hier:
// schalter: löst etwas in der Welt aus (Zugbrücke, Geheimtür). zaehlt 'besiegt': die Gegner in ids.
// Gegner mit erscheint tauchen erst auf, wenn dieser Punkt erledigt ist.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel4.js'

const quests = plane(QUESTS)
export { QUESTS }

import { BEFEHLSHABER } from './kapitel2.js'
import { BERGPFAD, BURG_Y, GANGPROFIL } from './klamm.js'

export { BERGPFAD, BURG_Y }

const O = Math.PI / 2

export const KAPITEL = {
  nummer: 4,
  titel: 'Die Festung Eisenklamm',
  einleitung: 'Lorian muss eine schwer bewachte Festung infiltrieren. Das Tor ist verschlossen, die Zugbrücke hochgezogen. Es muss einen anderen Weg hinein geben.',
  ende: 'Die Dokumente enthüllen eine Verschwörung innerhalb des Königreichs.',
  sicht: 0.85, // Regen und Dämmerung
}

export const START = { x: 0, z: 138, blick: 0 }

/** Ein Punkt auf dem Bergpfad: Abschnitt i, Anteil f. */
const amPfad = (i, f = 0) => {
  const [a, b] = [BERGPFAD[i], BERGPFAD[i + 1] ?? BERGPFAD[i]]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
}
const [P1, P2, P3] = [amPfad(3), amPfad(6), amPfad(9)]

export const ORTE = [
  { id: 'tal', name: 'Klammtal', x: 0, z: 110, r: 18, flach: false },
  { id: 'vorposten', name: 'Vorposten', x: 4, z: 14, r: 12, flach: false },
  { id: 'vorplatz', name: 'Vorplatz von Eisenklamm', x: 0, z: -6, r: 10, flach: false },
  { id: 'pfad', name: 'Schmaler Bergpfad', x: amPfad(2, 0.4)[0], z: amPfad(2, 0.4)[1], r: 5, flach: false },
  { id: 'mine', name: 'Verlassene Mine', x: -90, z: -22, r: 13, flach: false },
  { id: 'festung', name: 'Eisenklamm', x: 0, z: -78, r: 44, flach: false, gross: true },
  { id: 'kerker', name: 'Kerker', x: -30, z: -88, r: 4, flach: false },
  { id: 'kaserne', name: 'Soldatenunterkünfte', x: -28, z: -56, r: 4, flach: false },
  { id: 'waffenlager', name: 'Waffenlager', x: 28, z: -56, r: 4, flach: false },
  { id: 'bergfried', name: 'Bergfried', x: 0, z: -104, r: 5, flach: false },
  { id: 'stollen', name: 'Alter Stollen', x: 31, z: 74, r: 7, flach: false, geheim: true },
  { id: 'sattel', name: 'Westsattel', x: -64, z: -58, r: 9, flach: false, geheim: true },
  ...quests.ORTE,
]

/** Der alte Grubengang von der Mine bis unter den Kerker. */
export const GANG = { punkte: GANGPROFIL.map(([x, z]) => [x, z]), tiefe: 3.7, breite: 4.2 }

export const WEGE = [
  [[0, 150], [1, 120], [-3, 90], [5, 60], [6, 30], [3, 10], [0, -9]],
  BERGPFAD.map(([x, z]) => [x, z]),
  [[0, -38], [0, -60], [-20, -60], [-26, -56]],
  [[0, -60], [22, -60], [28, -56]],
  [[0, -60], [0, -97]],
  [[-12, -72], [-26, -84]],
]

export const AUFGABEN = [
  { id: 'erkunden', text: 'Kundschafte die Festung aus', ziel: 3 },
  { id: 'zugang', text: 'Finde einen geheimen Zugang', ziel: 1 },
  { id: 'wachen', text: 'Umgehe oder bekämpfe die Wachen bis zum Bergfried', ziel: 1, zaehlt: 'ort', ort: 'bergfried', nach: 'geheimtuer' },
  { id: 'dokumente', text: 'Stiehl die Dokumente', ziel: 1, nach: 'geheimtuer' },
  { id: 'hauptmann', text: 'Besiege den Hauptmann der Festung', ziel: 1, zaehlt: 'besiegt', ids: ['boss'], nach: 'doks' },
  // Nebenmissionen
  { id: 'gefangene', text: 'Befreie die Gefangenen im Kerker', ziel: 3, nach: 'geheimtuer', freiwillig: true },
  { id: 'waffen', text: 'Finde die seltenen Waffen', ziel: 3, nach: 'g1', freiwillig: true },
  { id: 'zugbruecke', text: 'Lass die Zugbrücke herab', ziel: 1, nach: 'geheimtuer', freiwillig: true },
  { id: 'verstecke', text: 'Finde versteckte Truhen', ziel: 4, freiwillig: true },
]

const fundort = (art, aktion, gibt, orte) => orte.map(([x, z], i) => ({ id: `${art}${i}`, x, z, aktion, sammel: art, gibt }))

export const PUNKTE = [
  // ---------- Auskundschaften ----------
  {
    id: 'ausblick1', x: P1[0], z: P1[1], aufgabe: 'erkunden', markiert: true, aktion: 'Umschauen', wer: 'Felsnase',
    text: [
      'Eisenklamm. Schwarzer Stein auf schwarzem Fels, und dahinter nur noch Berge.',
      'Die Straße führt durch einen Vorposten hinauf zum Tor. Die Zugbrücke ist hochgezogen. Wer dort hinaufgeht, wird gesehen, lange bevor er ankommt.',
      'Dieser Pfad klettert weiter an der Wand entlang. Von oben sehe ich mehr.',
    ],
    zeigt: ['ausblick2'],
  },
  {
    id: 'ausblick2', x: P2[0], z: P2[1], aufgabe: 'erkunden', aktion: 'Umschauen', wer: 'Über dem Vorplatz',
    text: [
      'Gepanzerte Ritter am Vorplatz, Bogenschützen auf allen vier Ecktürmen. Die Schlucht davor ist so tief, dass ich ihren Grund nicht sehe.',
      'Die Zugbrücke lässt sich nur von innen herablassen. Neben dem Tor steht eine Winde.',
    ],
    zeigt: ['ausblick3'],
  },
  {
    id: 'ausblick3', x: P3[0], z: P3[1], aufgabe: 'erkunden', aktion: 'Umschauen', wer: 'Über der Schlucht',
    text: [
      'Im Westen hängt die Festung über einen Sattel mit dem Berg zusammen. Die Mauer dort hat kein Tor.',
      'Aber da drüben, am Ende des Pfads: ein Förderturm und eingestürzte Hütten. Eine alte Mine. Die Bergleute haben diesen Fels gekannt wie niemand sonst.',
    ],
    zeigt: ['grubenplan'],
  },
  {
    id: 'grubenplan', x: -84.6, z: -12.6, aktion: 'Grubenkarte ansehen', wer: 'Verlassene Mine',
    text: [
      'Eine Grubenkarte, an die Wand genagelt. Der Hauptstollen läuft nach Osten, unter dem Sattel hindurch.',
      'Er endet unter dem Burgfelsen. Daneben ein Vermerk: „Zugang zum Kerker zugemauert, auf Befehl des Burghauptmanns.“',
      'Zugemauert heißt nicht verschwunden. Und die Fackeln im Stollen brennen noch.',
    ],
    zeigt: ['geheimtuer'], gibt: { pfeile: 6 },
  },
  {
    id: 'geheimtuer', x: -38.4, z: -85.5, aufgabe: 'zugang', radius: 2.8, aktion: 'Steinplatte aufstemmen', wer: 'Unter dem Kerker', schalter: 'platte',
    text: ['Die Mauer ist nur eine Steinplatte, in Mörtel gesetzt. Sie gibt nach.', 'Dahinter riecht es nach Stroh und Eisen. Der Kerker von Eisenklamm.'],
    zeigt: ['g1', 'doks', 'winde'],
  },

  // ---------- Kerker ----------
  {
    id: 'g1', x: -34.8, z: -88.8, personZ: -91.4, person: 'alter', blick: Math.PI, aufgabe: 'gefangene', aktion: 'Zelle öffnen', wer: 'Gefangener Schreiber',
    text: [
      'Du kommst durch den Boden? Dann bist du entweder ein Geist oder verrückt.',
      `Die Truhe, die sie aus dem Süden gebracht haben, steht im Bergfried. Hinten, in der Schreibstube des Burghauptmanns. ${BEFEHLSHABER} hat ihm befohlen, sie mit seinem Leben zu bewachen.`,
      'Der Hauptmann schläft nicht. Er wartet. Wer die Truhe anrührt, hat ihn am Hals.',
      'Und wenn du kämpfen willst: Im Waffenlager auf der Ostseite liegen Bögen, wie du sie noch nie gesehen hast.',
    ],
    zeigt: ['w1', 'w2', 'w3'],
  },
  {
    id: 'g2', x: -31.4, z: -88.8, personZ: -91.4, person: 'knecht', blick: Math.PI, aufgabe: 'gefangene', aktion: 'Zelle öffnen', wer: 'Gefangener Bergmann',
    text: ['Sie haben uns zum Graben geholt, und dann hierbehalten. Den Stollen haben wir gebaut.', 'Geh durch den Gang zurück, wenn es brennt. Den kennen nur noch wir.'], gibt: { kraeuter: 1 },
  },
  {
    id: 'g3', x: -28, z: -88.8, personZ: -91.4, person: 'magd', blick: Math.PI, aufgabe: 'gefangene', aktion: 'Zelle öffnen', wer: 'Gefangene Botin',
    text: ['Ich sollte einen Brief nach Valenfurt bringen. Sie haben mich abgefangen, bevor ich die Berge verlassen konnte.', 'Was in dem Brief stand, weiß ich nicht. Nur das Siegel: ein Turm mit drei Kronen.'], gibt: { kraeuter: 1 },
  },

  // ---------- Festung ----------
  { id: 'winde', x: 3.6, z: -39.6, aufgabe: 'zugbruecke', aktion: 'Zugbrücke herablassen', schalter: 'zugbruecke', frevel: true },
  {
    id: 'doks', x: 6.6, z: -109.6, aufgabe: 'dokumente', truhe: true, blick: 0, radius: 2.4, aktion: 'Eisenbeschlagene Truhe aufbrechen', wer: 'Die Dokumente',
    text: [
      `Befehle mit dem Siegel von ${BEFEHLSHABER}. Listen von Dörfern, Gefangenen, Wagen.`,
      'Und darunter Briefe an ihn, auf feinem Papier. Das Siegel kenne ich: ein Turm mit drei Kronen. Das Zeichen des Königlichen Rats von Avaron.',
      '„Malrec handelt, wie besprochen. Der König wird erst davon erfahren, wenn es zu spät ist.“',
      'Malrec ist nicht allein. Seine Befehle kommen aus dem Herzen des Königreichs.',
      'Schritte. Schwere Schritte, und sie kommen schnell.',
    ],
    unentdeckt: { pfeile: 10, kraeuter: 2 },
  },
  { id: 'w1', x: 30.7, z: -52.8, aufgabe: 'waffen', truhe: true, blick: -O, aktion: 'Waffentruhe öffnen', gibt: { ausruestung: 'kompositbogen', pfeile: 10 } },
  { id: 'w2', x: 30.7, z: -59.6, aufgabe: 'waffen', truhe: true, blick: -O, aktion: 'Waffentruhe öffnen', gibt: { ausruestung: 'bodkin', pfeile: 15 } },
  { id: 'w3', x: -30.7, z: -60.6, aufgabe: 'waffen', truhe: true, blick: O, aktion: 'Truhe des Waffenmeisters öffnen', gibt: { ausruestung: 'gardeschwert', muenzen: 30 } },

  // ---------- Versteckte Truhen ----------
  { id: 'v1', x: 33, z: 74.5, aufgabe: 'verstecke', truhe: true, blick: -O, gibt: { muenzen: 30, pfeile: 12, kraeuter: 1 }, aktion: 'Truhe öffnen' },
  { id: 'v2', x: -71, z: -73, aufgabe: 'verstecke', truhe: true, blick: 0.6, gibt: { muenzen: 20, kraeuter: 2 }, aktion: 'Truhe öffnen' },
  { id: 'v3', x: -12, z: 142, aufgabe: 'verstecke', truhe: true, blick: 0.4, gibt: { pfeile: 10, steine: 2, holz: 2 }, aktion: 'Truhe öffnen' },
  { id: 'v4', x: 36, z: -110, aufgabe: 'verstecke', truhe: true, blick: -2.4, gibt: { muenzen: 40, kraeuter: 2, pfeile: 10 }, aktion: 'Truhe öffnen' },

  { id: 'werk1', x: -88, z: -24, werkbank: true },
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[10, 128], [-10, 96], [14, 64], amPfad(3, 0.5), [-96, -20]]),
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[-8, 118], [12, 92], [-4, 46], [-92, -12], [-84, -30]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[4, 104], [-10, 70], amPfad(4, 0.6), [-94, -32], [-66, -52]]),
  ...quests.PUNKTE,
]

/** Ecktürme der Festung mit Blickrichtung ihrer Schützen: vorn zum Damm, hinten in den Hof. */
export const TUERME = [[-43, -38, -2.1], [43, -38, 2.1], [-43, -117, -2.4], [43, -117, 2.4]]

// fest: steht auf einem Turm. lager: schlägt in der Festung Alarm.
const burg = (id, art, weg, blick, mehr = {}) => ({ id, art, weg, blick, lager: true, ...mehr })

export const SOLDATEN = [
  // Vorposten an der Straße
  { id: 'v1', art: 'schwert', weg: [[-6, 20], [10, 22], [8, 6]] },
  { id: 'v2', art: 'wache', weg: [[1, 9]], blick: Math.PI },
  { id: 'v3', art: 'bogen', weg: [[12, 12]], blick: 2.6, fest: true },
  { id: 'v4', art: 'schwert', weg: [[-2, 16]], blick: 2.8, schlaf: { sitzt: true } },
  // Vorplatz
  { id: 'p1', art: 'wache', weg: [[-3, -9.5]], blick: Math.PI },
  { id: 'p2', art: 'wache', weg: [[3, -9.5]], blick: Math.PI },
  { id: 'p3', art: 'ritter', weg: [[-14, -5], [14, -5]] },
  // Festung: Ecktürme, Tor, Hof
  ...TUERME.map(([x, z, blick], i) => burg(`t${i + 1}`, 'bogen', [[x, z]], blick, { fest: true })),
  burg('g1', 'wache', [[-2.6, -41]], Math.PI),
  burg('g2', 'wache', [[2.6, -41]], Math.PI),
  burg('h1', 'schwert', [[-14, -48], [14, -48], [14, -68], [-14, -68]]),
  burg('h6', 'schwert', [[-14, -50]], 0, { folgt: 'h1' }),
  burg('h7', 'wache', [[-15, -51]], 0, { folgt: 'h1', reihe: 2 }),
  burg('h2', 'ritter', [[-16, -76], [-16, -92], [16, -92], [16, -76]]),
  burg('h3', 'schwert', [[-18, -62], [-34, -72], [-18, -76]]),
  burg('h4', 'bogen', [[18, -80], [32, -90], [20, -96]]),
  burg('h5', 'spaeher', [[36, -70], [36, -100], [30, -84]]),
  // Gebäude
  burg('s1', 'schwert', [[-28, -52]], -O, { schlaf: { x: -31, z: -54.4, blick: 0, hoch: 0.52, darf: true } }),
  burg('s2', 'soeldner', [[-30, -60], [-26, -60]]),
  burg('r1', 'ritter', [[27, -53], [27, -59]]),
  burg('kw', 'wache', [[-33, -86.8], [-26.5, -86.8]]),
  burg('k1', 'ritter', [[-3, -95.2]], Math.PI),
  burg('k2', 'ritter', [[3, -95.2]], Math.PI),
  burg('k3', 'ritter', [[-6, -102], [6, -102]]),
  // Der Hauptmann stellt Lorian, sobald die Truhe offen ist.
  burg('boss', 'burghauptmann', [[0, -99.5]], 0, { erscheint: 'doks' }),
  burg('k4', 'ritter', [[-3, -97.5]], 0, { erscheint: 'doks' }),
]

export const TIERE = [
  { id: 'h1', art: 'hirsch', x: -6, z: 124 },
  { id: 'h2', art: 'hirsch', x: 10, z: 100 },
  { id: 'e1', art: 'eber', x: 12, z: 78 },
  { id: 'wo1', art: 'wolf', x: -80, z: -30 },
  { id: 'wo2', art: 'wolf', x: -94, z: -14 },
  { id: 'wo3', art: 'wolf', x: -98, z: -34 },
  { id: 'wo4', art: 'wolf', x: -68, z: -78 },
  { id: 'ba1', art: 'baer', x: 28, z: 72 },
]
