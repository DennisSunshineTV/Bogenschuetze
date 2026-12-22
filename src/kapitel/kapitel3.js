// Kapitel 3: Texte, Orte, Aufgaben, Gegner und Fundsachen. Norden ist -z, Maße in Metern.
// Die Felder von AUFGABEN und PUNKTE sind in kapitel1.js und kapitel2.js erklärt. Zusätzlich hier:
// nach: gibt es erst, wenn dieser Punkt erledigt ist. braucht: erst, wenn diese Aufgaben erfüllt sind.
// frei: erst, wenn diese Gegner besiegt sind. steht: Platz der Person, falls sie nicht auf dem Punkt steht.
// wach: die Person steht und bewegt sich von Anfang an. laden: siehe LAEDEN in charakter/ausruestung.js.
// frevel: Wachen, die das sehen, greifen an. angeln: Angelplatz. ausruestung in gibt: siehe AUSRUESTUNG.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel3.js'

const quests = plane(QUESTS)
export { QUESTS }

import { BEFEHLSHABER } from './kapitel2.js'

const O = Math.PI / 2

export const KAPITEL = {
  nummer: 3,
  angeln: true,
  titel: 'Das Dorf am Fluss',
  einleitung:
    'Lorian erreicht ein Dorf, das unter der Kontrolle königlicher Soldaten steht. Sie dulden Fremde, solange niemand eine Waffe hebt oder ihren Wachposten betritt.',
  ende: 'Lorian erfährt, dass wichtige Dokumente nach Eisenklamm gebracht werden.',
  figurenSicht: 95, // Wachen weiter weg werden nicht gezeichnet
}

export const START = { x: -10, z: 128, blick: -0.06 }

export const ORTE = [
  { id: 'flussdorf', name: 'Dorf am Fluss', x: -22, z: 0, r: 44, y: 1.5, gross: true },
  { id: 'muehle', name: 'Wassermühle', x: 26, z: 10, r: 11, y: 1.4 },
  { id: 'ostufer', name: 'Ostufer', x: 47, z: 10, r: 22, y: 1.6 },
  { id: 'hafen', name: 'Fischereihafen', x: 5, z: 64, r: 13, y: 0.9 },
  { id: 'wache', name: 'Königlicher Wachposten', x: -82, z: -24, r: 20, y: 2 },
  { id: 'hof', name: 'Bauernhof', x: -76, z: 62, r: 26, y: 2 },
  { id: 'oberhof', name: 'Oberer Hof', x: 82, z: -44, r: 21, y: 3 },
  { id: 'abtei', name: 'Abtei', x: 64, z: -106, r: 25, y: 7.5 },
  { id: 'ueberfall', name: 'Hohlweg', x: 106, z: 32, r: 14, geheim: true },
  { id: 'raeuber', name: 'Räuberhöhle', x: 108, z: 76, r: 13, geheim: true },
  { id: 'schmuggler', name: 'Schmugglerhöhle', x: -102, z: -84, r: 13, geheim: true },
  { id: 'kapelle', name: 'Verfallene Kapelle', x: -36, z: -108, r: 12, geheim: true },
  ...quests.ORTE,
]

/** Hier greifen die Wachen jeden an, den sie sehen. */
export const SPERRGEBIETE = [{ x: -82, z: -24, r: 15.5 }]

/** Zwischen diesen beiden Punkten trägt Lorian die Botschaft bei sich und darf Wachen nicht nahe kommen. */
export const BOTE = { von: 'auftrag', bis: 'moench' }

export const FLUSS = {
  punkte: [
    [46, -172, 7], [40, -140, 7], [30, -104, 7], [22, -72, 7], [17, -44, 7], [14.5, -10, 8], [15, 12, 8],
    [18, 34, 9], [24, 62, 15], [34, 90, 13], [46, 118, 13], [56, 146, 14], [64, 172, 14],
  ],
  von: 1.4,
  bis: -1.2,
}

export const HAUPTSTRASSE = [[-10, 150], [-12, 118], [-9, 88], [-12, 60], [-15, 38], [-20, 16], [-20, -4], [-18, -24], [-12, -44], [-4, -74], [-4, -110], [-12, -150]]

