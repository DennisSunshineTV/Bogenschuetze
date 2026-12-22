// Punkt 1: Die Geschichte des Spiels.
// Texte hier ändern. "szene" ist valenfurt | wald | wald-duester | dach,
// "von"/"nach" sind Kamerapositionen [x, y, z], "blick" ist das Ziel der Kamera.

export const TITEL_EINSTELLUNG = {
  szene: 'valenfurt',
  von: [0, 7, 14],
  nach: [1.5, 8, 6],
  blick: [0, 6, -40],
  dauer: 40,
}

export const PROLOG = [
  {
    absaetze: [
      'Das Königreich Avaron war einst ein friedliches und mächtiges Reich. Die Menschen lebten in Städten und Dörfern, Händler reisten durch die Wälder und die königlichen Truppen sorgten für Ordnung.',
    ],
    einstellung: { szene: 'wald', von: [-3, 3, 15], nach: [1, 3.4, 11], blick: [2, 2.6, -10], dauer: 22 },
  },
  {
    absaetze: [
      'Doch diese Zeit ist vorbei.',
      'Ein geheimnisvoller Herrscher namens Lord Malrec hat die Macht übernommen. Seine Soldaten kontrollieren die Straßen, seine Spione überwachen die Städte und seine Söldner verbreiten Angst in den Dörfern.',
    ],
    einstellung: { szene: 'valenfurt', von: [-2, 15, 8], nach: [2, 12, -4], blick: [6, 13, -60], dauer: 24 },
  },
  {
    absaetze: [
      'Die Hauptstadt Valenfurt ist zu einem Ort voller Geheimnisse, Verrat und Gewalt geworden.',
    ],
    einstellung: { szene: 'valenfurt', von: [7.5, 2, 4], nach: [7.2, 2.2, -5], blick: [3, 3.5, -40], dauer: 22 },
  },
  {
    absaetze: [
      'In den Wäldern verschwinden Menschen. Dörfer werden geplündert. Unschuldige werden gefangen genommen und verschleppt.',
    ],
    einstellung: { szene: 'wald-duester', von: [5, 2.4, 13], nach: [2, 2.2, 9], blick: [3, 2.6, -10], dauer: 22 },
  },
  {
    absaetze: ['Doch es gibt jemanden, der sich gegen diese Herrschaft stellt.'],
    name: 'Lorian Schattenfels',
    einstellung: { szene: 'dach', von: [-1.4, 1.5, 5], nach: [-0.8, 1.4, 3.7], blick: [-0.55, 0.55, 0], dauer: 20 },
  },
  {
    absaetze: [
      'Ein erfahrener Bogenschütze, der sich lautlos durch Wälder bewegt, seine Feinde aus der Entfernung ausschaltet und sich auch im Nahkampf behaupten kann.',
    ],
    einstellung: { szene: 'dach', von: [-2.5, 2, -1.3], nach: [-2, 1.8, -1], blick: [3, 0.5, 0.1], dauer: 20 },
  },
  {
    absaetze: [
      'Lorian verliert im Laufe der Geschichte immer mehr Menschen, denen er vertraut. Auf seiner Suche nach der Wahrheit entdeckt er, dass hinter der Herrschaft von Lord Malrec eine viel größere Verschwörung steckt.',
    ],
    einstellung: { szene: 'valenfurt', von: [0, 2, -22], nach: [0, 5, -27], blick: [11, 20, -72], dauer: 24 },
  },
  {
    absaetze: [
      'Seine Reise führt ihn durch dunkle Wälder, verlassene Burgen, gefährliche Dörfer und schließlich in die geheimnisvollen Straßen von Valenfurt.',
    ],
    einstellung: { szene: 'wald-duester', von: [-5, 3, 8], nach: [-2, 3.2, 5], blick: [5, 3.4, -14], dauer: 22 },
  },
  {
    absaetze: ['Sein Ziel: Das Königreich von der Tyrannei befreien.'],
    einstellung: { szene: 'dach', von: [-1, 2, 5], nach: [-1.4, 2.8, 7.5], blick: [-1, 0.7, 0], dauer: 22 },
  },
]
