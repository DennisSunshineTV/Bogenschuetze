// Kapitel 1: Texte, Orte, Aufgaben, Gegner und Fundsachen. Norden ist -z, Maße in Metern.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel1.js'

const quests = plane(QUESTS)
export { QUESTS }

const O = Math.PI / 2

export const KAPITEL = {
  nummer: 1,
  titel: 'Die Zerstörung von Schattenhain',
  einleitung:
    'Lorian kehrt in sein Heimatdorf Schattenhain zurück und entdeckt, dass königliche Soldaten das Dorf überfallen haben.',
  ende: 'Lorian entdeckt Hinweise auf einen geheimen Gefangenentransport.',
}

export const START = { x: 0, z: 124, blick: 0 }

// r: ebene Fläche ohne Bäume
export const ORTE = [
  { id: 'dorf', name: 'Schattenhain', x: 0, z: 8, r: 50, gross: true },
  { id: 'uebung', name: 'Übungsplatz', x: 47, z: 74, r: 17 },
  { id: 'huette', name: 'Alte Hütte', x: -88, z: -8, r: 11 },
  { id: 'jagdhuette', name: 'Jagdhütte', x: -62, z: 78, r: 10 },
  { id: 'lager', name: 'Lager der Königlichen', x: 92, z: -22, r: 18 },
  { id: 'verlassen', name: 'Verlassenes Lager', x: 60, z: -94, r: 13, geheim: true },
  { id: 'ruine', name: 'Alte Ruine', x: -52, z: -98, r: 20 },
  { id: 'hoehle', name: 'Versteckte Höhle', x: 108, z: 64, r: 14, geheim: true },
  ...quests.ORTE,
]

export const WEGE = [
  [[0, 150], [3, 100], [0, 60], [0, 10], [-5, -22], [-14, -40], [-32, -66], [-52, -90]],
  [[0, 6], [26, 1], [60, -10], [90, -20]],
  [[0, 16], [-34, 14], [-60, 4], [-86, -8]],
  [[2, 70], [30, 73]],
  [[92, -22], [86, -58], [62, -92]],
  [[-3, 92], [-34, 88], [-60, 80]],
]

/**
 * zaehlt: 'soldaten' | 'scheiben' | 'wild' | 'ort'. Ohne Angabe zählen die PUNKTE mit dieser aufgabe.
 * nach: erst sichtbar, wenn dieser Punkt erledigt ist. ab: erst sichtbar, wenn dieser Ort entdeckt ist.
 */
export const AUFGABEN = [
  { id: 'erkunden', text: 'Erkunde das zerstörte Dorf', ziel: 4 },
  { id: 'ueberlebende', text: 'Suche Überlebende', ziel: 3 },
  { id: 'gegner', text: 'Bekämpfe königliche Soldaten', ziel: 6, zaehlt: 'soldaten' },
  { id: 'huette', text: 'Untersuche die alte Hütte', ziel: 1 },
  { id: 'nachricht', text: 'Finde die geheime Nachricht', ziel: 1, nach: 'huette' },
]

/**
 * Alles, womit Lorian etwas tun kann.
 * aufgabe: zählt dafür. gibt: Gegenstände. zeigt: deckt andere Punkte auf dem Kompass auf.
 * markiert: von Anfang an auf dem Kompass.
 */
