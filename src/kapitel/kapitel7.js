// Kapitel 7: Texte, Orte, Aufgaben, Gegner und Fundsachen. Norden ist -z, Maße in Metern.
// Die Felder sind in kapitel1.js bis kapitel6.js erklärt. Zusätzlich hier:
// y: ungefähre Höhe, wenn etwas auf einem Dach oder unter der Erde liegt. unten: Ort unter der Erde.
// geht: die Person verschwindet nach dem Gespräch. leute: wie Passanten im Dialog heißen.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel7.js'

const quests = plane(QUESTS)
export { QUESTS }

import { KANAL, KANZLEI, STADT, dachHoehe } from './stadtplan.js'

const O = Math.PI / 2
const N = Math.PI
const TIEF = KANAL.boden

export const KAPITEL = {
  nummer: 7,
  titel: 'Die Schatten von Valenfurt',
  einleitung:
    'Lorian erreicht Valenfurt, die Hauptstadt von Avaron. Soldaten patrouillieren in jeder Straße, und zwischen den Bürgern gehen Malrecs Spione um. Wer keine Waffe hebt, bleibt ein Fremder unter vielen. Doch jemand in dieser Stadt verrät den König.',
  ende: 'Lorian entdeckt, dass ein hochrangiger Berater des Königs für Malrec arbeitet.',
  figurenSicht: 75,
  leute: 'Bewohner von Valenfurt',
  stadt: true,
  alltag: { schlaf: 24.5 }, // In der Stadt geht man spät ins Bett.
}

export const START = { x: 0, z: 126, blick: 0 }

/** Stadtmauer auf der Karte. */
export const UMRISS = [[-STADT.x, -STADT.z], [STADT.x, -STADT.z], [STADT.x, STADT.z], [-STADT.x, STADT.z]]

const ort = (id, name, x, z, r, mehr = {}) => ({ id, name, x, z, r, flach: false, unten: false, ...mehr })
export const ORTE = [
  ort('tor', 'Südtor', 0, 92, 7),
  ort('markt', 'Großer Marktplatz', 0, 6, 14),
  ort('taverne', 'Zum Blinden Raben', -24, 19, 5),
  ort('wohnviertel', 'Wohnviertel', 58, 46, 12),
  ort('armen', 'Armenviertel', -72, 60, 13),
  ort('handwerk', 'Handwerkerviertel', -72, 24, 12),
  ort('kathedrale', 'Kathedrale', -30, -52, 9),
  ort('reich', 'Viertel der Ratsherren', 60, -40, 13),
  ort('kanzlei', 'Ratskanzlei', KANZLEI.x, KANZLEI.z, 5),
  ort('koenigstor', 'Königstor', 0, -84, 6),
  ort('zisterne', 'Zisterne unter dem Markt', 0, 7, 9, { unten: true, geheim: true }),
  ort('schwarz', 'Schwarzmarkt', -84, 46, 7, { unten: true, geheim: true }),
  ort('diebe', 'Diebesnest', -60, 13, 6, { unten: true, geheim: true }),
  ort('krypta', 'Krypta', -32, -57, 7, { unten: true, geheim: true }),
  ort('versteck', 'Geheimes Versteck', 70, 46, 6, { unten: true, geheim: true }),
  ...quests.ORTE,
]

export const WEGE = [
  [[0, 146], [0, 94], [0, -90]],
  [[-93, 46], [93, 46]],
  [[-93, 6], [93, 6]],
  [[-93, -40], [93, -40]],
  [[-50, 90], [-50, -90]],
  [[50, 90], [50, -90]],
  [[-93, 90], [93, 90], [93, -90], [-93, -90], [-93, 90]],
]

/** Kanzlei und ihr Vorhof. */
export const SPERRGEBIETE = [{ x0: 15, x1: 37, z0: -74, z1: -45.5 }]

const DIEBE = ['di1', 'di2', 'di3', 'di4', 'di5']

