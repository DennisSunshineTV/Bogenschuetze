// Hauptquests 3.4 bis 3.6 im Dorf am Fluss. Aufbau der Daten: siehe ../plan.js.
export const HAUPT = [
  {
    id: 'abgaben', haupt: '3.4', name: 'Die Abgaben des Herrschers', stufe: 2,
    auftakt: 'Sprich mit der Witwe Gesa im Dorf am Fluss',
    text: 'Malrecs Steuereintreiber haben den Bewohnern Lebensmittel und Erbstücke genommen. Der Wagen steht noch an der Nordstraße, weil sie zählen, bevor sie fahren.',
    ziel: 'Hol die beschlagnahmten Vorräte von den Steuereintreibern zurück.',
    hinweis: 'Im Westen des Dorfes am Fluss',
    orte: [{ id: 'steuerlager', name: 'Lager der Steuereintreiber', x: -6, z: -92, r: 10 }],
    bauten: (bau) => {
      bau.an(-12, -96, 0.9, () => bau.zelt())
      bau.an(1, -97, -0.7, () => bau.karren())
      bau.an(-6, -90, 0, () => bau.lagerfeuer())
      bau.an(-13, -88, 0.2, () => bau.banner())
    },
    geber: {
      x: -26, z: -25, person: 'buergerin', blick: 0.4, wer: 'Witwe Gesa',
      text: ['Zwei Säcke Mehl, sagten sie. Dann waren es vier. Dann das Silber meiner Mutter, „als Vorschuss auf nächstes Jahr“.', 'Ihr Wagen steht an der Straße nach Norden, hinter den letzten Häusern. Ihr Anführer zählt alles dreimal. Er genießt das.'],
      ja: 'Er darf gleich noch einmal zählen.', dann: 'Das würde ich zu gern sehen. Aber ich backe lieber. Falls ich Mehl bekomme.',
    },
    schritte: [
      { text: 'Besiege die Steuereintreiber an der Nordstraße', ruhig: true, wellen: [[
        { art: 'hauptmann', name: 'Steuereintreiber Morvan', leben: 210, x: -7, z: -94, blick: 3 }, { art: 'soeldner', x: -2, z: -88, blick: 3 }, { art: 'schwert', x: -10, z: -86, blick: 3 }, { art: 'bogen', x: -3, z: -100, blick: 2 },
      ]] },
      { text: 'Nimm die beschlagnahmten Vorräte an dich', punkte: [
        { x: -9.6, z: -97.5, ding: 'sack', aktion: 'Mehlsäcke aufladen' }, { x: 3.4, z: -94, ding: 'kiste', aktion: 'Kiste mit Räucherfisch aufladen' }, { x: -3.6, z: -95.4, ding: 'kiste', aktion: 'Schatulle mit Erbstücken nehmen', wer: 'Schatulle', text: ['Ringe, Löffel, ein Kinderarmband. An jedem Stück hängt ein Zettel mit einem Preis. An keinem ein Name.'] },
      ] },
      { text: 'Bring Gesa die Vorräte zurück', rueckkehr: ['Mutters Löffel! Sechs Stück. Sieben. Da ist einer zu viel. Den gebe ich zurück, und zwar demjenigen, dem er fehlt.', 'Heute Abend riecht das ganze Dorf nach Brot. Und in der Taverne wird jemand fragen, wer das war. Sag ruhig, dass du es warst. Es gibt dort Leute, die solche Antworten sammeln.'] },
    ],
    belohnung: { ep: 125, muenzen: 40, traenke: 1 },
  },
  {
    id: 'bund', haupt: '3.5', name: 'Der geheime Bund', stufe: 2,
    auftakt: 'Sprich mit dem Bettler vor der Taverne',
    text: 'Unter der Taverne wird nachts geredet, obwohl der Keller angeblich voller Wasser steht. Wer hineinwill, muss erst zeigen, auf wessen Seite er steht.',
    ziel: 'Gewinne das Vertrauen des geheimen Bundes unter der Taverne.',
    hinweis: 'Vor der Taverne im Dorf am Fluss',
    orte: [{ id: 'bundkeller', name: 'Keller des Bundes', x: -41, z: -1.5, r: 7, unten: true, geheim: true }],
    kammern: [{ id: 'bundkeller', x: -41, z: -1.5, b: 13, t: 13, h: 3.6, einstieg: { x: -37.8, z: -5.6 }, offen: 'q:bund:2', saeulen: [[-44, -4], [-44, 1.5]], lichter: [[-47, -1.5], [-41, 4.4]], hinab: 'In den Keller steigen', zu: 'Eine Falltür unter dem Teppich. Von innen verriegelt' }],
    geber: {
      x: -33.6, z: -5.6, person: 'bettler', blick: -1.6, wer: 'Der einäugige Ohm', aktion: 'Mit dem einäugigen Ohm sprechen',
      text: ['Eine Münze? Nein, behalte sie. Ich sitze hier nicht wegen der Münzen. Ich sitze hier wegen der Tür.', 'Du bist der mit Gesas Mehl. Es gibt Leute, die dich kennenlernen wollen. Aber im Dorf hängen drei Steckbriefe mit ihren Gesichtern. Solange die da hängen, macht keiner auf.'],
      ja: 'Dann hängen sie nicht mehr lange.', dann: 'Reiß sie ab, wenn keiner hinsieht. Und klopf danach viermal an die Falltür in der Schankstube.',
    },
    schritte: [
      { text: 'Reiß im Dorf die Steckbriefe des Widerstands ab', punkte: [[-14.2, 24], [-26.5, 13], [-9, -19]].map(([x, z]) => ({ x, z, ding: 'brett', aktion: 'Steckbrief abreißen' })) },
      { text: 'Klopfe an die Falltür in der Taverne', punkte: [{ x: -38, z: -4.4, radius: 1.9, aktion: 'Viermal klopfen', wer: 'Falltür', text: ['Zweimal lang, zweimal kurz. Unten verstummt ein Gespräch.', '„Wir haben geschlossen“, sagt eine Stimme. Dann schiebt sich ein Riegel zurück.'] }] },
      { text: 'Überzeuge die Anführerin des Bundes', punkte: [
        {
          in: 'bundkeller', x: -42, z: 0.6, person: 'schmuggler', da: true, blick: 0, aktion: 'Mit der Anführerin sprechen', wer: 'Ilka vom Bund', text: ['Du hast Gesas Mehl geholt und unsere Gesichter von den Wänden. Das kann ein Held gewesen sein. Oder ein sehr geduldiger Spion.', 'Eine Frage. Wenn sie dich fangen und dir das Leben versprechen für einen einzigen Namen von uns. Was sagst du ihnen?'],
          wahl: [
            { text: '„Meinen. Den haben sie sowieso schon.“', wert: 'meinen', antwort: ['(Jemand lacht im Dunkeln. Ilka auch, ein wenig.)', 'Gut. Dann hör zu: Wir sind nicht allein. Im Dunkelwald sitzen die Raben. In Eisenklamm gibt es Bergleute, die absichtlich schlecht graben. Und in Valenfurt sammelt jemand Nachrichten, den wir nur „den Schatten“ nennen.'] },
            { text: '„Einen falschen. Den Rest denke ich mir unterwegs.“', wert: 'falschen', antwort: ['Lügen kannst du also. Das ist hier unten ein Handwerk.', 'Hör zu: Wir sind nicht allein. Im Dunkelwald sitzen die Raben. In Eisenklamm gibt es Bergleute, die absichtlich schlecht graben. Und in Valenfurt sammelt jemand Nachrichten, den wir nur „den Schatten“ nennen.'] },
            { text: '„Kommt darauf an, wie viel sie bieten.“', wert: 'geld', antwort: ['Ehrlich. Und dumm. Komm wieder, wenn dir eine bessere Antwort einfällt.'], spaeter: true },
          ],
        },
      ] },
    ],
    belohnung: { ep: 130, muenzen: 30, nebeltraenke: 1, durchpfeile: 4 },
  },
  {
    id: 'flucht', haupt: '3.6', name: 'Die Flucht über den Fluss', stufe: 3,
    auftakt: 'Triff die Fluchthelferin am Nordrand des Dorfes',
    text: 'Drei Kämpfer des Bundes werden gesucht, und morgen wird das Dorf Haus für Haus durchkämmt. Auf der anderen Seite des Flusses wartet eine alte Waldhütte.',
    ziel: 'Begleite die Gesuchten zu ihrem Versteck am anderen Ufer.',
    hinweis: 'Zwischen den Häusern am Nordwestrand des Dorfes',
    orte: [{ id: 'waldversteck', name: 'Versteck am Ostufer', x: 50, z: -66, r: 9, geheim: true }],
    bauten: (bau) => {
      bau.an(52, -69, 0, () => bau.huette(7, 6, 0.2))
      bau.an(45, -65, 0, () => bau.lagerfeuer(false))
    },
    geber: {
      x: -12, z: -52, person: 'jaeger', blick: 2.4, geht: true, wer: 'Tilda vom Bund',
      text: ['Ilka schickt dich? Gut. Wir sind zu dritt, und auf jeden von uns stehen fünfzig Münzen. Ich fühle mich fast geschmeichelt.', 'Über die Nordbrücke, dann in den Wald am Ostufer. Dort steht eine Hütte, die auf keiner Steuerliste ist. Drüben laufen Streifen, die nicht fragen.'],
      ja: 'Ich gehe voraus.', dann: 'Und wir gehen hinterher und sehen unschuldig aus. Das können wir gut.',
    },
    schritte: [
      { text: 'Bring die Gesuchten über die Nordbrücke zum Versteck', art: 'begleite', von: { x: -12, z: -52 }, nach: { x: 48, z: -62, r: 6 },
        leute: [{ person: 'jaeger', name: 'Tilda' }, { person: 'schmied', name: 'Harro', z: -50 }, { person: 'buerger', name: 'Benno', z: -54 }],
        wachen: [{ art: 'spaeher', x: 34, z: -56, weg: [[34, -56], [40, -46]] }, { art: 'schwert', x: 42, z: -58, blick: 1.4 }, { art: 'soeldner', x: 46, z: -52, weg: [[46, -52], [38, -64]] }] },
      { text: 'Verabschiede dich von Tilda', punkte: [
        { x: 48, z: -63.4, person: 'jaeger', blick: 3, aktion: 'Mit Tilda sprechen', wer: 'Tilda vom Bund', text: ['Ein Dach, eine Tür, kein Steckbrief. Benno weint gleich. Lass ihn.', 'Der Bund vergisst das nicht. Wenn du nach Eisenklamm gehst, achte auf den Rauch. Berge rauchen nicht. Und dieser hier raucht seit Wochen.'] },
      ] },
    ],
    belohnung: { ep: 140, muenzen: 45, traenke: 2 },
  },
]
