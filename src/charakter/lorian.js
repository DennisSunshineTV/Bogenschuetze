// Punkt 2: Der Hauptcharakter. Texte und Startausrüstung hier ändern.

export const LORIAN = {
  name: 'Lorian Schattenfels',
  steckbrief: [
    ['Alter', '29 Jahre'],
    ['Herkunft', 'Dorf Schattenhain'],
    ['Beruf', 'Jäger, Bogenschütze und ehemaliger Soldat'],
    ['Charakter', 'Ruhig, aufmerksam, mutig, misstrauisch und entschlossen'],
  ],
  beschreibung: [
    'Lorian ist ein außergewöhnlich guter Bogenschütze. Er wurde bereits in jungen Jahren im Umgang mit dem Langbogen ausgebildet.',
    'Er kennt die Wälder, kann Spuren lesen und sich nahezu lautlos bewegen.',
  ],
  staerken: [
    'Präzises Bogenschießen',
    'Lautloses Ausschalten von Gegnern',
    'Schleichen und Tarnen',
    'Überleben in der Wildnis',
    'Umgang mit Schwertern und Dolchen',
    'Fallen stellen',
    'Gegner aus der Entfernung beobachten',
  ],
}

// "ansicht" bestimmt, wie der Charakterbildschirm den Gegenstand zeigt:
// drehung der Figur (0 = von vorn), Höhe des Blickpunkts und Abstand der Kamera.
export const START_AUSRUESTUNG = [
  { id: 'langbogen', typ: 'bogen', name: 'Einfacher Langbogen', anzahl: 1, ansicht: { drehung: 0.35, hoehe: 1.05, abstand: 2.7 } },
  { id: 'jagdbogen', typ: 'bogen', name: 'Jagdbogen', anzahl: 1, ansicht: { drehung: 0.35, hoehe: 1.05, abstand: 2.7 } },
  { id: 'holzpfeil', typ: 'pfeil', name: 'Holzpfeile', anzahl: 20, ansicht: { drehung: 2.7, hoehe: 1.5, abstand: 1.7 } },
  { id: 'jagddolch', typ: 'dolch', name: 'Einfacher Jagddolch', anzahl: 1, ansicht: { drehung: 1.25, hoehe: 0.9, abstand: 1.5 } },
  { id: 'lederruestung', typ: 'ruestung', name: 'Alte Lederrüstung', anzahl: 1, ansicht: { drehung: -0.35, hoehe: 1.28, abstand: 1.9 } },
  { id: 'kapuze', typ: 'kopf', name: 'Kapuze', anzahl: 1, ansicht: { drehung: -0.5, hoehe: 1.66, abstand: 1.3 } },
  { id: 'rucksack', typ: 'tasche', name: 'Kleiner Rucksack', anzahl: 1, ansicht: { drehung: -2.6, hoehe: 1.2, abstand: 1.9 } },
  { id: 'karte-avaron', typ: 'karte', name: 'Eine alte Karte von Avaron', anzahl: 1, ansicht: { drehung: -2.9, hoehe: 1.36, abstand: 1.2 } },
]

export const GESAMTANSICHT = { drehung: -0.15, hoehe: 0.98, abstand: 4.1 }

export const charakterEinstellung = ({ drehung, hoehe, abstand }) => ({
  szene: 'lichtung',
  von: [0, hoehe + 0.1, abstand + 0.5],
  nach: [0, hoehe + 0.1, abstand],
  blick: [0, hoehe, 0],
  dauer: 1.6,
  gleiten: true,
  versatz: true,
  drehung,
})