export const AUFGABEN = [
  { id: 'erkunden', text: 'Erkunde Valenfurt', ziel: 7, zaehlt: 'orte', orte: ['tor', 'markt', 'taverne', 'wohnviertel', 'armen', 'handwerk', 'kathedrale', 'reich', 'koenigstor'] },
  { id: 'kontakte', text: 'Sprich mit geheimen Kontaktpersonen', ziel: 4, nach: 'edric' },
  { id: 'schwarzmarkt', text: 'Finde den Schwarzmarkthändler', ziel: 1, nach: 'k_bettler' },
  { id: 'eindringen', text: 'Dringe in die bewachte Ratskanzlei ein', ziel: 1, zaehlt: 'ort', ort: 'kanzlei', nach: 'k_zofe' },
  { id: 'dokumente', text: 'Stiehl die geheimen Dokumente', ziel: 3, ab: 'kanzlei' },
  { id: 'siegel', text: 'Bring die Dokumente zu Edric ins Versteck', ziel: 1, nach: 'd3' },
  // Nebenmissionen
  { id: 'steckbriefe', text: 'Reiß Edrics Steckbriefe ab', ziel: 6, nach: 'edric', freiwillig: true, belohnung: { muenzen: 30, kraeuter: 1 } },
  { id: 'kind', text: 'Finde das vermisste Kind', ziel: 2, nach: 'mutter', freiwillig: true },
  { id: 'diebe', text: 'Zerschlage die Diebesbande im Untergrund', ziel: 5, zaehlt: 'besiegt', ids: DIEBE, nach: 'schmied', freiwillig: true, belohnung: { muenzen: 45, pfeile: 10 } },
  { id: 'dachtruhen', text: 'Finde Schmugglertruhen über den Dächern', ziel: 4, freiwillig: true },
]

const fundort = (art, aktion, gibt, orte) => orte.map(([x, z], i) => ({ id: `${art}${i}`, x, z, aktion, sammel: art, gibt }))
/** Kontaktperson: gibt sich erst zu erkennen, wenn Lorian Edrics Losung kennt. */
const kontakt = (id, x, z, person, wer, text, mehr) => ({
  id, x, z, person, wer, text, wach: true, aufgabe: 'kontakte', frei: ['edric'], gesperrt: 'Du kennst die Losung nicht', aktion: 'Die Losung flüstern', ...mehr,
})
const truhe = (id, x, z, blick, gibt) => ({
  id, x, z, y: dachHoehe(x, z) ?? STADT.wehrgang, aufgabe: 'dachtruhen', truhe: true, blick, aktion: 'Schmugglertruhe öffnen', gibt,
})

/** Anschlagtafeln mit Edrics Steckbrief: x, z, Richtung der Vorderseite. */
export const TAFELN = [[-9.6, 88.6, O], [9, 27.6, -O], [-12, -13, 0], [56.5, 48.6, N], [-57, 9, N], [-20, -42.6, 0]]

