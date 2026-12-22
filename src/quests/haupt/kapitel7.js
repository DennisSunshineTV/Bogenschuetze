// Hauptquests 7.4 bis 7.6 in Valenfurt und 10.6, die nach dem Sieg über Malrec hierher zurückführt. Aufbau der Daten: siehe ../plan.js.
const zeuge = (x, z, person, blick, wer, text) => ({ x, z, person, blick, aktion: 'Die Losung nennen', wer, text })

const ROLLEN = {
  hauptmann: ['Lorian trägt wieder den Rock, den sein Vater ausgezogen hat. Sein erster Befehl lautet: „Jeder Brief von der Grenze kommt zuerst zu mir.“ Unter einem Weinkrug liegt nie wieder einer.', 'Lorian, Hauptmann der königlichen Bogenschützen'],
  schattenhain: ['In Schattenhain steht ein neues Haus an der alten Stelle. Über der Tür hängt ein geschnitztes Schild. „Lorian, Bogner“, steht darauf. Und darunter hängt ein krummer Kinderbogen.', 'Lorian von Schattenhain'],
  grenze: ['Sieben neue Wächter stehen an der Grenze, und keiner von ihnen friert. Der achte geht nachts die Mauer entlang, mit einem Bogen auf dem Rücken. Wenn Brot kommt, isst er zuletzt.', 'Lorian, Hüter der Grenzwacht'],
}

const schlussFilm = (spiel) => {
  const { wahl } = spiel.stand
  const [text, name] = ROLLEN[wahl.rolle] ?? ROLLEN.schattenhain
  return [
    { von: [0, 6, 34], nach: [0, 11, 42], blick: [0, 3, -8], dauer: 11, stunde: 8, wetter: 'klar', musik: 'sieg', text: 'In Valenfurt läuten alle Glocken gleichzeitig, und keine davon im Takt. Niemanden stört es.' },
    { von: [-14, 5, 22], nach: [-7, 3.4, 16], blick: [3, 1.6, 2], dauer: 12, musik: 'sieg', text: wahl.krone === 'rat' ? 'Der Rat tagt zum ersten Mal unter freiem Himmel. Jeder darf zuhören. Die meisten kommen wegen der Suppe.' : 'Elin hält die neue Krone in beiden Händen. „Sie ist geliehen“, sagt sie ernst. Königin Ilva hätte das gefallen.' },
    { von: [10, 14, 60], nach: [22, 26, 78], blick: [0, 6, 0], dauer: 13, musik: 'sieg', text },
    { von: [0, 34, 118], nach: [0, 52, 132], blick: [0, 10, -20], dauer: 11, musik: 'sieg', text: `${name}. Die Schatten von Valenfurt sind fort. Aber wer abends genau hinsieht, sieht auf den Dächern noch immer einen Raben sitzen.` },
  ]
}

