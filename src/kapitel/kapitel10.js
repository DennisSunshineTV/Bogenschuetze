// Kapitel 10: Texte, Orte, Aufgaben, Gegner und Entscheidungen. Norden ist -z, Maße in Metern. Die Enden stehen in enden.js.
// Die Felder sind in kapitel1.js bis kapitel9.js erklärt. Zusätzlich hier:
// PUNKTE.kommt: die Person erscheint erst nach diesem Punkt. PUNKTE.film: Zwischensequenz nach dem Benutzen.
// ORTE.rechteck: [x0, z0, x1, z1] statt eines Kreises, hoch: nur über der Erde auf der Mauer.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel10.js'

const quests = plane(QUESTS)
export { QUESTS }

import { MAUER, RAEUME, STAMM, TIEF, UNTEN } from './festungsplan.js'

const O = Math.PI / 2
const N = Math.PI

/** Wie das Spiel ausgeht: wer das Reich führt. */
const ENDEN = {
  ysolde: 'Avaron ist frei. Königin Ysolde trägt die Krone, und zum ersten Mal seit Jahren brennen in Valenfurt die Laternen, weil jemand feiert.',
  rat: 'Avaron ist frei. Die Krone ist zerbrochen, und an ihrer Stelle tagt ein Rat aus Bauern, Bergleuten, Jägern und Herren. Er streitet jeden Tag. Niemand muss ihn fürchten.',
  lorian: 'Lorian trägt die schwarze Krone. Das Land ist still. Auf den Mauern von Nachtfels wehen neue Banner, und in den Dörfern hängt man abends wieder die Fenster zu.',
}

export const KAPITEL = {
  nummer: 10,
  titel: 'Das Ende der Schatten',
  einleitung:
    'Nachtfels. Drei Nächte schon liegt das Heer vor dem Graben, und das Tor bleibt zu. Ein Trupp, der heimlich hineinwollte, kam nicht zurück. Die Krähe war dabei, und Edric. Lorian muss in die Festung, die Zugbrücke öffnen und dem Mann gegenübertreten, der Schattenhain verbrennen ließ.',
  ende: (wahl) => ENDEN[wahl.krone] ?? ENDEN.ysolde,
  figurenSicht: 75,
  leute: 'Kämpfer des Widerstands',
}

export const START = { x: 0, z: 128, blick: 0 }
export const UMRISS = [[-MAUER.x, MAUER.z0], [MAUER.x, MAUER.z0], [MAUER.x, MAUER.z1], [-MAUER.x, MAUER.z1]]
export const WEGE = [[[0, 142], [0, 112], [0, 94]], [[-2, 112], [-24, 110], [-41, 113]], [[-24, 110], [-38, 101], [-46, 97]]]
// Die verborgene Stube fehlt auf der Karte.
export const PLAN = {
  oben: RAEUME.filter((q) => q.id !== 'geheim').map((q) => q.r),
  unten: UNTEN.map((q) => q.r),
}

const ort = (id, name, x, z, r, mehr = {}) => ({ id, name, x, z, r, flach: false, unten: false, ...mehr })
export const ORTE = [
  ort('belagerung', 'Belagerungslager', 0, 112, 16),
  ort('friedhof', 'Verfallene Kapelle', -42, 114, 8),
  ort('wehrgang', 'Wehrgang', -30, 82, 4, { rechteck: [-61, 80, 61, 84], hoch: true, geheim: true }),
  ort('vorhof', 'Vorhof', 0, 62, 13),
  ort('kaserne', 'Kaserne', 46, 67, 7, { geheim: true }),
  ort('waffenlager', 'Waffenlager', -46, 67, 7, { geheim: true }),
  ort('innenhof', 'Innenhof', 0, 27, 12),
  ort('vorhalle', 'Schwarze Vorhalle', 0, 1, 7),
  ort('kammer', 'Malrecs Kammer', -25, -1, 7, { geheim: true }),
  ort('geheim', 'Verborgene Stube', -25, -17, 4, { geheim: true }),
  ort('schatz', 'Schatzkammer', 25, -1, 6, { geheim: true }),
  ort('rittersaal', 'Rittersaal', 0, -25, 9),
  ort('ruestkammer', 'Rüstkammer der Elite', 25, -24, 7, { geheim: true }),
  ort('thron', 'Dunkler Thronsaal', 0, -64, 14),
  ort('tunnel', 'Tunnel der Totengräber', -42, 90, 12, { unten: true, geheim: true }),
  ort('verlies', 'Verlies von Nachtfels', 0, 60, 12, { unten: true }),
  ort('gruft', 'Gruft der Grenzwacht', 0, 15, 8, { unten: true, geheim: true }),
  ...quests.ORTE,
]