export const PUNKTE = [
  {
    id: 'platz', x: 4.5, z: 13, aufgabe: 'erkunden', markiert: true, aktion: 'Brunnen untersuchen', wer: 'Dorfplatz',
    text: ['Der Eimer liegt noch am Brunnen. Daneben Stiefelabdrücke, alle gleich beschlagen: königliche Soldaten.'],
  },
  {
    id: 'brandhaus', x: -10.8, z: -8, aufgabe: 'erkunden', markiert: true, aktion: 'Niedergebranntes Haus untersuchen', wer: 'Niedergebranntes Haus',
    text: ['Nur verkohlte Balken. Das Feuer wurde von außen gelegt.', 'Keine Toten. Die Leute wurden vorher herausgeholt.'],
  },
  {
    id: 'kirche', x: 8, z: -28.6, aufgabe: 'erkunden', markiert: true, aktion: 'Kirchentor untersuchen', wer: 'Kirche',
    text: ['Das Tor wurde aufgebrochen. Hierher hatten sich die Menschen geflüchtet.', 'Schleifspuren führen nach draußen und weiter nach Osten.'],
  },
  {
    id: 'scheune', x: 11.3, z: -7, aufgabe: 'erkunden', markiert: true, aktion: 'Scheune untersuchen', wer: 'Scheune',
    text: ['Ein Banner von Lord Malrec, an das Holz genagelt. Eine Warnung.'], gibt: { pfeile: 6 },
  },
  {
    id: 'baeuerin', x: 27, z: -11, person: 'baeuerin', blick: 2.4, aufgabe: 'ueberlebende', aktion: 'Mit der Bäuerin sprechen', wer: 'Bäuerin',
    text: [
      'Lorian? Bist du es wirklich? Sie kamen im Morgengrauen. Wer fliehen konnte, ist geflohen.',
      'Der Junge vom Müller ist in die Höhle gelaufen, im Osten hinter dem Übungsplatz. Und den Schmied haben sie in ihr Lager geschleppt.',
      'Such auch die alte Hütte im Westen ab. Dort brannte gestern Nacht noch Licht.',
    ],
    zeigt: ['junge', 'schmied', 'huette'], gibt: { kraeuter: 1 },
  },
  {
    id: 'junge', x: 111.5, z: 66, person: 'junge', blick: 2.8, aufgabe: 'ueberlebende', aktion: 'Mit dem Jungen sprechen', wer: 'Junge',
    text: [
      'Nicht schießen! Du … du bist Lorian. Der mit dem Bogen.',
      'Ich habe Wagen gesehen. Mit Gittern. Sie sind nicht auf der Straße gefahren, sondern durch den Wald.',
    ],
  },
  {
    id: 'schmied', x: 84, z: -15.2, person: 'schmied', personZ: -18, blick: -1.57, aufgabe: 'ueberlebende', aktion: 'Käfig öffnen', wer: 'Schmied',
    text: [
      'Ich dachte, hier hole ich mir den Tod. Danke, Lorian.',
      'Ihr Hauptmann sitzt in der alten Ruine im Norden. Er bekommt seine Befehle schriftlich und versteckt sie gut.',
      'Nimm das hier. Ein Schwert taugt mehr als dein Dolch, wenn es eng wird.',
    ],
    gibt: { schwert: true },
  },
  {
    id: 'huette', x: -89.6, z: -8.6, aufgabe: 'huette', markiert: true, radius: 2, aktion: 'Lose Diele anheben', wer: 'Alte Hütte',
    text: [
      'Unter der Diele liegt eine Skizze der alten Ruine im Norden. Der eingestürzte Turm ist angekreuzt.',
      'Jemand hat dort etwas versteckt.',
    ],
    zeigt: ['nachricht'], gibt: { pfeile: 8 },
  },
  {
    id: 'nachricht', x: -52, z: -103.4, aufgabe: 'nachricht', aktion: 'Geheimes Schreiben lesen', wer: 'Geheime Nachricht',
    text: [
      'Im Namen von Lord Malrec: Die Gefangenen aus Schattenhain werden bei Nacht fortgebracht, nicht über die Königsstraße.',
      'Wer danach fragt, hat nichts gesehen. Wer redet, fährt mit.',
      'Ein geheimer Gefangenentransport. Dann leben sie noch.',
    ],
  },
  // Fundsachen
  { id: 'f-jagd1', versteckt: true, x: -62, z: 76, aktion: 'Truhe öffnen', truhe: true, blick: 0, gibt: { ausruestung: 'jagdbogen', pfeile: 10, kraeuter: 1 } },
  { id: 'f-lager', versteckt: true, x: 60, z: -97.5, aktion: 'Truhe öffnen', truhe: true, blick: 0, gibt: { schwert: true, pfeile: 5, kraeuter: 1 } },
  { id: 'f-hoehle', versteckt: true, x: 113.5, z: 61, aktion: 'Truhe öffnen', truhe: true, blick: -O, gibt: { pfeile: 10, kraeuter: 2 } },
  { id: 'f-ruine', versteckt: true, x: -63, z: -92, aktion: 'Truhe öffnen', truhe: true, blick: O, gibt: { pfeile: 6, kraeuter: 1 } },
  { id: 'f-koenig', versteckt: true, x: 99.5, z: -24, aktion: 'Truhe öffnen', truhe: true, blick: -O, gibt: { pfeile: 8, kraeuter: 1 } },
  { id: 'k1', x: -24, z: 102, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
  { id: 'k2', x: 74, z: 66, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
  { id: 'k3', x: -70, z: 30, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
  { id: 'k4', x: -78, z: -58, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
  { id: 'k5', x: 22, z: -84, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
  ...quests.PUNKTE,
]

// weg: Streife. Ein einzelner Punkt heißt: Posten, schaut in Richtung "blick".
export const SOLDATEN = [
  { id: 's1', art: 'schwert', weg: [[1, 34], [-1, 18], [-9, 3], [1, 18]] },
  { id: 's2', art: 'schwert', weg: [[-8, 20]], blick: 1.4 },
  { id: 's3', art: 'schwert', weg: [[3, 1], [-5, -20], [5, -25], [-2, -8]] },
  { id: 's4', art: 'bogen', weg: [[8, -18]], blick: 3.1 },
  { id: 's5', art: 'schwert', weg: [[52, -8], [70, -13], [40, -4]] },
  { id: 's6', art: 'schwert', weg: [[86, -10], [100, -12], [103, -30], [84, -33], [80, -20]] },
  { id: 's7', art: 'schwert', weg: [[90, -18.6]], blick: 0.4 },
  { id: 's8', art: 'bogen', weg: [[96, -18]], blick: 2.2 },
  { id: 's9', art: 'schwert', weg: [[82, -23]], blick: 1.2 },
  { id: 's10', art: 'schwert', weg: [[-44, -84], [-60, -84], [-66, -100], [-42, -102]] },
  { id: 's11', art: 'bogen', weg: [[-57, -93]], blick: 3.4 },
  { id: 's12', art: 'schwert', weg: [[-46, -95]], blick: 2.6, schlaf: { darf: true } },
  { id: 's13', art: 'hauptmann', weg: [[-52, -95]], blick: 3.14 },
]

export const TIERE = [
  { id: 't1', art: 'hirsch', x: -28, z: 112 },
  { id: 't2', art: 'hirsch', x: 30, z: 106 },
  { id: 't3', art: 'hirsch', x: -84, z: 46 },
  { id: 't4', art: 'hirsch', x: 78, z: 34 },
  { id: 't5', art: 'hirsch', x: 10, z: -104 },
  { id: 't6', art: 'wolf', x: -92, z: -62 },
  { id: 't7', art: 'wolf', x: -97, z: -55 },
  { id: 't8', art: 'wolf', x: 48, z: -78 },
  { id: 't9', art: 'wolf', x: 104, z: 28 },
  { id: 't10', art: 'wolf', x: 110, z: 33 },
]

export const ZIELSCHEIBEN = [
  { x: 47, z: 66, y: 1.35 },
  { x: 50, z: 72, y: 1.35 },
  { x: 54, z: 79, y: 1.35 },
  { x: 59, z: 69, y: 1.6 },
  { x: 62, z: 76, y: 2.3 },
]

export const HAEUSER = [
  { x: -17, z: 31, d: O, b: 12, t: 8, h: 3.4, first: 4.8, brand: 1, schaden: 0.3 },
  { x: 16.5, z: 34, d: -O, b: 9, t: 6.5, h: 2.9, first: 3.6, brand: 0, schaden: 0.35 },
  { x: -16.5, z: 10, d: O, b: 9, t: 7, h: 3, first: 4, brand: 1, schaden: 0.45 },
  { x: 17, z: 15, d: -O, b: 8.5, t: 7, h: 3, first: 4, brand: 0.6, schaden: 0.4 },
  { x: 17, z: -7, d: -O, b: 10, t: 8, h: 3.2, first: 4.2, brand: 0, schaden: 0.15, scheune: true },
  { x: -18, z: -25, d: O, b: 8, t: 6.5, h: 2.9, first: 3.8, brand: 1, schaden: 0.4 },
  { x: -34, z: 24, d: 1.2, b: 8, t: 6, h: 2.7, first: 3.4, brand: 0, schaden: 0.3 },
  { x: 35, z: 22, d: -1.3, b: 8, t: 6, h: 2.7, first: 3.4, brand: 0.5, schaden: 0.5 },
  { x: -36, z: -10, d: 1.7, b: 7.5, t: 6, h: 2.6, first: 3.3, brand: 0, schaden: 0.25, scheune: true },
  { x: 33, z: -22, d: -1.2, b: 7.5, t: 6, h: 2.7, first: 3.4, brand: 0, schaden: 0.4 },
]