export const WEGE = [
  HAUPTSTRASSE,
  [[-19, 14], [2, 20], [16, 21], [32, 20], [46, 8], [70, 2], [92, 20], [106, 32], [140, 46]],
  [[-13, -42], [0, -47], [18, -48], [38, -60], [54, -80], [60, -88]],
  [[-19, -18], [-32, -32], [-52, -34], [-66, -26]],
  [[-17, 30], [-44, 46], [-64, 57]],
  [[-12, 60], [0, 64], [12, 64]],
  [[52, 5], [64, -18], [76, -38]],
  [[80, -50], [78, -72], [66, -88]],
  [[106, 32], [112, 50], [108, 64]],
  [[-4, -76], [-20, -94], [-34, -104]],
]

export const AUFGABEN = [
  { id: 'bewohner', text: 'Sprich mit Dorfbewohnern', ziel: 5 },
  { id: 'schmied', text: 'Suche den Schmied auf', ziel: 1 },
  { id: 'ausruestung', text: 'Besorge neue Ausrüstung', ziel: 3, zaehlt: 'ausruestung', nach: 'schmied' },
  { id: 'haendler', text: 'Rette den Händler vor den Banditen', ziel: 1, nach: 'marktfrau' },
  { id: 'botschaft', text: 'Überbringe die geheime Botschaft', ziel: 2, nach: 'wirt' },
  // Nebenmissionen
  { id: 'reusen', text: 'Birg die Reusen des Fischers', ziel: 3, nach: 'fischer', freiwillig: true, belohnung: { muenzen: 20, fische: 2 } },
  { id: 'eber', text: 'Vertreibe die Wildschweine vom Hof', ziel: 3, zaehlt: 'wild', art: 'eber', nach: 'bauer', freiwillig: true, belohnung: { muenzen: 25 } },
  { id: 'steuer', text: 'Hol die Steuerkasse aus dem Wachposten', ziel: 1, nach: 'marktfrau', freiwillig: true },
  { id: 'banner', text: 'Reiß Malrecs Banner herunter', ziel: 4, nach: 'alter', freiwillig: true, belohnung: { muenzen: 20, kraeuter: 1 } },
  { id: 'verstecke', text: 'Finde geheime Verstecke', ziel: 6, freiwillig: true },
]

const fundort = (art, aktion, gibt, orte) => orte.map(([x, z], i) => ({ id: `${art}${i}`, x, z, aktion, sammel: art, gibt }))
const BANDITEN = ['b1', 'b2', 'b3', 'b4', 'b5']

