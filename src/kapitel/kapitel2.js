// Kapitel 2: Texte, Orte, Aufgaben, Gegner und Fundsachen. Norden ist -z, Maße in Metern.
// Die Felder von AUFGABEN und PUNKTE sind in kapitel1.js erklärt. Zusätzlich hier:
// sammel: 'kraut' | 'holz' | 'stein'. werkbank: Handwerk am Lagerfeuer.
// ruhig: geht nur, solange niemand kämpft. zuletzt: erst, wenn alle anderen Aufgaben erfüllt sind.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel2.js'

const quests = plane(QUESTS)
export { QUESTS }

const O = Math.PI / 2

/** Der Name, den der Gefangene am Kapitelende verrät. */
export const BEFEHLSHABER = 'Varek Dorn'

export const KAPITEL = {
  nummer: 2,
  titel: 'Spuren im Dunkelwald',
  einleitung: 'Lorian folgt den Spuren der Soldaten durch einen gefährlichen Wald.',
  ende: `Ein Gefangener verrät den Namen eines wichtigen Befehlshabers: ${BEFEHLSHABER}.`,
  sicht: 0.82, // Nachts sehen Wachen schlechter
}

export const START = { x: 0, z: 130, blick: 0 }

// flach: false lässt das Gelände, wie es ist. y legt die Höhe fest.
export const ORTE = [
  { id: 'waldrand', name: 'Dunkelwald', x: 0, z: 126, r: 11 },
  { id: 'rast', name: 'Verlassener Rastplatz', x: -66, z: 58, r: 11 },
  { id: 'jagd', name: 'Jagdgrund', x: -100, z: 14, r: 21 },
  { id: 'bruecke', name: 'Alte Steinbrücke', x: -48, z: -14, r: 8, flach: false },
  { id: 'wachturm', name: 'Verlassener Wachturm', x: 24, z: -34, r: 9 },
  { id: 'turm2', name: 'Verfallener Grenzturm', x: -116, z: -34, r: 9, geheim: true },
  { id: 'posten', name: 'Banditenposten', x: 80, z: -10, r: 16 },
  { id: 'lager', name: 'Gefangenenlager', x: 20, z: -96, r: 31 },
  { id: 'wasserfall', name: 'Schleierfall', x: -97, z: -84, r: 19, y: 1.9 },
  { id: 'baer', name: 'Bärenhöhle', x: 116, z: -56, r: 14, geheim: true },
  { id: 'schrein', name: 'Vergessener Schrein', x: 92, z: 90, r: 9, geheim: true },
  { id: 'gang', name: 'Schmugglergang', x: -50, z: -72, r: 4, flach: false, geheim: true },
  ...quests.ORTE,
]

// x, z, Breite. Fließt vom Schleierfall nach Südosten.
export const FLUSS = {
  punkte: [[-92, -78, 12], [-78, -62, 8], [-64, -38, 5], [-48, -14, 5], [-12, 6, 5.5], [30, 14, 6], [76, 20, 5], [112, 40, 6], [146, 58, 7], [172, 70, 7]],
  von: 1,
  bis: -2.6,
}

export const GANG = { punkte: [[-50, -72], [-37, -82], [-20, -87], [-6, -88.5], [4, -88]], tiefe: 3.7, breite: 4.2 }

export const WEGE = [
  [[0, 150], [2, 118], [22, 88], [52, 62], [72, 40], [76, 20], [80, -10], [70, -44], [46, -64], [20, -62], [20, -84]],
  [[2, 118], [-32, 92], [-64, 60], [-62, 24], [-54, -5], [-48, -14], [-42, -21], [-22, -36], [22, -31], [46, -40], [64, -52]],
  [[-64, 58], [-84, 36], [-100, 14], [-112, -28]],
  [[-42, -21], [-56, -52], [-78, -78]],
  [[80, -10], [100, -34], [106, -56]],
  [[52, 62], [74, 74], [92, 90]],
]

