// Nebenquests im Nebelmoor. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel5.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'kraeuter', name: 'Die Kräuter der Heilerin', stufe: 2,
    text: 'Moorlilien heilen das Fieber, aber sie wachsen nur dort, wo man eigentlich nicht hinwill.',
    ziel: 'Sammle fünf seltene Moorlilien aus verschiedenen Bereichen des Sumpfes.',
    hinweis: 'Am Rand des Nebelmoors, wo der Weg beginnt',
    geber: {
      x: -7, z: 133, person: 'elara', blick: -1, wer: 'Elara',
      text: ['Da bist du ja. Ich wusste, dass du durchs Moor kommst. Ich weiß vieles, bevor es passiert. Diesmal brauche ich dich, nicht du mich.', 'Das halbe Armenviertel von Valenfurt hat Moorfieber. Woher? Vom Moor. Womit heilt man es? Mit dem Moor.', 'Fünf Lilien, weiß, mit einem Licht darin. Sie wachsen am Wasser, jede an einem anderen Ende. Als hätten sie sich zerstritten.'],
      ja: 'Fünf Lilien. Verstanden.', dann: 'Geh langsam im flachen Wasser. Was dort schläft, hat gute Ohren.',
    },
    schritte: [
      { text: 'Sammle Moorlilien im ganzen Sumpf', ids: ['lilie0', 'lilie1', 'lilie2', 'lilie3', 'lilie4'] },
      { text: 'Bring Elara die Lilien', rueckkehr: ['Fünf. Und du hast noch beide Beine. Beides freut mich, in dieser Reihenfolge.', 'Drei Tränke für dich. Der dunkle ist Nebeltrank: Schluck ihn, und eine Weile sieht dich niemand. Auch du dich nicht ganz.'] },
    ],
    belohnung: { ep: 125, traenke: 2, nebeltraenke: 1, muenzen: 20 },
  },
  {
    id: 'lichter', name: 'Die Lichter im Sumpf', stufe: 2,
    text: 'Bei Nacht tanzen Lichter am Südufer. Der alte Fischer folgt ihnen nicht mehr. Sein Bruder hat es getan.',
    ziel: 'Folge den geheimnisvollen Lichtern, die nur nachts erscheinen.',
    hinweis: 'Nördlich des Wegs zur Totenfurt, am Südufer',
    bauten: (bau) => bau.an(-22, 44, 0, () => bau.lagerfeuer()),
    geber: {
      x: -20, z: 46, person: 'fischer', blick: 0.4, wer: 'Fischer Enno',
      text: ['Setz dich ans Feuer. Bei Tag ist hier nichts. Bei Nacht ist hier auch nichts, nur leuchtet es.', 'Vor zehn Jahren ist mein Bruder ihnen nachgegangen. Er sagte: „Die wollen mir etwas zeigen.“ Ich habe Angst, dass er recht hatte.'],
      ja: 'Ich folge ihnen.', dann: 'Warte hier auf die Nacht. Und geh nie schneller als das Licht.',
    },
    schritte: [
      { text: 'Folge bei Nacht den Lichtern am Ufer entlang', nachts: true, warte: { x: -22, z: 44 }, kette: true, punkte: [
        [-32, 38], [-47, 37], [-62, 36], [-78, 36],
      ].map(([x, z]) => ({ x, z, ding: 'irrlicht', radius: 2.8, aktion: 'Dem Licht folgen' })) },
      { text: 'Untersuche die Stelle, an der das letzte Licht erlosch', punkte: [{ x: -83, z: 34, ding: 'kiste', aktion: 'Verwitterte Kiste öffnen', wer: 'Kiste im Schilf', text: ['Eine Seekiste, vom Moor schwarz gebeizt. Darin Flaschen, sorgfältig in Stroh gelegt, und ein Zettel.', '„Enno. Ich hatte recht, sie zeigen einem etwas. Es ist schön hier. Such mich nicht. Trink auf mich. B.“'] }] },
      { text: 'Bring Enno den Zettel seines Bruders', rueckkehr: ['„Es ist schön hier.“ Der Hund. Zehn Jahre, und dann so etwas.', 'Behalt die Flaschen. Ich trinke auf ihn, aber mit etwas, wovon ich hinterher noch da bin.'] },
    ],
    belohnung: { ep: 130, nebeltraenke: 2, traenke: 1, muenzen: 15 },
  },
  {
    id: 'versunken', name: 'Der versunkene Schatz', stufe: 3,
    text: 'In einer Flasche im Schilf steckt die Hälfte einer Schatzkarte. Die andere Hälfte hat vermutlich jemand gesucht und nicht gefunden.',
    ziel: 'Entschlüssele die alte Schatzkarte und finde den versunkenen Schatz.',
    hinweis: 'Am Südufer, östlich der Totenfurt',
    orte: [{ id: 'versunken', name: 'Garten der Reiher', x: 98, z: -34, r: 9, geheim: true }, { id: 'schatzgruft', name: 'Versunkene Schatzkammer', x: 98, z: -36, r: 7, unten: true, geheim: true }],
    kammern: [{ id: 'schatzgruft', x: 98, z: -36, b: 16, t: 12, einstieg: { x: 98, z: -33 }, offen: 'q:versunken:2', saeulen: [[94, -38], [102, -38]], lichter: [[98, -40.8], [92, -33]], hinab: 'In die Schatzkammer steigen', zu: 'Eine Platte im Schlamm, fest verschlossen. Die beiden Figuren gehören dazu' }],
    geber: {
      x: 24, z: 36, ding: 'flasche', wer: 'Flaschenpost', aktion: 'Flasche öffnen', weit: 13, zeichenHoch: 1.2,
      text: ['Eine halbe Karte, feucht, aber lesbar: ein Garten mit zwei steinernen Vögeln, weit im Osten hinter dem Friedhof.', 'Darunter eine Zeile, die mitten im Satz abreißt: „Der Reiher blickt dorthin, wo …“ Auf der Rückseite: „Bei Verlust: Ich habe alles dreimal vergraben.“'],
      ja: 'Die andere Hälfte suchen', dann: 'Auf dem Rand steht: „Teil zwei unter der Weide am Weidenhof. Teil drei bei den Toten.“', nein: 'Flasche liegen lassen', sonst: 'Die Flasche gluckst enttäuscht.',
    },
    schritte: [
      { text: 'Finde die beiden fehlenden Kartenteile am Weidenhof und am Friedhof', punkte: [
        { x: 72, z: 89, ding: 'flasche', aktion: 'Kartenteil ausgraben', wer: 'Kartenteil', text: ['„… wo die Toten schlafen, denn dort jagt niemand.“ Der Reiher blickt also zum Friedhof. Vom Garten aus nach Westen.'] },
        { x: 40, z: -14, ding: 'flasche', aktion: 'Kartenteil ausgraben', wer: 'Kartenteil', text: ['„Der Kranich aber blickt zum Schwarzen Tümpel, denn dort liegt sein Bruder.“ Vom Garten aus nach Süden.'] },
      ] },
      { text: 'Drehe im Garten östlich des Friedhofs Reiher und Kranich in die richtige Richtung', art: 'raetsel', typ: 'dreh', sagt: 'Schlamm gurgelt. Eine Platte im Boden gleitet zur Seite', teile: [
        { x: 94, z: -30, start: 0, ziel: 3 }, { x: 102, z: -30, start: 1, ziel: 2 },
      ] },
      { text: 'Steig in die versunkene Schatzkammer', punkte: [{ in: 'schatzgruft', x: 98, z: -39.4, truhe: true, versteckt: true, blick: 0, aktion: 'Versunkenen Schatz heben', gibt: { sternpfeile: 2, giftpfeile: 5 } }] },
    ],
    belohnung: { ep: 140, muenzen: 80, traenke: 1 },
  },
  {
    id: 'glocke', name: 'Die Glocke des verlassenen Dorfes', stufe: 2,
    text: 'Moorwinkel ist seit Jahren leer. Trotzdem läutet dort jede Nacht eine Glocke.',
    ziel: 'Finde heraus, warum jede Nacht die Glocke erklingt.',
    hinweis: 'Südlich von Moorwinkel, am Weg',
    geber: {
      x: -25, z: 95, person: 'alter', blick: 0.9, wer: 'Pilger Anselm',
      text: ['Ich wollte in Moorwinkel übernachten. Ein Dach ist ein Dach. Dann, gegen Mitternacht: die Glocke. Zwölf Schläge. Dann noch einer.', 'Das Dorf ist leer, mein Freund. Ich habe an jede Tür geklopft. Wer läutet für niemanden?'],
      ja: 'Ich sehe nach.', dann: 'Geh bei Nacht. Bei Tag hängt sie nur da und tut unschuldig.',
    },
    schritte: [
      { text: 'Untersuche bei Nacht die Glocke in Moorwinkel', nachts: true, laeutet: { x: -36, z: 68 }, warte: { x: -50, z: 66 }, punkte: [{ x: -36, z: 68, ding: 'glocke', immer: true, blick: 0.6, aktion: 'Glocke untersuchen', wer: 'Dorfglocke', text: ['Das Seil ist neu. Jemand hat es geflochten, aus Schilf, Knoten für Knoten. Im Gras daneben: eine ausgetretene Spur zum Wasser.'] }] },
      { text: 'Sprich mit der Gestalt am Wasser', punkte: [{ x: -31, z: 60, person: 'moench', blick: 1.5, aktion: 'Gestalt ansprechen', wer: 'Küster Bram', text: ['Du bist der Erste, der kommt. Ich läute für die, die sich im Nebel verlaufen. In der Nacht, als das Dorf floh, war es still. Elf haben den Weg nicht gefunden.', 'Seitdem läute ich. Zwölf Schläge für die Stunde. Und einen für die elf. Verrate mich nicht, sonst holen sie die Glocke für eine Kanone.'] }] },
      { text: 'Erzähl Anselm, was du herausgefunden hast', rueckkehr: ['Für die, die sich verlaufen. Und ich habe mich beschwert, dass ich nicht schlafen konnte.', 'Ich bleibe. Zwei können abwechselnd läuten. Hier, für den Weg. Pilger brauchen wenig, und Küster noch weniger.'] },
    ],
    belohnung: { ep: 130, muenzen: 30, traenke: 1, punkte: 1 },
  },
  {
    id: 'ungeheuer', name: 'Das Ungeheuer des Nebelmoors', stufe: 3,
    text: 'Im Schwarzen Tümpel haust etwas, das schon da war, als das Moor noch ein See war. Wer daran vorbeimuss, bezahlt mit einem Boot. Oder mehr.',
    ziel: 'Besiege das Ungeheuer im Schwarzen Tümpel.',
    hinweis: 'Im Osten, südlich des Schwarzen Tümpels',
    geber: {
      x: 98, z: 42, person: 'schmuggler', blick: -0.4, wer: 'Fährmann Kuno',
      text: ['Drei Boote. Es hat drei Boote gefressen. Das vierte habe ich nicht mehr gebaut.', 'Es liegt im Schwarzen Tümpel, nur die Augen schauen heraus. Hornplatten so dick wie mein Arm. Ein Bogenbauer würde weinen vor Glück. Danach würde er gefressen.'],
      ja: 'Ich nehme es mit ihm auf.', dann: 'Bleib auf dem Trockenen, ziel auf den Kopf. Mehr weiß ich nicht. Die anderen haben nichts mehr erzählt.', nein: 'Dafür bin ich nicht verrückt genug.',
    },
    schritte: [
      { text: 'Besiege das Ungeheuer im Schwarzen Tümpel', ids: ['bestie'] },
      { text: 'Sprich mit Kuno', rueckkehr: ['Es ist tot? Ganz? Du hast nachgesehen?', 'Dann baue ich Boot Nummer vier. Und aus den Hornplatten hat mein Schwager dir das hier gebaut, während du noch geschwommen bist. Er war sehr zuversichtlich.'] },
    ],
    belohnung: { ep: 160, muenzen: 40, ausruestung: 'nebelbogen', titel: 'moor' },
  },
]