export const AUFGABEN = [
  { id: 'eindringen', text: 'Dringe in die Festung ein', ziel: 1, zaehlt: 'einer', orte: ['wehrgang', 'verlies', 'vorhof'] },
  { id: 'gefangene', text: 'Befreie die gefangenen Verbündeten', ziel: 4, nach: 'ysolde' },
  { id: 'bruecke', text: 'Lass die Zugbrücke herunter', ziel: 1, nach: 'ysolde' },
  { id: 'verteidiger', text: 'Besiege die letzten Verteidiger', ziel: 3, zaehlt: 'besiegt', ids: ['e_hof', 'e_innen', 'e_saal'], nach: 'winde' },
  { id: 'thronsaal', text: 'Öffne den Thronsaal', ziel: 1, nach: 'e_saal' },
  { id: 'malrec', text: 'Besiege Lord Malrec', ziel: 1, zaehlt: 'besiegt', ids: ['malrec'], nach: 'throntor' },
  { id: 'schicksal', text: 'Entscheide über das Schicksal von Avaron', ziel: 2, nach: 'malrec' },
  { id: 'heimkehr', text: 'Der Anbruch einer neuen Zeit: Kehre nach Valenfurt zurück', ziel: 1, zaehlt: 'wahl', wahl: 'rolle', nach: 'kapitel:fertig', zusatz: true },
  // Nebenmissionen
  { id: 'tagebuch', text: 'Finde die Seiten aus Malrecs Tagebuch', ziel: 4, nach: 'ysolde', freiwillig: true, belohnung: { kraeuter: 2 } },
  { id: 'legenden', text: 'Finde die legendäre Ausrüstung der Festung', ziel: 3, freiwillig: true },
  { id: 'truhen', text: 'Finde die Truhen von Nachtfels', ziel: 5, freiwillig: true },
]

const truhe = (id, x, z, blick, gibt, mehr) => ({ id, x, z, aufgabe: 'truhen', truhe: true, blick, aktion: 'Truhe öffnen', gibt, ...mehr })
const legende = (id, x, z, blick, stueck, wer, text, mehr) => ({ id, x, z, aufgabe: 'legenden', truhe: true, blick, aktion: 'Truhe öffnen', gibt: { ausruestung: stueck, pfeile: 10 }, wer, text, ...mehr })
const seite = (id, x, z, text, mehr) => ({ id, x, z, sammel: 'dokument', aufgabe: 'tagebuch', aktion: 'Tagebuchseite lesen', wer: 'Malrecs Tagebuch', text, ...mehr })
const fundort = (art, aktion, gibt, orte) => orte.map(([x, z, y], i) => ({ id: `${art}${i}`, x, z, y, aktion, sammel: art, gibt }))
/** Gefangene hinter den Gittern des Verlieses. */
const zelle = (id, x, person, wer, text) => ({
  id, x, z: 49.4, y: TIEF, personX: x, personZ: 45, person, blick: N, radius: 2, aufgabe: 'gefangene', schalter: id, frei: ['kerkerschluessel'],
  gesperrt: 'Verschlossen. Die Schlüssel hängen in der Wachstube im Osten.', aktion: 'Zelle aufschließen', wer, text,
})

