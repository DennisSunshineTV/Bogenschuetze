// Kapitel 5: Texte, Orte, Aufgaben, Gegner und Fundsachen. Norden ist -z, Maße in Metern.
// Die Felder sind in kapitel1.js bis kapitel4.js erklärt. Zusätzlich hier:
// folge: { gruppe, nr, falsch } muss der Reihe nach benutzt werden. zaehlt 'orte': Anzahl besuchter Orte aus orte.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel5.js'

const quests = plane(QUESTS)
export { QUESTS }

import { BEFEHLSHABER } from './kapitel2.js'

const O = Math.PI / 2

export const KAPITEL = {
  nummer: 5,
  angeln: true,
  titel: 'Geheimnisse im Nebelmoor',
  einleitung: 'Die Briefe aus Eisenklamm nennen einen Namen: die Krähe. Wer sie ist, weiß niemand. Nur, dass sie sich im Nebelmoor versteckt, wo seit Jahren keiner mehr lebt.',
  ende: 'Lorian erfährt, dass Lord Malrec einen geheimen Gefängniskomplex betreibt.',
  sicht: 0.75, // Nebel
  figurenSicht: 110,
}

export const START = { x: 0, z: 136, blick: 0 }

/** Wasserspiegel des ganzen Moors. */
export const SPIEGEL = 0

/** Dorfmitte von Moorwinkel. Die Häuser blicken mit der Tür dorthin. */
export const MOORWINKEL = { x: -55, z: 72 }
// x, z, verfallen (0 bis 1), Licht in der Tür
export const PFAHLHAEUSER = [
  [-69, 61, 0.15, false], [-41, 83, 0.1, true], [-63, 87, 0.3, false], [-43, 60, 0.6, false], [-72, 76, 0.85, false],
  [86, 101, 0.2, true], [76, 92, 0.7, false],
  [-50, 91, 0.2, true], [-31, 71, 0.35, false], [-58, 53, 0.1, true], [-80, 66, 0.5, false], [-30, 86, 0.25, false],
]
const tuerZu = ([x, z], ziel) => Math.atan2(ziel.x - x, ziel.z - z)
export const HAUSDREHUNG = PFAHLHAEUSER.map((h, i) => tuerZu(h, i === 5 || i === 6 ? { x: 82, z: 97 } : MOORWINKEL) + (i % 2 ? 0.25 : -0.2))
/** Ein Punkt im Inneren eines Pfahlhauses: lokal lx, lz von der Mitte. */
const innen = (i, lx, lz) => {
  const [x, z] = PFAHLHAEUSER[i]
  const d = HAUSDREHUNG[i]
  return { x: x + lx * Math.cos(d) + lz * Math.sin(d), z: z - lx * Math.sin(d) + lz * Math.cos(d) }
}

/** Der Tempel der alten Götter und die drei Runensteine. */
export const TEMPEL = { x: 22, z: -86 }
export const RUNEN = [
  { id: 'r1', zeichen: 'mond', x: 40, z: -77, name: 'Mondstein' },
  { id: 'r2', zeichen: 'schlange', x: 3, z: -90, name: 'Schlangenstein' },
  { id: 'r3', zeichen: 'krone', x: 22, z: -106, name: 'Kronenstein' },
]
export const VERSTECK = { x: -58, z: -116 }

// Wasserbecken: x, z, Radius, Tiefe. Dazu das Echsenwasser, das das Moor von Ost nach West teilt.
export const TUEMPEL = [
  [-30, -60, 10, -0.8], [62, -58, 9, -0.8], [38, 68, 10, -0.8], [-95, 40, 9, -0.8], [112, 12, 17, -1.3], [44, -72, 6, -0.6],
  // Lachen zwischen den Hütten von Moorwinkel
  [-55, 73, 6.5, -0.35], [-46, 70, 3.5, -0.25], [-64, 70, 4, -0.3], [-37, 92, 3.5, -0.25],
]
export const ECHSENWASSER = { z: 15, halb: 9 }
export const FURT = [[1, 25.5], [-1.5, 20.2], [0, 14.5], [-1, 9], [1, 4]]

