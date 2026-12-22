// Kapitel 6: Texte, Orte, Aufgaben, Gegner und Fundsachen. Norden ist -z, Maße in Metern.
// Die Felder sind in kapitel1.js bis kapitel5.js erklärt. Zusätzlich hier:
// frei + gesperrt: der Punkt geht erst, wenn die Punkte in frei erledigt sind (Schlüssel).
// personX, personZ: wo ein Gefangener in seiner Zelle kauert. zaehlt 'lautlos': lautlos ausgeschaltete Gegner.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel6.js'

const quests = plane(QUESTS)
export { QUESTS }

const O = Math.PI / 2

export const KAPITEL = {
  nummer: 6,
  titel: 'Der Kerker der Verdammten',
  einleitung:
    'Die Krähe hat Lorian in die Schwarze Schlucht geführt. Unter dem Fels liegt Lord Malrecs geheimes Gefängnis, in dem er seine Gegner und unschuldige Dorfbewohner verschwinden lässt. Das Haupttor ist schwer bewacht. Es muss einen anderen Weg hinein geben.',
  ende: 'Ein befreiter Gefangener erzählt Lorian von einem Verräter in Valenfurt.',
  sicht: 0.7, // Dunkelheit unter Tage
  figurenSicht: 45, // hinter Felswänden sieht man ohnehin niemanden
}

export const START = { x: 0, z: 136, blick: 0 }

/** Der Fels über dem Kerker: x von, x bis, z von, z bis (die Felswand der Schlucht), Deckenhöhe, Höhe des Bergs. */
export const FELS = { x0: -100, x1: 100, z0: -120, z1: 74, decke: 5.5, oben: 30 }
/** Wasserspiegel in Kanälen und Bach, Sohle der Kanäle. */
export const SPIEGEL = -0.35
export const SOHLE = -1.3

// ---------- Grundriss ----------
// r: [x0, z0, x1, z1]. art: gang (Gewölbebögen), raum, zelle (gitter: Seite mit Gitterstäben), wasser (Kanal).
const zellen = (z0, n, name) =>
  Array.from({ length: n }, (_, i) => {
    const z = z0 + i * 6
    return [
      { id: `${name}w${i}`, art: 'zelle', r: [-8, z, -2, z + 4], gitter: 'o' },
      { id: `${name}o${i}`, art: 'zelle', r: [2, z, 8, z + 4], gitter: 'w' },
    ]
  }).flat()

export const RAEUME = [
  { id: 'tor', art: 'gang', r: [-3, 50, 3, 74] },
  { id: 'wache1', art: 'raum', r: [-11, 36, 11, 50] },
  { id: 'gangA', art: 'gang', r: [-2, 0, 2, 36] },
  ...zellen(1, 6, 'a'),
  { id: 'gewoelbe', art: 'raum', r: [-14, -18, 14, 0], saeulen: [[-7, -12.5], [7, -12.5], [-7, -5.5], [7, -5.5]] },
  { id: 'gangW', art: 'gang', r: [-44, -10, -14, -6] },
  {
    id: 'katakomben', art: 'raum', r: [-74, -34, -44, 6],
    saeulen: [[-66, -26], [-59, -26], [-52, -26], [-66, -17], [-52, -17], [-66, -8], [-52, -8], [-66, 1], [-52, 1]],
  },
  { id: 'graebergang', art: 'gang', r: [-62, 6, -58, 74] },
  { id: 'geheimgang', art: 'stollen', r: [-58, 26, -8, 28] },
  { id: 'gangO', art: 'gang', r: [14, -10, 43, -6] },
  { id: 'steg', art: 'gang', r: [43, -66, 47, 66] },
  { id: 'kanal', art: 'wasser', r: [47, -66, 53, 74] },
  { id: 'zisterne', art: 'raum', r: [30, -66, 66, -44], saeulen: [[38, -58], [38, -51], [58, -60], [58, -50], [62, -55]] },
  { id: 'becken', art: 'wasser', r: [55, -63, 65, -47] },
  { id: 'wachdurchgang', art: 'gang', r: [24, -14, 28, -10] },
  { id: 'wache2', art: 'raum', r: [18, -28, 36, -14] },
  { id: 'gangB', art: 'gang', r: [-2, -56, 2, -18] },
  ...zellen(-52, 5, 'b'),
  { id: 'folterkammer', art: 'raum', r: [-16, -80, 16, -56], saeulen: [[-8, -64], [8, -64], [-8, -73], [8, -73]] },
  { id: 'archivgang', art: 'gang', r: [-2, -82, 2, -80] },
  { id: 'archiv', art: 'raum', r: [-8, -94, 8, -82] },
  { id: 'zeugenzelle', art: 'zelle', r: [8, -92, 14, -86], gitter: 'w' },
]