export const PUNKTE = [
  // ---------- Lager vor dem Graben ----------
  {
    id: 'ysolde', x: -3.6, z: 118, person: 'prinzessin', wach: true, blick: -O, markiert: true, aktion: 'Mit Ysolde sprechen', wer: 'Prinzessin Ysolde',
    text: (wahl) => [
      'Drei Nächte. Der Graben ist zu tief zum Waten und die Mauer zu dick für unsere Triböcke. Solange die Brücke oben ist, sitzt er da drin und lacht.',
      'Gestern sind vier von uns im Dunkeln los: die Krähe, Edric, der Vormann der Bergleute und Tam aus Birkenried, der kaum einen Bogen halten kann. Keiner ist zurück.',
      wahl.koenig ? 'Mein Vater wollte mitgehen. Ich habe ihm das Schwert weggenommen. Er hat gelacht. Zum ersten Mal seit einem Jahr.' : 'Heute kam ein Bote aus Valenfurt. Mein Vater atmet noch. Mehr stand nicht in dem Brief.',
      'Es gibt zwei Wege. Im Westen liegt ein Baum über dem Graben, von dort kommt man die Mauer hinauf. Und unter der alten Kapelle soll ein Gang der Totengräber bis ins Verlies führen.',
      'Lass die Brücke herunter, und wir sind bei dir. Alle.',
    ],
    zeigt: ['kapelle', 'baum', 'winde', 'z_verlies'],
  },
  { id: 'kapelle', x: -42, z: 116.8, bis: ['verlies', 'tunnel', 'wehrgang', 'vorhof'], nach: 'ysolde' },
  { id: 'baum', x: STAMM.x, z: 96, bis: ['verlies', 'wehrgang', 'vorhof'], nach: 'ysolde' },
  { id: 'z_verlies', x: 0, z: 60, y: TIEF, bis: ['verlies'], nach: 'ysolde' },
  {
    id: 'marte', x: 6.6, z: 116, person: 'muellerin', wach: true, blick: 0.6, aktion: 'Mit Schulzin Marte sprechen', wer: 'Schulzin Marte',
    text: (wahl) => [
      'Tam ist der Sohn meiner Schwester. Sechzehn. Er hat gesagt, er hält nur die Laterne.',
      wahl.r_deserteure === 'schattenhain' ? 'Die Männer, die in Schattenhain dabei waren, stehen heute ganz vorn. Sie haben darum gebeten.' : 'Wenn du ihn siehst, sag ihm, dass ich nicht böse bin. Ich bin es, aber sag es ihm nicht.',
    ],
  },
  { id: 'feldschmied', x: 13.4, z: 112, steht: [16, 112], person: 'brennar', wach: true, tut: 'haemmern', blick: O, aktion: 'Mit Brennar sprechen', wer: 'Brennar', laden: 'heerlager', text: ['Letzte Gelegenheit, Lorian. Danach schmiede ich nur noch Pflüge. Und vielleicht eine Krone, wenn jemand eine braucht.', 'Bring mir, was du an Holz, Steinen und Fellen hast. Ich hole aus Bogen, Klinge und Rüstung heraus, was drin ist.'] },
  { id: 'koch', x: -13, z: 121, person: 'wirt', wach: true, blick: -O, aktion: 'Mit dem Lagerkoch sprechen', wer: 'Lagerkoch', laden: 'wirt', text: ['Heute gibt es Eintopf mit Fleisch. Frag nicht. Iss, bevor du da hineingehst.'] },
  { id: 'werk1', x: 5, z: 122, werkbank: true },

  // ---------- Verlies ----------
  {
    id: 'lausch', x: 16.4, z: 60.5, y: TIEF, radius: 5, zeigt: ['kerkerschluessel'],
    lausch: [
      ['Wache', 'Hörst du das? Er geht wieder auf und ab. Die ganze Nacht.'],
      ['Hauptmann', 'Er schläft nicht mehr, seit der General tot ist.'],
      ['Wache', 'Man sagt, der Schatten steht jetzt vor seiner Tür. Der Mann ohne Gesicht.'],
      ['Hauptmann', 'Im Rittersaal. Und das Hoftor bewacht der Vogt persönlich. Ohne seinen Schlüssel kommt keiner in den Innenhof.'],
      ['Wache', 'Und wenn sie es doch schaffen?'],
      ['Hauptmann', 'Dann bin ich froh, dass ich hier unten sitze.'],
    ],
  },
  { id: 'kerkerschluessel', x: 28, z: 57.4, y: TIEF, hoch: 0.87, sammel: 'schluessel', aktion: 'Schlüssel des Verlieses nehmen', zeigt: ['c_kraehe', 'c_edric', 'c_vormann', 'c_tam'] },
  zelle('c_kraehe', -15.5, 'kraehe', 'Die Krähe', [
    'Du hast dir Zeit gelassen. Ich habe inzwischen die Steine gezählt. Es sind vierhundertzwölf, und einer davon ist lose.',
    'Hör zu. Ich habe Malrecs Handschrift gesehen, auf Seiten, die er hier überall versteckt. Er war nicht immer das, was er jetzt ist. Lies sie, bevor du ihm gegenüberstehst.',
    'Und in seiner Kammer steht ein Regal, hinter dem es zieht. Das Buch ohne Titel.',
  ]),
  zelle('c_edric', -8.5, 'gefangener', 'Edric Hollen', [
    'Schon wieder eine Zelle. Langsam kenne ich mich aus.',
    'Der Kerl am Hoftor ist der Eiserne Vogt. Langsam, aber wenn er trifft, stehst du nicht mehr auf. Lass ihn ausholen und geh zur Seite.',
    'Wir halten uns bereit. Sobald die Brücke fällt, holen uns die anderen hier heraus.',
  ]),
  zelle('c_vormann', 8.5, 'schmuggler', 'Vormann der Bergleute', (wahl) => [
    wahl.r_berg === 'geschont' ? 'Du hast gesagt, wir sollen zu Hause bleiben. Ich hätte auf dich hören sollen. Aber dann hätte ich das hier verpasst.' : 'Eisenklamm, Nachtfels … Ich sammle Gefängnisse. Danke, Lorian. Zum zweiten Mal.',
    'Nördlich von hier liegt eine Gruft, und dahinter ein Stollen. Alte Arbeit, sauber abgestützt. Er endet unter der Schatzkammer. Bergmannsehrenwort.',
  ]),
  zelle('c_tam', 15.5, 'junge', 'Tam aus Birkenried', [
    'Ich hab nichts gesagt! Sie haben gefragt, wie viele wir sind, und ich hab gesagt: mehr als ihr.',
    'Bist du wirklich der aus Schattenhain? Meine Tante sagt, du triffst eine Münze auf hundert Schritt. … Ist sie böse auf mich?',
  ]),

  // ---------- Zugbrücke und Tore ----------
  { id: 'winde', x: 8, z: 81, y: MAUER.hoch, radius: 2.4, aufgabe: 'bruecke', nach: 'ysolde', aktion: 'Zugbrücke herunterlassen', schalter: 'bruecke', laut: 30, film: [
    { von: [16, 5, 104], nach: [9, 4, 101], blick: [0, 6, 84], blickNach: [0, 1, 88], dauer: 5.5, musik: 'kampf', text: 'Die Ketten kreischen. Zum ersten Mal seit fünfzehn Jahren fällt die Brücke von Nachtfels.' },
    { von: [2, 3.4, 104], nach: [0, 3, 94], blick: [0, 3, 70], dauer: 4.5, musik: 'kampf', text: '„Avaron!“ Und dann rennen sie, alle auf einmal.' },
  ], zeigt: ['torschluessel', 'z_hof'] },
  { id: 'z_hof', x: 0, z: 60, nach: 'winde', bis: ['vorhof'] },
  { id: 'torschluessel', x: 0, z: 50, bei: 'vogt', nach: 'vogt', radius: 2.4, aktion: 'Schlüssel des Vogts nehmen', zeigt: ['gittertor'] },
  { id: 'gittertor', x: 0, z: 45, radius: 2.8, frei: ['torschluessel'], gesperrt: 'Das Hoftor ist verschlossen. Den Schlüssel trägt der Eiserne Vogt.', aktion: 'Hoftor aufschließen', schalter: 'gittertor' },
  { id: 'z_saal', x: 0, z: -25, nach: 'e_innen', bis: ['rittersaal'] },
  { id: 'regal', x: -25, z: -9, radius: 1.8, aktion: 'Das Buch ohne Titel herausziehen', schalter: 'regal' },
  { id: 'schatztuer', x: 13.2, z: 1, radius: 2, frei: ['schatzschluessel'], gesperrt: 'Drei Schlösser und kein Griff. Der Schlüssel muss in Malrecs Kammer sein.', aktion: 'Schatzkammer aufschließen', schalter: 'schatz' },
  { id: 'schatzschluessel', x: -29.4, z: -6, hoch: 0.87, sammel: 'schluessel', aktion: 'Schlüssel zur Schatzkammer nehmen', zeigt: ['schatztuer'] },
  {
    id: 'throntor', x: 0, z: -38.6, radius: 2.8, aufgabe: 'thronsaal', nach: 'e_saal', braucht: ['gefangene', 'bruecke', 'verteidiger', 'haupt:herrschaft', 'haupt:geheimnisse'], gesperrt: 'Den Thronsaal öffnen', ruhig: true, aktion: 'Den Thronsaal öffnen', schalter: 'throntor', wer: 'Lorian', zeigt: ['konfrontation'],
    text: ['Hinter dem Gold ist es still. Keine Wachen, keine Schritte. Nur Regen auf hohem Glas.', '„Wir halten den Saal“, sagt jemand hinter ihm. „Geh. Das ist deiner.“', 'Lorian denkt an Schattenhain. Dann legt er beide Hände an das Tor.'],
    film: [
      { von: [0, 3, -45], nach: [0, 2.4, -58], blick: [0, 2.6, -78], dauer: 6, musik: 'wachsam', text: 'Der Saal ist leer bis auf einen.' },
      { von: [3.4, 1.8, -65.5], nach: [1.6, 1.7, -66.8], blick: [0, 1.6, -70], dauer: 5, musik: 'wachsam', text: 'Er dreht sich nicht um. Er hat die Schritte gezählt.' },
    ],
  },

  // ---------- Lord Malrec ----------
  {
    id: 'konfrontation', x: 0, z: -66, steht: [0, -70], person: 'malrec', wach: true, geht: true, blick: N, radius: 4.6, nach: 'throntor', aktion: 'Lord Malrec gegenübertreten', wer: 'Lord Malrec',
    text: (wahl) => [
      'Der Jäger aus Schattenhain. Setz dich, wenn du willst. Nein? Sie wollen alle stehen.',
      wahl.verhoer === 'gnade' ? 'Du hast Grauwald leben lassen. Er hat es mir geschrieben, aus dem Kerker. Er versteht es nicht. Ich auch nicht.' : 'Du hast Grauwald gerichtet. Eigenhändig. Siehst du? Es fällt leichter, als man denkt.',
      'Weißt du, was das hier war? Nachtfels war die letzte Burg der Grenzwacht. Sieben Mann, ein Winter, und kein Brot aus Valenfurt. Sechs habe ich begraben. Dem siebten haben sie ein Amt versprochen, wenn er still ist.',
      'Ich war nicht still. Also: Was willst du von mir hören, bevor es zu Ende geht?',
    ],
    wahl: [
      { text: 'Warum Schattenhain?', wert: 'warum', antwort: ['Weil es am Weg lag. Du hast auf einen großen Grund gehofft. Den hat es nie gegeben. Das ist das Schlimmste daran, nicht wahr?', 'Zieh deinen Bogen.'] },
      { text: '(Die Tagebuchseiten vor ihn legen)', wert: 'tagebuch', braucht: 'tagebuch', trifft: ['malrec', 0.8], antwort: ['Wo hast du … Das ist lange her. Der Mann, der das schrieb, ist im Schnee geblieben.', '(Seine Hand am Schwert zittert. Nur einen Augenblick.)', 'Genug.'] },
      { text: '(Schweigen und die Sehne spannen)', wert: 'schweigen', antwort: ['Gut. Worte hat es genug gegeben.'] },
    ],
  },
  {
    id: 'urteil', x: 0, z: -70, bei: 'malrec', nach: 'malrec', radius: 2.8, aufgabe: 'schicksal', aktion: 'Über Malrec richten', wer: 'Lord Malrec',
    text: [
      '(Das schwarze Schwert liegt zerbrochen auf dem Stein. Malrec kniet.)',
      'Fünfzehn Jahre. Weißt du, was ich gedacht habe, als dein Dorf brannte? Nichts. Ich habe an Holz gedacht. Wie viel wir für den Winter brauchen.',
      'Na los. Alle, die du verloren hast, sehen dir zu.',
    ],
    wahl: [
      { text: 'Sie sollen dich ansehen. Vor Gericht, jeden einzelnen Tag.', wert: 'gnade', antwort: ['… Das ist grausamer als der Pfeil.', '(Er legt die Hände auf den Rücken. Auf einmal wirkt er sehr alt.)'] },
      { text: 'Für Schattenhain. (Ihn richten)', wert: 'rache', faellt: 'malrec', antwort: ['Ja. So habe ich auch …', '(Der Regen auf dem Glas klingt plötzlich sehr laut.)'] },
    ],
    zeigt: ['krone'],
  },
  {
    id: 'krone', x: 0, z: -78.4, steht: [2.6, -72.4], person: 'prinzessin', kommt: 'urteil', wach: true, blick: N, radius: 3, aufgabe: 'schicksal', nach: 'urteil', zuletzt: true, gesperrt: 'Die schwarze Krone nehmen', aktion: 'Die schwarze Krone nehmen', wer: 'Prinzessin Ysolde',
    text: (wahl) => [
      '(Auf dem leeren Thron liegt ein Reif aus schwarzem Eisen. Er ist schwerer, als er aussieht. Hinter Lorian füllt sich der Saal.)',
      wahl.urteil === 'gnade' ? 'Er lebt. Du hättest es beenden können, und du hast ihn leben lassen. Ich weiß nicht, ob ich das gekonnt hätte.' : 'Es ist vorbei. Er ist tot. Warum fühlt es sich nicht größer an?',
      wahl.koenig ? 'Mein Vater wird die Krone nicht mehr tragen. Er hat es mir gesagt, bevor ich aufbrach. Er sagte: Frag den Bogenschützen.' : 'Heute Nacht kam die Nachricht. Mein Vater ist eingeschlafen. Es gibt keinen König mehr, Lorian.',
      'Da draußen stehen Bauern, Jäger, Bergleute und Männer, die einmal Rot trugen. Sie folgen nicht mir. Sie folgen dir. Was geschieht mit der Krone?',
    ],
    wahl: [
      { text: 'Sie gehört Euch, Ysolde. Tragt sie besser als er.', wert: 'ysolde', antwort: ['(Sie nimmt den Reif lange nicht an.)', 'Dann nur mit einer Bedingung: Wenn ich je so auf diesem Stuhl sitze wie er, kommst du wieder. Mit dem Bogen.'] },
      { text: '(Die Krone zerbrechen) Avaron braucht keinen Thron.', wert: 'rat', antwort: ['(Das schwarze Eisen springt auf dem Stein in vier Stücke. Niemand sagt etwas. Dann schlägt irgendwo im Saal jemand mit der Hacke auf den Boden, und noch einer, und noch einer.)', 'Ein Rat, also. Aus allen. Das wird furchtbar anstrengend. … Danke.'] },
      { text: '(Die Krone aufsetzen) Nie wieder brennt jemand ein Dorf nieder. Ich sorge dafür.', wert: 'lorian', antwort: ['Lorian? Nimm sie ab. Bitte.', '(Das Eisen ist kalt und passt genau. Einer nach dem anderen sinken sie auf die Knie. Ysolde zuletzt.)', '(Es ist sehr still in Nachtfels.)'] },
    ],
  },

  // ---------- Malrecs Tagebuch ----------
  seite('tb1', 46, 63.8, ['Vierzehnter Tag ohne Nachschub. Wir sind sieben. Ich habe nach Valenfurt geschrieben, zum dritten Mal.', 'Der Schnee liegt bis an die Scharten. Joren macht Witze über gebratene Stiefel. Wir haben gelacht. – R. Malrec, Hauptmann der Grenzwacht'], { hoch: 0.87 }),
  seite('tb2', -8, 15, ['Heute Joren begraben, hier unten bei den Alten. Der Boden oben ist zu hart.', 'Ein Bote ist durchgekommen. Kein Brot. Ein Brief: Man bittet uns um Geduld. Der König richtet ein Fest aus.'], { y: TIEF }),
  seite('tb3', -20.4, 4.6, ['Ich bin allein. Sie haben mir ein Amt am Hof angeboten, wenn ich nicht darüber rede. Ein Amt!', 'Ich habe ja gesagt. Man muss drinnen sein, um eine Tür zu öffnen.'], { hoch: 0.87 }),
  seite('tb4', -29.6, -19.6, ['Sieben Namen in der Rüstung. Meinen habe ich nicht zu Ende geschrieben. Der, dem er gehört, ist mit den anderen erfroren.', 'Was von mir übrig ist, wird dafür sorgen, dass nie wieder ein Reich seine Grenze vergisst. Und wenn es dafür brennen muss.']),

  // ---------- Legenden, Truhen, Vorräte ----------
  legende('l_spitzen', 0, 7.2, 0, 'sternspitzen', 'Grab des siebten Wächters', ['Sechs Gräber und ein leeres siebtes. Darin liegt ein Köcher. Die Spitzen glimmen blau, als hätte jemand den Winterhimmel hineingeschmiedet.'], { y: TIEF }),
  legende('l_panzer', 32.6, -31.6, -O, 'nachtpanzer', 'Rüstkammer der Elite', ['Schwarzer Stahl, dünn wie Papier und zäh wie Leder. Malrecs Schmiede haben zwei davon gemacht. Den anderen trägt er selbst.']),
  legende('l_klinge', -20, -20.6, 0, 'grenzklinge', 'Verborgene Stube', ['Eine schmucklose Klinge mit sieben Kerben. „Wir halten“, steht auf dem Stahl. Malrec hat sie seit fünfzehn Jahren nicht angefasst.']),
  truhe('t1', 54.8, 66, -O, { muenzen: 40, kraeuter: 1 }),
  truhe('t2', -54.8, 74, O, { pfeile: 25, steine: 3 }),
  truhe('t3', 50.8, 49, -O, { muenzen: 30, felle: 3 }),
  truhe('t4', 32.6, -6, -O, { muenzen: 160 }),
  truhe('t5', -44.8, 24, O, { holz: 4, steine: 4, muenzen: 25 }),
  { id: 'pk1', x: 10.4, z: 78.8, truhe: true, blick: N, aktion: 'Pfeilkiste öffnen', gibt: { pfeile: 20, kraeuter: 1 } },
  { id: 'pk2', x: 21.4, z: 40.8, truhe: true, blick: N, aktion: 'Pfeilkiste öffnen', gibt: { pfeile: 20, kraeuter: 1 } },
  { id: 'pk3', x: -11, z: -38.8, truhe: true, blick: 0, aktion: 'Pfeilkiste öffnen', gibt: { pfeile: 25, kraeuter: 3 } },
  { id: 'pk4', x: 6, z: -43.2, truhe: true, blick: N, aktion: 'Pfeilkiste öffnen', gibt: { pfeile: 25, kraeuter: 2 } },
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[-22, 124], [26, 118], [42, 100]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[-34, 122], [-42, 75, TIEF]]),
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[-52, 106], [36, 108], [-49, 118]]),
  ...quests.PUNKTE,
]