export const HAUPT = [
  {
    id: 'vertrieben', haupt: '7.4', name: 'Die vergessenen Bewohner', stufe: 2,
    auftakt: 'Sprich mit Großvater Emmerich im Armenviertel',
    text: 'Im Armenviertel werden Familien nachts aus ihren Häusern geworfen. Auf jedem Räumungsbefehl steht ein anderer Grund, aber unter allen dieselbe Unterschrift.',
    ziel: 'Entlarve den Verantwortlichen und hilf den Bewohnern.',
    hinweis: 'Im Armenviertel, zwischen den hinteren Häuserreihen',
    statisten: [{ x: -76.6, z: 72, person: 'baeuerin', blick: 1.2 }, { x: -78, z: 71.4, person: 'kind', blick: 1.6 }],
    geber: {
      x: -72, z: 75.6, person: 'alter', blick: 0.3, wer: 'Großvater Emmerich',
      text: ['Einundsiebzig Jahre in derselben Stube. Gestern stand ein Bett davor. Meins. Mit mir darin.', '„Baufällig“, stand auf dem Zettel. Bei den Nachbarn stand „Brandgefahr“. Bei der Witwe stand „zu viele Kinder“. Irgendwer braucht unsere Häuser, Junge. Und es ist keiner, der darin wohnen will.'],
      ja: 'Ich finde heraus, wer.', dann: 'Dann nimm die Zettel mit. Die Reichen haben schöne Schriften. Daran erkennt man sie.',
    },
    schritte: [
      { text: 'Sammle Beweise bei den geräumten Häusern', punkte: [
        { x: -90, z: 60, ding: 'brett', aktion: 'Räumungsbefehl abnehmen', wer: 'Räumungsbefehl', text: ['„Baufällig. Im Auftrag des Rates.“ Die Mauer dahinter ist die dickste in der Straße. Die Unterschrift endet in einem großen, eitlen Q.'] },
        { x: -89.4, z: 82, ding: 'kiste', aktion: 'Kiste auf der Straße öffnen', wer: 'Zurückgelassene Kiste', text: ['Hausrat, ein Schuh, und dazwischen ein Lieferschein, der hier nicht hingehört: „Waffen, Lagerung im Armenviertel, sobald leer. Zu zahlen an Ratsherrn Quendel.“'] },
        { x: -61.4, z: 74, ding: 'siegel', aktion: 'Verlorenen Siegelring aufheben', wer: 'Siegelring', text: ['Ein Siegelring im Rinnstein, mit einer Quitte im Wappen. Der Schläger, der ihn trug, hat ihn sicher nicht gekauft.'] },
      ] },
      { text: 'Stelle Ratsherrn Quendel im Viertel der Ratsherren', punkte: [
        {
          x: 74, z: -40, person: 'adliger', blick: 0.4, geht: true, aktion: 'Ratsherrn Quendel ansprechen', wer: 'Ratsherr Quendel', text: ['Betteln ist in dieser Straße verboten. Das habe ich persönlich beschlossen.', 'Das Armenviertel? Eine traurige Sache. Der Rat tut, was er kann. Und du bist …?'],
          wahl: [
            { text: '„Der Lieferschein. Ihr lagert dort Malrecs Waffen.“', wert: 'waffen', antwort: ['Leise! … Woher hast du … Das ist eine Fälschung! Das ist …', '(Ein Fenster geht auf. Dann noch eins. „Quendel?“, ruft jemand. „WAS lagert Ihr dort?“)', '(Der Ratsherr rafft seinen Mantel und rennt. Er rennt sehr schlecht.)'] },
            { text: '„Eure Unterschrift ist hässlich.“', wert: 'schrift', antwort: ['Meine Unterschrift hängt gerahmt im Ratssaal! Aus dem Weg, oder hast du mehr als schlechten Geschmack?'], spaeter: true },
            { text: '„Ihr habt Euren Ring verloren.“', wert: 'ring', antwort: ['Ach, der. Den habe ich verschenkt. An einen Bedürftigen. Hast du noch etwas, oder darf ich gehen?'], spaeter: true },
          ],
        },
      ] },
      { text: 'Vertreibe Quendels Schläger aus dem Armenviertel', start: { x: -74, z: 75, r: 11 }, ruf: 'Quendels Schläger wollen das Viertel noch heute räumen', wellen: [
        [{ art: 'bandit', x: -90, z: 75 }, { art: 'bandit', x: -90, z: 71 }, { art: 'soeldner', x: -91, z: 78 }],
      ] },
      { text: 'Sprich mit Großvater Emmerich', rueckkehr: ['Er ist gerannt? Quendel? Mit den Schuhen? … Das hätte ich gern gesehen.', 'Heute Nacht schlafen hier alle wieder unter dem eigenen Dach. Und falls dir jemand vom Schatten erzählt: Der hat gesehen, was du getan hast. Der sieht alles. Achte auf einen Zettel an der Königsstraße.'] },
    ],
    belohnung: { ep: 210, muenzen: 50, traenke: 1 },
  },
  {
    id: 'netzwerk', haupt: '7.5', name: 'Das Netzwerk der Schatten', stufe: 2,
    auftakt: 'Lies den Aushang in der Seitengasse an der Königsstraße',
    text: 'In Valenfurt sammelt jemand jedes Wort, das über Malrec gesprochen wird. Keiner kennt ihn, aber alle arbeiten für ihn: „der Schatten“.',
    ziel: 'Finde die Mitglieder des Netzwerks und gewinne seine Unterstützung.',
    hinweis: 'An der Königsstraße, nördlich des Südtors',
    geber: {
      x: -8, z: 46, ding: 'tafel', blick: Math.PI / 2, wer: 'Unscheinbarer Aushang', aktion: 'Aushang lesen', weit: 13, zeichenHoch: 2.2,
      text: ['„Rabe entlaufen. Hört auf den Namen ‚Wer schweigt, hört alles‘. Finder melden sich bei drei ehrlichen Leuten.“', 'Die Losung aus dem Dunkelwald. Darunter sind drei kleine Bilder gemalt: ein Fischkorb, eine Kerze und ein Besen.'],
      ja: 'Die drei ehrlichen Leute suchen', dann: 'Fischkorb: der Markt. Kerze: die Kathedrale. Besen: ein reiches Haus. Einer nach dem anderen.', nein: 'Weitergehen', sonst: 'Der Rabe bleibt entlaufen.',
    },
    schritte: [
      { text: 'Finde die drei Mitglieder des Netzwerks', punkte: [
        zeuge(6, -4, 'marktfrau', 0.6, 'Fischhändlerin Bruna', ['Frischer Hecht! Wer schweigt … ach. Du. Komm näher, tu so, als riechst du daran.', 'Malrecs Männer kaufen seit einer Woche nur noch Stockfisch. Säckeweise. Weißt du, wer Stockfisch kauft? Leute, die weit marschieren wollen.']),
        zeuge(-43, -44, 'priester', 0.2, 'Küster Lorenz', ['Eine Kerze für die Verschwundenen? Ich zünde jeden Abend eine an. Es sind inzwischen zu viele Namen für eine Kerze.', 'Drei Ratsherren beichten neuerdings sehr oft. Ich darf nicht sagen, was. Aber ich darf sagen, dass sie dabei weinen.']),
        zeuge(80, -22, 'diener', 0.4, 'Hausdiener Alrik', ['Die Herrschaften sehen durch mich hindurch, seit dreißig Jahren. Es ist erstaunlich, was man vor einem Besen alles bespricht.', 'Der Schatten will dich sehen. Bei der Laterne im Südosten, hinter den letzten Häusern. Er riecht nach Öl. Wundere dich nicht.']),
      ] },
      { text: 'Triff den Schatten bei der Laterne im Südosten', punkte: [
        {
          x: 72, z: 84, person: 'knecht', blick: 0.4, aktion: 'Den Laternenanzünder ansprechen', wer: 'Der Schatten', text: ['Überrascht? Ich zünde die Laternen an. Vierhundert Stück, jeden Abend, vor jedem Fenster der Stadt. Und keiner fragt sich je, warum ich vor manchen länger stehe.', 'Ich habe zwölf Jahre lang gesammelt. Namen, Summen, Nächte. Jetzt fragst du mich, ob ich dir das alles gebe. Warum sollte ich?'],
          wahl: [
            { text: '„Weil Wissen allein keine Tür öffnet.“', wert: 'tuer', antwort: ['… Zwölf Jahre. Und du kommst und sagst es in einem Satz.', 'Gut. Das Netz gehört dir. Vierzig Augen, achtzig Ohren. Heute Nacht treffen sich alle, die in dieser Stadt noch Mut haben. Und ich fürchte, wir sind nicht die Einzigen, die das wissen.'] },
            { text: '„Weil Quendel nur der Anfang war.“', wert: 'anfang', antwort: ['Ha. Er ist an sieben meiner Laternen vorbeigerannt. Ich habe jede einzelne genossen.', 'Gut. Das Netz gehört dir. Vierzig Augen, achtzig Ohren. Heute Nacht treffen sich alle, die in dieser Stadt noch Mut haben. Und ich fürchte, wir sind nicht die Einzigen, die das wissen.'] },
            { text: '„Weil ich sonst zur Wache gehe.“', wert: 'wache', antwort: ['Dann geh. Ich weiß, wie du heißt, wo du schläfst und dass du links zuerst den Stiefel anziehst. Überleg dir etwas Besseres.'], spaeter: true },
          ],
        },
      ] },
    ],
    belohnung: { ep: 205, muenzen: 60, nebeltraenke: 2 },
  },
  {
    id: 'versammlung', haupt: '7.6', name: 'Die verbotene Versammlung', stufe: 3,
    auftakt: 'Suche die Versammlung im Innenhof östlich der Königsstraße',
    text: 'Handwerker, Mönche und Diener treffen sich in einem Innenhof, um zum ersten Mal laut zu sagen, was alle denken. Malrecs Spione haben davon erfahren.',
    ziel: 'Beschütze die Teilnehmer und verhindere, dass die Versammlung aufgelöst wird.',
    hinweis: 'Im Innenhof östlich der Königsstraße, südlich des Marktes',
    orte: [{ id: 'versammlung', name: 'Hof der Versammlung', x: 28, z: 63, r: 9, geheim: true }],
    statisten: [{ x: 26, z: 60.4, person: 'schmied', blick: 3 }, { x: 28.6, z: 60, person: 'moench', blick: 3.1 }, { x: 31, z: 60.6, person: 'wirtin', blick: 3.4 }, { x: 33, z: 62, person: 'diener', blick: 4 }],
    geber: {
      x: 28, z: 63, person: 'schmuggler', blick: 0, wer: 'Ilka vom Bund',
      text: ['Du! Vom Fluss bis hierher bin ich gelaufen, und wer steht im Hof? Der Mann mit dem Mehl.', 'Dreißig Leute, Lorian. In einer Stadt, in der drei zusammen schon verdächtig sind. Heute wollen sie sich die Hand darauf geben. Der Schatten sagt, die Wache kommt. Er sagt nicht, wann.'],
      ja: 'Redet weiter. Ich halte die Tore.', dann: 'Dann sag an den Eingängen Bescheid. Wir haben zwei Leute, die kämpfen können, und einen, der es behauptet.',
    },
    schritte: [
      { text: 'Sichere die Zugänge des Innenhofs', punkte: [
        { x: 18, z: 61, ding: 'kiste', danach: true, aktion: 'Zugang mit Kisten versperren' },
        { x: 19, z: 74, ding: 'kiste', danach: true, aktion: 'Zugang mit Kisten versperren' },
        { x: 38, z: 73, ding: 'glocke', aktion: 'Warnglocke aufhängen' },
      ] },
      { text: 'Beschütze die Versammlung', start: { x: 28, z: 68, r: 12 }, ruf: '„Im Namen Lord Malrecs! Diese Versammlung ist aufgelöst!“', helfer: [{ art: 'kaempfer', x: 23, z: 66 }, { art: 'miliz', x: 34, z: 66 }], wellen: [
        [{ art: 'spion', x: 18, z: 72 }, { art: 'wache', x: 20, z: 74 }],
        [{ art: 'wache', x: 38.4, z: 74 }, { art: 'schwert', x: 37, z: 72 }, { art: 'soeldner', x: 18, z: 70 }],
        [{ art: 'hauptmann', x: 19, z: 73 }, { art: 'spion', x: 38, z: 71 }, { art: 'schwert', x: 21, z: 74 }],
      ] },
      { text: 'Sprich mit Ilka', rueckkehr: ['Keiner ist gegangen. Hast du das gesehen? Der Schmied stand auf einer Kiste und hat weitergeredet, während neben ihm ein Schwert einschlug.', 'Sie haben sich die Hand gegeben. Alle dreißig. Ab heute gibt es in Valenfurt einen Widerstand, der einen Namen hat und eine Adresse. Mach du oben weiter. Die Straße gehört jetzt uns.'] },
    ],
    belohnung: { ep: 230, muenzen: 60, traenke: 2, punkte: 1 },
  },
  {
    id: 'neuezeit', haupt: '10.6', heim: 10, frei: 'reich:frei', name: 'Der Anbruch einer neuen Zeit', stufe: 1,
    auftakt: 'Triff die Krähe vor dem Südtor von Valenfurt',
    text: 'Malrec ist besiegt. In Valenfurt warten alle, die mit Lorian gekämpft haben. Und eine Frage, die nur er beantworten kann.',
    ziel: 'Kehre nach Valenfurt zurück und entscheide, welche Rolle du in Avaron übernimmst.',
    hinweis: 'Vor dem Südtor von Valenfurt',
    bauten: (bau) => {
      for (const [x, z, d] of [[-5.4, 34, 1.57], [5.6, 34, -1.57], [-5.4, 60, 1.57], [5.6, 60, -1.57], [-5.2, 88.6, 1.57], [5.4, 88.6, -1.57], [-9, -8.6, 0.3], [9, -8, -0.3], [-13, 10, 0.8], [14, 20, -0.8]]) bau.an(x, z, d, () => bau.banner())
      for (const [x, z] of [[-7, 24], [7.4, 23]]) bau.an(x, z, 0, () => { bau.fass(0, 0); bau.fass(0.9, 0.3); bau.kiste(-0.9, 0.2, 0.8, 0.3) })
    },
    statisten: [
      { x: 3.6, z: 15, person: 'buerger', blick: 0.4 }, { x: 5, z: 13.6, person: 'buergerin', blick: 0.6 }, { x: -3, z: 16, person: 'wirtin', blick: -0.2 }, { x: -4.6, z: 14.6, person: 'kind', blick: -0.4 },
      { x: 7, z: 3, person: 'schmied', blick: 0.9 }, { x: 7.6, z: 1, person: 'fischer', blick: 1.1 }, { x: -6.6, z: -1, person: 'moench', blick: -1.2 }, { x: -7, z: 1.4, person: 'heilerin', blick: -1 },
      { x: 2.2, z: -4.6, person: 'kind', blick: Math.PI }, { x: 3, z: 92, person: 'soldat', blick: Math.PI }, { x: -3, z: 92, person: 'soldat', blick: Math.PI },
    ],
    geber: {
      x: -3.6, z: 108, person: 'kraehe', blick: Math.PI, wer: 'Die Krähe', aktion: 'Mit der Krähe sprechen', weit: 24,
      text: (wahl) => [
        'Da ist er ja. Ich habe dem Torwächter gesagt, dass du kommst. Er hat das Tor geputzt. Das ganze Tor.',
        wahl.krone === 'lorian' ? 'Du trägst den schwarzen Reif noch bei dir. Ich sehe ihn unter dem Mantel. Ysolde ist hier, Lorian. Sie ist trotzdem gekommen. Geh hinein und hör ihr zu, bitte.' : 'Drinnen feiern sie seit drei Tagen. Ysolde wartet auf dem Markt. Sie hat eine Frage an dich, und sie übt sie seit heute Morgen vor dem Brunnen.',
        'Geh nur. Ich komme nach. Ich schreibe noch den letzten Satz.',
      ],
      ja: 'Dann gehen wir nach Hause.', dann: 'Nach Hause. … Das Wort habe ich lange nicht mehr geschrieben.', nein: 'Noch einen Augenblick.', sonst: 'Die Stadt läuft nicht weg. Nicht mehr.',
    },
    schritte: [
      { text: 'Geh durch das Südtor zum Marktplatz', art: 'ort', x: 0, z: 20, r: 7, sagt: '„Der Bogenschütze ist da!“ Der ganze Platz dreht sich um' },
      { text: 'Begrüße deine Verbündeten auf dem Marktplatz', punkte: [
        { x: -4, z: 9.6, person: 'alter', blick: 2.6, aktion: 'Mit Hartwin sprechen', wer: 'Hartwin', text: ['Drei Wochen im Karren, und die Wunde zwickt. Aber ich wollte sehen, ob du den Ellbogen inzwischen oben hast.', 'Du hast getroffen, Junge. Heute Morgen habe ich die Kerbe in meinen alten Bogen geschnitten. Im Kopf jedenfalls. Den Bogen hast ja du.'] },
        { x: 4.6, z: 9.4, person: 'muellerin', blick: -2.6, aktion: 'Mit Hanne sprechen', wer: 'Müllerin Hanne', text: ['Das Waldlager gibt es noch. Aber keiner muss mehr dort schlafen. Klein Bosse will trotzdem nicht ausziehen.', 'In Schattenhain stehen schon vier neue Dächer. Eins davon hat noch keine Tür. Wir dachten, die willst du vielleicht selbst einhängen.'] },
        { x: 6.6, z: 5.6, person: 'jaeger', blick: -1.6, aktion: 'Mit Maela sprechen', wer: 'Maela von den Raben', text: ['Wer schweigt, hört alles. Ab heute dürfen wir reden, und keiner von uns weiß mehr, wie das geht.', 'Der Koch hat die Festsuppe gemacht. Iss sie nicht. Sag aber, sie war gut.'] },
        { x: -6.4, z: 5, person: 'ritter', blick: 1.6, aktion: 'Mit Kommandant Harke sprechen', wer: 'Kommandant Harke', text: ['Ich habe heute Morgen dreihundert Namen vorgelesen. Die aus der Schwarzen Schlucht. Es hat eine Stunde gedauert. Niemand ist gegangen.', 'Du hast mich nach einem Grund suchen lassen. Dreh dich um, Bogenschütze. Da stehen sie alle.'] },
      ] },
      { text: 'Entscheide, welche Rolle du in Avaron übernehmen möchtest', punkte: [
        {
          x: 0, z: -4, person: 'prinzessin', da: true, blick: Math.PI, radius: 3, merkt: 'rolle', aktion: 'Vor Ysolde treten', wer: 'Ysolde', film: schlussFilm,
          text: (wahl) => [
            wahl.krone === 'lorian'
              ? 'Du hast die Krone aufgesetzt, in jener Nacht. Ich bin gegangen, weil ich es nicht mit ansehen konnte. Aber du bist hier, ohne Leibwache, und das Tor steht offen. (Lorian legt den schwarzen Reif auf den Brunnenrand.) … Danke.'
              : wahl.krone === 'rat'
                ? 'Der Rat hat heute Morgen zum neunten Mal getagt. Zum ersten Mal waren sich alle einig, und zwar über dich.'
                : 'Ich trage die Krone nur, bis Elin alt genug ist. Brennar hat sie aus der zerbrochenen gemacht. Sie drückt. Das soll sie auch, sagt er.',
            'Schau dich um. Schattenhain, der Dunkelwald, das Moor, die Berge. Sie sind alle gekommen. Du hast sie zusammengeholt, einen nach dem anderen.',
            'Ich habe kein Recht, dir etwas zu befehlen. Also frage ich. Avaron ist frei. Was willst du darin sein, Lorian?',
          ],
          wahl: [
            { text: '„Hauptmann der königlichen Bogenschützen. Wie mein Vater es hätte sein sollen.“', wert: 'hauptmann', antwort: ['Er hat den Brief in den Saal getragen, und keiner hat ihn gelesen. Dann lies du sie ab heute. Alle.', '(Sie reicht ihm einen alten blauen Rock. Am Kragen steht mit kleinen Stichen: Halvard.)'] },
            { text: '„Einer aus Schattenhain. Dort fehlt noch eine Tür.“', wert: 'schattenhain', antwort: ['(Sie lacht, und dann wischt sie sich über die Augen.)', 'Die besten Leute wollen immer nach Hause. Dann geh. Aber lass den Bogen nicht verstauben. Und lad mich ein, wenn die Tür hängt.'] },
            { text: '„Hüter der Grenze. Damit nie wieder jemand dort vergessen wird.“', wert: 'grenze', antwort: ['Dort, wo alles angefangen hat. … Avar der Erste war auch nur ein Mann mit einem Bogen an einer Grenze.', 'Du bekommst sieben Leute, sieben Mäntel und jeden Monat Brot. Darauf gebe ich dir mein Wort, und diesmal lese ich, was du schreibst.'] },
          ],
        },
      ] },
    ],
    belohnung: { ep: 300, muenzen: 100, punkte: 2 },
  },
]