export const ORTE = [
  { id: 'rand', name: 'Rand des Nebelmoors', x: 0, z: 132, r: 10, y: 0.8 },
  { id: 'moorwinkel', name: 'Moorwinkel', x: MOORWINKEL.x, z: MOORWINKEL.z, r: 24, flach: false },
  { id: 'weidenhof', name: 'Weidenhof', x: 82, z: 97, r: 12, y: 0.8 },
  { id: 'furt', name: 'Totenfurt', x: 0, z: 14.5, r: 3, flach: false },
  { id: 'friedhof', name: 'Alter Friedhof', x: 55, z: -30, r: 17, y: 1.1 },
  { id: 'moorwacht', name: 'Ruinen der Moorwacht', x: -66, z: -32, r: 15, y: 0.9 },
  { id: 'tempel', name: 'Versunkener Tempel', x: TEMPEL.x, z: TEMPEL.z, r: 15, y: 2.4 },
  { id: 'versteck', name: 'Im Schilf', x: VERSTECK.x, z: VERSTECK.z, r: 8, y: 0.7, geheim: true },
  { id: 'tuempel', name: 'Schwarzer Tümpel', x: 112, z: 12, r: 12, flach: false, geheim: true },
  ...quests.ORTE,
]

// Bohlenwege und Pfade. Der letzte ist der verborgene Steg zum Versteck.
export const WEGE = [
  [[0, 150], [0, 118], [-18, 98], [-40, 84], [-55, 72]],
  [[-55, 72], [-40, 52], [-14, 36], [0, 28], ...FURT, [2, -2], [6, -20]],
  [[6, -20], [30, -24], [44, -28]],
  [[6, -20], [-30, -24], [-54, -30]],
  [[6, -20], [14, -50], [22, -72]],
  [[0, 118], [40, 112], [74, 100]],
  [[10, -94], [-12, -102], [-34, -112], [-46, -116.5], [-50.5, -116.8]],
]

export const AUFGABEN = [
  { id: 'erkunden', text: 'Erkunde das Nebelmoor', ziel: 4, zaehlt: 'orte', orte: ['moorwinkel', 'friedhof', 'moorwacht', 'tempel'] },
  { id: 'haeuser', text: 'Durchsuche die verlassenen Häuser', ziel: 4 },
  { id: 'ausweichen', text: 'Weiche den Kreaturen aus und erreiche die Totenfurt', ziel: 1, zaehlt: 'ort', ort: 'furt' },
  { id: 'hinweise', text: 'Finde versteckte Hinweise', ziel: 3 },
  { id: 'raetsel', text: 'Wecke die Runensteine in der richtigen Reihenfolge', ziel: 3, nach: 'grabschrift' },
  { id: 'informant', text: 'Finde den Informanten', ziel: 1, nach: 'tempelkarte' },
  // Nebenmissionen
  { id: 'schaetze', text: 'Finde alte Schatztruhen', ziel: 5, freiwillig: true },
]

const fundort = (art, aktion, gibt, orte) => orte.map(([x, z], i) => ({ id: `${art}${i}`, x, z, aktion, sammel: art, gibt }))
const falsch = 'Das Leuchten erlischt in allen Steinen. Die Reihenfolge war falsch.'