export const PUNKTE = [
  // ---------- Vor dem Tor ----------
  {
    id: 'edric', x: 3.4, z: 119, person: 'gefangener', wach: true, geht: true, blick: 2.6, markiert: true, aktion: 'Mit Edric Hollen sprechen', wer: 'Edric Hollen',
    text: [
      'Da liegt sie. Zwanzig Jahre habe ich diese Mauern bewacht, und heute hängt mein Gesicht an jeder Ecke. Weiter gehe ich nicht mit dir, nicht über der Erde.',
      'Unter der Stadt gibt es ein Versteck, im Osten, am Ende der Kanäle. Dort warte ich mit der Krähe. In den Straßen führen Schächte hinunter.',
      'Vier Menschen in Valenfurt traue ich noch. Sag ihnen: „Der Hauptmann schläft nicht.“ Dann werden sie reden.',
      'Die Wirtin vom Blinden Raben am Markt. Der Bettler im Armenviertel. Ein Mönch in der Kathedrale. Und eine Zofe im Viertel der Ratsherren.',
      'Die Soldaten lassen dich in Ruhe, solange du nicht auffällst. Hüte dich vor den Männern in den dunklen Kapuzen. Das sind Malrecs Spione, und sie sehen genau hin, wenn man ihnen zu nahe kommt.',
    ],
    zeigt: ['k_wirtin', 'k_bettler', 'k_moench', 'k_zofe'],
  },

  // ---------- Kontaktpersonen ----------
  kontakt('k_wirtin', -27.4, 16, 'wirtin', 'Wirtin vom Blinden Raben', [
    'Nicht so laut. Der Mann am Kamin trinkt seit drei Stunden am selben Krug.',
    'Edric lebt also. Dann hör zu: Seit einem Monat wechseln die Torwachen ohne Ordnung. Kein Hauptmann hat das befohlen. Der Befehl kam aus der Ratskanzlei.',
    'Die Schreiber der Kanzlei trinken hier. Wenn sie betrunken sind, reden sie von Briefen mit grünem Wachs, die niemand öffnen darf. Nur einer.',
  ], { steht: [-29.7, 16], blick: -O, laden: 'wirt' }),
  // Der Mann am Kamin: Serik, Hauptmann der Roten Schar, Söldner in Malrecs Sold
  {
    id: 'serik', x: -25, z: 23, person: 'serik', wach: true, blick: 0.4, aktion: 'Mit dem Mann am Kamin sprechen', wer: 'Serik',
    text: [
      'Setz dich nicht zu mir, Bogenschütze. Dann muss ich nicht so tun, als hätte ich dich nicht erkannt.',
      'Serik. Hauptmann der Roten Schar. Dreihundert Klingen aus dem Süden, alle bezahlt. Diesmal von Malrec.',
      'Auf deinen Kopf ist ein Preis ausgesetzt, aber kein guter. Ich arbeite nicht unter Wert.',
      'Wir haben zwei Regeln: Der Sold kommt vorher, und Kinder rühren wir nicht an. Malrec hält sich an die erste. Bei der zweiten sehe ich weg. Noch.',
      'Wenn wir uns im Feld begegnen, nimm es nicht persönlich. Ich tue es auch nicht.',
    ],
  },
  kontakt('k_bettler', -73, 59, 'bettler', 'Bettler', [
    'Der Hauptmann schläft nicht. Gut. Ich auch nicht, bei dem Husten.',
    'Mich sieht keiner an. Darum sehe ich alles. Jede Nacht bringt ein Bote Papiere in die Ratskanzlei, und er kommt nicht durch das Tor. Er kommt von unten.',
    'Der Keller der Kanzlei hängt an den alten Kanälen. Das Gitter ist verschlossen, aber der Schwarzmarkthändler hat für jedes Schloss dieser Stadt einen Schlüssel.',
    'Sein Markt liegt unter unseren Füßen. Draußen auf der Straße ist ein Schacht. Steig hinab und folge dem Kanal nach Westen.',
  ], { blick: 1.2, zeigt: ['haendler'] }),
  kontakt('k_moench', -31.6, -75, 'moench', 'Mönch der Kathedrale', [
    'Der Hauptmann schläft nicht, sagst du. Dann bete ich seit Wochen für einen Lebenden. Der Herr verzeihe mir die Kerzen.',
    'Einer der Großen beichtet hier. Er nennt nie seinen Namen, aber er riecht nach Siegelwachs, und er fragt jedes Mal dasselbe: ob ein Verrat, der einen Krieg abkürzt, noch eine Sünde sei.',
    'Im westlichen Seitenschiff geht es hinab in die Krypta und von dort in die Kanäle. Nimm den Weg, wenn sie dich suchen.',
  ], { blick: N }),
  kontakt('k_zofe', 66, -14, 'magd', 'Zofe', [
    'Sprich weiter, als hättest du dich verlaufen. Ich diene in der Ratskanzlei, und ich habe Angst.',
    'Die Papiere liegen im Archiv, im Saal und im Schreibzimmer. Das Schreibzimmer ist immer verschlossen. Der Schlüssel liegt in der Wachstube.',
    'Vorn kommst du nicht hinein, ohne dass sie dich sehen. Aber über die Dächer östlich davon könnte ein Kind laufen. An der Straße südlich der Häuser lehnt eine Leiter, und auf dem Kanzleidach gibt es eine Luke.',
  ], { blick: 2.4, zeigt: ['kanzleiluke', 'd1', 'd2'] }),

  // ---------- Schwarzmarkt ----------
  {
    id: 'haendler', x: -87.4, z: 46, y: TIEF, steht: [-90, 46], person: 'schmuggler', wach: true, blick: -O, aufgabe: 'schwarzmarkt', nach: 'k_bettler', aktion: 'Mit dem Schwarzmarkthändler sprechen', wer: 'Schwarzmarkthändler', laden: 'schwarzmarkt',
    text: [
      'Willkommen auf dem einzigen ehrlichen Markt von Valenfurt. Hier betrügt dich jeder offen.',
      'Der Kellerschlüssel der Ratskanzlei? Den bekommst du umsonst. Wer den Herren da oben die Nachtruhe raubt, macht auch mir eine Freude.',
      'Folge den Kanälen bis unter die Königsstraße, dann nach Norden und am Ende nach Osten. Hinter dem Gitter bist du unter der Kanzlei. Und sieh dir meine Ware an, bevor du stirbst.',
    ],
    zeigt: ['keller'],
  },
  {
    id: 'keller', x: 18, z: -55, y: TIEF, radius: 2.4, aktion: 'Kellergitter aufschließen', wer: 'Kellergitter', schalter: 'keller', frei: ['haendler'], gesperrt: 'Verschlossen. Der Schwarzmarkthändler hat Schlüssel für jedes Schloss.',
    text: ['Der Schlüssel dreht sich, als hätte man das Schloss gestern geölt. Jemand benutzt diesen Weg oft.'],
  },
  {
    id: 'kanzleiluke', x: 29, z: -69.6, y: KANZLEI.h, radius: 2, aktion: 'Dachluke aufhebeln', wer: 'Dachluke', schalter: 'luke',
    text: ['Altes Blei, morsches Holz. Mit dem Dolch gibt der Riegel nach. Darunter führt eine Leiter ins Archiv.'],
  },

  // ---------- Ratskanzlei ----------
  { id: 'k_schreib', x: 33.6, z: -58.4, hoch: 0.87, sammel: 'schluessel', aktion: 'Schlüssel zum Schreibzimmer nehmen', zeigt: ['schreibtuer'] },
  {
    id: 'schreibtuer', x: 20, z: -63, radius: 1.9, aktion: 'Schreibzimmer aufschließen', wer: 'Schreibzimmer', schalter: 'schreibtuer', frei: ['k_schreib'], gesperrt: 'Verschlossen. Der Schlüssel liegt in der Wachstube der Kanzlei.', zeigt: ['d3'],
  },
  {
    id: 'd1', x: 32.6, z: -70.4, hoch: 0.87, sammel: 'dokument', aufgabe: 'dokumente', aktion: 'Wachlisten lesen', wer: 'Geänderte Wachlisten',
    text: [
      'Die Dienstlisten der Stadttore. Jeder Name eines alten, treuen Mannes ist durchgestrichen. Daneben, in sauberer Schrift, stehen neue.',
      'Am Rand ein Datum, noch zwei Wochen hin, und ein einziges Wort: „Offen.“',
    ],
  },
  {
    id: 'd2', x: 26, z: -58.4, hoch: 0.87, sammel: 'dokument', aufgabe: 'dokumente', aktion: 'Zahlungsbuch lesen', wer: 'Zahlungsbuch',
    text: [
      'Zahlungen aus der Kasse des Königs. Getreide, Pferde, Eisen, alles für „Bauarbeiten in der Schwarzen Schlucht“.',
      'Der König bezahlt Malrecs Kerker und weiß es nicht. Abgezeichnet ist jede Seite mit grünem Wachs.',
    ],
  },
  {
    id: 'd3', x: 19.4, z: -70.4, hoch: 0.87, sammel: 'dokument', aufgabe: 'dokumente', nach: 'schreibtuer', aktion: 'Brief an Malrec lesen', wer: 'Brief an Lord Malrec',
    text: [
      '„Mein Lord. Der König hört auf niemanden mehr außer auf mich. Er unterschreibt, was ich ihm vorlege, und fragt nicht, was es ist.“',
      '„In zwei Wochen öffnen sich die Tore. Haltet Euer Wort, und ich halte meines.“',
      'Darunter grünes Wachs und darin ein Fingerabdruck. Dasselbe Siegel wie im Kerker. Edric muss das sehen.',
    ],
    zeigt: ['schluss'],
  },

  // ---------- Versteck ----------
  {
    id: 'kraehe', x: 73.5, z: 50.6, y: TIEF, person: 'kraehe', wach: true, blick: O, aktion: 'Mit der Krähe sprechen', wer: 'Die Krähe', gibt: { kraeuter: 2 },
    text: ['Ich habe jahrelang in dieser Stadt gelebt und nie gewusst, wie gut man unter ihr schläft.', 'Bring uns die Papiere aus der Kanzlei. Ich erkenne die Handschriften, und Edric erkennt jedes Siegel.'],
  },
  {
    id: 'schluss', x: 74.6, z: 44.6, y: TIEF, person: 'gefangener', wach: true, blick: O, aufgabe: 'siegel', nach: 'd3', zuletzt: true, gesperrt: 'Edric die Dokumente zeigen', aktion: 'Edric die Dokumente zeigen', wer: 'Edric Hollen',
    text: [
      'Zeig her. Die Wachlisten. Meine Männer, einer nach dem anderen gestrichen.',
      'Und das Siegel. Grünes Wachs, der Daumen mit der Narbe quer darüber. Ich habe es so oft gesehen und nie begriffen, was ich da in der Hand hielt.',
      'Es gibt nur einen Mann, der so siegelt. Er sitzt bei jeder Ratssitzung rechts neben dem Thron. Er gehört zu den höchsten Beratern des Königs.',
      'Verstehst du, Lorian? Malrec muss diese Stadt nicht erobern. Sein Mann hält dem König jeden Abend die Feder.',
    ],
  },

  // ---------- Handwerk und Handel ----------
  {
    id: 'schmied', x: -73.4, z: 22, steht: [-76.6, 21.8], person: 'schmied', wach: true, tut: 'haemmern', blick: 0.35 + N, aktion: 'Mit dem Schmied sprechen', wer: 'Schmied', laden: 'schmied',
    text: [
      'Schwerter für die Wache, Schlösser für die Reichen. Für die Armen mache ich Nägel, und die bezahlen als Einzige pünktlich.',
      'Seit Wochen stiehlt mir eine Bande das Eisen aus dem Lager. Sie kommen aus der Kanalisation, gleich hier drunter. Die Wache steigt da nicht hinab. Du siehst aus, als hättest du weniger Angst vor Gestank.',
    ],
  },
  { id: 'waffen', x: 12.6, z: 12, steht: [15.6, 12], person: 'waffenhaendler', wach: true, blick: O, aktion: 'Mit dem Waffenhändler sprechen', wer: 'Waffenhändler', laden: 'waffenstadt', text: ['Bögen nur für Jäger, Klingen nur für Bürger. Was davon bist du? Ach, sag es nicht. Sag nur, was du zahlst.'] },
  { id: 'ruestung', x: 12.6, z: 1, steht: [15.6, 1], person: 'ruestungshaendlerin', wach: true, blick: O, aktion: 'Mit der Rüstungshändlerin sprechen', wer: 'Rüstungshändlerin', laden: 'ruestung', text: ['Seit die Tore strenger bewacht werden, will jeder ein Kettenhemd. Niemand sagt, wovor er sich fürchtet.'] },
  { id: 'kaufmann', x: -12.6, z: 8, steht: [-15.6, 8], person: 'haendler', wach: true, blick: -O, aktion: 'Mit dem Allgemeinen Händler sprechen', wer: 'Allgemeiner Händler', laden: 'haendler', text: ['Federn, Seile, Brot, Feuersteine: Was ein Reisender braucht, habe ich. Was er nicht braucht, kaufe ich ihm ab.'] },
  { id: 'kraemer', x: -12.6, z: -3, steht: [-15.6, -3], person: 'marktfrau', wach: true, blick: -O, aktion: 'Mit der Kräuterhändlerin sprechen', wer: 'Kräuterhändlerin', laden: 'kraeuter', text: ['Salbei gegen Husten, Beinwell gegen Schläge. Gegen die Männer mit den Kapuzen habe ich nichts.'] },

  // ---------- Das vermisste Kind ----------
  {
    id: 'mutter', x: -66, z: 71.4, person: 'baeuerin', wach: true, blick: N, aktion: 'Mit der weinenden Frau sprechen', wer: 'Mutter',
    text: ['Mein Junge ist weg. Seit gestern. Er spielt immer an den Schächten, ich habe es ihm hundertmal verboten.', 'Er kennt da unten einen großen Raum mit Säulen, hat er gesagt, genau unter dem Markt. Bitte. Die Wache hat mich ausgelacht.'],
    zeigt: ['junge'],
  },
  {
    id: 'junge', x: 9, z: 15, y: TIEF, person: 'kind', wach: true, geht: true, blick: 0.8, aufgabe: 'kind', nach: 'mutter', aktion: 'Dem Jungen helfen', wer: 'Verirrter Junge',
    text: ['Bist du ein echter Bogenschütze? Ich hab mich nicht verlaufen! Ich hab nur vergessen, welcher Gang der richtige ist.', 'Da oben war ein Mann mit Kapuze, der hat mich verfolgt. Aber jetzt geh ich heim. Ganz schnell.'], zeigt: ['mutter2'],
  },
  {
    id: 'mutter2', x: -66, z: 71.4, aufgabe: 'kind', nach: 'junge', aktion: 'Von dem Jungen erzählen', wer: 'Mutter',
    text: ['Er ist gerade zur Tür hereingerannt, schwarz von oben bis unten. Ich weiß nicht, wie ich dir danken soll.', 'Mein Mann hat das getragen, bevor sie ihn holten. Es sind gute Armschienen. Nimm sie.'], gibt: { ausruestung: 'armschienen', muenzen: 10 },
  },

  // ---------- Steckbriefe ----------
  ...TAFELN.map(([x, z, blick], i) => ({ id: `sb${i}`, x, z, blick, sammel: 'steckbrief', aufgabe: 'steckbriefe', nach: 'edric', aktion: 'Steckbrief abreißen', frevel: true })),

  // ---------- Truhen auf Dächern, Wehrgang und im Untergrund ----------
  truhe('t1', 24, 53.5, 0, { muenzen: 30, pfeile: 8 }),
  truhe('t2', 43, -79, O, { muenzen: 35, kraeuter: 1 }),
  truhe('t3', 97.8, -60, -O, { muenzen: 30, pfeile: 10 }),
  truhe('t4', -97.8, -56, O, { muenzen: 40, kraeuter: 2 }),
  { id: 'v1', versteckt: true, x: -66.6, z: 8, y: TIEF, truhe: true, blick: O, aktion: 'Beute der Diebe öffnen', gibt: { muenzen: 55, steine: 3 } },
  { id: 'v2', versteckt: true, x: -40.6, z: -50, y: TIEF, truhe: true, blick: O, aktion: 'Truhe öffnen', gibt: { muenzen: 25, kraeuter: 2 } },

  { id: 'werk1', x: -68, z: 29, werkbank: true },
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[-84, 31], [12, 112], [-26, 70], [72, 62]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[-64, 32], [-14, 116], [84, 88], [-70, -62]]),
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[-70, -70], [-78, -58], [18, 122], [-20, 128], [33, -20]]),
  ...quests.PUNKTE,
]

