// Hauptquests 4.4 bis 4.6 in Eisenklamm. Aufbau der Daten: siehe ../plan.js.
export const HAUPT = [
  {
    id: 'kriegsschmiede', haupt: '4.4', name: 'Die Schmieden des Krieges', stufe: 2,
    auftakt: 'Sprich mit dem Bergmann im Klammtal',
    text: 'Aus Spalten im Klammtal steigt Rauch, und nachts hört man Hämmer unter der Erde. Irgendwo im Berg wird geschmiedet, und zwar mehr als ein paar Hufeisen.',
    ziel: 'Finde die geheime Waffenproduktion im Inneren des Gebirges.',
    hinweis: 'Im Klammtal, auf halbem Weg zum Vorposten',
    orte: [{ id: 'kriegsschmiede', name: 'Schmieden des Krieges', x: 14, z: 30, r: 10, unten: true, geheim: true }],
    kammern: [{ id: 'kriegsschmiede', x: 14, z: 30, b: 24, t: 16, h: 5, stil: 'fels', einstieg: { x: 6, z: 28 }, offen: 'q:kriegsschmiede:1', saeulen: [[9, 33], [14, 26], [20, 33]], lichter: [[10, 23.6], [18, 23.6], [24.5, 30], [14, 37]], hinab: 'In den Schacht steigen', zu: 'Ein Gitter über einem Schacht. Heißer Rauch, aber kein Weg hinunter' }],
    geber: {
      x: -14, z: 82, person: 'knecht', blick: 2.2, wer: 'Bergmann Veit',
      text: ['Leg die Hand auf den Fels. Spürst du das? Das ist kein Wasser. Das sind Hämmer. Hundert Schläge in der Minute, Tag und Nacht.', 'Mein Bruder wurde im Herbst „zum Graben“ geholt. Er ist Schmied. Wer holt einen Schmied zum Graben? Such die Luftschächte. Wo ein Feuer brennt, muss es atmen.'],
      ja: 'Ich folge dem Rauch.', dann: 'Drei Schächte kenne ich. Einer davon ist breiter, als er sein müsste.',
    },
    schritte: [
      { text: 'Untersuche die rauchenden Luftschächte im Tal', kette: true, sagt: 'Das Gitter über dem breiten Schacht lässt sich öffnen', punkte: [
        { x: -8, z: 62, ding: 'schutt', aktion: 'Luftschacht untersuchen', wer: 'Luftschacht', text: ['Warme Luft, Ruß, der Geruch von Öl. Zu schmal, um hinabzusteigen. Aber die Schläge kommen von Norden.'] },
        { x: 14, z: 48, ding: 'schutt', aktion: 'Luftschacht untersuchen', wer: 'Luftschacht', text: ['Hier wurde frischer Stein aufgeschichtet, um den Rauch zu verstecken. Dazwischen steckt ein zerbrochenes Schwert. Noch nie benutzt.'] },
        { x: 6.4, z: 30.4, ding: 'werkzeug', aktion: 'Gitter aufhebeln', wer: 'Breiter Schacht', text: ['Unter dem Reisig liegt ein Gitter mit Sprossen darunter. Die Brechstange der Schmiede liegt gleich daneben. Ordentliche Leute.'] },
      ] },
      { text: 'Sieh dich in den geheimen Schmieden um', wachen: [
        { in: 'kriegsschmiede', art: 'soeldner', x: 18, z: 29, blick: 1.5 }, { in: 'kriegsschmiede', art: 'schwert', x: 22, z: 34, blick: 1.5 }, { in: 'kriegsschmiede', art: 'schwert', x: 12, z: 34.5, blick: 0.6 },
      ], punkte: [
        { in: 'kriegsschmiede', x: 21, z: 25, ding: 'kiste', aktion: 'Waffenkiste untersuchen', wer: 'Waffenkisten', text: ['Speerspitzen, zu Bündeln gepackt. Vierzig Kisten allein in dieser Reihe. Das reicht nicht für eine Festung. Das reicht für ein Heer.'] },
        { in: 'kriegsschmiede', x: 16, z: 35.6, ding: 'tafel', blick: Math.PI, aktion: 'Auftragstafel lesen', wer: 'Auftragstafel', text: ['„Sechstausend Speere. Viertausend Schilde. Zweitausend Bögen. Fertig bis zum ersten Frost. Ziel: Sammelplatz Nord.“', 'Darunter, kleiner: „Wer den Schlag verpasst, bekommt kein Brot.“'] },
        { in: 'kriegsschmiede', x: 9.4, z: 25.4, ding: 'buch', aktion: 'Namensliste nehmen', wer: 'Liste der Schmiede', text: ['Vierundsiebzig Namen. Hinter jedem ein Dorf: Schattenhain, das Dorf am Fluss, viele, die Lorian nicht kennt. Sie haben die Dörfer nicht geplündert. Sie haben sie abgeerntet.'] },
      ] },
      { text: 'Lösche die Essen: Öffne die alte Bergquelle', punkte: [
        { in: 'kriegsschmiede', x: 24, z: 26.4, ding: 'hebel', blick: -Math.PI / 2, aktion: 'Schleuse aufreißen', wer: 'Alte Bergquelle', laut: 25, text: ['Der Hebel klemmt, dann bricht er durch. Wasser schießt in die Rinnen, und eine Esse nach der anderen erlischt zischend.', 'Es wird Wochen dauern, bis hier wieder ein Feuer brennt. Vielleicht sind Wochen genug.'] },
      ] },
      { text: 'Berichte Bergmann Veit', rueckkehr: ['Es ist still. Hörst du? Ich habe seit Monaten nicht gemerkt, wie laut es war.', 'Sechstausend Speere … Dann ist das kein Lord mehr, der seine Grenze bewacht. Dann ist das Krieg. Mein Bruder steht auf der Liste? Mit einem Haken? Ein Haken heißt, er lebt. Danke.'] },
    ],
    belohnung: { ep: 160, muenzen: 40, erz: 1, steine: 4 },
  },
  {
    id: 'offizier', haupt: '4.5', name: 'Der Verrat des Offiziers', stufe: 3,
    auftakt: 'Finde den abtrünnigen Offizier im Nordwesten der Festung',
    text: 'In Eisenklamm dient ein Offizier, der nicht mehr dienen will. Er kennt jeden Befehl der letzten zwei Jahre. Allein kommt er nicht hinaus, seine eigenen Leute zählen ihn stündlich.',
    ziel: 'Finde den Offizier und ermögliche ihm die Flucht aus der Festung.',
    hinweis: 'Im Festungshof von Eisenklamm, in der Nordwestecke',
    geber: {
      x: -36, z: -108, person: 'garde', blick: -0.7, geht: true, wer: 'Leutnant Rainald', aktion: 'Den Offizier ansprechen', weit: 18, zeichenHoch: 2.4,
      text: ['Nicht schießen. Wenn ich dich hätte melden wollen, wärst du längst tot. Ich habe dich über den Hof schleichen sehen. Dein linker Fuß ist zu laut.', 'Ich habe die Listen geführt, Bogenschütze. Wer geholt wird. Wohin. Vorige Woche stand das Dorf meiner Schwester darauf. Ich will hinaus, und ich nehme alles mit, was ich im Kopf habe.'],
      ja: 'Dann komm. Durch den Stollen unter dem Kerker.', dann: 'Der Westsattel. Klug. Bleib vor mir, und wenn mich jemand grüßt, grüße ich zurück.', nein: 'Warum sollte ich dir trauen?', sonst: 'Solltest du nicht. Aber ich stehe hier, ohne zu rufen. Denk darüber nach.',
    },
    schritte: [
      { text: 'Bring Rainald durch den Geheimgang zum Westsattel', art: 'begleite', von: { x: -36, z: -108 }, nach: { x: -66, z: -56, r: 5 },
        leute: [{ person: 'garde', name: 'Leutnant Rainald' }],
        wachen: [{ art: 'schwert', x: -28, z: -100, weg: [[-28, -100], [-18, -104]] }, { art: 'soeldner', x: -30, z: -76, blick: 1.5 }] },
      { text: 'Hör dir an, was Rainald weiß', punkte: [
        { x: -65, z: -57, person: 'garde', blick: 2.2, geht: true, aktion: 'Mit Rainald sprechen', wer: 'Leutnant Rainald', text: ['Luft. Ich hatte vergessen, dass sie nach etwas schmeckt.', 'Unter der Festung liegt das Archiv der Feldzüge. Nicht im Bergfried, da sucht jeder. In der Nordwestecke, unter der Platte, auf der ich stand. Ich habe sie zwei Jahre lang bewacht und nie gesagt, warum.', 'Drei Steinköpfe halten das Schloss. Hol die Pläne. Ich warne die Dörfer, die ich im Kopf habe.'] },
      ] },
    ],
    belohnung: { ep: 170, muenzen: 45, durchpfeile: 5 },
  },
  {
    id: 'archiv', haupt: '4.6', name: 'Das Archiv der Feldzüge', stufe: 3,
    auftakt: 'Suche in der Nordwestecke der Festung nach dem Militärarchiv',
    text: 'Unter der Nordwestecke von Eisenklamm liegt ein verstecktes Militärarchiv. Darin steht, welche Dörfer als Nächstes brennen sollen.',
    ziel: 'Stelle die geplanten Angriffe sicher und bring die Dokumente aus der Festung.',
    hinweis: 'In der Nordwestecke des Festungshofs von Eisenklamm',
    orte: [{ id: 'feldarchiv', name: 'Archiv der Feldzüge', x: -28, z: -109, r: 7, unten: true, geheim: true }],
    kammern: [{ id: 'feldarchiv', x: -28, z: -109, b: 16, t: 11, einstieg: { x: -30, z: -106 }, offen: 'q:archiv:1', saeulen: [[-32, -111], [-24, -111]], lichter: [[-28, -113.6], [-21, -106]], hinab: 'Ins Archiv steigen', zu: 'Eine glatte Platte mit drei Kronen. Drei Steinköpfe ringsum gehören zum Schloss' }],
    geber: {
      x: -39, z: -104, ding: 'tafel', blick: Math.PI / 2, wer: 'Platte mit drei Kronen', aktion: 'Inschrift lesen', weit: 12, zeichenHoch: 2.2,
      text: ['„Zutritt nur für den Stab.“ Die Tafel ist sauberer als alles andere in diesem Hof. Jemand putzt sie jede Woche.', 'Drei Steinköpfe stehen in einer Reihe. An ihren Sockeln ist der Boden glatt gerieben.'],
      ja: 'Das Schloss untersuchen', dann: 'In die Tafel sind drei Zeichen geritzt, von West nach Ost: „Der Erste sieht die Sonne sinken. Der Zweite bewacht das Tor im Süden. Der Dritte grüßt den Morgen.“', nein: 'Später', sonst: 'Die Köpfe starren weiter.',
    },
    schritte: [
      { text: 'Drehe die drei Steinköpfe: Abend, Südtor, Morgen', art: 'raetsel', typ: 'dreh', sagt: 'Unter der Platte schiebt sich ein Riegel zurück', teile: [
        { x: -35, z: -113, start: 0, ziel: 3 }, { x: -30, z: -114, start: 1, ziel: 2 }, { x: -25, z: -113, start: 3, ziel: 1 },
      ] },
      { text: 'Stelle die Dokumente im Archiv sicher', wachen: [{ in: 'feldarchiv', art: 'ritter', x: -25, z: -108, blick: 1.4 }], punkte: [
        { in: 'feldarchiv', x: -34, z: -112.4, sammel: 'dokument', aktion: 'Feldzugsplan nehmen', wer: 'Feldzugsplan Herbst', text: ['Eine Karte mit elf roten Kreisen. Schattenhain ist durchgestrichen. Neben dem Dorf am Fluss steht: „nach der Ernte“.'] },
        { in: 'feldarchiv', x: -26, z: -113, sammel: 'dokument', aktion: 'Marschbefehle nehmen', wer: 'Marschbefehle', text: ['Jeder Befehl wurde in Valenfurt gegengezeichnet, noch bevor der König davon wissen konnte. Der letzte ist auf nächste Woche datiert.'] },
        { in: 'feldarchiv', x: -21.6, z: -112, sammel: 'dokument', aktion: 'Verlustliste nehmen', wer: 'Verlustliste', text: ['Eine Liste erwarteter Verluste. Die Dörfer stehen in der Spalte „eigene“. Er weiß also, dass es seine Leute sind.'] },
      ] },
      { text: 'Bring die Dokumente über den Westsattel aus der Festung', art: 'ort', x: -66, z: -55, r: 6, sagt: 'Rainalds Boten bringen die Warnung in elf Dörfer' },
    ],
    belohnung: { ep: 175, muenzen: 60, punkte: 1 },
  },
]