export const PUNKTE = [
  // ---------- Dorfbewohner ----------
  {
    id: 'marktfrau', x: -28.2, z: -8.6, steht: [-30.4, -10.4], person: 'marktfrau', wach: true, blick: -2.25, aufgabe: 'bewohner', markiert: true, aktion: 'Mit der Marktfrau sprechen', wer: 'Marktfrau',
    text: [
      'Kauf etwas oder geh weiter. Wer nur herumsteht, den merken sie sich.',
      'Seit dem Frühjahr sitzen Malrecs Soldaten im Wachposten im Westen. Unsere Steuerkasse steht jetzt bei ihnen, und der Winter kommt.',
      'Heute früh sollte ein Händler aus dem Osten hier sein. Auf der Straße hinter dem Ostufer treiben sich Banditen herum. Die Soldaten sehen weg.',
    ],
    zeigt: ['haendler', 'steuer'],
  },
  {
    id: 'wirt', x: -43.4, z: -5, steht: [-45.7, -5], person: 'wirt', wach: true, blick: -O, aufgabe: 'bewohner', markiert: true, aktion: 'Mit dem Wirt sprechen', wer: 'Wirt', laden: 'wirt',
    text: [
      'Setz dich mit dem Rücken zur Wand. Dann siehst du, wer hereinkommt.',
      `${BEFEHLSHABER}? Sag den Namen hier nicht so laut. Seine Leute trinken an meinen Tischen.`,
      'Es gibt Menschen, die mehr wissen. Aber ich kenne dich nicht. Hilf dem Dorf, rüste dich ordentlich aus, und dann komm wieder.',
    ],
    zeigt: ['auftrag'],
  },
  {
    id: 'fischer', x: 10.5, z: 61, person: 'fischer', wach: true, blick: -1.9, aufgabe: 'bewohner', aktion: 'Mit dem Fischer sprechen', wer: 'Fischer',
    text: [
      'Die Hälfte vom Fang geht an den Wachposten. Von der anderen Hälfte soll ich leben.',
      'Drei meiner Reusen hat die Strömung mitgenommen, flussabwärts. Ich darf den Hafen nicht verlassen. Du schon.',
      'Am langen Steg kannst du angeln, so viel du willst. Der Wirt zahlt für frischen Fisch.',
    ],
    zeigt: ['reuse0', 'reuse1', 'reuse2'],
  },
  {
    id: 'muellerin', x: 25.5, z: 16, person: 'muellerin', wach: true, blick: 2.9, aufgabe: 'bewohner', aktion: 'Mit der Müllerin sprechen', wer: 'Müllerin',
    text: [
      'Das Rad dreht sich Tag und Nacht. Mehl für hundert Mann, haben sie befohlen. So viele sind gar nicht hier.',
      'Nachts fahren Wagen durch. Sie laden das Mehl und fahren weiter nach Norden, an der Abtei vorbei.',
      'Hinter der Mühle, nah am Wasser, hat mein Mann etwas versteckt, bevor sie ihn holten. Nimm es. Dir nützt es mehr.',
    ],
    zeigt: ['v1'],
  },
  {
    id: 'bauer', x: -69, z: 60, person: 'knecht', wach: true, blick: -1.3, aufgabe: 'bewohner', aktion: 'Mit dem Bauern sprechen', wer: 'Bauer',
    text: [
      'Ein Jäger? Dich schickt der Himmel. Wildschweine wühlen mir das Korn um, und einen Bogen darf hier keiner mehr besitzen.',
      'Wenn du die Soldaten loswerden willst, duck dich ins hohe Korn. Darin finden sie nicht einmal ihre eigenen Stiefel.',
    ],
  },
  // Darian: Feldwebel in Malrecs drittem Banner, bis er in Schattenhain gegangen ist
  {
    id: 'darian', x: -66, z: 56, person: 'darian', wach: true, blick: 2.6, aktion: 'Mit dem Knecht sprechen', wer: 'Darian',
    text: [
      'Du stehst wie einer, der weiß, aus welcher Richtung die Pfeile kommen. Ich auch. Ich heiße Darian.',
      'Bis vor einem Monat war ich Feldwebel. Malrecs drittes Banner. Wir waren in Schattenhain.',
      'Du kommst von dort, nicht wahr? Dann hass mich ruhig. Als sie befahlen, die Kirche anzuzünden, bin ich gegangen. Ich hätte früher gehen sollen. Das weiß ich jeden Morgen.',
      'Ein Rat, von einem, der auf der anderen Seite stand: Erst die Schützen. Ohne sie werden die anderen vorsichtig, und vorsichtige Soldaten machen Fehler.',
      'Nimm den Trank. Den habe ich aus dem Feldlager mitgehen lassen. Für einen Knecht ist er zu schade.',
    ],
    gibt: { traenke: 1 },
  },
  {
    id: 'alter', x: -40.4, z: 1.6, steht: [-39.4, 2.5], person: 'alter', wach: true, blick: 0.8, aufgabe: 'bewohner', aktion: 'Mit dem alten Mann sprechen', wer: 'Alter Mann',
    text: [
      'Ich habe drei Könige erlebt. Keiner brauchte Tücher an jeder Ecke, damit man weiß, wer herrscht.',
      'Vier rote Banner hängen im Dorf. Wäre ich jünger, hinge morgen keines mehr. Aber pass auf, wer dabei zusieht.',
    ],
    zeigt: ['bn1', 'bn2', 'bn3', 'bn4'],
  },

  // ---------- Schmied und Händler ----------
  {
    id: 'schliff', x: -7.6, z: 6, nach: 'stahl', aktion: 'Stahl übergeben', wer: 'Brennar',
    text: ['Mein Stahl! Und du lebst noch. Gib mir deine Klinge.', 'So. Jetzt schneidet sie, was du ihr zeigst.'], gibt: { ausruestung: 'schliff' },
  },
  {
    id: 'schmied', x: -7.6, z: 6, steht: [-4.4, 6.2], person: 'brennar', wach: true, tut: 'haemmern', blick: 0.35, aufgabe: 'schmied', markiert: true, aktion: 'Mit dem Schmied sprechen', wer: 'Brennar', laden: 'schmied',
    text: [
      'Brennar. Schmied. Mehr musst du nicht wissen. … Na gut: Früher habe ich Klingen für die Garde des alten Königs geschmiedet.',
      'Hufeisen. Seit Wochen nur Hufeisen und Fesseln. Dafür habe ich das Handwerk nicht gelernt.',
      'Meinen guten Stahl haben sie beschlagnahmt. Er liegt in einer Kiste in ihrem Wachposten. Bring ihn mir, und ich schärfe dir die Klinge umsonst.',
      'Durchs Tor kommst du nicht. Aber auf der Rückseite der Palisade fehlen Pfähle.',
      'Auf dem Markt bekommst du Waffen und Rüstung. Zahlen musst du wie jeder andere.',
    ],
    zeigt: ['stahl', 'waffen', 'ruestung'],
  },
  {
    id: 'waffen', x: -14.4, z: -8, steht: [-11.4, -8], person: 'waffenhaendler', wach: true, blick: O, aktion: 'Mit dem Waffenhändler sprechen', wer: 'Waffenhändler', laden: 'waffen',
    text: ['Offiziell verkaufe ich Jagdgerät. Was du damit jagst, will ich nicht wissen.'],
  },
  {
    id: 'ruestung', x: -14.4, z: -1, steht: [-11.4, -1], person: 'ruestungshaendlerin', wach: true, blick: O, aktion: 'Mit der Rüstungshändlerin sprechen', wer: 'Rüstungshändlerin', laden: 'ruestung',
    text: ['Dein Leder hat schon bessere Tage gesehen. Felle nehme ich in Zahlung.'],
  },
  {
    // Kräuterhändlerin am Fischstand: Heilkräuter, Heiltränke und Gift
    id: 'kraeuterfrau', x: -30.7, z: 9.3, steht: [-32.9, 11.3], person: 'heilerin', wach: true, blick: -0.84, aktion: 'Mit der Kräuterhändlerin sprechen', wer: 'Kräuterhändlerin', laden: 'kraeuter',
    text: ['Gegen Fieber Weidenrinde, gegen Wunden Schafgarbe. Und gegen Soldaten ein Fläschchen, das man besser nicht trinkt. Das verkaufe ich nur an Jäger, versteht sich.'],
  },
  {
    id: 'haendler', x: 103.4, z: 29.4, person: 'haendler', blick: 0.9, aufgabe: 'haendler', frei: BANDITEN, gesperrt: 'Erst die Banditen besiegen', aktion: 'Dem Händler aufhelfen', wer: 'Allgemeiner Händler', laden: 'haendler',
    text: [
      'Sind sie weg? Alle? Ich hatte mit meinem Leben abgeschlossen.',
      'Das waren keine gewöhnlichen Räuber. Sie haben nicht nach Gold gefragt, sondern nach Briefen.',
      'Nimm das Geld und meinen Mantel. Grau wie der Morgen, darin sieht dich keiner zweimal an. Ich flicke noch das Rad, aber handeln können wir auch hier.',
    ],
    gibt: { muenzen: 40, ausruestung: 'mantel' },
  },

  // ---------- Wachposten ----------
  {
    id: 'stahl', x: -79, z: -34.2, aktion: 'Stahl an dich nehmen', wer: 'Beschlagnahmte Kiste', nach: 'schmied',
    text: ['Barren mit dem Zeichen des Dorfschmieds. Schwer, aber das trage ich.'], zeigt: ['schliff'], gibt: { muenzen: 6 },
  },
  {
    id: 'steuer', x: -90.6, z: -18.5, aufgabe: 'steuer', aktion: 'Steuerkasse öffnen', truhe: true, blick: 1.9, gibt: { muenzen: 45 },
  },

  // ---------- Die Botschaft ----------
  {
    id: 'auftrag', x: -43.4, z: -5, nach: 'wirt', aufgabe: 'botschaft', braucht: ['bewohner', 'schmied', 'ausruestung', 'haendler', 'haupt:abgaben', 'haupt:bund', 'haupt:flucht'], gesperrt: 'Nach der Botschaft fragen', aktion: 'Nach der Botschaft fragen', wer: 'Wirt',
    text: [
      'Das halbe Dorf redet von dir. Leise, aber es redet.',
      'Diese Botschaft muss in die Abtei, zu dem Mönch im Garten hinter der Kirche. Nur zu ihm.',
      'Die Wachen durchsuchen heute jeden, der ihnen nahe kommt. Halte Abstand, vor allem an den Brücken. Durch den Fluss kann man auch waten.',
    ],
    zeigt: ['moench'],
  },
  {
    id: 'moench', x: 80.6, z: -108, person: 'moench', wach: true, blick: O, nach: 'auftrag', aufgabe: 'botschaft', ruhig: true, aktion: 'Botschaft übergeben', wer: 'Mönch',
    text: [
      'Du kommst vom Fluss. Gib her, schnell, und sprich leise.',
      'Es stimmt also. Gestern Nacht hat ein Wagen vor unserem Tor gehalten. Eine Truhe mit Eisenbändern, und vier Mann, die sie nicht aus den Augen ließen.',
      `Kein Gold. Dokumente. Befehle mit dem Siegel von ${BEFEHLSHABER}, sagte einer, als er glaubte, wir beten.`,
      'Sie bringen sie nach Eisenklamm. Wenn du wissen willst, was Malrec verbirgt, dann musst du dorthin.',
    ],
  },

  // ---------- Banner ----------
  { id: 'bn1', x: -29, z: 8, aufgabe: 'banner', aktion: 'Banner herunterreißen', banner: true, frevel: true, blick: 2.2 },
  { id: 'bn2', x: -11.5, z: 14.4, aufgabe: 'banner', aktion: 'Banner herunterreißen', banner: true, frevel: true, blick: -0.6 },
  { id: 'bn3', x: 37.5, z: 21, aufgabe: 'banner', aktion: 'Banner herunterreißen', banner: true, frevel: true, blick: 2.6 },
  { id: 'bn4', x: -10.6, z: -33, aufgabe: 'banner', aktion: 'Banner herunterreißen', banner: true, frevel: true, blick: 0.2 },

  // ---------- Geheime Verstecke ----------
  { id: 'v1', x: 27, z: 3.2, aufgabe: 'verstecke', aktion: 'Versteck öffnen', truhe: true, blick: Math.PI, gibt: { muenzen: 15, pfeile: 8 } },
  { id: 'v2', x: -104.6, z: -86, aufgabe: 'verstecke', aktion: 'Versteck öffnen', truhe: true, blick: 0.93, gibt: { muenzen: 20, kraeuter: 2, steine: 2 } },
  { id: 'v3', x: 108.6, z: 80, aufgabe: 'verstecke', aktion: 'Versteck öffnen', truhe: true, blick: 3.1, gibt: { muenzen: 25, pfeile: 12, felle: 1 } },
  { id: 'v4', x: -36, z: -112.6, aufgabe: 'verstecke', aktion: 'Versteck öffnen', truhe: true, blick: 0.2, gibt: { muenzen: 15, kraeuter: 2 } },
  { id: 'v5', x: -66.5, z: 80.6, aufgabe: 'verstecke', aktion: 'Versteck öffnen', truhe: true, blick: -0.4, gibt: { muenzen: 12, felle: 2 } },
  { id: 'v6', x: 93.5, z: -56.5, aufgabe: 'verstecke', aktion: 'Versteck öffnen', truhe: true, blick: -0.7, gibt: { muenzen: 15, pfeile: 10 } },

  // ---------- Angeln, Handwerk, Ressourcen ----------
  { id: 'angel', x: 23.4, z: 66, angeln: true },
  { id: 'werk1', x: -62, z: 64, werkbank: true },
  { id: 'reuse0', x: 31.5, z: 86, aufgabe: 'reusen', aktion: 'Reuse bergen', sammel: 'reuse', gibt: { fische: 1 } },
  { id: 'reuse1', x: 42, z: 104, aufgabe: 'reusen', aktion: 'Reuse bergen', sammel: 'reuse', gibt: { fische: 1 } },
  { id: 'reuse2', x: 47.5, z: 126, aufgabe: 'reusen', aktion: 'Reuse bergen', sammel: 'reuse', gibt: { fische: 1 } },
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[-30, 104], [8, 108], [-52, -62], [44, -34], [86, 58], [-112, 20], [70, 46]]),
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[-28, 84], [-90, 22], [-58, -84], [-20, -124], [58, 54], [100, -12], [42, -86]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[6, 92], [-48, 100], [-110, -50], [8, -96], [88, 8], [64, 84], [108, -66]]),
  ...quests.PUNKTE,
]