const w = (id, art, weg, blick, mehr = {}) => ({ id, art, weg, blick, duldet: true, ...mehr })

export const SOLDATEN = [
  // Südtor, Königsstraße, Königstor
  w('to1', 'wache', [[-3.6, 99.5]], N),
  w('to2', 'wache', [[3.6, 99.5]], N),
  w('ks1', 'schwert', [[-3, 82], [-3, 34]]),
  w('ks2', 'schwert', [[-1.4, 82], [-1.4, 34]]),
  w('ks5', 'schwert', [[-3, 84]], 0, { folgt: 'ks1' }),
  w('ks3', 'ritter', [[3, -20], [3, -78]]),
  w('ks4', 'schwert', [[1.4, -20], [1.4, -78]]),
  w('kt1', 'ritter', [[-3.4, -87]], N),
  w('kt2', 'ritter', [[3.4, -87]], N),
  // Marktplatz
  w('ma1', 'wache', [[-17, 27]], -0.8),
  w('ma2', 'schwert', [[10.5, -8.2], [-11.4, -8.2], [-11.4, 16], [10.5, 16]]),
  // Viertel
  w('w1', 'schwert', [[-52, 46], [-86, 46]]),
  w('w2', 'schwert', [[-50, 84], [-50, 50], [-50, 12]]),
  w('w3', 'bogen', [[-50, -4], [-50, -40], [-20, -40], [-50, -40]]),
  w('h1', 'soeldner', [[-88, 7], [-56, 6]]),
  w('o1', 'soeldner', [[54, 46], [88, 46]]),
  w('o2', 'schwert', [[50, 84], [50, 12]]),
  w('o3', 'ritter', [[50, -2], [50, -38]]),
  w('o4', 'schwert', [[56, -40], [88, -40]]),
  w('ka1', 'wache', [[-34, -46.4]], N),
  w('ka2', 'wache', [[-26, -46.4]], N),
  // Wehrgang
  w('mu1', 'bogen', [[97.8, -34], [97.8, -26]], O, { y: STADT.wehrgang }),
  w('mu2', 'bogen', [[-97.8, -44], [-97.8, -34]], -O, { y: STADT.wehrgang }),
  // Ratskanzlei
  w('rk1', 'wache', [[23.2, -43.4]], N),
  w('rk2', 'wache', [[28.8, -43.4]], N),
  w('rk3', 'schwert', [[18, -50], [34, -50]]),
  w('rk4', 'ritter', [[21, -61.6], [29, -61.6]]),
  w('rk5', 'hauptmann', [[33.4, -61]], N),
  w('rk6', 'wache', [[32, -66.4]], N),
  w('rk7', 'bogen', [[18.6, -60], [18.6, -71], [22, -71], [22, -58.5]], O, { y: KANZLEI.h }),
  // Malrecs Spione unter den Leuten
  w('sp1', 'spion', [[8, 20], [-8, 22], [-11, 2], [6, -6]]),
  w('sp2', 'spion', [[-26, 22.8]], 0),
  w('sp3', 'spion', [[-61, 58], [-61, 75.5], [-79, 75.5], [-61, 75.5]]),
  w('sp4', 'spion', [[50, -6], [50, 6], [80, 6], [50, 6]]),
  w('sp5', 'spion', [[-18, -45], [-42, -45], [-42, -52], [-42, -45]]),
  // Diebesbande unter dem Handwerkerviertel
  { id: 'di1', art: 'bandit', weg: [[-60, 34], [-60, 26]], y: TIEF },
  { id: 'di2', art: 'bandit', weg: [[-64, 16], [-56, 16]], y: TIEF },
  { id: 'di3', art: 'banditbogen', weg: [[-55, 9]], blick: 2.4, y: TIEF },
  { id: 'di4', art: 'bandit', weg: [[-64, 9]], blick: -2.4, y: TIEF },
  { id: 'di5', art: 'bandit', weg: [[-58, 12], [-62, 10]], y: TIEF, schlaf: { darf: true, blick: 0.6 } },
  // Der Kanal zur Kanzlei wird bewacht.
  { id: 'kn1', art: 'schwert', weg: [[0, -50], [0, -18]], y: TIEF },
  { id: 'kn2', art: 'wache', weg: [[8, -58]], blick: O, y: TIEF },
]

