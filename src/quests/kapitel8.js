// Nebenquests im Königspalast. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel8.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'krone', name: 'Die verschwundene Krone', stufe: 2,
    text: 'Aus den Gemächern der Königin ist ein Diadem verschwunden. Niemand darf davon wissen, darum wissen es alle.',
    ziel: 'Finde das gestohlene königliche Schmuckstück im Palast.',
    hinweis: 'In den Königlichen Gärten, am Hauptweg',
    geber: {
      x: -7.6, z: 83, person: 'dame', blick: -1.2, wer: 'Kammerfrau Rosalind',
      text: ['Lächeln Sie, wir plaudern über Rosen. Das Diadem der verstorbenen Königin ist weg. Es lag gestern noch auf dem Fensterbrett.', 'Wenn der Großkanzler es erfährt, rollen Köpfe, und meiner zuerst. Fragen Sie in der Küche. Dort weiß man alles, bevor es geschieht.'],
      ja: 'Reizende Rosen. Ich höre mich um.', dann: 'Reizend, ja. Beeilen Sie sich.',
    },
    schritte: [
      { text: 'Frag in der Palastküche nach', punkte: [{ x: -19, z: 25, person: 'junge', da: true, blick: 1, aktion: 'Den Küchenjungen fragen', wer: 'Küchenjunge Emil', text: ['Ein Dieb? Nee. Ich habe es blinken sehen, oben am Fenster. Und dann war da ein Flügel.', 'Die Elster! Die holt alles, was glänzt. Mir hat sie zwei Löffel geklaut. Im Brunnenhof sitzt sie immer. Da liegen Federn.'] }] },
      { text: 'Suche im Brunnenhof nach den Spuren der Elster', suche: { x: -21, z: 0, r: 16 }, kette: true, punkte: [
        { x: -29, z: 12, ding: 'feder', aktion: 'Feder aufheben', wer: 'Elsternfeder', text: ['Schwarz und weiß, mit blauem Schimmer. Darunter ein Silberlöffel. Das Nest ist nicht weit.'] },
        { x: -13, z: -13, ding: 'krone', aktion: 'Diadem aufheben', wer: 'Nest der Elster', text: ['Zwei Löffel, ein Knopf, ein Glasauge und das Diadem einer Königin. Die Elster schaut empört vom Dach.'] },
      ] },
      { text: 'Bring Rosalind das Diadem', rueckkehr: ['Eine Elster. Drei Nächte habe ich nicht geschlafen, wegen einer Elster.', 'Nehmen Sie dies. Es stammt aus der Rüstkammer der alten Könige und wird von niemandem vermisst. Diesmal wirklich.'] },
    ],
    belohnung: { ep: 180, muenzen: 60, ausruestung: 'koenigsruestung' },
  },
  {
    id: 'verboten', name: 'Die verbotene Bibliothek', stufe: 3,
    text: 'Der Großkanzler hat Bücher verboten. Weil man Bücher aber nicht so leicht loswird, hat er sie eingesperrt.',
    ziel: 'Öffne den verschlossenen Bereich unter der Bibliothek und finde die alten Schriftrollen.',
    hinweis: 'In der Bibliothek des Palasts',
    orte: [{ id: 'verboten', name: 'Verbotene Bibliothek', x: -46, z: 2, r: 7, unten: true, geheim: true }],
    kammern: [{ id: 'verboten', x: -46, z: 2, b: 16, t: 14, tief: 16, einstieg: { x: -42, z: 5 }, offen: 'q:verboten:1', saeulen: [[-50, -1], [-50, 5]], lichter: [[-46, -4.4], [-53.4, 2]], hinab: 'In die verbotene Bibliothek steigen', zu: 'Eine Falltür mit dem Siegel des Großkanzlers' }],
    geber: {
      x: -41, z: -4, person: 'moench', blick: -1, wer: 'Bibliothekar Theodor',
      text: ['Pst. Nicht, weil es sich gehört. Weil der Großkanzler Ohren hat.', 'Unter der Falltür dort liegen drei Schriftrollen, die beweisen, wie Avaron früher regiert wurde: mit Fragen. Den Schlüssel habe ich in einem Buch versteckt. In einem, das garantiert nie jemand aufschlägt.'],
      ja: 'Und in welchem?', dann: '„Die Geschichte der Steuererhebung, Band vier.“ Irgendwo in den südlichen Regalen.',
    },
    schritte: [
      { text: 'Finde den Schlüssel im langweiligsten Buch der Bibliothek', punkte: [{ x: -55, z: 11, ding: 'buch', aktion: 'Band vier aufschlagen', wer: 'Steuererhebung, Band vier', text: ['Seite 1: eine Tabelle. Seite 2: die Fortsetzung der Tabelle. Seite 3: ausgehöhlt. Darin ein Schlüssel.'] }] },
      { text: 'Nimm die drei Schriftrollen aus der verbotenen Bibliothek', punkte: [[-52.6, -3], [-46, 7.6], [-39.6, -2]].map(([x, z]) => ({ in: 'verboten', x, z, sammel: 'dokument', aktion: 'Schriftrolle nehmen' })) },
      { text: 'Bring Theodor die Schriftrollen', rueckkehr: ['Da sind sie. „Der König antwortet dem Volk an jedem ersten Tag des Monats.“ Antwortet! Stell dir das vor.', 'Ich schreibe sie heute Nacht ab. Zwanzigmal. Sollen sie zwanzig Falltüren bauen. Und du: Lies das hier. Es hilft beim Denken.'] },
    ],
    belohnung: { ep: 185, muenzen: 30, erz: 1, punkte: 1 },
  },
  {
    id: 'koenigsgarten', name: 'Das Geheimnis des königlichen Gartens', stufe: 3,
    text: 'Vier Beete, vier Steine, ein Rätsel. Die Königin hat den Garten selbst entworfen und dem Gärtner nur zugezwinkert.',
    ziel: 'Finde die versteckten Symbole im Garten und löse das alte Rätsel.',
    hinweis: 'In den Königlichen Gärten, östlich des großen Brunnens',
    orte: [{ id: 'gartenkammer', name: 'Zuflucht der Königin', x: -44, z: 51, r: 7, unten: true, geheim: true }],
    kammern: [{ id: 'gartenkammer', x: -44, z: 51, b: 14, t: 12, einstieg: { x: -44, z: 52 }, offen: 'q:koenigsgarten:1', saeulen: [[-48, 48], [-40, 48]], lichter: [[-44, 45.6], [-50, 54]], hinab: 'In die Zuflucht steigen', zu: 'Eine Steinplatte mit vier Blättern darauf. Sie rührt sich nicht' }],
    geber: {
      x: 9, z: 62, person: 'alter', blick: 0.9, wer: 'Gärtner Balduin',
      text: ['Vierzig Jahre schneide ich diese Hecken. In jedem Beet liegt ein runder Stein, und auf jedem ist ein Zeichen: Blüte, Sonne, Blatt und Flocke.', 'Die alte Königin sagte immer: „Balduin, der Garten geht auf, wenn man ihm sein Jahr erzählt.“ Ich dachte, sie meint Dünger.'],
      ja: 'Ich erzähle ihm sein Jahr.', dann: 'Die Blüte liegt im Südwesten, die Flocke im Irrgarten. Und tritt nicht in die Rabatten.',
    },
    schritte: [
      { text: 'Berühre die vier Gartensteine in der Reihenfolge der Jahreszeiten', punkte: [
        ['Stein mit der Blüte', -22, 85, 1], ['Stein mit der Sonne', 30, 46, 2], ['Stein mit dem Blatt', -20, 50, 3], ['Stein mit der Flocke', 44, 88, 4],
      ].map(([wer, x, z, nr]) => ({ x, z, ding: 'siegel', aktion: `${wer} berühren`, folge: { gruppe: 'koenigsgarten', nr, falsch: 'Die Zeichen verblassen. So verläuft kein Jahr.' } })) },
      { text: 'Steig in die Zuflucht der Königin', punkte: [
        { in: 'gartenkammer', x: -44, z: 45.8, truhe: true, versteckt: true, blick: 0, aktion: 'Truhe der Königin öffnen', gibt: { sternpfeile: 3, muenzen: 40 } },
        { in: 'gartenkammer', x: -39, z: 52, sammel: 'dokument', aktion: 'Brief lesen', wer: 'Brief der Königin', text: ['„Ysolde, wenn du das findest: Ich wusste, dass du durch die Rabatten läufst. Hier unten ist es still. Komm her, wenn es oben zu laut wird. Mama.“'] },
      ] },
    ],
    belohnung: { ep: 180, muenzen: 50, traenke: 2 },
  },
  {
    id: 'diener', name: 'Der unschuldige Diener', stufe: 2,
    text: 'Das Silber der Königin ist weg, und der Diener Fips soll es gestohlen haben. Er versteckt sich in der Kammer der Dienerschaft.',
    ziel: 'Beweise, dass der Diener zu Unrecht beschuldigt wurde.',
    hinweis: 'In der Kammer der Dienerschaft, neben der Küche',
    geber: {
      x: -42, z: 31, person: 'diener', blick: 0.6, wer: 'Diener Fips',
      text: ['Ich war es nicht! Das sagen alle, ich weiß. Aber ich war es wirklich nicht. Ich habe Angst vor Silber. Es läuft an, und dann schimpft man.', 'Der Silbermeister drüben im Bankettsaal will mich der Wache melden. Er glaubt nur Beweise. Und er hört nur ein einziges Mal zu.'],
      ja: 'Dann bringe ich ihm Beweise.', dann: 'Die leere Silbertruhe steht noch im Hof der Leibwache. Und die Zofe im Bankettsaal hat in der Nacht jemanden gesehen.',
    },
    schritte: [
      { text: 'Sammle Beweise für die Unschuld des Dieners', punkte: [
        { x: 31, z: -13, ding: 'kiste', aktion: 'Silbertruhe untersuchen', wer: 'Leere Silbertruhe', text: ['Das Schloss ist nicht aufgebrochen. Wer hier war, hatte einen Schlüssel. Auf dem Deckel: ein runder Abdruck von Rotwein.'] },
        { x: 41, z: 14, person: 'magd', da: true, blick: 0.8, aktion: 'Die Zofe befragen', wer: 'Zofe Mina', text: ['Gesehen? Nur einen Schatten. Er kam aus der Tür zum Weinkeller und schnaufte. Fips schnauft nicht. Fips quietscht.'] },
        { x: -30, z: 23.6, ding: 'buch', aktion: 'Schlüsselbuch lesen', wer: 'Schlüsselbuch der Küche', text: ['Wer welchen Schlüssel trägt. Köchin: Speisekammer. Fips: keinen, „verliert alles“. Kellermeister: Weinkeller und Silbertruhe.'] },
      ] },
      { text: 'Nenn dem Silbermeister im Bankettsaal den wahren Dieb', punkte: [{ x: 52, z: 14, person: 'adliger', da: true, blick: 0.6, aktion: 'Mit dem Silbermeister sprechen', wer: 'Silbermeister Konrad', text: ['Der Diener ist überführt. Er war in der Nähe. Er ist immer in der Nähe, er ist Diener.', 'Sie behaupten, es war jemand anders? Bitte. Einen Namen. Einen einzigen.'], wahl: [
        { text: '„Es war die Köchin.“', wert: 'koechin', antwort: ['Die Köchin? Sie hat keinen Schlüssel und einen Rücken wie ein Fragezeichen. Unsinn. Der Diener bleibt schuldig.'], scheitert: 'Du hast die Falsche beschuldigt.' },
        { text: '„Es war der Kellermeister.“', wert: 'keller', antwort: ['Er hat den Schlüssel … und der Wein auf dem Deckel … und er schnauft. Bei allen Gabeln, er schnauft!', 'Man wird unter seinen Fässern nachsehen. Sagen Sie dem Jungen, er darf wieder atmen.'] },
        { text: '„Es war die Zofe.“', wert: 'zofe', antwort: ['Die Zofe hat den Dieb gemeldet. Eine merkwürdige Art zu stehlen. Der Diener bleibt schuldig.'], scheitert: 'Du hast die Falsche beschuldigt.' },
      ] }] },
      { text: 'Sag Fips, dass er frei ist', rueckkehr: ['Frei? Frei! Ich quietsche schon wieder, Verzeihung.', 'Das ist mein ganzes Erspartes. Und die Tränke sind aus dem Schrank des Arztes. Nicht gestohlen! Getauscht. Gegen Socken.'] },
    ],
    belohnung: { ep: 180, muenzen: 55, traenke: 2, nebeltraenke: 1 },
  },
  {
    id: 'garde', name: 'Das Duell der königlichen Garde', stufe: 3,
    text: 'Die alte Königsgarde ist aufgelöst. Nur Hauptfrau Irmgard dient noch, und sie prüft jeden, der im Palast eine Waffe trägt.',
    ziel: 'Gewinne das Duell gegen die stärkste Kämpferin der königlichen Garde.',
    hinweis: 'Im Hof der Leibwache',
    geber: {
      x: 16, z: 2, person: 'garde', blick: -1.4, geht: true, wer: 'Hauptfrau Irmgard',
      text: ['Du gehst wie ein Diener und schaust wie ein Schütze. Entscheide dich.', 'Ich diene dem König, nicht dem Kanzler. Aber ich helfe niemandem, der mir nicht standhält. Hier im Hof, bis einer kniet. Meine Leute greifen nicht ein.'],
      ja: 'Dann halte ich stand.', dann: 'Das sagen alle. Zieh.', nein: 'Ich bin nur ein Diener.', sonst: 'Natürlich. Und ich bin eine Tulpe.',
    },
    schritte: [
      { text: 'Besiege Hauptfrau Irmgard im Duell', start: { x: 21, z: -6, r: 13 }, sagt: 'Irmgard kniet. „Meine Leute haben nichts gesehen. Gar nichts.“', wellen: [[{ art: 'ritter', name: 'Hauptfrau Irmgard', leben: 520, x: 24, z: -6, kniet: 'q_irmgard' }]] },
    ],
    belohnung: { ep: 210, muenzen: 40, ausruestung: 'gardeklinge', titel: 'garde' },
  },
]