export const EREIGNISSE = [
  { id: 'e_hof', nach: 'winde', x: 0, z: 62, r: 24, oben: true, lage: 'Der Vorhof', text: 'Der Eiserne Vogt stellt sich mit seinen Männern in den Hof!', gegner: ['h1', 'h2', 'h3', 'h4', 'h5', 'vogt'], fertig: 'Der Vorhof ist genommen', zeigt: ['torschluessel'] },
  { id: 'e_innen', nach: 'gittertor', x: 0, z: 26, r: 15, oben: true, lage: 'Der Innenhof', text: 'Malrecs Elite hält den Innenhof!', gegner: ['i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7'], fertig: 'Das Portal steht offen', schalterFertig: 'portal', zeigt: ['z_saal'] },
  { id: 'e_saal', nach: 'e_innen', x: 0, z: -25, r: 13, oben: true, lage: 'Malrecs Schatten', text: 'Aus dem Dunkel löst sich ein Mann ohne Gesicht', gegner: ['s1', 's2', 's3', 'schatten'], fertig: 'Niemand steht mehr zwischen Lorian und Malrec', zeigt: ['throntor'] },
]

const trupp = (ereignis, liste) => liste.map(([id, art, x, z]) => ({ id, art, weg: [[x, z]], blick: N, erscheint: `${ereignis}:an`, stuermt: true }))
const aufMauer = (id, x) => ({ id, art: 'elitebogen', weg: [[x, 81.8]], y: MAUER.hoch, blick: N, fest: true })
const unten = (id, art, weg, mehr) => ({ id, art, weg, y: TIEF, ...mehr })
export const SOLDATEN = [
  // Wehrgang
  aufMauer('m1', -30), aufMauer('m2', -20), aufMauer('m3', 26), aufMauer('m4', 40),
  { id: 'm5', art: 'elite', weg: [[-5.6, 81.2], [3, 81.2]], y: MAUER.hoch },
  // Vorhof, Kaserne und Lager
  { id: 'v1', art: 'elite', weg: [[-22, 70], [-6, 70]] },
  { id: 'v2', art: 'elite', weg: [[20, 70], [22, 54]] },
  { id: 'v3', art: 'wache', weg: [[-4.4, 47.4]], blick: N },
  { id: 'v4', art: 'wache', weg: [[4.4, 47.4]], blick: N },
  { id: 'v5', art: 'soeldner', weg: [[42, 66], [51, 66]] },
  { id: 'v6', art: 'schwert', weg: [[-40, 67], [-50, 67]], schlaf: { nachts: true, darf: true, blick: 1.5 } },
  // Tunnel und Verlies
  unten('k1', 'wache', [[-24, 66], [-37, 66]]),
  unten('k2', 'elite', [[-14, 54], [-14, 67], [-5, 67]]),
  unten('k3', 'soeldner', [[5, 54], [5, 67], [14, 67]]),
  unten('k4', 'schwert', [[25, 60.6]], { blick: O, schlaf: { sitzt: true } }),
  unten('kw', 'hauptmann', [[30.6, 60]], { blick: O }),
  unten('k5', 'elite', [[-4, 14.6], [4, 14.6]]),
  // Schmiede, Wachhalle, Obergemächer
  { id: 'w1', art: 'ritter', weg: [[-36, 27]], blick: -O },
  { id: 'w2', art: 'elite', weg: [[34, 27], [42, 27]] },
  { id: 's4', art: 'elite', weg: [[26, -28], [26, -20]] },
  { id: 's5', art: 'elite', weg: [[-20, 1], [-28, 1]] },
  ...trupp('e_hof', [['h1', 'elite', -30, 50], ['h2', 'elite', 30, 50], ['h3', 'ritter', -8, 48], ['h4', 'elitebogen', -28, 46], ['h5', 'elitebogen', 28, 46], ['vogt', 'vogt', 0, 49]]),
  ...trupp('e_innen', [['i1', 'elite', -10, 17], ['i2', 'elite', 10, 17], ['i3', 'ritter', -5, 15], ['i4', 'ritter', 5, 15], ['i5', 'elitebogen', -21, 15], ['i6', 'elitebogen', 21, 15], ['i7', 'elite', 0, 14.6]]),
  ...trupp('e_saal', [['s1', 'ritter', -5, -35], ['s2', 'ritter', 5, -35], ['s3', 'elitebogen', 2, -37.4], ['schatten', 'schatten', 0, -33]]),
  { id: 'malrec', art: 'malrec', weg: [[0, -70]], blick: N, erscheint: 'konfrontation', stuermt: true, kniet: 'urteil' },
  ...[[-14.6, -56], [14.6, -56], [-14.6, -70]].map(([x, z], i) => ({ id: `mh${i}`, art: 'schemen', weg: [[x, z]], erscheint: 'malrec:halb', stuermt: true })),
]