// duldet: lässt Lorian in Ruhe, solange er nicht auffällt.
const wache = (id, art, weg, blick) => ({ id, art, weg, blick, duldet: true })

export const SOLDATEN = [
  // Dorf
  wache('s1', 'wache', [[-16.5, 66]], 3.1),
  wache('s2', 'schwert', [[-17, 44], [-19, 22], [-18, 34]]),
  { ...wache('s12', 'schwert', [[-17, 46]], 0), folgt: 's2' },
  wache('s3', 'schwert', [[-25, -6], [-18, -18], [-24, 10], [-32, 4]]),
  wache('s4', 'wache', [[-35.4, 2.6]], -O),
  wache('s5', 'bogen', [[-17, -28], [-11, -42], [-17, -16]]),
  // Brücken und Ostufer
  wache('s6', 'wache', [[4.5, 17]], O),
  wache('s7', 'wache', [[28.5, 23.4]], -1.4),
  wache('s8', 'spaeher', [[36, 15], [52, 4], [44, 18]]),
  wache('s9', 'wache', [[5.5, -44.6]], 1.2),
  wache('s10', 'bogen', [[29, -51]], -2),
  // Hafen
  wache('s11', 'schwert', [[8, 70], [11, 56], [2, 63]]),
  // Wachposten
  wache('p1', 'wache', [[-65.2, -28.4]], -O),
  wache('p2', 'wache', [[-65.2, -20.4]], -O),
  wache('p3', 'soeldner', [[-74, -22], [-84, -15], [-88, -24], [-78, -28]]),
  { ...wache('p4', 'schwert', [[-82, -30.5]], 0.4), schlaf: { sitzt: true, nachts: true } },
  { ...wache('p5', 'bogen', [[-72, -34]], -2.4), fest: true },
  wache('p6', 'hauptmann', [[-86, -22], [-80, -20]]),
  // Abtei
  wache('a1', 'wache', [[58, -89.6]], 2.9),
  wache('a2', 'wache', [[67, -89.6]], 3.3),
  wache('a3', 'schwert', [[52, -94], [52, -116], [53, -100]]),
  wache('a4', 'soeldner', [[76, -92], [84, -99], [74, -97]]),
  // Banditen am Hohlweg und vor ihrer Höhle
  { id: 'ue1', art: 'bandit', weg: [[-2.6, -92.6]], blick: 1 },
  { id: 'ue2', art: 'bandit', weg: [[-5.6, -90.4]], blick: -0.6 },
  { id: 'ue3', art: 'banditbogen', weg: [[-1, -88.6]], blick: 0.6 },
  { id: 'b1', art: 'bandit', weg: [[101, 31]], blick: -2.4 },
  { id: 'b2', art: 'bandit', weg: [[105, 27]], blick: 2.4 },
  { id: 'b3', art: 'bandit', weg: [[112, 37], [104, 40], [100, 35]] },
  { id: 'b4', art: 'banditbogen', weg: [[114, 28]], blick: 1.4 },
  { id: 'b5', art: 'bandit', weg: [[96, 25], [99, 22]] },
  { id: 'b6', art: 'bandit', weg: [[105, 64], [112, 62]], blick: 2.6, lauert: true },
  { id: 'b7', art: 'banditbogen', weg: [[111, 68]], blick: 0.2 },
]