export const AUFGABEN = [
  { id: 'spuren', text: 'Verfolge die Spuren', ziel: 6 },
  { id: 'jagd', text: 'Jage Hirsche oder Wildschweine', ziel: 3, zaehlt: 'wild' },
  { id: 'posten', text: 'Entdecke den Banditenposten', ziel: 1, zaehlt: 'ort', ort: 'posten' },
  { id: 'lager', text: 'Gelange unbemerkt zum Kommandozelt im Lager', ziel: 1, nach: 'sp6' },
  { id: 'gefangene', text: 'Befreie die Gefangenen', ziel: 4, nach: 'sp6' },
  { id: 'truhen', text: 'Finde versteckte Schatztruhen', ziel: 6, freiwillig: true },
]

/** Die Fährte: Abschnitt i führt zum Hinweis ids[i]. */
export const SPUR = {
  ids: ['sp1', 'sp2', 'sp3', 'sp4', 'sp5', 'sp6'],
  wege: [
    [[0, 127], [2, 119], [4, 111]],
    [[4, 110], [-8, 104], [-20, 95], [-31, 90.5]],
    [[-32, 90], [-44, 81], [-51, 69], [-62.8, 61]],
    [[-62, 60], [-66, 44], [-59, 22], [-57, 5], [-54.5, -4]],
    [[-54, -5], [-48, -14], [-41, -22], [-32, -31], [-23, -36]],
    [[-22, -37], [-8, -43], [8, -39], [20, -31]],
  ],
}

const fundort = (art, aktion, gibt, orte) => orte.map(([x, z], i) => ({ id: `${art}${i}`, x, z, aktion, sammel: art, gibt }))