/** Erst warten sie hinter der Brücke, dann stürmen sie den Vorhof und folgen Lorian bis vor den Thronsaal. */
const zug = (id, art, x, z, wenn) => ({
  id, art, wenn,
  einsatz: [
    { heim: [x, z], blick: 0 },
    { ab: 'winde', heim: [x * 2, 68 + (z - 112) * 0.5], blick: 0 },
    { ab: 'e_hof', folgt: true },
    { ab: 'throntor', heim: [x * 2.6, -30 + (z - 112) * 0.6], blick: 0 },
  ],
})
export const VERBUENDETE = [
  zug('ws0', 'soldat', -1.8, 112),
  zug('ws1', 'soldat', 1.8, 112),
  zug('mi0', 'miliz', -1.8, 114),
  zug('jg0', 'jaeger', 1.8, 114),
  zug('ds0', 'miliz', 0, 113, ['r_deserteure']),
  zug('bg0', 'kaempfer', 0, 115, ['r_berg']),
  zug('lw0', 'leibwache', 2.2, 116, ['ysolde', 'leibwache']),
  zug('vt0', 'soldat', -2.4, 116.5, ['quest_trupp']),
  zug('sb0', 'jaeger', -2.8, 114.5, ['quest_schilf']),
  zug('kh0', 'leibwache', -0.6, 117, ['quest_kommandant']),
  zug('vb0', 'leibwache', 0.8, 117, ['quest_verbannte']),
  zug('ru0', 'jaeger', 2.6, 113, ['quest_runa']),
]

export const BEWOHNER = []
export const TIERE = []
