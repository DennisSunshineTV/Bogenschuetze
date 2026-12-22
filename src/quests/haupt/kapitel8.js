// Hauptquests 8.4 bis 8.6 im Königspalast. Aufbau der Daten: siehe ../plan.js.
export const HAUPT = [
  {
    id: 'testament', haupt: '8.4', name: 'Das verlorene Testament', stufe: 2,
    auftakt: 'Sprich mit dem Archivar in der Palastbibliothek',
    text: 'König Osric soll kurz vor seinem Tod ein zweites Testament geschrieben haben. Seitdem fehlt im Verzeichnis der Bibliothek genau eine Zeile.',
    ziel: 'Finde das geheime Testament des früheren Königs.',
    hinweis: 'In der Bibliothek des Königspalasts',
    geber: {
      x: -39, z: 8, person: 'moench', blick: 1.2, wer: 'Archivar Theobald',
      text: ['Leise. Bücher hören zu. Malrec behauptet, der alte König Osric habe die Grenzlande ihm und seinen Erben anvertraut. Für alle Zeit. Er hat sogar ein Schriftstück dafür.', 'Ich habe Osrics Handschrift vierzig Jahre lang abgestaubt. Das ist sie nicht. Es gab ein echtes Testament. Er hat es versteckt und mir nur ein Rätsel hinterlassen, der alte Fuchs: „Frag die drei, die nie lügen.“'],
      ja: 'Wer sind die drei?', dann: 'Bücher, mein Junge. Bücher. Das Sternbuch, das Pferdebuch und das Kochbuch. Er las nie etwas anderes.',
    },
    schritte: [
      { text: 'Schlage Osrics drei Lieblingsbücher in der Bibliothek auf', punkte: [
        { x: -52, z: -3, ding: 'buch', aktion: 'Sternbuch aufschlagen', wer: 'Sternbuch', text: ['Ein Satz ist unterstrichen: „Im Osten.“ Daneben, in zittriger Schrift: „Wo sie sich streiten.“'] },
        { x: -54, z: 4, ding: 'buch', aktion: 'Pferdebuch aufschlagen', wer: 'Pferdebuch', text: ['Unterstrichen: „hinter dem Rücken des Reiters“. Am Rand hat Osric ein Pferd gemalt. Es ist kein gutes Pferd.'] },
        { x: -44, z: 9, ding: 'buch', aktion: 'Kochbuch aufschlagen', wer: 'Kochbuch', text: ['Unterstrichen: „in der hintersten Ecke, wo es kühl ist“. Im Osten, wo sie sich streiten: der Ratssaal. Hinter dem Rücken des Reiters: hinter dem Reiterbild.'] },
      ] },
      { text: 'Suche im Ratssaal hinter dem Reiterbild', wachen: [{ art: 'leibwache', x: 44, z: -28, blick: 2 }], punkte: [
        { x: 56, z: -41, sammel: 'dokument', aktion: 'Versteckte Rolle nehmen', wer: 'Testament König Osrics', text: ['„Ich, Osric, gebe die Krone dem Kind meines älteren Sohnes, wenn es ein Kind gibt. Bis dahin verwahrt sie mein Sohn Aldric. Verwahrt, nicht besitzt.“', '„Die Grenzlande gehören denen, die sie bewachen, und keinem Lord. Wer etwas anderes behauptet, der lügt, und zwar mit meiner Unterschrift.“'] },
      ] },
      { text: 'Bring das Testament zu Theobald', rueckkehr: ['Das ist er! Sieh dir das „g“ an. Kein Mensch schreibt ein so eingebildetes „g“.', 'Dann ist Malrecs Urkunde gefälscht, und er hat kein Recht auf einen einzigen Stein da oben. Aber hier steht noch mehr. „Das Kind meines älteren Sohnes.“ Wir haben dieses Kind begraben, Lorian. Haben wir … nicht?', 'Eine Amme sitzt jeden Tag im Brunnenhof und weint nicht. Alle anderen Ammen weinen. Frag sie, warum.'] },
    ],
    belohnung: { ep: 235, muenzen: 60, traenke: 1 },
  },
  {
    id: 'erbin', haupt: '8.5', name: 'Die letzte Thronerbin', stufe: 3,
    auftakt: 'Sprich mit der Amme im Brunnenhof',
    text: 'Das Kind von Osrics älterem Sohn ist nie gestorben. Seit neun Jahren lebt es in einem Zimmer ohne Namen, und jeder im Palast, der davon wusste, ist fort. Bis auf eine.',
    ziel: 'Finde die rechtmäßige Erbin und bring sie in Sicherheit.',
    hinweis: 'Im Brunnenhof des Königspalasts',
    geber: {
      x: -28, z: -12, person: 'magd', blick: 2.4, wer: 'Amme Birte',
      text: ['Ich sitze hier nur. Alte Frauen sitzen. … Theobald schickt dich? Dann hat er das Testament. Dann ist es so weit.', 'Sie heißt Elin. Der Kanzler hält sie im Westflügel, in dem Zimmer zwischen dem König und dem Turm. Für den Tag, an dem er sie braucht. Oder für den Tag, an dem er sie nicht mehr braucht.'],
      ja: 'Ich hole sie heraus.', dann: 'Sag ihr, Birte schickt dich. Und sag ihr: „Der Mond ist aus Käse.“ Dann weiß sie, dass es stimmt.',
    },
    schritte: [
      { text: 'Finde das Zimmer der Erbin im Westflügel', punkte: [
        { x: -54, z: -51, person: 'kind', da: true, blick: -1.4, geht: true, aktion: 'Mit dem Mädchen sprechen', wer: 'Elin', text: ['Ich darf nicht mit Leuten reden. Ich darf auch nicht ans Fenster. Bist du Leute?', '… Der Mond ist aus Käse? Das hat Birte gesagt! Ist sie wütend, weil ich so lange weg war?', '(Sie nimmt eine Stoffeule vom Bett und klemmt sie unter den Arm.) Wir können.'] },
      ] },
      { text: 'Bring Elin unbemerkt zu Birte in den Brunnenhof', art: 'begleite', von: { x: -54, z: -51 }, nach: { x: -28, z: -10, r: 5 },
        leute: [{ person: 'kind', name: 'Elin' }], wachen: [{ art: 'spion', x: -36, z: -40, blick: 0 }] },
      { text: 'Vertraue Elin der Amme Birte an', rueckkehr: ['Du bist gewachsen. … Du bist so gewachsen.', '(Das Mädchen sagt nichts. Es hält Birtes Schürze mit beiden Händen fest, und die Eule fällt auf den Boden. Lorian hebt sie auf.)', 'Theobalds Bruder hat ein Boot unter dem Wasserfall. Heute Nacht sind wir fort. Eines Tages wird sie Königin sein, Bogenschütze. Aber zuerst lernt sie schwimmen und auf Bäume klettern. Das hat sie sich gewünscht.'] },
    ],
    belohnung: { ep: 250, muenzen: 50, nebeltraenke: 1, punkte: 1 },
  },
  {
    id: 'rat', haupt: '8.6', name: 'Der Rat der Verräter', stufe: 3,
    auftakt: 'Sprich mit der Gräfin im Bankettsaal',
    text: 'Grauwald ist nicht allein. Mehrere Adlige haben Malrec Geld, Männer und Schweigen verkauft. Heute sitzen sie alle im selben Saal und essen Pastete.',
    ziel: 'Sammle Beweise und mach die Verschwörung öffentlich.',
    hinweis: 'Im Bankettsaal des Königspalasts',
    statisten: [{ x: 47, z: 1.4, person: 'dame', blick: 1.4 }, { x: 50, z: -1.6, person: 'adliger', blick: -0.6 }],
    geber: {
      x: 55.6, z: -13, person: 'dame', blick: 0.8, wer: 'Gräfin Leonore',
      text: ['Lächeln Sie, junger Mann, man sieht uns zu. Vier der hohen Häuser stehen auf Malrecs Seite. Ich weiß es, weil man auch mich gefragt hat.', 'Ich habe gesagt, ich müsse darüber schlafen. Das war vor einem Monat. Ich schlafe seitdem sehr schlecht. Bringen Sie mir Beweise, und ich sorge für die Zuhörer.'],
      ja: 'Dann wird heute Abend serviert.', dann: 'Ein Brief, eine Rechnung, ein Schwur. Die Wachstube nebenan, der Hof der Leibwache, der Irrgarten im Garten. Männer verstecken Dinge immer dort, wo sie sich wichtig fühlen.',
    },
    schritte: [
      { text: 'Sammle die Beweise gegen die Verschwörer', punkte: [
        { x: 41, z: 32, sammel: 'dokument', aktion: 'Brief des Barons nehmen', wer: 'Brief aus der Wachstube', text: ['„Lasst am Tag X die Osttür unbewacht. Mein Haus wird sich an die Ehre erinnern, die Lord Malrec versprochen hat.“ Unterschrieben: Baron von Eickstedt.'] },
        { x: 30, z: 8, sammel: 'dokument', aktion: 'Rechnung nehmen', wer: 'Rechnung aus dem Hof', text: ['Vierhundert Goldmünzen „für Winterstiefel“. Die Leibwache hat dreißig Mann. Das sind sehr teure Stiefel.'] },
        { x: 49, z: 86, sammel: 'dokument', aktion: 'Schwurblatt nehmen', wer: 'Schwur im Irrgarten', text: ['Vier Unterschriften in einem Kreis, damit keiner behaupten kann, er sei der Letzte gewesen. In der Mitte ein Turm aus schwarzem Wachs.'] },
      ] },
      { text: 'Klage die Verräter vor dem ganzen Bankettsaal an', punkte: [
        {
          x: 48.4, z: 1, person: 'adliger', blick: -1.4, geht: true, aktion: 'Den Baron anklagen', wer: 'Baron von Eickstedt', text: ['Ein Diener, der das Wort ergreift! Wie unterhaltsam. Meine Damen, meine Herren, hören wir ihn an.', 'Nun, Bursche? Was wirfst du mir vor? Bedenke, dass hier zweihundert Gäste zuhören.'],
          wahl: [
            { text: '(Das Schwurblatt hochhalten) „Vier Unterschriften. Lest sie laut vor.“', wert: 'schwur', antwort: ['(Gräfin Leonore nimmt das Blatt. Sie liest. Beim zweiten Namen fällt ein Glas. Beim vierten steht der halbe Saal.)', '(„Winterstiefel!“, ruft ein alter Ritter und lacht, bis er weint. Dann nimmt er seinen Orden ab und wirft ihn dem Baron vor die Füße.)', '(Der Baron sucht eine Tür. An jeder steht schon jemand.)'] },
            { text: '„Ihr habt zu viele Stiefel bestellt.“', wert: 'stiefel', antwort: ['(Gelächter.) Das ist alles? Stiefel? Der Mann gehört in die Küche. Komm wieder, wenn du etwas zum Vorlesen hast.'], spaeter: true },
            { text: '„Eine Tür soll unbewacht bleiben.“', wert: 'tuer', antwort: ['Welche Tür denn? Es gibt hier neunzig. Mein lieber Junge, so klagt man niemanden an. Ein Brief ist nur Papier. Hast du nicht mehr?'], spaeter: true },
          ],
        },
      ] },
      { text: 'Sprich mit Gräfin Leonore', rueckkehr: ['Zweihundert Zeugen. Morgen früh weiß es die Stadt, morgen Abend das Land. So etwas lässt sich nicht mehr unter einen Weinkrug legen.', 'Drei sind verhaftet, einer hat sich im Kleiderschrank eingeschlossen. Bleibt der Kopf der Schlange. Er sitzt im Thronsaal und hält sich für den Einzigen, der zuhört. Belehren Sie ihn.'] },
    ],
    belohnung: { ep: 255, muenzen: 90, punkte: 1 },
  },
]