export const PUNKTE = [
  // Elara, die Heilerin, sitzt am Feuer, als hätte sie Lorian erwartet.
  {
    id: 'elara', x: -69.5, z: 59.5, person: 'elara', wach: true, blick: 2.4, aktion: 'Mit der Frau am Feuer sprechen', wer: 'Elara', heilt: 'Von Elara versorgen lassen',
    text: [
      'Setz dich ans Feuer, Lorian. Nein, ich kenne dich nicht. Ich kannte deinen Vater.',
      'Halvard stand genauso da wie du: das Gewicht auf dem hinteren Fuß, als könnte jeden Moment etwas aus dem Wald kommen.',
      'Ich bin Elara. Ich heile, was sich heilen lässt. Für alles andere komme ich zu spät, mein ganzes Leben schon.',
      'Zeig mir deine Wunden. Und komm wieder, wenn du neue hast. Du wirst neue haben.',
    ],
    gibt: { kraeuter: 2 },
  },
  // Fährte
  {
    id: 'sp1', x: 4, z: 110, aufgabe: 'spuren', aktion: 'Spuren untersuchen', wer: 'Wagenspuren',
    text: [
      'Schwere Wagen, tief eingesunken. Daneben Stiefel, beschlagen wie die in Schattenhain.',
      'Die Wagen blieben auf der Straße. Zwei Männer sind hier in den Wald abgebogen. Ihnen folge ich.',
      'Geduckt erkenne ich ihre Abdrücke weiter voraus.',
    ],
  },
  {
    id: 'sp2', x: -32, z: 90, aufgabe: 'spuren', aktion: 'Stofffetzen untersuchen', wer: 'Stofffetzen',
    text: ['Grobes Leinen, an einem Dorn hängen geblieben. So etwas weben sie in Schattenhain.', 'Sie haben also nicht nur Wagen. Einige mussten laufen.'],
  },
  {
    id: 'sp3', x: -63.5, z: 60.5, aufgabe: 'spuren', aktion: 'Rastplatz untersuchen', wer: 'Rastplatz',
    text: [
      'Die Glut ist noch warm. Sie können nicht weit sein.',
      'Abgenagte Knochen, aber nur für wenige. Die Gefangenen haben nichts bekommen. Ich sollte unterwegs jagen.',
      'Am Feuer kann ich Pfeile schnitzen, wenn ich Holz und Feuerstein finde.',
    ],
    gibt: { holz: 1, steine: 1 },
  },
  {
    id: 'sp4', x: -54.5, z: -4.5, aufgabe: 'spuren', aktion: 'Brückenpfeiler untersuchen', wer: 'Alte Steinbrücke',
    text: ['Ein Zeichen, frisch in den Stein geritzt: ein Dolch über einem Ring. Banditen.', 'Malrecs Soldaten und Banditen auf demselben Weg. Das ist kein Zufall.'],
  },
  {
    id: 'sp5', x: -22, z: -36, aufgabe: 'spuren', aktion: 'Zerbrochene Fessel untersuchen', wer: 'Zerbrochene Fessel',
    text: ['Jemand hat sich losgerissen. Die Schleifspuren zeigen, dass er nicht weit kam.', 'Dort drüben steht ein alter Wachturm. Von oben sehe ich mehr als hier unten.'],
  },
  {
    id: 'sp6', x: 24, z: -34, aufgabe: 'spuren', aktion: 'Umschau halten', wer: 'Auf dem Wachturm',
    text: [
      'Im Osten Rauch, diesseits des Flusses: ein Banditenposten an der Straße.',
      'Und im Norden Fackeln hinter einer Palisade. Dort stehen die Gitterwagen. Das ist ihr Lager.',
      'Das Haupttor ist bewacht. Es muss einen anderen Weg hinein geben. Auf dem Posten weiß man sicher mehr.',
    ],
    zeigt: ['befehl', 'plan'],
  },
  // Banditenposten
  {
    id: 'befehl', x: 84.5, z: -5, aktion: 'Wachbuch lesen', wer: 'Wachbuch der Banditen',
    text: [
      '„Ware für das Lager nur noch durch den alten Schmugglergang. Eingang im Westen, hinter Fels und Farn. Das Tor gehört den Soldaten.“',
      '„Hinten in der Palisade fehlen ein paar Pfähle. Wer das meldet, darf sie selbst ersetzen.“',
      'Zwei Wege hinein, und keiner führt durchs Tor.',
    ],
    zeigt: ['gang'], gibt: { pfeile: 8 },
  },
  {
    id: 'gang', x: -50, z: -72, aktion: 'Eingang untersuchen', wer: 'Schmugglergang',
    text: ['Ein Gang, in den Fels getrieben und mit Balken gestützt. Aus der Tiefe flackert Licht.', 'Er führt nach Osten, unter der Palisade hindurch.'],
  },
  // Lager
  {
    id: 'plan', x: 12, z: -116.5, aufgabe: 'lager', radius: 2.8, aktion: 'Lagerplan ansehen', ruhig: true, wer: 'Kommandozelt',
    text: [
      'Eine Liste. Namen aus Schattenhain, und daneben Zahlen.',
      'Vier Käfige sind eingezeichnet: drei im Osten des Lagers, einer gleich neben diesem Zelt.',
      'Unterschrieben hat der Befehlshaber nur mit einem Siegel, ohne Namen.',
    ],
    zeigt: ['gef1', 'gef2', 'gef3', 'zeuge'], gibt: { kraeuter: 1 }, unentdeckt: { pfeile: 15, kraeuter: 1 },
  },
  {
    id: 'gef1', x: 42, z: -87.2, personZ: -90, person: 'mueller', blick: -O, aufgabe: 'gefangene', aktion: 'Käfig öffnen', wer: 'Müller',
    text: ['Lorian! Mein Junge, hast du meinen Jungen gesehen?', 'Er lebt? Dann schaffe ich den Weg zurück auch auf allen vieren.'],
  },
  {
    id: 'gef2', x: 43, z: -96.2, personZ: -99, person: 'heilerin', blick: -O, aufgabe: 'gefangene', aktion: 'Käfig öffnen', wer: 'Heilerin',
    text: ['Leise. Die Wachen gehen hier alle paar Atemzüge vorbei.', 'Nimm meine Kräuter. Ich finde im Wald neue.'], gibt: { kraeuter: 2 },
  },
  {
    id: 'gef3', x: 38, z: -105.2, personZ: -108, person: 'baeuerin', blick: -O, aufgabe: 'gefangene', aktion: 'Käfig öffnen', wer: 'Marktfrau',
    text: ['Gestern Nacht haben sie einen Wagen weitergeschickt. Niemand sagt, wohin.', 'Frag den Alten neben dem Kommandozelt. Er hat ihre Briefe schreiben müssen. Aber er ist schwach vor Hunger.'], zeigt: ['zeuge'],
  },
  {
    id: 'zeuge', x: 25, z: -115.2, personZ: -118, person: 'alter', blick: O, aufgabe: 'gefangene', zuletzt: true, aktion: 'Käfig öffnen', gesperrt: 'Mit dem Alten sprechen', wer: 'Alter Schreiber',
    text: [
      'Fleisch … Ich hatte vergessen, wie das schmeckt. Danke.',
      'Ich habe ihre Befehle geschrieben. Jeden. Auch den für Schattenhain.',
      'Der dahintersteht, kommt nie selbst. Aber einmal musste ich den Namen ausschreiben, unter dem Siegel.',
      `${BEFEHLSHABER}. Kommandant in Malrecs Diensten. Merk dir den Namen.`,
    ],
  },
  // Versteckte Schatztruhen
  { id: 'tr1', x: -103.5, z: -91, aufgabe: 'truhen', aktion: 'Truhe öffnen', truhe: true, blick: 0.72, gibt: { pfeile: 12, kraeuter: 2, steine: 2 } },
  { id: 'tr2', x: -116.9, z: -34.8, aufgabe: 'truhen', aktion: 'Truhe öffnen', truhe: true, blick: 0.8, gibt: { pfeile: 12, steine: 3 } },
  { id: 'tr3', x: 120, z: -58.5, aufgabe: 'truhen', aktion: 'Truhe öffnen', truhe: true, blick: -O, gibt: { pfeile: 15, kraeuter: 2, felle: 1 } },
  { id: 'tr4', x: 94.5, z: 93.5, aufgabe: 'truhen', aktion: 'Truhe öffnen', truhe: true, blick: 3.8, gibt: { pfeile: 10, kraeuter: 1, steine: 2 } },
  { id: 'tr5', x: 91.5, z: -4, aufgabe: 'truhen', aktion: 'Truhe öffnen', truhe: true, blick: -O, gibt: { pfeile: 10, holz: 3, steine: 3 } },
  { id: 'tr6', x: 22, z: 27, aufgabe: 'truhen', aktion: 'Truhe öffnen', truhe: true, blick: 0.3, gibt: { pfeile: 8, kraeuter: 1, felle: 1 } },
  // Handwerk
  { id: 'werk1', x: -67, z: 57, werkbank: true },
  { id: 'werk2', x: 28.5, z: -28, werkbank: true },
  // Ressourcen
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[-14, 112], [-52, 84], [-88, 46], [-30, 12], [52, -24], [-70, -50], [104, 12], [66, 84]]),
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[14, 104], [-44, 72], [-72, 66], [-80, 24], [-36, -8], [2, -48], [40, -46], [34, 74], [96, -22], [-66, -66]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[-24, 78], [-74, 50], [-104, -8], [-58, -24], [-84, -64], [12, -20], [60, 32], [104, -44], [84, 62]]),
  ...quests.PUNKTE,
]