/** Leute, die im Dorf ihrer Arbeit nachgehen. sagt: was sie im Vorbeigehen antworten. */
/** Banditen überfallen einen Reisenden auf der Straße nach Norden. */
export const EREIGNISSE = [
  { id: 'ueberfall_nord', still: true, x: -4, z: -92, r: 26, lage: 'Hilf dem Reisenden', text: 'Banditen überfallen einen Reisenden!', gegner: ['ue1', 'ue2', 'ue3'], fertig: 'Der Reisende ist in Sicherheit und teilt seinen Beutel mit dir', gibt: { muenzen: 25, kraeuter: 1 } },
]

export const BEWOHNER = [
  { id: 'reisender', art: 'haendler', weg: [[-4.2, -92.2]], blick: 2, wer: 'Reisender', bedroht: ['ue1', 'ue2', 'ue3'], sagt: ['Ich dachte, das war es. Und dann fällt einer nach dem anderen um.', 'Banditen kommen immer von der Seite. Behalte sie im Auge, alle auf einmal.'] },
  { id: 'd1', art: 'magd', weg: [[-25, -14], [-24, 4], [-31, 12], [-18, 26]], sagt: ['Der Brunnen gibt noch Wasser. Wenigstens das können sie nicht besteuern.', 'Geh weiter. Sie sehen her.'] },
  { id: 'd2', art: 'knecht', weg: [[-15, 48], [-17, 24], [-16, -10], [-13, -38]], sagt: ['Keine Zeit. Wer zu langsam trägt, trägt doppelt.', 'Nach Sonnenuntergang bleibt die Tür zu. Befehl.'] },
  { id: 'd3', art: 'kind', weg: [[-28, 4], [-18, 6], [-23, -10], [-30, -4]], tempo: 2.6, sagt: ['Ist das ein echter Bogen?', 'Mein Vater sagt, du warst nie hier.'] },
  { id: 'd4', art: 'kind', weg: [[-19, 8], [-24, -11], [-29, 2], [-27, 9]], tempo: 2.4, sagt: ['Ich kenne ein Versteck! Aber das verrate ich nicht.', 'Fang mich doch!'] },
  { id: 'd5', art: 'baeuerin', weg: [[-28, 37], [-44, 44], [-60, 54], [-40, 44]], sagt: ['Das Korn steht gut dieses Jahr. Essen werden es andere.', 'Auf dem Feld sieht dich keiner, wenn du dich duckst.'] },
  { id: 'd6', art: 'fischer', weg: [[14, 66], [4, 69], [9, 58]], sagt: ['Der Fluss ist flach. Man kommt fast überall hinüber.', 'Wer Geduld hat, fängt am Steg immer etwas.'] },
  { id: 'd7', art: 'magd', weg: [[31, 17], [42, 9], [58, 7], [44, 12]], sagt: ['Auf der Straße nach Osten hört man nachts Schreie.', 'Am Ostufer ist es ruhiger. Noch.'] },
  { id: 'd8', art: 'mueller', weg: [[22, 18], [31, 14], [33, 22]], sagt: ['Vorsicht am Mühlrad. Es hält für niemanden an.', 'Wieder zwanzig Säcke für den Wachposten.'] },
  { id: 'd9', art: 'haendler', weg: [[-17, -4], [-26, -8], [-25, 6]], sagt: ['Die Rüstungshändlerin nimmt Felle. Ein guter Preis, wenn man jagen kann.', 'Früher kamen Händler aus ganz Avaron. Jetzt kommt nur noch der Steuereintreiber.'] },
  { id: 'd10', art: 'alter', weg: [[-39.6, -8]], blick: -2, sagt: ['Noch einen Krug, und ich vergesse, welches Jahr wir haben.'] },
  { id: 'd11', art: 'knecht', weg: [[72, -36], [84, -40], [78, -32]], sagt: ['Die Schafe merken es zuerst, wenn Fremde kommen.', 'Den Weg nach Norden zur Abtei bewachen sie. Die Rückseite nicht.'] },
  { id: 'd12', art: 'moench', weg: [[70, -93], [79, -100], [80, -116]], sagt: ['Friede sei mit dir. Wenn du ihn findest, sag uns Bescheid.'] },
  { id: 'd13', art: 'baeuerin', weg: [[-12, -22], [-15, -34], [-18, -50]], sagt: ['Nachts rollen Wagen nach Norden. Keiner fragt, was darin ist.'] },
]