export const PUNKTE = [
  // ---------- Verlassene Häuser ----------
  {
    id: 'haus1', ...innen(9, 0.8, -0.9), aufgabe: 'haeuser', aktion: 'Haus durchsuchen', wer: 'Verlassenes Haus', markiert: true,
    text: ['Umgeworfene Stühle, ein Topf mit verschimmeltem Brei. Wer hier gewohnt hat, ist mitten im Essen gegangen.', 'Unter der Bettstatt ein Beutel mit Pfeilen. Den hat jemand vergessen, oder versteckt.'],
    gibt: { pfeile: 8 },
  },
  {
    id: 'haus2', ...innen(1, -1.2, -1), aufgabe: 'haeuser', aktion: 'Haus durchsuchen', wer: 'Haus des Dorfschulzen', markiert: true,
    text: ['Das größte Haus im Dorf. Die Truhen sind aufgebrochen, die Kissen aufgeschlitzt. Hier hat jemand etwas gesucht.', 'Auf dem Tisch liegt ein Buch, das sie übersehen haben.'],
    zeigt: ['tagebuch'],
  },
  {
    id: 'tagebuch', ...innen(1, 1, -1.2), aufgabe: 'hinweise', aktion: 'Tagebuch lesen', wer: 'Tagebuch des Dorfschulzen',
    text: [
      '„Die Soldaten waren wieder da. Sie fragen nach der Krähe. Sie sagen, sie sei eine Verräterin. Wir sagen, wir kennen keine Krähe.“',
      '„Wir kennen sie gut. Sie hat uns Kräuter gebracht, als das Fieber kam. Sie wohnt dort, wo die alten Götter schlafen, sagt man. Aber der Tempel ist verschlossen, seit Menschengedenken.“',
      '„Nur der alte Totengräber wusste, wie man die Steine weckt. Er hat es auf sein eigenes Grab schreiben lassen, der Narr.“',
      '„Morgen gehen wir. Über die Totenfurt, von Stein zu Stein, bevor die Echsen aufwachen. Gott schütze uns.“',
    ],
    zeigt: ['grabschrift'],
  },
  {
    id: 'haus3', ...innen(7, 0.6, -1), aufgabe: 'haeuser', aktion: 'Haus durchsuchen', wer: 'Haus der Heilerin',
    text: ['Getrocknete Kräuter hängen in Bündeln von der Decke. Die meisten sind zerfallen, ein paar sind noch gut.', 'An der Wand ein gemaltes Zeichen: eine schwarze Feder.'],
    gibt: { kraeuter: 2 },
  },
  {
    id: 'haus4', ...innen(5, 0, -1), aufgabe: 'haeuser', aktion: 'Haus durchsuchen', wer: 'Weidenhof',
    text: ['Ein Gehöft am Rand des Moors. Der Stall ist leer, das Vieh lange fort.', 'Im Herd liegt noch Asche, nicht älter als ein paar Tage. Hier war vor Kurzem jemand.', 'Neben dem Herd ein Säckchen Münzen, in ein Tuch mit einer schwarzen Feder gewickelt.'],
    gibt: { muenzen: 25 },
  },

  // ---------- Friedhof ----------
  {
    id: 'grabschrift', x: 49, z: -22.6, aufgabe: 'hinweise', blick: Math.PI, aktion: 'Inschrift lesen', wer: 'Grab des Totengräbers',
    text: [
      'Hier ruht Aldo Brack, Totengräber von Moorwinkel. Er hat sie alle unter die Erde gebracht, nur sich selbst nicht.',
      'Darunter, tiefer in den Stein gemeißelt:',
      '„Zuerst weckt den Mond, der über dem Wasser wacht. Dann die Schlange, die im Schilf schläft. Zuletzt die Krone, die keiner mehr trägt.“',
    ],
    zeigt: ['r1', 'r2', 'r3'],
  },
  {
    id: 'gruft', x: 62, z: -44.4, aufgabe: 'schaetze', truhe: true, blick: 0, aktion: 'Sarkophag öffnen', wer: 'Gruft',
    text: ['Die Gruft einer Familie, deren Namen keiner mehr kennt. Im Sarkophag nur Staub, und darunter eine Grabbeigabe.'],
    gibt: { muenzen: 40, pfeile: 10 },
  },

  // ---------- Runensteine und Tempel ----------
  ...RUNEN.map((r, i) => ({
    id: r.id, x: r.x + (i === 0 ? -1.8 : i === 1 ? 1.8 : 0), z: r.z + (i === 2 ? 1.8 : 0), aufgabe: 'raetsel', aktion: `${r.name} berühren`, wer: r.name,
    schalter: r.zeichen, folge: { gruppe: 'runen', nr: i + 1, falsch }, zeigt: i === 2 ? ['tempelkarte', 'tempelschatz'] : undefined,
    text: [['Unter Lorians Hand beginnt die Mondrune zu glühen, kalt und blau.', 'Die Schlange windet sich im Licht. Irgendwo unter der Erde knirscht Stein.', 'Die Krone flammt auf. Vom Tempel her rollt ein dumpfes Grollen über das Wasser.'][i]],
  })),
  {
    id: 'tempelkarte', x: TEMPEL.x, z: TEMPEL.z - 3.4, aufgabe: 'hinweise', aktion: 'Den Altar untersuchen', wer: 'Altar der alten Götter', nach: 'r3',
    text: [
      'Auf dem Altar liegt eine schwarze Feder, frisch, noch glänzend. Daneben brennt eine Kerze, nicht einmal halb herunter.',
      'In den Stein ist eine Karte geritzt: der Tempel, das Wasser im Westen und ein Steg, der im Schilf verschwindet. Am Ende ein Kreuz.',
      'Die Krähe war hier. Heute.',
    ],
    zeigt: ['kraehe'],
  },
  { id: 'tempelschatz', x: TEMPEL.x + 3, z: TEMPEL.z - 3.2, aufgabe: 'schaetze', truhe: true, blick: -O, nach: 'r3', aktion: 'Opfertruhe öffnen', gibt: { muenzen: 60, kraeuter: 2 } },

  // ---------- Die Krähe ----------
  {
    id: 'kraehe', x: VERSTECK.x + 2.6, z: VERSTECK.z, person: 'kraehe', wach: true, blick: -O, aufgabe: 'informant', nach: 'tempelkarte', radius: 2.6,
    aktion: 'Mit der Krähe sprechen', wer: 'Die Krähe',
    text: [
      'Bleib, wo du bist. Ich habe drei Pfeile auf dich gerichtet, seit du den Steg betreten hast.',
      'Lorian aus Schattenhain. Ich habe von dir gehört. Wer Eisenklamm überlebt, muss entweder sehr gut sein oder sehr dumm.',
      'Ich war Schreiberin am Hof. Ich habe Briefe kopiert, die ich nicht hätte lesen sollen. Seitdem nennen sie mich Verräterin und suchen mich in jedem Sumpf.',
      `Du willst wissen, wohin die Menschen verschwinden, die ${BEFEHLSHABER} aus den Dörfern holt? Sie sterben nicht. Noch nicht.`,
      'Lord Malrec betreibt ein Gefängnis, von dem nicht einmal der König weiß. Kein Kerker in einer Burg: ein ganzer Komplex, mit Mauern, Gruben und Zellen tief im Fels.',
      'Dort hält er alle, die zu viel wissen. Und alle, die er noch braucht.',
      'Ich kenne den Weg dorthin. Aber allein gehe ich nicht. Ruh dich aus, Bogenschütze. Wir brechen auf, wenn der Nebel steigt.',
    ],
  },

  // ---------- Alte Schatztruhen ----------
  { id: 'v1', ...innen(3, 0, -0.8), aufgabe: 'schaetze', truhe: true, blick: HAUSDREHUNG[3], gibt: { muenzen: 25, pfeile: 6 }, aktion: 'Truhe öffnen' },
  { id: 'v2', x: -68, z: -39.5, aufgabe: 'schaetze', truhe: true, blick: 0.4, gibt: { muenzen: 30, kraeuter: 1 }, aktion: 'Truhe öffnen' },
  { id: 'v3', x: 118, z: -4.75, aufgabe: 'schaetze', truhe: true, blick: 1.8, gibt: { muenzen: 45, pfeile: 12, kraeuter: 1 }, aktion: 'Truhe öffnen' },

  { id: 'werk1', x: -50, z: 66, werkbank: true },
  ...fundort('lilie', 'Moorlilie pflücken', { kraeuter: 2 }, [[-34, 22], [30, 8], [70, -60], [-36, -66], [104, 26]]),
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[12, 120], [-30, 100], [64, 80], [-80, -10], [40, -40]]),
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[-8, 126], [-60, 92], [30, -18], [-50, -40]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[6, 104], [-46, 68], [58, -20], [16, -66]]),
  ...quests.PUNKTE,
]

