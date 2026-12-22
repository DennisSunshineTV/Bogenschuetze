// Hauptquests 10.4 und 10.5 in Nachtfels. 10.6 spielt in Valenfurt und steht deshalb in kapitel7.js. Aufbau der Daten: siehe ../plan.js.
const planFilm = [
  { von: [-19, 3, 4], nach: [-22, 2.6, 1], blick: [-28, 1.2, -4], dauer: 8, musik: 'wachsam', text: 'Lorian legt die Blätter nebeneinander. Es ist kein Plan für einen Krieg. Es ist ein Plan für die Zeit danach.' },
  { von: [-24, 3.4, 6], nach: [-25, 2.2, 3], blick: [-26, 0.6, -5], dauer: 9, musik: 'wachsam', text: 'Zwölf Festungen, zwölf Kreise. Ein Reich, das nie wieder vergisst. Weil es niemanden mehr gibt, der sich ausruhen darf.' },
]

export const HAUPT = [
  {
    id: 'herrschaft', haupt: '10.4', name: 'Die zerbrochene Krone', stufe: 3,
    auftakt: 'Suche in der Schwarzen Vorhalle nach den gestohlenen Herrschaftszeichen',
    text: 'Malrec hat die Krone, das Zepter und den Reichsapfel des alten Königshauses gestohlen. Bevor die Festung fällt, sollen sie eingeschmolzen werden.',
    ziel: 'Hol die Herrschaftszeichen zurück, bevor sie vernichtet werden.',
    hinweis: 'In der Schwarzen Vorhalle von Nachtfels',
    geber: {
      x: 8, z: 1, ding: 'buch', wer: 'Schmelzbefehl', aktion: 'Schmelzbefehl lesen', weit: 12, zeichenHoch: 1.4,
      text: ['„An den Schmelzer: Die drei Stücke aus Valenfurt liegen bereit. Die Krone in der Westkammer am Innenhof, das Zepter in der Ostkammer, der Apfel bei mir. Sobald der Ofen glüht: alles hinein.“', 'Die Tinte ist noch feucht. Aus dem Hof riecht es nach heißem Eisen. Wenn Lorian das Blatt nimmt, wissen sie, dass jemand hier war.'],
      ja: 'Das Blatt nehmen und losrennen', dann: 'Westkammer, Ostkammer, Malrecs Kammer. Der Ofen glüht schon.', nein: 'Noch nicht', sonst: 'Lorian legt das Blatt genau so zurück, wie es lag.',
    },
    schritte: [
      { text: 'Finde Krone, Zepter und Reichsapfel, bevor der Ofen glüht', frist: 170, fristText: 'Der Ofen glühte, bevor du alle drei Zeichen hattest.', punkte: [
        { x: -41, z: 30, ding: 'krone', aktion: 'Zerbrochene Krone nehmen' },
        { x: 43, z: 25, ding: 'zepter', aktion: 'Zepter nehmen' },
        { x: -19, z: -4, ding: 'apfel', aktion: 'Reichsapfel nehmen' },
      ] },
      { text: 'Untersuche die gerettete Krone in der Vorhalle', punkte: [{ x: 6, z: -2, ding: 'krone', danach: true, aktion: 'Krone zusammenfügen', wer: 'Die zerbrochene Krone', text: ['Drei Teile, sauber gebrochen. Lorian legt sie auf dem Stein aneinander. Innen steht, wo es kein König je vorgelesen hat: „Geliehen.“', 'Zusammensetzen lässt sie sich nicht mehr. Aber ein guter Schmied könnte etwas Neues daraus machen. Etwas Leichteres.'] }] },
    ],
    belohnung: { ep: 300, muenzen: 70, erz: 2 },
  },
  {
    id: 'geheimnisse', haupt: '10.5', name: 'Malrecs letzte Geheimnisse', stufe: 2,
    auftakt: 'Durchsuche Malrecs private Gemächer westlich der Vorhalle',
    text: 'In Malrecs Kammer brennt noch Licht. Zwischen Karten und kaltem Essen liegt, was er wirklich will. Er hat es niemandem gesagt, nur aufgeschrieben.',
    ziel: 'Finde Malrecs persönliche Aufzeichnungen und enthülle seine Pläne.',
    hinweis: 'In Malrecs Kammer, westlich der Schwarzen Vorhalle',
    geber: {
      x: -26, z: 3, ding: 'brett', blick: 2.6, wer: 'Malrecs Karte', aktion: 'Karte betrachten', weit: 11, zeichenHoch: 1.9,
      text: ['Eine Karte von Avaron, übersät mit Nadeln. Über Valenfurt steckt keine. Über jedem Dorf an der Grenze steckt eine schwarze.', 'In eine Ecke hat er geschrieben: „Drei Seiten. Wenn ich falle, sollen sie wissen, warum. Wenn nicht, werden sie es merken.“'],
      ja: 'Die drei Seiten suchen', dann: 'Eine hier, wo er isst. Eine, wo er schläft. Und eine dort, wo er allein ist: hinter dem Buch ohne Titel.', nein: 'Später', sonst: 'Die Nadeln bleiben stecken.',
    },
    schritte: [
      { text: 'Finde Malrecs Aufzeichnungen in seinen Gemächern', punkte: [
        { x: -21, z: -6.4, sammel: 'dokument', aktion: 'Aufzeichnung nehmen', wer: 'Erste Seite', text: ['„Sie fragen mich, ob ich den Thron will. Ich habe den Thron gesehen. Er steht in einem warmen Raum. Das ist das ganze Problem.“', '„In einem warmen Raum vergisst man. Joren ist nicht erfroren, weil es kalt war. Er ist erfroren, weil es woanders warm war.“'] },
        { x: -31, z: 0, sammel: 'dokument', aktion: 'Aufzeichnung nehmen', wer: 'Zweite Seite', text: ['„Zwölf Festungen, von Kindern gebaut, die nie etwas anderes gesehen haben. Jedes Dorf gibt jeden Winter ein Drittel seiner Leute. Wer friert, vergisst nicht. Also sollen alle frieren.“'] },
        { x: -22, z: -16, sammel: 'dokument', aktion: 'Aufzeichnung nehmen', wer: 'Dritte Seite', text: ['„Osrics Bogenschütze hat meinen Brief in den Saal getragen. Halvard. Als Einziger hat er danach den Rock ausgezogen. Ich habe ihn fünfzehn Jahre suchen lassen. Nicht um ihn zu töten. Um ihn zu fragen, wie man einfach geht.“', 'Lorian liest den Namen seines Vaters. Dann liest er ihn noch einmal. Darunter steht: „Schattenhain. Zu spät. Er ist schon tot. Brennt es nieder.“'] },
      ] },
      { text: 'Lege die drei Seiten auf Malrecs Tisch zusammen', punkte: [{ x: -24, z: -1, radius: 2, aktion: 'Seiten zusammenlegen', wer: 'Malrecs Vermächtnis', film: planFilm, text: ['Die Rückseiten ergeben ein einziges Bild: Avaron als Ring aus zwölf Mauern. In der Mitte, wo Valenfurt liegt, ist nur ein Wort. „Winter.“', 'Er will keine Krone. Er will, dass alle so allein sind wie er. Und Lorians Vater war der einzige Mensch, dem er je geglaubt hat.'] }] },
    ],
    belohnung: { ep: 300, muenzen: 60, punkte: 1 },
  },
]