// weg, blick: wie in Kapitel 1. fest: steht auf einem Turm. lager: schlägt im Lager Alarm.
export const SOLDATEN = [
  // Streifen im Wald
  { id: 'b1', art: 'bandit', weg: [[-40, 84], [-58, 70], [-46, 92]], blick: -2.6, lauert: true },
  { id: 'b2', art: 'banditbogen', weg: [[-40, -24], [-30, -34], [-52, -28]] },
  { id: 'b3', art: 'bandit', weg: [[-36, -27], [-18, -40], [2, -38]] },
  // Sie halten einen Reisenden fest.
  { id: 'b4', art: 'bandit', weg: [[38.6, 76.2]], blick: 1 },
  { id: 'b5', art: 'banditbogen', weg: [[34.4, 73.6]], blick: -2.1 },
  { id: 'b7', art: 'bandit', weg: [[36.6, 77.6]], blick: 0.2 },
  { id: 'b6', art: 'bandit', weg: [[-76, -74], [-62, -56], [-70, -66]] },
  // Banditenposten
  { id: 'p1', art: 'bandit', weg: [[78, 6], [82, 4]] },
  { id: 'p2', art: 'bandit', weg: [[76, -14], [88, -12], [84, 0], [74, 0]] },
  { id: 'p3', art: 'bandit', weg: [[82.2, -8.4]], blick: 2.3 },
  { id: 'p4', art: 'banditbogen', weg: [[70, -18]], blick: 0.6 },
  { id: 'p5', art: 'banditbogen', weg: [[90, -16]], blick: 2.8, fest: true },
  { id: 'p6', art: 'bandit', weg: [[78.4, -12.4]], blick: -1.2, schlaf: { sitzt: true, darf: true } },
  // Gefangenenlager: Tor, Türme, Streifen, Posten
  { id: 'w1', art: 'wache', weg: [[15.6, -65.6]], blick: O * 2, lager: true },
  { id: 'w2', art: 'wache', weg: [[24.4, -65.6]], blick: O * 2, lager: true },
  { id: 'w3', art: 'bogen', weg: [[34, -78]], blick: 2.6, fest: true, lager: true },
  { id: 'w4', art: 'bogen', weg: [[1, -107]], blick: 1, fest: true, lager: true },
  { id: 'w5', art: 'schwert', weg: [[12, -78], [28, -82], [30, -98], [12, -100]], lager: true },
  { id: 'w6', art: 'soeldner', weg: [[36, -88], [35, -111], [33, -99]], lager: true },
  { id: 'w7', art: 'wache', weg: [[16.4, -108.4]], blick: O * 2, lager: true },
  { id: 'w8', art: 'schwert', weg: [[20.6, -89]], blick: 0.2, lager: true, schlaf: { darf: true } },
  { id: 'w9', art: 'bandit', weg: [[17.6, -92]], blick: -1.4, lager: true },
  { id: 'w10', art: 'schwert', weg: [[6, -84], [8, -97], [8, -106]], lager: true },
  { id: 'w11', art: 'hauptmann', weg: [[22, -104], [30, -110], [20, -100]], lager: true },
  { id: 'w12', art: 'spaeher', weg: [[30, -60], [48, -62], [10, -59]], lager: true },
]