/** Fallen: Stachelplatten im Gräbergang, Pendelklingen im Westgang. */
export const STACHELN = [[-60, 60], [-60, 50], [-60, 40], [-60, 17]]
export const PENDEL = [[-36, -8, 0], [-29, -8, 2.1], [-22, -8, 4.2]]

/** Türen und Tore. achse x: das Tor sperrt quer zur z-Richtung. art: fallgitter | tuer | bretter. zu: bleibt immer zu. */
export const TORE = [
  { id: 'haupttor', x: 0, z: 71, breite: 6, art: 'fallgitter', zu: true },
  { id: 'krypta', x: -60, z: 73.4, breite: 4, art: 'bretter' },
  { id: 'gitter', x: 50, z: 71, breite: 6, art: 'fallgitter' },
  { id: 'tor_nord', x: 0, z: -20, breite: 4, art: 'fallgitter' },
  { id: 'archiv', x: 0, z: -81, breite: 4, art: 'tuer' },
]

/** Der Bach, der aus dem Kanal in die Schlucht fließt. */
export const BACH = [[50, 72], [51, 84], [58, 98], [74, 110], [100, 120], [130, 124]]

export const ORTE = [
  { id: 'schlucht', name: 'Schwarze Schlucht', x: 0, z: 120, r: 20, flach: false },
  { id: 'friedhof', name: 'Friedhof der Mönche', x: -60, z: 90, r: 12, flach: false },
  { id: 'wachstube', name: 'Torwachstube', x: 0, z: 43, r: 6, flach: false },
  { id: 'zellengang', name: 'Zellengang', x: 0, z: 18, r: 6, flach: false },
  { id: 'gewoelbe', name: 'Großes Gewölbe', x: 0, z: -9, r: 8, flach: false },
  { id: 'katakomben', name: 'Alte Katakomben', x: -59, z: -14, r: 12, flach: false },
  { id: 'kanaele', name: 'Unterirdische Kanäle', x: 45, z: 30, r: 4, flach: false },
  { id: 'zisterne', name: 'Zisterne', x: 45, z: -55, r: 8, flach: false },
  { id: 'nordtrakt', name: 'Nordtrakt', x: 0, z: -38, r: 5, flach: false },
  { id: 'folterkammer', name: 'Folterkammer', x: 0, z: -68, r: 9, flach: false },
  ...quests.ORTE,
]

export const WEGE = [
  [[0, 152], [0, 120], [1, 96], [0, 78]],
  [[1, 104], [-24, 98], [-48, 92], [-60, 80]],
  [[1, 110], [26, 104], [44, 90], [47, 78]],
]

export const AUFGABEN = [
  { id: 'eingang', text: 'Finde einen Eingang in den Kerker', ziel: 1 },
  { id: 'gefangene', text: 'Befreie die Gefangenen', ziel: 6 },
  { id: 'beweise', text: 'Sammle Schlüssel und Dokumente', ziel: 6 },
  { id: 'lautlos', text: 'Schalte Wachen lautlos aus', ziel: 4, zaehlt: 'lautlos' },
  { id: 'kerkermeister', text: 'Besiege den Kerkermeister', ziel: 1, zaehlt: 'besiegt', ids: ['km'], ab: 'folterkammer' },
  // Nebenmissionen
  { id: 'ausruestung', text: 'Finde seltene Ausrüstung', ziel: 3, freiwillig: true },
  { id: 'truhen', text: 'Durchsuche vergessene Truhen', ziel: 4, freiwillig: true },
]

