// Hauptquests 9.4 bis 9.6 im Krieg um Avaron. Aufbau der Daten: siehe ../plan.js.
const schwurFilm = [
  { von: [9, 3, 138], nach: [5, 2.4, 135], blick: [0, 1.4, 130], dauer: 8, musik: 'wachsam', text: 'Sie legen die Hände auf den Stein: eine Schulzin, ein Jagdmeister, ein Bergmann, eine Prinzessin. Und ein Bogenschütze.' },
  { von: [0, 5, 142], nach: [0, 13, 150], blick: [0, 5, 60], dauer: 9, musik: 'sieg', text: '„Wer die Grenze hält, isst zuerst. Die Krone ist geliehen. Und keiner steht allein.“ Im ganzen Lager sprechen sie es nach.' },
]

export const HAUPT = [
  {
    id: 'verbannte', haupt: '9.4', name: 'Die Rückkehr der Verbannten', stufe: 3,
    auftakt: 'Sprich mit den Rittern im Lager der Verbannten',
    text: 'Vor Jahren hat Malrec die letzten Ritter der alten Königsgarde verbannt. Jetzt sind sie zurück, mit rostigen Rüstungen und einem alten Groll. Noch kämpfen sie für niemanden.',
    ziel: 'Gewinne die Verbannten für die Schlacht um Avaron.',
    hinweis: 'Am Westrand des weiten Feldes, südöstlich von Birkenried',
    orte: [{ id: 'verbannte', name: 'Lager der Verbannten', x: -44, z: 47, r: 10 }, { id: 'schandposten', name: 'Schandposten', x: -66, z: -46, r: 10, geheim: true }],
    bauten: (bau) => {
      bau.an(-44, 48, 0, () => bau.lagerfeuer())
      bau.an(-50, 50, 1.2, () => bau.zelt())
      bau.an(-49, 43, 2.2, () => bau.zelt())
      bau.an(-38, 51, -1, () => bau.karren())
      bau.an(-62, -50, 0.6, () => bau.zelt())
      bau.an(-66, -44, 0, () => bau.lagerfeuer())
    },
    statisten: [{ x: -46.4, z: 46.4, person: 'soldat', blick: -2.4 }, { x: -42, z: 49.6, person: 'soldat', blick: 0.8 }],
    geber: {
      x: -42, z: 44.6, person: 'ritter', blick: 2.8, wer: 'Ritterin Falka',
      text: ['Elf von uns sind übrig, von sechzig. Wir haben dem alten König geschworen, nicht dem Kanzler, nicht Malrec, und dir auch nicht, Bogenschütze.', 'Malrec hat uns verbannt und unser Banner behalten. Es hängt an seinem Vorposten im Westen, mit der Spitze nach unten. Unsere Leute reiten jeden Morgen daran vorbei. Wer will schon für einen Ort sterben, an dem er so hängt?'],
      ja: 'Das Banner hängt heute zum letzten Mal.', dann: 'Das haben schon drei gesagt. Einer davon war mein Bruder.',
    },
    schritte: [
      { text: 'Erobere das Banner der Königsgarde am Schandposten', wachen: [
        { art: 'schwert', x: -64, z: -47, blick: 3 }, { art: 'wache', x: -69, z: -44, blick: 2.4 }, { art: 'soeldner', x: -62, z: -42, blick: 3 }, { art: 'bogen', x: -70, z: -50, blick: 2.8 },
      ], punkte: [{ x: -67, z: -49, ding: 'banner', aktion: 'Banner der Königsgarde abnehmen', wer: 'Banner der Königsgarde', text: ['Das Tuch ist grau geworden, aber die drei Kronen sind noch zu sehen. Jemand hat mit Kohle daraufgeschrieben: „Vergessen“. Lorian faltet es so, dass man das Wort nicht sieht.'] }] },
      { text: 'Bring Falka das Banner', rueckkehr: ['(Sie nimmt es nicht gleich. Sie wischt sich erst die Hände ab.)', 'Du hast es gefaltet. Nicht zusammengeknüllt. … Und jetzt? Sag etwas, Bogenschütze. Meine Leute hören zu. Wofür sollen sie noch einmal aufsteigen?'], punkt: {
        aktion: 'Das Banner überreichen',
        wahl: [
          { text: '„Für die, die nach euch kommen. Es gibt eine Erbin. Sie ist neun.“', wert: 'erbin', antwort: ['Osrics Enkelin? Sie lebt?', '(Ein Helm fällt ins Gras. Dann knien sie, einer nach dem anderen, elf alte Ritter im nassen Klee.)', 'Dann haben wir unseren Schwur ja nie verloren. Nur verlegt. Wir reiten mit euch.'] },
          { text: '„Für eure neunundvierzig, die nicht mehr aufsteigen können.“', wert: 'gefallene', antwort: ['… (Falka sieht lange zum Berg hinüber.)', 'Mein Bruder hieß Arn. Schreib ihn auf eure Liste, dann schreibe ich uns auf eure andere. Wir reiten mit euch.'] },
          { text: '„Für Gold. Wir zahlen gut.“', wert: 'gold', antwort: ['(Jemand lacht, aber nicht freundlich.) Wenn wir Gold gewollt hätten, wären wir geblieben. Denk nach und komm wieder.'], spaeter: true },
        ],
      } },
    ],
    belohnung: { ep: 270, muenzen: 50, verbuendete: 'verbannte' },
  },
  {
    id: 'hoffnung', haupt: '9.5', name: 'Die Verteidigung der Hoffnung', stufe: 3,
    auftakt: 'Sprich im Flüchtlingslager östlich des Heerlagers',
    text: 'Vierhundert Menschen aus den verbrannten Dörfern lagern zwischen dem Heer und Unterau. Malrec weiß, dass ihre Söhne im Heer stehen. Heute schickt er seine Reiter nicht zur Front.',
    ziel: 'Beschütze mit deinen Verbündeten das Flüchtlingslager.',
    hinweis: 'Zwischen dem Bogenschießplatz und Unterau',
    orte: [{ id: 'fluechtlinge', name: 'Lager der Hoffnung', x: 68, z: 112, r: 14 }],
    bauten: (bau) => {
      bau.an(68, 113, 0, () => bau.lagerfeuer())
      for (const [x, z, d] of [[61, 118, 0.8], [68, 121, 0.1], [75, 118, -0.8], [60, 111, 1.5]]) bau.an(x, z, d, () => bau.zelt())
      bau.an(77, 111, -1.4, () => bau.karren())
      bau.an(64, 115, 0, () => { bau.kiste(0, 0, 0.8, 0.3); bau.fass(1, 0.2) })
    },
    statisten: [{ x: 66, z: 115, person: 'baeuerin', blick: -2.4 }, { x: 70.4, z: 114.6, person: 'alter', blick: 0.9 }, { x: 65, z: 112.4, person: 'kind', blick: -1.2 }, { x: 71, z: 117.6, person: 'heilerin', blick: 0.4 }],
    geber: {
      x: 68, z: 108.6, person: 'wirtin', blick: 0, wer: 'Odila',
      text: ['Bogenschütze! Von der Brücke! Setz dich, es gibt Suppe. Echte. Mit Dingen drin.', 'Vierhundert sind wir jetzt. Gestern Nacht standen Reiter auf dem Hügel und haben gezählt. Ich kenne das. Erst zählen sie. Dann kommen sie. Und die Straße nach Norden ist offen wie ein Scheunentor.'],
      ja: 'Dann machen wir das Tor zu.', dann: 'Holz haben wir. Hände auch. Ein paar Leute aus dem Heer sind schon hier. Sie sagen, sie wollten nur Suppe. Sie sind schlechte Lügner.',
    },
    schritte: [
      { text: 'Errichte Barrikaden am Nordrand des Lagers', punkte: [[60, 103], [67, 101], [74, 103]].map(([x, z]) => ({ x, z, ding: 'kiste', danach: true, aktion: 'Barrikade errichten' })) },
      { text: 'Verteidige das Flüchtlingslager', start: { x: 67, z: 105, r: 13 }, ruf: 'Hörner im Norden! Malrecs Truppen greifen das Lager an', helfer: [{ art: 'soldat', x: 62, z: 106 }, { art: 'jaeger', x: 67, z: 108 }, { art: 'miliz', x: 73, z: 106 }, { art: 'soldat', x: 70, z: 104 }], wellen: [
        [{ art: 'schwert', x: 60, z: 84 }, { art: 'schwert', x: 68, z: 82 }, { art: 'bogen', x: 74, z: 80 }],
        [{ art: 'soeldner', x: 58, z: 82 }, { art: 'schwert', x: 66, z: 80 }, { art: 'schwert', x: 73, z: 83 }, { art: 'bogen', x: 78, z: 82 }],
        [{ art: 'hauptmann', x: 67, z: 80 }, { art: 'ritter', x: 61, z: 81 }, { art: 'ritter', x: 73, z: 81 }, { art: 'schwert', x: 56, z: 84 }],
      ] },
      { text: 'Sprich mit Odila', rueckkehr: ['Alle da. Ich habe zweimal gezählt. Vierhundert und eins. Während ihr gekämpft habt, ist im blauen Zelt ein Kind gekommen.', 'Sie wollen es nach dir nennen. Ich habe gesagt, Lorian ist kein Name für ein Mädchen. Jetzt heißt sie Lore. Geh zu deinen Anführern, Bogenschütze. Sie streiten sich im Lager, dass man es bis hierher hört.'] },
    ],
    belohnung: { ep: 280, muenzen: 60, traenke: 2, pfeile: 25 },
  },
  {
    id: 'schwur', haupt: '9.6', name: 'Der Schwur von Avaron', stufe: 2,
    auftakt: 'Sprich mit der Richterin am Schwurstein im Heerlager',
    text: 'Die Anführer der befreiten Gebiete sind im Heerlager versammelt. Sie haben denselben Feind und sonst nichts gemeinsam. Ohne ein Bündnis zerfällt das Heer vor der Schlacht.',
    ziel: 'Lege die Streitigkeiten bei und schließe den Bund.',
    hinweis: 'Im Süden des Heerlagers, am Schwurstein',
    bauten: (bau) => bau.an(0, 130, 0, () => {
      bau.quader(bau.M.stein, 1.5, 0.9, 1.1, 0, -0.2, 0, 2)
      bau.quader(bau.M.stein, 1.8, 0.22, 1.4, 0, 0.7, 0, 2)
      bau.sperre(0, 0, 1.7, 1.3, 1)
    }),
    geber: {
      x: 0, z: 132, person: 'dame', blick: 0, wer: 'Richterin Adela',
      text: ['Ich habe vierzig Jahre lang Streit geschlichtet. Meistens um Zäune. Das hier ist auch ein Streit um Zäune, nur größer.', 'Die Bauern sagen, sie bluten und die Städter reden. Die Jäger sagen, sie wurden nie gefragt. Die Bergleute wollen ihren Berg. Sie hören nicht auf mich. Dich haben sie kämpfen sehen.'],
      ja: 'Ich rede mit ihnen.', dann: 'Hör zuerst zu. Dann sag wenig. So habe ich das immer gemacht.',
    },
    schritte: [
      { text: 'Schlichte den Streit der drei Anführer', punkte: [
        { x: -6, z: 129, person: 'buergerin', blick: -1.6, aktion: 'Der Sprecherin der Bauern zuhören', wer: 'Alke, Sprecherin der Bauern', text: ['Jeden Sommer nehmen sie unser Korn, jeden Winter vergessen sie uns. Und jetzt sollen wir vorn stehen? Schon wieder?'], wahl: [
          { text: '„Wer die Grenze hält, isst zuerst. So steht es im alten Schwur.“', wert: 'schwur', antwort: ['Das steht da? Wirklich? … Und keiner hat es uns je gesagt. Schreib das oben hin. Ganz oben. Dann stehe ich auch vorn.'] },
          { text: '„Ihr seid eben die meisten.“', wert: 'meisten', antwort: ['Danke, das wissen wir. Wir merken es an den Gräbern. Versuch es noch einmal.'], spaeter: true },
        ] },
        { x: 7, z: 129.4, person: 'jaeger', blick: 1.6, aktion: 'Dem Sprecher der Jäger zuhören', wer: 'Ruven, Sprecher der Jäger', text: ['Der Wald hat keine Mauern, also glaubt jeder, er gehört niemandem. Nach dem Krieg holzen sie ihn ab und bauen Paläste. Warum sollte ich dafür kämpfen?'], wahl: [
          { text: '„Dann schreib selbst hinein, was mit dem Wald geschieht. Du sitzt am Tisch.“', wert: 'tisch', antwort: ['Ich? Am Tisch? … Ich kann nicht schreiben. Aber ich kann sehr deutlich sprechen. Gut. Ich bin dabei.'] },
          { text: '„Es sind doch nur Bäume.“', wert: 'baeume', antwort: ['(Er dreht sich um und redet mit einem Baum. Er sieht aus, als bekäme er die besseren Antworten.)'], spaeter: true },
        ] },
        { x: 3.6, z: 135.4, person: 'schmuggler', blick: 2.6, aktion: 'Der Sprecherin der Bergleute zuhören', wer: 'Tilde, Sprecherin der Bergleute', text: ['Wir haben sechstausend Speere geschmiedet, mit der Peitsche im Rücken. Mit unseren Speeren kommen sie jetzt auf uns zu. Wir wollen unseren Berg zurück und danach unsere Ruhe.'], wahl: [
          { text: '„Der Berg gehört euch. Aber lasst das Tor offen.“', wert: 'tor', antwort: ['Ein offenes Tor in Eisenklamm. Das hat es seit hundert Jahren nicht gegeben. … Es würde gut lüften. Einverstanden.'] },
          { text: '„Erst siegen wir, dann reden wir darüber.“', wert: 'spaeter', antwort: ['Das hat Malrec auch gesagt. Wort für Wort. Nein.'], spaeter: true },
        ] },
      ] },
      { text: 'Schließe am Schwurstein den Bund von Avaron', rueckkehr: ['Drei Sätze. Mehr braucht es nicht. „Wer die Grenze hält, isst zuerst. Die Krone ist geliehen. Und keiner steht allein.“', '(Einer nach dem anderen tritt an den Stein. Zuletzt sehen alle zu Lorian.)', 'Den ersten Schwur sprach ein Mann mit einem Bogen, sagt man. Es passt, dass einer mit einem Bogen den letzten spricht.'], punkt: { aktion: 'Den Schwur sprechen', film: schwurFilm } },
    ],
    belohnung: { ep: 280, muenzen: 70, punkte: 1 },
  },
]
