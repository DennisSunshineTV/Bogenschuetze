// Hauptquests 6.4 bis 6.6 im Kerker der Schwarzen Schlucht. Aufbau der Daten: siehe ../plan.js.
const O = Math.PI / 2

export const HAUPT = [
  {
    id: 'geheimkammer', haupt: '6.4', name: 'Die Kammer der Geheimnisse', stufe: 2,
    auftakt: 'Untersuche das Bodensiegel im großen Gewölbe',
    text: 'Unter dem großen Gewölbe liegt ein Bereich, den nicht einmal die Wachen betreten dürfen. Dort wird aufgeschrieben, wer verschwindet und wohin.',
    ziel: 'Öffne den verschlossenen Bereich und sichere die Aufzeichnungen.',
    hinweis: 'Im großen Gewölbe des Kerkers',
    orte: [{ id: 'geheimkammer', name: 'Kammer der Geheimnisse', x: 0, z: -9, r: 8, unten: true, geheim: true }],
    kammern: [{ id: 'geheimkammer', x: 0, z: -9, b: 20, t: 13, einstieg: { x: 4, z: -12 }, offen: 'q:geheimkammer:1', saeulen: [[-5, -7], [5, -5]], lichter: [[-9, -9], [0, -3], [9, -12]], hinab: 'In die Kammer steigen', zu: 'Eine Steinplatte mit drei Schlitzen. Es fehlen die Siegelmarken' }],
    geber: {
      x: 0.6, z: -9, ding: 'siegel', blick: 0, wer: 'Bodensiegel', aktion: 'Bodensiegel untersuchen', weit: 11, zeichenHoch: 1.3,
      text: ['Eine Platte im Boden, drei schmale Schlitze, daneben ein Schild: „Kein Zutritt. Auch nicht für dich, Vorgrim.“', 'In den Schlitzen fehlen Marken. Solche, wie sie die Wachen am Gürtel tragen. Drei Posten, drei Marken: Wachstube, Katakomben, Vorratskammer.'],
      ja: 'Die Siegelmarken suchen', dann: 'Drei Marken. Irgendjemand hat sie bestimmt nur kurz abgelegt.', nein: 'Später', sonst: 'Die Platte bleibt zu.',
    },
    schritte: [
      { text: 'Finde die drei Siegelmarken der Wachen', sagt: 'Die Marken passen. Die Platte im Gewölbe lässt sich öffnen', punkte: [
        { x: 6, z: 41, ding: 'amulett', aktion: 'Siegelmarke der Wachstube nehmen' },
        { x: -56, z: -9, ding: 'amulett', aktion: 'Siegelmarke der Katakomben nehmen' },
        { x: 26, z: -17, ding: 'amulett', aktion: 'Siegelmarke der Vorratskammer nehmen' },
      ] },
      { text: 'Sichere die Aufzeichnungen in der verschlossenen Kammer', wachen: [{ in: 'geheimkammer', art: 'ritter', x: -2, z: -10, blick: -1.5 }], punkte: [
        { in: 'geheimkammer', x: -8, z: -13.4, ding: 'buch', aktion: 'Buch der Verschwundenen lesen', wer: 'Buch der Verschwundenen', text: ['Name, Dorf, Beruf, Tag. Dreihundertsechs Einträge in zwei Jahren. In der letzten Spalte steht immer dasselbe: „offiziell verzogen“.'] },
        { in: 'geheimkammer', x: 0, z: -14.4, sammel: 'dokument', aktion: 'Transportlisten nehmen', wer: 'Gefangenentransporte', text: ['Wagen mit Gittern, immer nachts, nie über die Königsstraße. Wer schmieden kann, geht nach Eisenklamm. Wer schreiben kann, nach Norden. Wer Fragen stellt, bleibt hier.'] },
        { in: 'geheimkammer', x: 8, z: -6, sammel: 'dokument', aktion: 'Brief ohne Absender nehmen', wer: 'Brief ohne Absender', text: ['„Der Kommandant im Nordtrakt redet nicht. Lasst ihn am Leben, er kennt die Festung im Norden besser als ihr Erbauer.“ Wer das schrieb, hat keinen Namen daruntergesetzt.'] },
      ] },
    ],
    belohnung: { ep: 190, muenzen: 45, sternpfeile: 1 },
  },
  {
    id: 'kommandant', haupt: '6.5', name: 'Der gefallene Kommandant', stufe: 2,
    auftakt: 'Suche den gefangenen Kommandanten im Nordtrakt',
    text: 'Harke führte einmal dreitausend Mann für den König. Als Malrec ihm befahl, ein Dorf niederzubrennen, legte er sein Schwert auf den Tisch und setzte sich.',
    ziel: 'Befreie den Kommandanten und überzeuge ihn, dem Widerstand zu helfen.',
    hinweis: 'In einer Zelle am Ende des Nordtrakts',
    geber: {
      x: 1.3, z: -49.4, steht: [5, -49.4], person: 'gefangener', blick: O, geht: 'q:kommandant:2', wer: 'Kommandant Harke', aktion: 'Durch das Gitter sprechen', weit: 13,
      text: ['Wenn das wieder die Suppe ist: Nein. Wenn das die Hinrichtung ist: Endlich.', '… Ein Bogen. Keine Uniform. Dann bist du entweder verrückt oder der Grund, warum es heute im Kerker so laut ist. Der Schlüssel zu diesem Loch hängt in der Folterkammer. Ich sehe ihn jeden Tag, wenn sie mich vorbeiführen.'],
      ja: 'Ich hole den Schlüssel.', dann: 'Von mir aus. Ich habe heute nichts vor.',
    },
    schritte: [
      { text: 'Hol den Zellenschlüssel aus der Folterkammer', punkte: [{ x: -11, z: -72, sammel: 'schluessel', aktion: 'Zellenschlüssel nehmen' }] },
      { text: 'Schließe die Zelle auf und überzeuge Harke', rueckkehr: ['Offen. Drei Jahre, und dann geht es so leicht.', 'Ich danke dir. Aber ich kämpfe für niemanden mehr. Ich habe dreitausend Mann in Malrecs Kriege geführt, bevor ich Nein gesagt habe. Nenn mir einen einzigen Grund, warum mir je wieder einer folgen sollte.'], punkt: {
        aktion: 'Zelle aufschließen',
        wahl: [
          { text: '„Weil du Nein gesagt hast. Das konnte sonst keiner.“', wert: 'nein', antwort: ['… (Er sieht lange auf seine Hände.)', 'Dann gehe ich nach Norden und sammle ein, was von meinen Leuten übrig ist. Wenn ihr vor Malrecs Festung steht, stehe ich daneben. Und diesmal gebe ich die Befehle, die ich geben will.'] },
          { text: '„Weil du Malrecs Festung kennst wie kein anderer.“', wert: 'festung', antwort: ['Ein praktischer Mensch. Gut. Praktische Menschen leben länger.', 'Ich kenne jeden Stein im Norden. Wenn ihr dort steht, stehe ich daneben und sage euch, welcher locker ist.'] },
          { text: '„Weil du es uns schuldest.“', wert: 'schuld', antwort: ['Ich schulde vielen etwas. Dreihundert davon liegen unter diesem Berg. So bekommst du mich nicht, Junge.'], spaeter: true },
        ],
      } },
    ],
    belohnung: { ep: 185, muenzen: 35, verbuendete: 'kommandant' },
  },
  {
    id: 'aufstand', haupt: '6.6', name: 'Der Aufstand der Gefangenen', stufe: 3,
    auftakt: 'Sprich im Zellengang mit der Anführerin der Gefangenen',
    text: 'Die Gefangenen haben gemerkt, dass jemand ihre Wachen ausschaltet. In den Zellen klopft es von Wand zu Wand. Sie warten nur noch auf ein Zeichen.',
    ziel: 'Unterstütze den Aufstand und öffne einen sicheren Fluchtweg.',
    hinweis: 'In einer Zelle im südlichen Zellengang',
    geber: {
      x: 1.3, z: 21, steht: [5, 21], person: 'buergerin', blick: O, geht: true, wer: 'Dorothee', aktion: 'Durch das Gitter sprechen', weit: 9,
      text: ['Hörst du das Klopfen? Das ist der ganze Gang. Einmal heißt „wach“. Zweimal heißt „bereit“. Seit einer Stunde klopfen alle zweimal.', 'Wir haben einen Löffel, eine Kette und sehr viel Wut. Wenn du die Riegel ziehst, kommen wir heraus. Aber dann kommen auch sie.'],
      ja: 'Dann klopft dreimal.', dann: '(Dorothee schlägt mit dem Löffel gegen das Gitter. Einmal. Zweimal. Dreimal. Und im ganzen Gang fallen Riegel.)',
    },
    schritte: [
      { text: 'Kämpfe an der Seite der Gefangenen', start: { x: 0, z: 18, r: 12 }, ruf: '„Aufstand!“ Die Wachen stürmen den Zellengang', helfer: [{ art: 'miliz', x: 0.6, z: 22 }, { art: 'kaempfer', x: -0.6, z: 13 }, { art: 'miliz', x: 0, z: 25 }], wellen: [
        [{ art: 'wache', x: 0, z: -3 }, { art: 'schwert', x: 0.8, z: 0 }],
        [{ art: 'wache', x: 0.6, z: -4 }, { art: 'soeldner', x: -0.8, z: -1 }, { art: 'bogen', x: 0, z: -7 }],
      ] },
      { text: 'Öffne das Fallgitter im Weststollen', punkte: [{ x: -60.4, z: 40, ding: 'hebel', blick: O, aktion: 'Gegengewicht lösen', wer: 'Alter Fluchtstollen', text: ['Irgendwo hinter der Wand rauscht Sand. Dann wird es still, und kühle Luft zieht durch den Stollen. Sie riecht nach Regen.'] }] },
      { text: 'Führe die Gefangenen durch die Krypta ins Freie', art: 'begleite', von: { x: 0, z: 23 }, nach: { x: -58, z: 88, r: 7 },
        leute: [{ person: 'buergerin', name: 'Dorothee' }, { person: 'fischer', name: 'Ansgar', z: 21 }, { person: 'alter', name: 'Der alte Wenzel', z: 25 }],
        wachen: [{ art: 'schwert', x: -30, z: 27.5, blick: -O }, { art: 'wache', x: -59.5, z: 57, blick: 0 }] },
      { text: 'Verabschiede die Befreiten', punkte: [{ x: -56, z: 88, person: 'buergerin', blick: 0.6, aktion: 'Mit Dorothee sprechen', wer: 'Dorothee', text: ['Regen. Ich habe zwei Jahre von Regen geträumt. Er ist kälter, als ich dachte, und ich will nie wieder unter ein Dach.', 'Wenzel sagt, er hat zum ersten Mal seit dem Krieg wieder gesungen. Falsch, aber laut. Geh, Bogenschütze. Unten klopft noch jemand.'] }] },
    ],
    belohnung: { ep: 210, muenzen: 50, traenke: 2, punkte: 1 },
  },
]