const fundort = (art, aktion, gibt, orte) => orte.map(([x, z], i) => ({ id: `${art}${i}`, x, z, aktion, sammel: art, gibt }))
const ZELLENSCHLUESSEL = 'Verschlossen. Der Schlüssel liegt sicher in der Torwachstube.'
const NORDSCHLUESSEL = 'Verschlossen. Den Schlüssel zum Nordtrakt verwahrt die Wache im Osten.'

/** Gefangener in einer Zelle am Gang: Punkt am Gitter, Figur hinten in der Zelle. */
const gefangener = (id, zelle, art, wer, text, mehr = {}) => {
  const [x0, z0, x1, z1] = RAEUME.find((r) => r.id === zelle).r
  const z = (z0 + z1) / 2
  const west = x1 <= 0
  return {
    id, x: west ? x1 + 0.7 : x0 - 0.7, z, personX: west ? x0 + 2 : x1 - 2, personZ: z, person: art, blick: west ? -O : O,
    aufgabe: 'gefangene', aktion: 'Zelle aufschließen', wer, text, schalter: `zelle_${zelle}`, radius: 2, ...mehr,
  }
}

export const PUNKTE = [
  // ---------- In der Schlucht ----------
  {
    id: 'kraehe', x: 4, z: 131, person: 'kraehe', wach: true, blick: -2.6, markiert: true, aktion: 'Mit der Krähe sprechen', wer: 'Die Krähe',
    text: [
      'Da unten, unter dem Fels. Malrecs Kerker. Das Tor wird Tag und Nacht bewacht, und es lässt sich nur von innen öffnen.',
      'Aber der Fels ist alt, und er war vor dem Kerker schon hohl. Im Westen liegt der Friedhof der Mönche. Ihre Katakomben reichen weit in den Berg.',
      'Und im Osten fließt das Wasser des Kerkers in die Schlucht. Wo Wasser hinauskommt, kommt ein schmaler Mann auch hinein.',
      'Ich warte hier. Wenn du in einer Stunde nicht zurück bist, erzähle ich der Welt, wie tapfer du warst.',
    ],
    zeigt: ['krypta', 'gitter'],
  },
  {
    id: 'krypta', x: -60, z: 75.6, aufgabe: 'eingang', radius: 2.6, aktion: 'Morsche Bretter aufbrechen', wer: 'Krypta der Mönche', schalter: 'krypta',
    text: ['Die Mönche haben ihre Gruft mit Brettern vernagelt. Das Holz ist morsch und gibt nach.', 'Dahinter führt ein Gang hinab in den Berg. Es riecht nach Staub, Kerzenwachs und altem Tod.'],
  },
  {
    id: 'gitter', x: 50, z: 74.4, aufgabe: 'eingang', radius: 2.8, aktion: 'Rostiges Gitter aufbiegen', wer: 'Abfluss des Kerkers', schalter: 'gitter',
    text: ['Das Gitter ist verrostet, die Angeln halb aus dem Fels gebrochen. Mit etwas Kraft lässt es sich hochstemmen.', 'Der Kanal führt tief in den Berg. Ein schmaler Steg läuft am Wasser entlang.'],
  },

  // ---------- Torwachstube ----------
  { id: 'k_zellen', x: -6, z: 44, hoch: 0.87, sammel: 'schluessel', aufgabe: 'beweise', aktion: 'Zellenschlüssel nehmen', zeigt: ['g1', 'g2', 'g3'] },
  {
    id: 'd1', x: 7.4, z: 47, hoch: 0.87, sammel: 'dokument', aufgabe: 'beweise', aktion: 'Gefangenenliste lesen', wer: 'Gefangenenliste',
    text: [
      'Eine Liste mit Namen, Herkunft und Tag der Ankunft. Schattenhain. Flussbrück. Moorwinkel. Dörfer, die ich kenne.',
      'Hinter manchen Namen steht ein Kreuz. Hinter anderen nur ein Wort: „Verlegt.“',
      'Ganz unten, in einer anderen Handschrift: „Nordtrakt: nur auf Befehl des Kerkermeisters. Der Gefangene in der Archivzelle darf mit niemandem sprechen.“',
    ],
    zeigt: ['k_nord', 'd2'],
  },

  // ---------- Zellengang ----------
  gefangener('g1', 'aw1', 'baeuerin', 'Gefangene aus Schattenhain', [
    'Lorian? Der Junge vom Waldrand? Bei allen Heiligen, sie haben dich nicht erwischt!',
    'Sie haben uns in der Nacht geholt, als Schattenhain brannte. Viele von uns sind noch hier unten. Viele nicht mehr.',
    'Geh nach Norden. Dort halten sie die Wichtigen. Und dort schreit nachts der Kerkermeister.',
  ], { frei: ['k_zellen'], gesperrt: ZELLENSCHLUESSEL, gibt: { kraeuter: 1 } }),
  gefangener('g2', 'ao2', 'fischer', 'Fischer aus Flussbrück', [
    'Ich hab nur gesagt, dass die Steuern zu hoch sind. Ein Mal. In der Taverne.',
    'Die Wachen wechseln, wenn die Glocke im Gewölbe schlägt. Wer leise ist, kommt zwischen ihnen durch.',
  ], { frei: ['k_zellen'], gesperrt: ZELLENSCHLUESSEL, gibt: { pfeile: 6 } }),
  gefangener('g3', 'ao4', 'knecht', 'Bergmann', [
    'Die Mönche haben einen Gang in den Fels gegraben, bevor es den Kerker gab. Wir haben die Westwand der Zelle gegenüber aufgekratzt und ihn gefunden.',
    'Er führt hinüber in die Katakomben. Aber pass auf die Steinplatten im Gräbergang auf. Die Mönche wollten nicht, dass jemand ihre Toten stört.',
  ], { frei: ['k_zellen'], gesperrt: ZELLENSCHLUESSEL, gibt: { kraeuter: 1 } }),
  { id: 'durchbruch', x: -2.9, z: 27, radius: 1.6, aktion: 'Zellentür von innen aufhebeln', wer: 'Zelle mit Durchbruch', schalter: 'zelle_aw4' },

  // ---------- Westen: Fallen und Katakomben ----------
  { id: 'pendelhebel', x: -45.3, z: -12.4, aktion: 'Fallenmechanik blockieren', schalter: 'pendel', wer: 'Alter Hebel', text: ['Ein rostiger Hebel, daneben Zahnräder im Fels. Ich klemme einen Eisenstab ins Getriebe.', 'Im Westgang wird es still. Die Klingen hängen.'] },
  { id: 'r1', x: -71.2, z: -31.4, aufgabe: 'ausruestung', truhe: true, blick: 0.8, aktion: 'Sarkophag des Abts öffnen', gibt: { ausruestung: 'schattenumhang', pfeile: 8 } },
  { id: 't1', x: -59.4, z: 66, aufgabe: 'truhen', truhe: true, blick: -O, aktion: 'Truhe öffnen', gibt: { muenzen: 25, kraeuter: 1 } },
  { id: 't2', x: -73.1, z: 0, aufgabe: 'truhen', truhe: true, blick: O, aktion: 'Truhe öffnen', gibt: { pfeile: 12, muenzen: 15 } },

  // ---------- Osten: Kanäle, Zisterne, Wachstube ----------
  { id: 'r2', x: 63.6, z: -45.4, aufgabe: 'ausruestung', truhe: true, blick: Math.PI, aktion: 'Versunkene Truhe öffnen', gibt: { ausruestung: 'nachtbogen', pfeile: 10 } },
  { id: 't3', x: 43.5, z: 20.5, aufgabe: 'truhen', truhe: true, blick: O, aktion: 'Truhe öffnen', gibt: { muenzen: 30, pfeile: 6 } },
  { id: 'k_nord', x: 33, z: -26, hoch: 0.87, sammel: 'schluessel', aufgabe: 'beweise', aktion: 'Schlüssel zum Nordtrakt nehmen', zeigt: ['tor_nord'] },
  {
    id: 'd2', x: 21.2, z: -26, hoch: 0.87, sammel: 'dokument', aufgabe: 'beweise', aktion: 'Befehle lesen', wer: 'Befehle mit Malrecs Siegel',
    text: [
      '„Wer nach den Verschwundenen fragt, wird selbst zum Verschwundenen. Die Dörfer sollen lernen zu schweigen.“',
      '„Gefangene, die arbeiten können, gehen in die Minen. Gefangene, die etwas wissen, bleiben hier, bis Valenfurt gefallen ist.“',
      'Bis Valenfurt gefallen ist. Malrec plant keinen Aufstand. Er plant einen Krieg.',
    ],
  },
  { id: 't4', x: 19.4, z: -16.4, aufgabe: 'truhen', truhe: true, blick: O, aktion: 'Truhe öffnen', gibt: { muenzen: 20, kraeuter: 1, pfeile: 6 } },

  // ---------- Nordtrakt ----------
  {
    id: 'tor_nord', x: 0, z: -17, radius: 2.4, aktion: 'Eisentor aufschließen', wer: 'Tor zum Nordtrakt', schalter: 'tor_nord',
    frei: ['k_nord'], gesperrt: NORDSCHLUESSEL, zeigt: ['g4', 'g5'],
  },
  gefangener('g4', 'bw2', 'alter', 'Ratsschreiber', [
    'Ich habe dreißig Jahre lang die Protokolle des Rats von Valenfurt geschrieben. Dann habe ich einmal eine Seite zu genau gelesen.',
    'Der Kerkermeister heißt Vorgrim. Er trägt seine Schlüssel am Gürtel und schläft nie in seiner Kammer, nur bei seinen Werkzeugen.',
  ], { nach: 'tor_nord', frei: ['k_nord'], gesperrt: NORDSCHLUESSEL, gibt: { kraeuter: 1 } }),
  gefangener('g5', 'bo3', 'heilerin', 'Heilerin aus Moorwinkel', [
    'Moorwinkel ist leer, ich weiß. Die anderen sind geflohen, als sie mich geholt haben. Gut so.',
    'Nimm das. Moorlilien, getrocknet. Sie haben sie mir nicht weggenommen, weil sie dachten, es sei Unkraut.',
  ], { nach: 'tor_nord', frei: ['k_nord'], gesperrt: NORDSCHLUESSEL, gibt: { kraeuter: 2 } }),

  // ---------- Folterkammer und Archiv ----------
  { id: 'k_meister', x: 9.6, z: -75.4, hoch: 0.87, sammel: 'schluessel', aufgabe: 'beweise', nach: 'km', aktion: 'Schlüsselbund des Kerkermeisters nehmen', zeigt: ['archiv', 'd3'] },
  { id: 'archiv', x: 0, z: -78.6, radius: 2.2, aktion: 'Tür zum Archiv aufschließen', wer: 'Archiv', schalter: 'archiv', frei: ['k_meister'], gesperrt: 'Eine eisenbeschlagene Tür. Vorgrim trägt den Schlüssel.' },
  {
    id: 'd3', x: -4, z: -90.2, hoch: 0.87, sammel: 'dokument', aufgabe: 'beweise', nach: 'archiv', aktion: 'Versiegelten Brief lesen', wer: 'Brief ohne Unterschrift',
    text: [
      'Ein Brief ohne Unterschrift, gesiegelt mit grünem Wachs. Kein Wappen, nur ein Fingerabdruck im Siegel.',
      '„Der Hauptmann bleibt am Leben, wie besprochen. Niemand in Valenfurt fragt mehr nach ihm. Lasst ihn reden, wenn die Tore offen sind, nicht früher.“',
      'Der Hauptmann. Und dahinten, in der Zelle, bewegt sich etwas.',
    ],
    zeigt: ['zeuge'],
  },
  { id: 'r3', x: -6.4, z: -84, aufgabe: 'ausruestung', truhe: true, blick: Math.PI, nach: 'archiv', aktion: 'Truhe des Kerkermeisters öffnen', gibt: { ausruestung: 'brigantine', muenzen: 60 } },
  gefangener('zeuge', 'zeugenzelle', 'gefangener', 'Edric Hollen', [
    'Du bist keiner von Vorgrims Leuten. Die klappern beim Gehen.',
    'Edric Hollen. Ich war Hauptmann der Stadtwache von Valenfurt, bis man mich eines Nachts aus dem Bett geholt hat. Ohne Urteil, ohne Anklage.',
    'Ich hatte Briefe abgefangen. Briefe aus Valenfurt an Lord Malrec: Wachwechsel, Torzeiten, die Namen der Männer, die dem König treu sind.',
    'Malrec braucht keine Armee, um Valenfurt zu nehmen. Er hat jemanden in der Stadt, der ihm die Tore öffnet. Jemanden, dem der Rat vertraut und dem die Wachen gehorchen.',
    'Den Namen kenne ich nicht. Aber ich habe sein Siegel gesehen, und ich würde seine Stimme unter tausend wiedererkennen.',
    'Bring mich nach Valenfurt, Bogenschütze. Bevor der Verräter erfährt, dass ich noch lebe.',
  ], { nach: 'archiv', frei: ['k_meister'], gesperrt: 'Mit dem Gefangenen sprechen', zuletzt: true }),

  { id: 'werk1', x: -8, z: 128, werkbank: true },
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[-30, 110], [22, 118], [-48, 100], [64, 104], [-10, 96]]),
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[-18, 126], [30, 128], [-70, 98]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[14, 110], [-36, 120], [40, 112]]),
  ...quests.PUNKTE,
]

