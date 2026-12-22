// Nebenquests in Nachtfels. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel10.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'schatzkammer', name: 'Die letzte Schatzkammer', stufe: 3,
    text: 'Unter Malrecs Schatzkammer liegt eine zweite. Der Steinmetz, der sie gebaut hat, sollte danach verschwinden. Er war schneller.',
    ziel: 'Öffne die versteckte Schatzkammer in Malrecs Festung.',
    hinweis: 'Im Belagerungslager, östlich des Wegs',
    orte: [{ id: 'letzte', name: 'Die letzte Schatzkammer', x: 28, z: 0, r: 6, unten: true, geheim: true }],
    kammern: [{ id: 'letzte', x: 28, z: 0, b: 12, t: 14, tief: 16, einstieg: { x: 30, z: 3 }, offen: 'q:schatzkammer:2', saeulen: [[24.5, -3.5], [31.5, -3.5]], lichter: [[28, -6.4], [22.6, 3]], hinab: 'In die letzte Schatzkammer steigen', zu: 'Eine Bodenplatte mit zwei Raben darauf. Die Figuren im Raum gehören dazu' }],
    geber: {
      x: 10, z: 119.5, person: 'alter', blick: 0.9, wer: 'Steinmetz Gorm',
      text: ['Ich habe Malrec eine Schatzkammer gebaut. Und darunter noch eine. Dann wollte er mir den Lohn auszahlen, mit einem Beil.', 'Zwei steinerne Raben stehen darin. Schau, wohin sie blicken müssen, in meinem Bauplan. Den hat man mir abgenommen. Er wird in der Kaserne liegen, bei den Sachen, die keiner versteht.'],
      ja: 'Ich öffne sie.', dann: 'Nimm alles mit. Und denk an meinen Lohn. Nur an den Teil ohne Beil.',
    },
    schritte: [
      { text: 'Finde den Bauplan in der Kaserne von Nachtfels', punkte: [{ x: 39.6, z: 74, sammel: 'dokument', aktion: 'Bauplan nehmen', wer: 'Gorms Bauplan', text: ['„Zwei Raben in der Schatzkammer. Der westliche blickt zum Thron, nach Norden. Der östliche blickt zum Heer, nach Süden. Malrec hat das für tiefsinnig gehalten.“'] }] },
      { text: 'Drehe die beiden Raben in Malrecs Schatzkammer in die richtige Richtung', art: 'raetsel', typ: 'dreh', sagt: 'Unter der Schatzkammer rollt Stein auf Stein', teile: [{ x: 20.4, z: -2, start: 1, ziel: 0 }, { x: 28, z: -4, start: 3, ziel: 2 }] },
      { text: 'Plündere die letzte Schatzkammer', punkte: [
        { in: 'letzte', x: 28, z: -5.8, truhe: true, versteckt: true, blick: 0, aktion: 'Malrecs Truhe öffnen', gibt: { sternpfeile: 5, muenzen: 60 } },
        { in: 'letzte', x: 23.4, z: 0, ding: 'kiste', aktion: 'Kriegskasse nehmen', gibt: { muenzen: 60 } },
      ] },
    ],
    belohnung: { ep: 230, muenzen: 100, erz: 2 },
  },
  {
    id: 'gefangene', name: 'Die letzten Gefangenen', stufe: 2,
    text: 'Im Verlies sitzen nicht nur Anführer. Es sitzen dort auch Leute, deren Namen niemand gerufen hat.',
    ziel: 'Rette alle verbliebenen Gefangenen aus den unterirdischen Zellen.',
    hinweis: 'Im Belagerungslager, westlich des Wegs',
    geber: {
      x: -9, z: 113, person: 'baeuerin', blick: -0.7, wer: 'Hanne aus Flussdorf',
      text: ['Alle reden von der Krähe und von Edric. Zu Recht. Aber mein Mann ist auch da unten. Er ist Bäcker. Von ihm redet keiner.', 'Drei aus unserem Dorf sind noch im Verlies, angekettet, nicht einmal eine Zelle war frei. Bitte. Geh nicht an ihnen vorbei.'],
      ja: 'Ich gehe an niemandem vorbei.', dann: 'Er heißt Ruprecht. Ruf ihn beim Namen. Darauf wartet er.',
    },
    schritte: [
      { text: 'Befreie die drei angeketteten Gefangenen im Verlies', punkte: [
        { x: -18, z: 58, y: -6, person: 'wirt', wach: false, geht: true, blick: -1.5, da: true, aktion: 'Ketten lösen', wer: 'Bäcker Ruprecht', text: ['Du kennst meinen Namen? Dann hat Hanne … Dann ist sie … Gut. Gut. Ich gehe. Ich gehe schon.'] },
        { x: 18, z: 66, y: -6, person: 'junge', wach: false, geht: true, blick: 1.5, da: true, aktion: 'Ketten lösen', wer: 'Hirtenjunge Wim', text: ['Ich habe nichts verraten! Ich wusste ja auch nichts. Aber ich habe es nicht verraten.'] },
        { x: -4, z: 70, y: -6, person: 'moench', wach: false, geht: true, blick: 0, da: true, aktion: 'Ketten lösen', wer: 'Bruder Aldwin', text: ['Ich habe für jemanden gebetet, der die Ketten löst. Ich hatte ihn mir größer vorgestellt. Das ist keine Beschwerde.'] },
      ] },
      { text: 'Bring Hanne die Nachricht', rueckkehr: ['Er kam den Hügel herunter und sagte: „Riecht es hier nach verbranntem Brot?“ Zwei Jahre, und das ist sein erster Satz.', 'Danke. Das sind unsere Hochzeitsmünzen. Nein, nimm sie. Wir haben das Wichtigere zurück.'] },
    ],
    belohnung: { ep: 220, muenzen: 50, traenke: 2, punkte: 1 },
  },
  {
    id: 'schatten', name: 'Die Prüfung der Schatten', stufe: 3,
    text: 'Unter der Kaserne üben Malrecs Schattenwachen. Wer die Halle einmal ungesehen durchquert, gilt unter Spähern als Meister.',
    ziel: 'Durchquere den Übungssaal der Schattenwache, ohne entdeckt zu werden.',
    hinweis: 'Im Belagerungslager, südlich am Weg',
    orte: [{ id: 'schattensaal', name: 'Saal der Schattenwache', x: 46, z: 67, r: 10, unten: true, geheim: true }],
    kammern: [{ id: 'schattensaal', x: 46, z: 67, b: 26, t: 26, tief: 15, einstieg: { x: 53, z: 74 }, offen: 'q:schatten:0', saeulen: [[40, 73], [46, 73], [52, 67], [40, 67], [46, 61], [52, 61], [40, 61], [46, 67]], lichter: [[46, 55], [34, 67]], hinab: 'In den Saal der Schattenwache steigen', zu: 'Eine Falltür. Von unten hört man Schritte, gleichmäßig wie ein Uhrwerk' }],
    geber: {
      x: -7, z: 124, person: 'spion', blick: -0.5, wer: 'Späherin Mirka',
      text: ['Die Krähe hat mich ausgebildet. Vor dir. Sag es ihr nicht, sie wird sonst weich.', 'Unter der Kaserne liegt der Saal der Schattenwache. Drei Zeichen an den Wänden: Berühre alle, und niemand darf dich sehen. Ich war zweimal dort. Einmal zu oft.'],
      ja: 'Einmal reicht mir.', dann: 'Duck dich, warte ihre Runden ab, bleib hinter den Säulen. Am Ende liegt etwas, das Malrec selbst tragen wollte.',
    },
    schritte: [
      { text: 'Erreiche alle Schattenzeichen im Saal, ohne entdeckt zu werden', art: 'heimlich', start: { in: 'schattensaal', x: 53, z: 74, r: 4 }, ziele: [{ in: 'schattensaal', x: 36, z: 77 }, { in: 'schattensaal', x: 56, z: 57 }, { in: 'schattensaal', x: 36, z: 56.6 }], wachen: [
        { art: 'elite', in: 'schattensaal', x: 43, z: 70, weg: [[43, 70], [43, 57.5]] }, { art: 'wache', in: 'schattensaal', x: 49, z: 58, weg: [[49, 58], [49, 70]] }, { art: 'schwert', in: 'schattensaal', x: 36, z: 64, weg: [[36, 70], [36, 62]] },
      ] },
      { text: 'Nimm den Mantel der Schatten an dich', punkte: [{ in: 'schattensaal', x: 34.6, z: 55, truhe: true, versteckt: true, blick: 0.7, aktion: 'Truhe der Schattenwache öffnen', gibt: { nebeltraenke: 2 } }] },
    ],
    belohnung: { ep: 250, muenzen: 40, ausruestung: 'avaronpanzer', titel: 'schatten' },
  },
  {
    id: 'avaron', name: 'Der legendäre Bogen von Avaron', stufe: 3,
    text: 'Bevor Nachtfels eine Festung war, war es ein Grab. Darin liegt der Bogen, nach dem das Reich benannt ist.',
    ziel: 'Finde den uralten Bogen in einem vergessenen Bereich der Festung.',
    hinweis: 'Im Innenhof von Nachtfels, an der Westseite',
    orte: [{ id: 'bogengrab', name: 'Grab des Bogenmachers', x: -37, z: 27, r: 8, unten: true, geheim: true }],
    kammern: [{ id: 'bogengrab', x: -37, z: 27, b: 16, t: 18, tief: 15, einstieg: { x: -33, z: 31 }, offen: 'q:avaron:1', saeulen: [[-41, 22], [-33, 22], [-41, 31]], lichter: [[-37, 18.6], [-44, 27]], hinab: 'In das vergessene Grab steigen', zu: 'Eine uralte Platte. Drei Vertiefungen, drei Zeichen: Sehne, Holz und Feder' }],
    geber: {
      x: -22.6, z: 34, ding: 'tafel', blick: Math.PI / 2, weit: 13, zeichenHoch: 2.2, wer: 'Uralte Tafel', aktion: 'Inschrift lesen',
      text: ['Die Schrift ist älter als die Mauer, in der sie steckt. „Er nahm Holz vom Baum, der nicht fiel. Eine Sehne vom Hirsch, der nicht floh. Und Federn, die der Falke ihm schenkte.“', '„Avaron nannte er den Bogen, und nach dem Bogen nannten sie das Land.“ Drei Zeichen sind in der Festung verborgen: Holz, Sehne, Feder.'],
      ja: 'Den Bogen suchen', dann: 'Erst Holz, dann Sehne, dann Feder. So baut man einen Bogen.', nein: 'Weitergehen', sonst: 'Die Tafel hat Könige kommen und gehen sehen.',
    },
    schritte: [
      { text: 'Berühre Holz, Sehne und Feder in der richtigen Reihenfolge', punkte: [
        ['Zeichen der Feder', 11, -21, 3], ['Zeichen des Holzes', 22, 38, 1], ['Zeichen der Sehne', -10, 3, 2],
      ].map(([wer, x, z, nr]) => ({ x, z, ding: 'siegel', aktion: `${wer} berühren`, folge: { gruppe: 'avaron', nr, falsch: 'Die Zeichen erlöschen. So baut man keinen Bogen.' } })) },
      { text: 'Steig unter die westliche Kammer in das vergessene Grab', wachen: [{ art: 'schemen', in: 'bogengrab', x: -42, z: 25, blick: -1.5 }, { art: 'schemen', in: 'bogengrab', x: -32, z: 20.6, blick: 1 }], punkte: [
        { in: 'bogengrab', x: -37, z: 19.6, truhe: true, versteckt: true, blick: 0, aktion: 'Grab des Bogenmachers öffnen', wer: 'Avaron', text: ['Der Bogen liegt da, als hätte ihn jemand gestern hingelegt. Weißes Holz, eine Sehne, die noch singt. Kein Staub.', 'Auf dem Griff stehen drei Worte: „Nicht zum Herrschen.“'] },
      ] },
    ],
    belohnung: { ep: 260, sternpfeile: 6, ausruestung: 'avaronbogen' },
  },
  {
    id: 'ehre', name: 'Die letzte Ehre', stufe: 2,
    text: 'Vor dem Graben liegen Dinge, die einmal jemandem gehört haben. Nach dem Krieg soll jede Familie etwas zurückbekommen.',
    ziel: 'Sammle Gegenstände gefallener Verbündeter und übergib sie nach dem Krieg den Angehörigen.',
    hinweis: 'Im Belagerungslager, auf dem Weg zur verfallenen Kapelle',
    geber: {
      x: -28, z: 113.5, person: 'priester', blick: -0.7, wer: 'Feldprediger Matthis',
      text: ['Drei haben es in der ersten Nacht nicht über den Graben geschafft. Ich habe sie begraben. Ihre Sachen habe ich nicht gefunden, es war dunkel, und ich habe geweint.', 'Ein Amulett, ein Handschuh, ein Tagebuch. Ihre Leute werden fragen: „War das alles?“ Ich möchte ihnen etwas in die Hand geben können.'],
      ja: 'Ich suche danach.', dann: 'Danke. Für die, die nicht mehr danke sagen können.',
    },
    schritte: [
      { text: 'Sammle die Andenken der Gefallenen im Belagerungslager', punkte: [
        { x: -14, z: 105.5, ding: 'amulett', aktion: 'Amulett aufheben', wer: 'Amulett', text: ['Eine kleine Sonne aus Messing. Auf der Rückseite: „Für Jorin. Komm heim.“'] },
        { x: 25, z: 97.5, ding: 'handschuh', aktion: 'Handschuh aufheben', wer: 'Handschuh', text: ['Selbst gestrickt, viel zu groß, für den Winter. Er roch wohl einmal nach Schaf.'] },
        { x: 56, z: 101, ding: 'buch', aktion: 'Tagebuch aufheben', wer: 'Tagebuch', text: ['Der letzte Eintrag: „Morgen geht es los. Der Neue mit dem Bogen sagt, wir schaffen das. Ich glaube ihm.“'] },
      ] },
      { text: 'Beende den Krieg um Avaron', art: 'ende', sagt: 'Der Krieg ist vorbei. Die Angehörigen warten im Lager' },
      { text: 'Übergib den Angehörigen im Lager die Andenken', punkte: [
        { x: -26, z: 107, person: 'magd', blick: -0.6, aktion: 'Amulett übergeben', wer: 'Jorins Verlobte', text: ['„Komm heim.“ Das habe ich eingeritzt. Mit einer Gabel.', 'Jetzt ist ein Teil von ihm heimgekommen. Danke, dass du ihn getragen hast.'] },
        { x: -31, z: 108, person: 'alter', blick: -0.9, aktion: 'Handschuh übergeben', wer: 'Ein alter Schäfer', text: ['Zu groß war er ihm. Ich sagte: Da wächst du noch hinein.', 'Ich behalte ihn. Er passt mir. Er hat mir immer schon gepasst.'] },
        { x: -23, z: 119, person: 'kind', blick: -0.2, aktion: 'Tagebuch übergeben', wer: 'Ein kleines Mädchen', text: ['Ist das Papas Schrift? Ich kann noch nicht lesen. Steht da was von mir?', 'Auf jeder Seite. Auf jeder einzelnen Seite.'] },
      ] },
    ],
    belohnung: { ep: 260, muenzen: 30, punkte: 2, titel: 'ehre' },
  },
]