export const SOLDATEN = [
  // Malrecs Späher durchsuchen Moorwinkel
  { id: 's1', art: 'spaeher', weg: [[-60, 66], [-48, 66], [-48, 79], [-60, 79]] },
  { id: 's2', art: 'bogen', weg: [[-53, 56]], blick: Math.PI },
  // Ihr Lager in der Moorwacht
  { id: 'm1', art: 'soeldner', weg: [[-74, -24], [-58, -24], [-58, -40]] },
  { id: 'm2', art: 'bogen', weg: [[-70, -42]], blick: Math.PI * 0.75 },
  { id: 'm3', art: 'hauptmann', weg: [[-63, -30]], blick: -2.2 },
  { id: 'm4', art: 'spaeher', weg: [[-40, -20], [-18, -14], [-40, -20]] },
  // Am Friedhof
  { id: 'f1', art: 'schwert', weg: [[48, -16], [64, -16], [66, -30]] },
]

export const TIERE = [
  ...[[-92, 15], [-56, 18], [-26, 12], [-8, 18], [9, 11], [40, 16], [76, 14]].map(([x, z], i) => ({ id: `e${i + 1}`, art: 'echse', x, z })),
  ...TUEMPEL.slice(0, 4).map(([x, z], i) => ({ id: `t${i + 1}`, art: 'echse', x, z })),
  { id: 'bestie', art: 'moorbestie', x: 112, z: 12 },
  { id: 'eb1', art: 'eber', x: 30, z: 120 },
  { id: 'eb2', art: 'eber', x: -100, z: -60 },
]