// lager: gehört zum Kerker und schlägt Alarm.
const k = (id, art, weg, blick, mehr = {}) => ({ id, art, weg, blick, lager: true, ...mehr })

export const SOLDATEN = [
  // Vor dem Haupttor
  { id: 'o1', art: 'wache', weg: [[-3.6, 77.5]], blick: Math.PI },
  { id: 'o2', art: 'wache', weg: [[3.6, 77.5]], blick: Math.PI },
  { id: 'o3', art: 'schwert', weg: [[-16, 86], [16, 86]] },
  { id: 'o4', art: 'bogen', weg: [[14, 92]], blick: 2.6 },
  { id: 'o5', art: 'spaeher', weg: [[30, 96], [46, 86], [30, 96]] },
  // Torwachstube und Zellengang
  k('w1', 'schwert', [[-5, 40]], O, { schlaf: { sitzt: true } }),
  k('w2', 'ritter', [[-8, 41], [8, 41]]),
  k('w3', 'wache', [[0, 37.5]], 0),
  k('a1', 'schwert', [[0, 33], [0, 3]]),
  // Großes Gewölbe
  k('h1', 'ritter', [[-10, -15], [10, -15], [10, -3], [-10, -3]]),
  k('h2', 'bogen', [[12, -16]], -0.7),
  k('h3', 'soeldner', [[-12, -2]], 2.2),
  // Katakomben
  k('c1', 'schwert', [[-69, -29], [-48.5, -29], [-48.5, 4], [-69, 4]]),
  k('c2', 'ritter', [[-59, -12]], Math.PI),
  // Kanäle und Zisterne
  k('z1', 'schwert', [[45, -30], [45, 40]]),
  k('z2', 'bogen', [[34, -48]], 2.4),
  k('z3', 'soeldner', [[40, -62], [54, -62], [54, -46]]),
  // Wachstube Ost
  k('s1', 'hauptmann', [[30, -21]], 0.6),
  k('s2', 'soeldner', [[21, -18], [33, -18]]),
  // Nordtrakt
  k('b1', 'ritter', [[0, -24], [0, -52]]),
  k('b2', 'wache', [[0, -54.5]], Math.PI),
  // Folterkammer: der Kerkermeister und seine Ritter
  k('f1', 'ritter', [[-12, -60], [-12, -76]]),
  k('f2', 'ritter', [[12, -76], [12, -60]]),
  k('km', 'kerkermeister', [[-4, -70], [4, -70]], Math.PI),
]

export const TIERE = [
  { id: 'wo1', art: 'wolf', x: -80, z: 110 },
  { id: 'wo2', art: 'wolf', x: -86, z: 118 },
  { id: 'hi1', art: 'hirsch', x: 60, z: 130 },
]
