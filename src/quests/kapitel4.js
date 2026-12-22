// Nebenquests in der Eisenklamm. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel4.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'bergleute', name: 'Die verschollenen Bergarbeiter', stufe: 2,
    text: 'Als die Soldaten die alte Mine schlossen, waren noch Leute darin. Der Schacht wurde einfach zugeschüttet.',
    ziel: 'Erkunde die verlassene Mine und befreie die eingeschlossenen Arbeiter.',
    hinweis: 'Im Klammtal, gleich hinter dem Eingang',
    orte: [{ id: 'tiefenstollen', name: 'Verschütteter Stollen', x: -96, z: -26, r: 8, unten: true, geheim: true }],
    kammern: [{ id: 'stollen', x: -96, z: -26, b: 20, t: 12, stil: 'fels', einstieg: { x: -92, z: -23.5 }, offen: 'q:bergleute:1', saeulen: [[-99, -26], [-94.5, -29]], lichter: [[-103, -29.5], [-89, -29]], hinab: 'In den Schacht steigen', zu: 'Der Schacht ist zugeschüttet' }],
    geber: {
      x: 9, z: 134, person: 'magd', blick: 0.9, wer: 'Bergmannsfrau Tilde',
      text: ['Mein Mann und sein Bruder sind in der alten Mine. Seit fünf Tagen. Die Soldaten haben den Schacht zugeschüttet und gesagt, es sei leer.', 'Es ist nicht leer. Nachts, wenn der Wind steht, hört man Klopfen. Über den schmalen Pfad im Westen kommst du hin.'],
      ja: 'Dann klopfen wir zurück.', dann: 'Dreimal kurz. Dann weiß er, dass ich dich geschickt habe.',
    },
    schritte: [
      { text: 'Räume den Schutt vom Schacht in der verlassenen Mine', punkte: [{ x: -90, z: -26.5, ding: 'schutt', aktion: 'Schutt wegräumen', wer: 'Verschütteter Schacht', text: ['Dreimal kurz klopfen. Stille. Dann, tief unten: dreimal kurz.'] }] },
      { text: 'Steig hinab und befreie die Bergarbeiter', punkte: [
        { in: 'stollen', x: -102, z: -24, person: 'knecht', wach: false, geht: true, blick: -1.4, aktion: 'Bergmann aufhelfen', wer: 'Bergmann Henk', text: ['Dreimal kurz. Das kann nur Tilde sein. Oder ein sehr höflicher Geist.', 'Wir haben Wasser von den Wänden geleckt. Es schmeckt nach Eisen. Ich mochte Eisen einmal.'] },
        { in: 'stollen', x: -103, z: -27.5, person: 'alter', wach: false, geht: true, blick: -1.2, aktion: 'Bergmann aufhelfen', wer: 'Bergmann Piet', text: ['Ist es Tag? Sag nicht nein. Sag einfach, es ist Tag.'] },
      ] },
      { text: 'Führe die Bergleute aus der Mine ins Freie', art: 'begleite', leute: [{ person: 'knecht', name: 'Henk' }, { person: 'alter', name: 'Piet', z: -27.5 }], von: { in: 'stollen', x: -102, z: -24 }, nach: { x: -80.5, z: -13.5, r: 4 }, sagt: 'Henk und Piet kennen den Heimweg. Sie winken noch einmal' },
    ],
    belohnung: { ep: 120, erz: 1, muenzen: 20, versteck: 'stollen' },
  },
  {
    id: 'eisen', name: 'Das seltene Eisen', stufe: 2,
    text: 'Unter dem alten Stollen verläuft eine Ader aus Sternenerz. Die Erzsucherin Brida kennt den Weg, aber auch den Bären davor.',
    ziel: 'Suche das wertvolle Erz in den Tiefen des Gebirges.',
    hinweis: 'In der Mitte des Tals, auf der Ostseite',
    orte: [{ id: 'erzader', name: 'Ader des Sternenerzes', x: 33, z: 77, r: 8, unten: true, geheim: true }],
    kammern: [{ id: 'ader', x: 33, z: 78, b: 20, t: 14, stil: 'fels', einstieg: { x: 31, z: 77 }, offen: 'q:eisen:0', saeulen: [[33, 81], [28, 75]], lichter: [[38, 74], [26, 82]], hinab: 'In die Tiefe steigen', zu: 'Ein Gitter, mit Brettern vernagelt' }],
    geber: {
      x: 17, z: 98, person: 'baeuerin', blick: 1.1, wer: 'Erzsucherin Brida',
      text: ['Klopf auf den Stein. Nein, fester. Hörst du das Singen? Sternenerz. Ein Schmied, der etwas taugt, macht daraus eine Klinge fürs Leben.', 'Im alten Stollen führt ein Schacht hinab. Davor schläft ein Bär. Den Bären habe ich nicht erfunden, um mir Arbeit zu sparen. Nicht nur.'],
      ja: 'Ich hole das Erz.', dann: 'Ich habe die Bretter schon gelöst. Für den Bären habe ich keinen Rat.',
    },
    schritte: [
      { text: 'Brich drei Brocken Sternenerz unter dem alten Stollen', punkte: [[40, 82], [26, 73.6], [36, 73.4]].map(([x, z]) => ({ in: 'ader', x, z, ding: 'erz', aktion: 'Sternenerz brechen' })) },
      { text: 'Zeig Brida deinen Fund', rueckkehr: ['Es singt. Hörst du? Behalt zwei Brocken. Den dritten schaue ich mir nur an. Eine Weile.', 'Bring es zu jedem Schmied. Eine vierte Verbesserung gelingt nur damit, alles andere bricht.'] },
    ],
    belohnung: { ep: 115, erz: 2, muenzen: 15 },
  },
  {
    id: 'trupp', name: 'Der verlorene Versorgungstrupp', stufe: 2,
    text: 'Ein Wagen des Widerstands ist in der Klamm verschwunden. Fünf Leute, zwei Maultiere und Brot für einen Monat.',
    ziel: 'Suche den vermissten Versorgungstrupp und rette die Überlebenden.',
    hinweis: 'Im Klammtal, am westlichen Hang',
    bauten: (bau) => {
      bau.an(16, 46, 2.2, () => bau.karren())
      bau.an(13, 43, 0.5, () => { bau.kiste(0, 0, 0.8, 0.4); bau.fass(1.1, 0.5, true) })
    },
    geber: {
      x: -13, z: 104, person: 'soldat', blick: -1.2, wer: 'Bote des Widerstands',
      text: ['Leise. Ja, ich trage eine Uniform. Nein, nicht die falsche. Blau, siehst du?', 'Unser Trupp sollte vorgestern hier sein. Wagenspuren führen weiter ins Tal hinein, zum Vorposten hin. Wenn noch jemand lebt, dann nicht mehr lange.'],
      ja: 'Ich folge den Spuren.', dann: 'Wenn du sie findest, sag „Morgenrot“. Dann schießen sie nicht. Vielleicht.',
    },
    schritte: [
      { text: 'Folge den Wagenspuren ins Tal', kette: true, punkte: [
        { x: 1, z: 84, ding: 'spur', blick: 0, aktion: 'Spuren untersuchen', wer: 'Wagenspuren', text: ['Zwei Räder, schwer beladen. Ab hier läuft niemand mehr nebenher. Alle schieben.'] },
        { x: 7, z: 60, ding: 'sack', aktion: 'Brotsack untersuchen', wer: 'Brotsack', text: ['Aufgeschlitzt. Das Brot ist noch weich. Weiter vorn steht der Wagen schief.'] },
      ] },
      { text: 'Besiege die Plünderer am Wagen', ruhig: true, wellen: [[
        { art: 'schwert', x: 13, z: 48.5, blick: 2 }, { art: 'schwert', x: 19, z: 44, blick: -1 }, { art: 'bogen', x: 10, z: 41, blick: 3 }, { art: 'soeldner', x: 16.5, z: 41, blick: 0.6 },
      ]] },
      { text: 'Sprich mit den Überlebenden', punkte: [
        { x: 20, z: 48, person: 'soldat', blick: 1, da: true, aktion: 'Überlebenden ansprechen', wer: 'Truppführer Joss', text: ['„Morgenrot“? Gut. Schlechtes Losungswort, sagt es doch jeder. Aber gut.', 'Drei von uns sind noch auf den Beinen. Wir bringen das Brot zum Widerstand. Und wenn ihr einmal Leute braucht, für etwas Großes: Wir kommen. Alle drei. Mit Brot.'] },
      ] },
    ],
    belohnung: { ep: 125, muenzen: 25, traenke: 1, verbuendete: 'trupp' },
  },
  {
    id: 'bergfestung', name: 'Das Geheimnis der Bergfestung', stufe: 3,
    text: 'Im Hof von Eisenklamm steht eine Tafel aus der Zeit der ersten Bergherren. Sie beschreibt, wie man eine Kammer öffnet, von der heute niemand mehr weiß.',
    ziel: 'Öffne den verschlossenen Raum im Inneren der Festung mithilfe eines Rätsels.',
    hinweis: 'In der Festung Eisenklamm, im Hof östlich des Bergfrieds',
    orte: [{ id: 'bergkammer', name: 'Kammer der Bergherren', x: 26, z: -105, r: 7, unten: true, geheim: true }],
    kammern: [{ id: 'bergkammer', x: 26, z: -105, b: 15, t: 12, einstieg: { x: 24, z: -102 }, offen: 'q:bergfestung:1', saeulen: [[22, -108], [30, -108], [30, -102]], lichter: [[26, -109.6], [32, -105]], hinab: 'In die Kammer steigen', zu: 'Eine Steinplatte ohne Griff. Vier Zeichen ringsum gehören dazu' }],
    geber: {
      x: 17, z: -110, ding: 'tafel', blick: 0, wer: 'Tafel der Bergherren', aktion: 'Inschrift lesen', weit: 12, zeichenHoch: 2.2,
      text: ['„Was ein Bergherr besitzt, gab ihm der Berg, und so nahm er es: Zuerst brach er den Stein. Dann rief er das Feuer.“', '„Dann schlug er den Hammer. Zuletzt löschte er mit Wasser. Wer die Folge ehrt, dem öffnet der Berg.“ Vier runde Siegel sind in den Hof eingelassen.'],
      ja: 'Die Siegel suchen', dann: 'Stein, Feuer, Hammer, Wasser. In dieser Reihenfolge.', nein: 'Weitergehen', sonst: 'Die Tafel hat Zeit. Sie steht hier seit vierhundert Jahren.',
    },
    schritte: [
      { text: 'Drücke die vier Siegel in der richtigen Reihenfolge', punkte: [
        ['Siegel des Feuers', 28, -97, 2], ['Siegel des Wassers', 20, -98, 4], ['Siegel des Steins', 32, -113, 1], ['Siegel des Hammers', 16, -103, 3],
      ].map(([wer, x, z, nr]) => ({ x, z, ding: 'siegel', aktion: `${wer} drücken`, folge: { gruppe: 'bergfestung', nr, falsch: 'Alle Siegel springen zurück. Die Reihenfolge war falsch.' } })) },
      { text: 'Steig in die Kammer der Bergherren', punkte: [{ in: 'bergkammer', x: 26, z: -110, truhe: true, versteckt: true, blick: 0, aktion: 'Truhe der Bergherren öffnen', gibt: { durchpfeile: 5, sternpfeile: 1 } }] },
    ],
    belohnung: { ep: 130, muenzen: 55, erz: 1, ausruestung: 'klammpanzer' },
  },
  {
    id: 'ritter', name: 'Der Ritter von Eisenklamm', stufe: 3,
    text: 'Aldric war Ritter der Festung, bevor Malrec sie nahm. Er kämpft für niemanden mehr. Aber er sucht jemanden, der ihn besiegen kann.',
    ziel: 'Gewinne das Duell gegen den Ritter von Eisenklamm.',
    hinweis: 'Im Tal, auf halber Strecke zum Vorposten',
    bauten: (bau) => {
      for (const [x, z] of [[-4, 74], [8, 73], [-3, 63]]) bau.an(x, z, x, () => bau.banner())
    },
    geber: {
      x: 1, z: 70, person: 'ritter', blick: 3.1, geht: true, wer: 'Ritter Aldric',
      text: ['Halt. Ich habe geschworen, diesen Weg zu bewachen, bis ein Besserer kommt. Das war vor sechs Jahren. Es kamen nur Schlechtere.', 'Kein Hinterhalt, keine Zuschauer. Stahl gegen Stahl, bis einer kniet. Du darfst ablehnen. Das haben bisher die Klügeren getan.'],
      ja: 'Dann knie dich nicht zu früh.', dann: 'Endlich. Zieh!', nein: 'Heute nicht.', sonst: 'Klug. Ich warte.',
    },
    schritte: [
      { text: 'Besiege Ritter Aldric im Duell', start: { x: 1, z: 68, r: 12 }, sagt: 'Aldric kniet. „Sechs Jahre. Das hat sich gelohnt.“', wellen: [[{ art: 'ritter', name: 'Ritter Aldric', leben: 420, x: 1, z: 68, kniet: 'q_aldric' }]] },
    ],
    belohnung: { ep: 150, muenzen: 30, ausruestung: 'klammbogen', titel: 'klamm' },
  },
]