export const TIERE = [
  { id: 'h1', art: 'hirsch', x: -98, z: 20 },
  { id: 'h2', art: 'hirsch', x: -108, z: 8 },
  { id: 'h3', art: 'hirsch', x: -92, z: 4 },
  { id: 'h4', art: 'hirsch', x: 30, z: 106 },
  { id: 'h5', art: 'hirsch', x: 40, z: -14 },
  { id: 'e1', art: 'eber', x: -84, z: 40 },
  { id: 'e2', art: 'eber', x: -90, z: 46 },
  { id: 'e3', art: 'eber', x: 4, z: 62 },
  { id: 'e4', art: 'eber', x: 104, z: 66 },
  { id: 'wo1', art: 'wolf', x: -26, z: 46 },
  { id: 'wo2', art: 'wolf', x: -20, z: 41 },
  { id: 'wo3', art: 'wolf', x: -92, z: -44 },
  { id: 'wo4', art: 'wolf', x: -98, z: -50 },
  { id: 'wo5', art: 'wolf', x: 60, z: -84 },
  { id: 'wo6', art: 'wolf', x: 66, z: -90 },
  { id: 'wo7', art: 'wolf', x: 112, z: 78 },
  { id: 'ba1', art: 'baer', x: 106, z: -54 },
]

/** Banditen halten auf der Straße einen Reisenden fest. */
export const EREIGNISSE = [
  { id: 'ueberfall_strasse', still: true, x: 36, z: 75, r: 24, lage: 'Hilf der Reisenden', text: 'Banditen überfallen eine Reisende!', gegner: ['b4', 'b5', 'b7'], fertig: 'Die Reisende ist in Sicherheit und teilt ihren Beutel mit dir', gibt: { muenzen: 20, kraeuter: 1 } },
]

export const BEWOHNER = [
  {
    id: 'reisender', art: 'muellerin', weg: [[36.6, 75.2]], blick: 2, wer: 'Reisende', bedroht: ['b4', 'b5', 'b7'],
    sagt: ['Nachts reisen, hat mein Mann gesagt. Da sieht dich keiner. Und dann sehen dich genau die.', 'Weiter im Osten haben sie einen Posten. Einer von denen schläft immer am Feuer.'],
  },
]
