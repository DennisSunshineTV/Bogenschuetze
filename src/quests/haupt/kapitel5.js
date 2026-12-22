// Hauptquests 5.4 bis 5.6 im Nebelmoor. Aufbau der Daten: siehe ../plan.js.
const bild = (nr, x, z, blick, wer, text) => ({ x, z, blick, ding: `wandbild${nr}`, immer: true, radius: 2.4, aktion: 'Wandmalerei betrachten', wer, text })
const huette = (bau, x, z, d) => bau.an(x, z, d, () => bau.huette(5.5, 5, 0.25))

export const HAUPT = [
  {
    id: 'stimmen', haupt: '5.4', name: 'Die Stimmen der Vergangenheit', stufe: 2,
    auftakt: 'Suche das verlassene Heiligtum im Nordosten des Moores',
    text: 'Weit im Nordosten steht ein Heiligtum ohne Dach. Auf seinen Wänden haben Generationen von Mönchen festgehalten, wer Avaron regiert hat. Das letzte Bild wurde zerkratzt.',
    ziel: 'Lies die Wandmalereien und finde heraus, was die Mönche verschwiegen haben.',
    hinweis: 'Im Nordosten des Moores, östlich des versunkenen Tempels',
    orte: [{ id: 'heiligtum', name: 'Verlassenes Heiligtum', x: 62, z: -102, r: 12, geheim: true }],
    bauten: (bau) => {
      bau.mauer(52, -110, 60, -111.5, 3)
      bau.mauer(64, -112, 73, -110, 2.6)
      bau.mauer(51, -107, 51.5, -99, 2.2)
      bau.mauer(73.5, -106, 73, -98, 2.4)
      for (const [x, z, h] of [[56, -95, 3.4], [68, -95, 2.2], [56, -103, 1.6], [68, -103, 3.6]]) {
        bau.an(x, z, 0.1, () => {
          bau.quader(bau.M.stein, 0.8, h, 0.8, 0, -0.2, 0, 2)
          bau.quader(bau.M.stein, 1.1, 0.25, 1.1, 0, h - 0.2, 0, 2)
          bau.sperre(0, 0, 0.8, 0.8, h)
        })
      }
    },
    geber: {
      x: 62, z: -92, ding: 'tafel', blick: 0, wer: 'Tafel der Mönche', aktion: 'Inschrift lesen', weit: 16, zeichenHoch: 2.2,
      text: ['„Wer hier eintritt, tritt zu den Königen. Sie sprechen noch. Man muss nur in der rechten Reihenfolge zuhören.“', 'Hinter der Tafel stehen vier bemalte Wände im Nebel. Die Farben sind erstaunlich frisch.'],
      ja: 'Eintreten und zuhören', dann: 'Der erste König steht ganz links.', nein: 'Weitergehen', sonst: 'Die Stimmen haben Zeit.',
    },
    schritte: [
      { text: 'Betrachte die vier Wandmalereien der Reihe nach', kette: true, punkte: [
        bild(1, 54.5, -106.5, 0.5, 'Avar der Erste', ['Ein Mann ohne Krone, mit einem Bogen. Vor ihm sieben Wächter an einer Grenze aus Stein. „Avar schwor: Wer die Grenze hält, isst zuerst.“']),
        bild(2, 59.4, -108.6, 0.15, 'Königin Ilva', ['Eine Frau verteilt Brot, die Krone liegt neben ihr auf dem Tisch. „Ilva schwor: Die Krone ist geliehen.“']),
        bild(3, 64.8, -108.6, -0.15, 'König Osric', ['Ein alter König mit zwei Söhnen. Der ältere hält ein Kind im Arm. „Osric schwor: Das Erbe geht den geraden Weg.“ Das Gesicht des älteren Sohns ist ausgekratzt.']),
        bild(4, 69.6, -106.5, -0.5, 'Das letzte Bild', ['König Aldric, der jüngere Sohn, auf dem Thron. Hinter ihm ein Mann mit grünem Ring. Und am Rand, kaum zu sehen: sieben Wächter im Schnee. Keiner isst.', 'Darunter, in anderer Schrift: „Hier haben wir aufgehört zu malen. Hier haben alle aufgehört, sich zu erinnern.“']),
      ] },
      { text: 'Berühre die Siegel in der Reihenfolge der Herrscher', punkte: [
        ['Siegel des Brotes', 58, -99, 2], ['Siegel des grünen Rings', 62, -97, 4], ['Siegel des Bogens', 66, -99, 1], ['Siegel des Kindes', 62, -101, 3],
      ].map(([wer, x, z, nr]) => ({ x, z, ding: 'siegel', aktion: `${wer} berühren`, folge: { gruppe: 'stimmen', nr, falsch: 'Die Siegel verstummen. Zuerst Avar, dann Ilva, dann Osric, zuletzt Aldric.' } })) },
      { text: 'Öffne den Schrein der Mönche', punkte: [{ x: 62, z: -106, truhe: true, versteckt: true, blick: 0, aktion: 'Schrein öffnen', gibt: { sternpfeile: 1, kraeuter: 2 } }] },
      { text: 'Lies die letzte Rolle der Mönche', punkte: [{ x: 63.8, z: -104.6, ding: 'buch', aktion: 'Rolle lesen', wer: 'Letzte Rolle', text: ['„Osrics älterer Sohn starb auf der Jagd, sagt der Hof. Seine Frau starb im Kindbett, sagt der Hof. Das Kind starb am Fieber, sagt der Hof.“', '„Wir haben drei Särge begraben. Der kleinste war zu leicht.“'] }] },
    ],
    belohnung: { ep: 175, muenzen: 40, punkte: 1 },
  },
  {
    id: 'verschwunden', haupt: '5.5', name: 'Der verschwundene Widerstand', stufe: 3,
    auftakt: 'Sprich mit der Späherin am Südrand des Moores',
    text: 'Sieben Kämpfer des Widerstands sind ins Moor gegangen, um die Krähe zu suchen. Keiner kam zurück. Ihr letztes Lager lag im Südosten.',
    ziel: 'Untersuche den letzten Aufenthaltsort und finde die Überlebenden.',
    hinweis: 'Am Südrand des Nebelmoors, östlich des Weges',
    orte: [{ id: 'verschollene', name: 'Lager der Verschollenen', x: 58, z: 46, r: 8 }],
    bauten: (bau) => {
      bau.an(58, 47, 0, () => bau.lagerfeuer(false))
      bau.an(63, 45, -1.1, () => bau.zelt(1))
      bau.an(54, 43, 0.8, () => bau.zelt(1))
      bau.an(113, 73, 0.6, () => bau.kaefig())
    },
    geber: {
      x: 18, z: 110, person: 'jaeger', blick: 2.7, wer: 'Späherin Wiebke',
      text: ['Sieben sind hineingegangen. Ich habe hier gewartet, wie verabredet. Drei Tage. Dann noch vier, weil ich nicht zählen wollte.', 'Ihr Lager war drüben im Osten, südlich vom großen Wasser. Ich war dort. Ich bin nicht bis zum Feuer gegangen. Ich habe nur gesehen, dass es aus war.'],
      ja: 'Ich gehe bis zum Feuer.', dann: 'Egal, was du findest. Sag es mir trotzdem.',
    },
    schritte: [
      { text: 'Untersuche das letzte Lager der Kämpfer', punkte: [
        { x: 56, z: 49, ding: 'sack', aktion: 'Gepäck untersuchen', wer: 'Verlassenes Gepäck', text: ['Brot für zwei weitere Tage. Niemand lässt hier draußen Brot liegen, wenn er freiwillig geht.'] },
        { x: 61.4, z: 49, ding: 'banner', aktion: 'Zerrissenes Banner untersuchen', wer: 'Zerrissenes Banner', text: ['Zerschnitten, nicht zerrissen. Aber kein Blut. Sie wurden im Schlaf überrascht und lebend mitgenommen.'] },
      ] },
      { text: 'Folge der Schleifspur nach Osten', kette: true, punkte: [
        { x: 74, z: 48, ding: 'spur', aktion: 'Schleifspur untersuchen' },
        { x: 88, z: 54, ding: 'leder', aktion: 'Lederstreifen aufheben', wer: 'Lederstreifen', text: ['Ein Riemen, in den jemand mit den Zähnen vier Kerben gebissen hat. Vier. Nicht sieben.'] },
        { x: 100, z: 63, ding: 'spur', aktion: 'Stiefelabdrücke untersuchen', wer: 'Spur', text: ['Schwere Stiefel, ein Karren, und dahinter das Licht einer Laterne. Ganz nah.'] },
      ] },
      { text: 'Besiege die Wächter der Gefangenen', ruhig: true, wellen: [[
        { art: 'soeldner', x: 108, z: 70, blick: 1.2 }, { art: 'schwert', x: 112, z: 65, blick: 1.4 }, { art: 'bogen', x: 116, z: 74, blick: 1.2 }, { art: 'spaeher', x: 109, z: 76, blick: 1 },
      ]] },
      { text: 'Befreie die Überlebenden', punkte: [
        { x: 111, z: 70, person: 'gefangener', wach: false, blick: 1.2, geht: true, aktion: 'Fesseln lösen', wer: 'Kämpfer Lennart', text: ['Vier von uns haben sie bis hierher gebracht. Zwei haben sie gestern weitergefahren, in Wagen mit Gittern. „In die Schlucht“, sagten sie. Mehr haben wir nicht gehört.', 'Die anderen drei haben sich gewehrt. Einer hieß Till. Schreib ihn auf, wenn du jemanden kennst, der schreibt.'] },
        { x: 115, z: 69, person: 'gefangener', wach: false, blick: 1.4, geht: true, aktion: 'Fesseln lösen', wer: 'Kämpferin Rike', text: ['Wiebke? Steht sie noch da draußen? … Sieben Tage. Diese sture, wunderbare Frau.'] },
      ] },
      { text: 'Bring Wiebke die Nachricht', rueckkehr: ['Rike lebt. … Gib mir einen Augenblick.', 'Es tut mir leid um Till. Aber es sind vier und nicht null. Es gibt Leute hier im Moor, die uns helfen könnten, sie hassen Malrec länger als wir. Weit im Osten, hinter dem Friedhof. Sie zeigen sich nur keinem.'] },
    ],
    belohnung: { ep: 180, muenzen: 45, traenke: 2 },
  },
  {
    id: 'nebelschwur', haupt: '5.6', name: 'Der Schwur im Nebel', stufe: 3,
    auftakt: 'Finde die verborgene Gemeinschaft im Osten des Moores',
    text: 'Hinter dem Friedhof, wo auf jeder Karte nur Wasser steht, leben Menschen. Sie sind vor vierzehn Jahren vor Malrec geflohen und haben seitdem mit niemandem gesprochen.',
    ziel: 'Gewinne das Vertrauen der Gemeinschaft und mach sie zu Verbündeten.',
    hinweis: 'Im Osten des Nebelmoors, nordöstlich des alten Friedhofs',
    orte: [{ id: 'schilfheim', name: 'Schilfheim', x: 106, z: -66, r: 13, geheim: true }],
    bauten: (bau) => {
      huette(bau, 113, -72, -0.7)
      huette(bau, 101, -74, 0.4)
      huette(bau, 98, -62, 1.5)
      bau.an(106, -66, 0, () => bau.lagerfeuer())
      bau.an(112, -61, 0, () => { bau.fass(0, 0); bau.kiste(1.1, 0.2, 0.8, 0.5) })
    },
    statisten: [
      { x: 109, z: -67.6, person: 'fischer', blick: 1 }, { x: 103.4, z: -68, person: 'kind', blick: -0.9 }, { x: 108, z: -63, person: 'muellerin', blick: 2.2 },
    ],
    geber: {
      x: 104, z: -62.6, person: 'heilerin', blick: 2.4, wer: 'Älteste Swantje', aktion: 'Mit der Ältesten sprechen',
      text: ['Bleib stehen. Du bist der Erste seit vierzehn Jahren, der den Weg gefunden hat. Das ist entweder ein Wunder oder ein Fehler von uns.', 'Wir waren einmal ein Dorf auf festem Boden. Malrec wollte unsere Söhne für seine Grenze. Wir haben Nein gesagt und sind gegangen, bevor er wiederkam. Warum sollten wir jetzt wieder jemandem glauben?'],
      ja: 'Glaubt nicht mir. Lasst mich helfen.', dann: 'Helfen. Gut. Reden kann der Frosch auch. Die Netze, der alte Ode und das Feuerholz. Danach sehen wir weiter.',
    },
    schritte: [
      { text: 'Hilf den Bewohnern von Schilfheim', punkte: [
        { x: 115, z: -65, sammel: 'reuse', aktion: 'Zerrissenes Netz flicken', wer: 'Netz', text: ['Lorian knüpft, wie Mutter es ihm gezeigt hat. Der Fischer sieht zu, sagt nichts und schiebt ihm nach einer Weile einen Hocker hin.'] },
        { x: 95, z: -68, sammel: 'holz', aktion: 'Feuerholz sammeln' },
        { x: 101.6, z: -69.6, person: 'alter', da: true, wach: false, blick: 0.4, aktion: 'Die Wunde des Alten versorgen', wer: 'Der alte Ode', text: ['Sumpffieber. Jedes Jahr dasselbe. … Du hast ruhige Hände. Der letzte Mann mit ruhigen Händen hier war mein Sohn.'] },
      ] },
      { text: 'Verteidige Schilfheim gegen die Echsen', start: { x: 106, z: -64, r: 12 }, ruf: 'Das Wasser bewegt sich! Echsen!', helfer: [{ art: 'jaeger', x: 103, z: -64 }, { art: 'miliz', x: 109, z: -65 }], wellen: [
        [{ art: 'echse', x: 92, z: -56 }, { art: 'echse', x: 98, z: -51 }], [{ art: 'echse', x: 120, z: -62 }, { art: 'echse', x: 118, z: -54 }, { art: 'echse', x: 90, z: -64 }],
      ] },
      { text: 'Bitte Swantje um den Schwur', rueckkehr: [
        'Du hast das Netz geflickt, Ode gesund gemacht und mein Dorf gerettet. An einem Nachmittag. Manche schaffen das in vierzehn Jahren nicht.',
        'Wir haben geschworen, uns nie wieder zu zeigen. Heute Abend schwören wir etwas anderes. Wenn du gegen Malrec ziehst, sag es dem Schilf. Der Schilfbund wird kommen.',
        '(Einer nach dem anderen legen sie die Hand auf den Pfosten der ersten Hütte. Zuletzt legt auch Lorian seine Hand dazu.)',
      ], punkt: { aktion: 'Um den Schwur bitten' } },
    ],
    belohnung: { ep: 190, muenzen: 30, giftpfeile: 6, verbuendete: 'schilf' },
  },
]