const SAGT = {
  buerger: ['Die Steuern steigen, das Brot schrumpft. Aber die Kathedrale bekommt neue Fenster.', 'Früher kannte man die Torwachen beim Namen. Jetzt sind es lauter fremde Gesichter.', 'Schau nach Norden. Die Burg des Königs steht genau über dem Wasserfall.'],
  frau: ['Rede nicht mit den Männern in den Kapuzen. Und wenn du musst, rede vom Wetter.', 'Auf dem Markt sagen sie, im Süden brennen Dörfer. Niemand sagt, wer sie anzündet.', 'Den König hat seit dem Frühjahr keiner mehr gesehen. Nur seine Berater.'],
  reich: ['Ein Bogen, hier? Das Gesindel nimmt den Hintereingang.', 'Die Ratskanzlei arbeitet neuerdings bis tief in die Nacht. So viel Fleiß ist verdächtig.', 'Man sagt, über unsere Dächer laufen nachts Diebe. Und trotzdem lässt der Dachdecker seine Leiter stehen.'],
  arm: ['Hast du eine Münze? Nein? Dann wenigstens eine gute Nachricht?', 'Unter uns liegt noch eine Stadt. Die ist ehrlicher als die hier oben.', 'Wer hier krank wird, geht zu den Mönchen. Wer verhaftet wird, geht nirgendwo mehr hin.'],
  hand: ['Aus dem Weg, das ist schwer!', 'Hundert Schlösser für die Kanzlei. Wer so viele Türen abschließt, hat viel zu verstecken.', 'In der Nacht klopft es unter dem Pflaster. Ratten sind das nicht.'],
  kind: ['Ich bin schon mal bis aufs Dach geklettert!', 'Mein Bruder sagt, im Kanal wohnt ein Drache. Stimmt aber nicht. Glaub ich.'],
}
/** liste: [Figur, Wegpunkte...]. Jeder beginnt mit einem anderen Satz. */
const leute = (praefix, saetze, liste, mehr = {}) =>
  liste.map(([art, ...weg], i) => {
    const s = SAGT[saetze]
    const ab = i % s.length
    return { id: `${praefix}${i}`, art, weg, blick: i * 1.7, sagt: [...s.slice(ab), ...s.slice(0, ab)], tempo: art === 'kind' ? 2.4 : 1 + (i % 4) * 0.12, ...mehr }
  })