export const TIERE = [
  { id: 'e1', art: 'eber', x: -90, z: 70 },
  { id: 'e2', art: 'eber', x: -84, z: 80 },
  { id: 'e3', art: 'eber', x: -92, z: 76 },
  { id: 'h1', art: 'hirsch', x: -44, z: 110 },
  { id: 'h2', art: 'hirsch', x: -116, z: 10 },
  { id: 'h3', art: 'hirsch', x: 66, z: 70 },
  { id: 'h4', art: 'hirsch', x: 16, z: -116 },
  { id: 'wo1', art: 'wolf', x: -78, z: -78 },
  { id: 'wo2', art: 'wolf', x: -72, z: -84 },
  { id: 'wo3', art: 'wolf', x: 116, z: -30 },
  { id: 'sc1', art: 'schaf', x: 74, z: -30 },
  { id: 'sc2', art: 'schaf', x: 78, z: -28 },
  { id: 'sc3', art: 'schaf', x: 70, z: -27 },
  { id: 'sc4', art: 'schaf', x: 76, z: -25 },
]

// d: Richtung der Tür (0 = Süden, O = Osten). og: Höhe des Obergeschosses. fachwerk: Obergeschoss aus Balken und Putz.
export const HAEUSER = [
  // Westseite der Straße
  { x: -25, z: 49, d: 1.5, b: 10, t: 7.5, og: 2.2, first: 4, vordach: true },
  { x: -29, z: 33, d: 1.35, b: 9, t: 7, og: 2.3, first: 3.8, fachwerk: true },
  { x: -39, z: 17, d: 2.05, b: 9, t: 7, og: 0, first: 4.2 },
  { x: -39, z: -20, d: 1.1, b: 9, t: 7, og: 2.3, first: 4, fachwerk: true },
  { x: -29, z: -47, d: 1.3, b: 9.5, t: 7, og: 0, first: 4.2, vordach: true },
  { x: -23, z: -64, d: 1.35, b: 9, t: 7, og: 2.2, first: 3.8, fachwerk: true },
  // Zwischen Straße und Fluss
  { x: -2, z: 43, d: -O, b: 9, t: 7, og: 2.3, first: 3.8, fachwerk: true },
  { x: -2, z: 31, d: -O, b: 9, t: 7, og: 0, first: 4.2, vordach: true },
  { x: -2, z: -9, d: -O, b: 10, t: 7.5, og: 2.4, first: 4, fachwerk: true },
  { x: -3, z: -22, d: -O, b: 9, t: 7, og: 2.2, first: 4 },
  { x: 1, z: -36, d: -1.4, b: 8, t: 6.5, og: 0, first: 4 },
  // Hafen
  { x: -1, z: 53.5, d: O, b: 6.5, t: 6, og: 0, first: 3.4 },
  { x: 1, z: 75, d: O, b: 8, t: 6, og: 0, first: 3.4 },
  // Ostufer
  { x: 33, z: 31, d: Math.PI, b: 9, t: 7, og: 2.2, first: 3.8, fachwerk: true },
  { x: 49, z: 23, d: -2.43, b: 9, t: 7, og: 0, first: 4.2 },
  { x: 39, z: -4, d: 0.5, b: 8, t: 6.5, og: 2.2, first: 3.8 },
  { x: 54, z: -6, d: 0, b: 9, t: 7, og: 0, first: 4.2, vordach: true },
  { x: 63, z: 15, d: Math.PI, b: 8.5, t: 6.5, og: 2.2, first: 3.6, fachwerk: true },
  // Höfe und Zollhaus
  { x: -86, z: 51, d: 0.5, b: 11, t: 7.5, og: 2.2, first: 4, fachwerk: true },
  { x: 90, z: -48, d: -1.1, b: 10, t: 7, og: 0, first: 4.4, vordach: true },
  { x: -89, z: -31.5, d: 0.9, b: 8, t: 6.5, og: 2.2, first: 3.4 },
]

export const SCHEUNEN = [
  { x: -62, z: 75, d: -2.5, b: 11, t: 8, h: 3.4, first: 4.4 },
  { x: 80, z: -57, d: 0.3, b: 10, t: 7.5, h: 3.2, first: 4.2 },
]

// x, z, Breite, Tiefe, Drehung
export const FELDER = [
  [-87, 75, 20, 14, 0.15],
  [-56, 36, 18, 11, -0.55],
  [-42, 70, 20, 14, 0.1],
  [62, -32, 12, 10, 0.5],
]