export const BEWOHNER = [
  // Königsstraße
  ...leute('ka', 'buerger', [
    ['buerger', [-4.6, 80], [-4.6, 28]], ['haendler', [4.8, 28], [4.8, 78]], ['buerger', [2.6, 70], [2.6, 30]], ['alter', [-5.2, 57]], ['knecht', [1, 90], [1, 24]],
    ['buerger', [-4.8, -20], [-4.8, -76]], ['buerger', [5, -70], [5, -22]], ['moench', [-4, -36], [-6, -40], [-28, -42]], ['buerger', [5.4, 62]], ['haendler', [4.4, 48], [3.6, 88]],
  ]),
  ...leute('kb', 'frau', [
    ['buergerin', [-2.4, 74], [-2.4, 28]], ['magd', [3.8, 28], [3.8, 66]], ['buergerin', [5.6, 60.6]], ['magd', [-5, -30], [-5, -60]], ['buergerin', [-5.2, 55.6]], ['buergerin', [4, -34], [4, -66]],
  ]),
  // Marktplatz
  ...leute('mb', 'buerger', [['buerger', [8, 8], [-8, 10], [4, 19]], ['knecht', [-10, 20], [-9, -8]], ['haendler', [9.4, 14.4]], ['fischer', [-9.6, 5]], ['buerger', [2, -8], [12, -8], [-6, 1]], ['alter', [4.4, 9]]]),
  ...leute('mf', 'frau', [['buergerin', [-9, -1], [10, 3], [5, 20]], ['magd', [-9.6, 13]], ['buergerin', [9.6, 3.4]], ['magd', [10, 19], [10, -8]], ['buergerin', [-4, 24], [6, 14]]]),
  ...leute('mk', 'kind', [['kind', [8, 16], [-7.5, 14], [-7.5, -5], [8, -5]], ['kind', [-8, 6], [-4, 15], [8, 15]]]),
  // Taverne
  ...leute('ta', 'hand', [['knecht', [-25.8, 13.6]], ['schmied', [-26.6, 19.4]]]),
  // Armenviertel
  ...leute('ar', 'arm', [['bettler', [-59, 48.4]], ['bettler', [-78, 60]], ['baeuerin', [-61, 76], [-79, 76]], ['alter', [-66, 60], [-80, 59]], ['bettler', [-50.5, 66], [-49, 52]], ['knecht', [-61, 60], [-61, 76]]]),
  ...leute('ak', 'kind', [['kind', [-62, 59], [-80, 60], [-73, 62]]]),
  // Handwerker
  ...leute('ha', 'hand', [['knecht', [-60, 5], [-86, 8]], ['schmied', [-66, 20]], ['knecht', [-84, 27], [-64, 27]], ['mueller', [-50.6, 30], [-50, 4]]]),
  // Wohnviertel
  ...leute('wo', 'frau', [['buergerin', [56, 46], [86, 46]], ['magd', [50.6, 60], [50.6, 20]], ['baeuerin', [70, 60], [82, 62]], ['magd', [20, 46], [38, 46]]]),
  // Ratsherren
  ...leute('re', 'reich', [['adliger', [56, -41], [84, -41]], ['dame', [51, -34], [51, -6]], ['adliger', [70, 5], [86, 5]], ['dame', [60, 6.6]], ['adliger', [50.8, -50], [50.8, -76]], ['dame', [68, -11.5], [84, -11.5]]]),
  // Kathedrale und Garten
  ...leute('ca', 'buerger', [['moench', [-30, -46], [-30, -58]], ['moench', [-70, -66], [-80, -70]], ['buerger', [-29.4, -65]]]),
  // Schwarzmarkt
  ...leute('sm', 'arm', [['schmuggler', [-79, 46]], ['bettler', [-83, 38.4]], ['schmuggler', [-82, 53.4]]], { y: TIEF }),
]

export const TIERE = []
