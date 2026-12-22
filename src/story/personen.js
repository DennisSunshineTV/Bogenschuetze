// Die wichtigen Personen der Geschichte für das Tagebuch. Ihre Geschichte füllt sich, während Lorian ihnen begegnet.
// Jede Bedingung bekommt w: hat(kapitel, id) für Erledigtes, fertig(kapitel), frei(kapitel), quest(id) für den Stand einer Quest, wahl.

export const PERSONEN = [
  {
    id: 'lorian',
    name: 'Lorian Schattenfels',
    rolle: 'Bogenschütze aus Schattenhain',
    wesen: 'Wortkarg und geduldig, ein besserer Schütze als Redner. Er tut, was getan werden muss, und zählt hinterher still die, die er nicht retten konnte.',
    kennt: () => true,
    geschichte: [
      { wenn: () => true, text: 'Sohn des königlichen Bogenschützen Halvard. Aufgewachsen in Schattenhain, einem Dorf am Waldrand, bis Malrecs Soldaten es niederbrannten.' },
      { wenn: (w) => w.frei(3), text: 'Folgte den Spuren der Verschleppten durch den Dunkelwald und fand heraus, dass hinter den Überfällen mehr steckt als Habgier.' },
      { wenn: (w) => w.frei(7), text: 'Kam als Fremder nach Valenfurt und entlarvte den Verräter am Hof des Königs.' },
      { wenn: (w) => w.fertig(10), text: 'Stand Lord Malrec in Nachtfels gegenüber. Was danach kam, erzählen die Leute in jedem Dorf ein wenig anders.' },
    ],
  },
  {
    id: 'elara',
    name: 'Elara',
    rolle: 'Eine geheimnisvolle Heilerin',
    wesen: 'Ruhig, spöttisch und immer einen Schritt voraus. Sie taucht dort auf, wo man sie braucht, und sagt nie, woher sie es wusste.',
    kennt: (w) => w.hat(2, 'elara') || w.quest('kraeuter') || w.hat(9, 'elara'),
    geschichte: [
      { wenn: (w) => w.hat(2, 'elara'), text: 'Saß im Dunkelwald am Feuer, als hätte sie auf Lorian gewartet. Sie kannte seinen Vater Halvard.' },
      { wenn: (w) => w.quest('kraeuter') === 'fertig', text: 'Heilt im Armenviertel von Valenfurt das Moorfieber mit Lilien, die Lorian ihr aus dem Nebelmoor brachte.' },
      { wenn: (w) => w.hat(9, 'elara'), text: 'War einst Hofheilerin König Osrics. Sie sah die Wunde seines älteren Sohnes: kein Eberzahn, sondern ein Armbrustbolzen, und Malrec ritt an jenem Tag mit. Halvard brachte sie in der Nacht aus der Stadt.' },
    ],
    ort: 'Kommt Lorian zu ihr, versorgt sie seine Wunden, sooft es nötig ist.',
  },
  {
    id: 'brennar',
    name: 'Brennar',
    rolle: 'Ein erfahrener Schmied',
    wesen: 'Grob, stolz und ehrlich bis zur Unhöflichkeit. Er redet wenig und flucht viel, aber was aus seiner Esse kommt, hält.',
    kennt: (w) => w.hat(3, 'schmied') || w.hat(9, 'schmied'),
    geschichte: [
      { wenn: (w) => w.hat(3, 'schmied'), text: 'Schmied in Flussdorf. Früher schmiedete er Klingen für die Garde des alten Königs, unter Malrec nur noch Hufeisen und Fesseln.' },
      { wenn: (w) => w.hat(3, 'schliff'), text: 'Lorian holte ihm seinen beschlagnahmten Stahl aus dem Wachposten zurück. Dafür schärfte Brennar ihm die Klinge.' },
      { wenn: (w) => w.hat(9, 'schmied'), text: 'Folgte dem Widerstand ins Tal von Avaron. Malrecs Fesseln schmiedete er einst, weil man seiner Tochter drohte. Jetzt schmiedet er Pfeile gegen ihn.' },
      { wenn: (w) => w.fertig(10), text: 'Machte aus der zerbrochenen Krone eine neue. Sie ist kleiner.' },
    ],
  },
  {
    id: 'darian',
    name: 'Darian',
    rolle: 'Ein ehemaliger Soldat und Verbündeter',
    wesen: 'Ruhig und genau, mit dem Blick eines Mannes, der zu viel gesehen hat. Er bittet nicht um Verzeihung. Er versucht, sie sich zu verdienen.',
    kennt: (w) => w.hat(3, 'darian') || w.hat(9, 'r_deserteure'),
    geschichte: [
      { wenn: (w) => w.hat(3, 'darian'), text: 'War Feldwebel in Malrecs drittem Banner und beim Überfall auf Schattenhain dabei. Als die Kirche brennen sollte, ging er. Seitdem arbeitet er als Knecht in Flussdorf.' },
      { wenn: (w) => w.hat(9, 'r_deserteure'), text: 'Führt im Tal von Avaron die Fahnenflüchtigen an, Männer, die einst Malrecs Rot trugen. In der Schlacht vor Nachtfels stehen sie an Lorians Seite.' },
    ],
  },
  {
    id: 'malrec',
    name: 'Lord Malrec',
    rolle: 'Der Hauptgegner',
    wesen: 'Kalt, geduldig und nie dort, wo das Feuer brennt. Er lässt andere die Fackel halten und unterschreibt hinterher den Bericht.',
    kennt: () => true,
    geschichte: [
      { wenn: () => true, text: 'Ein Lord, der die Macht in Avaron an sich gerissen hat. Seine Soldaten beherrschen die Straßen, seine Spione die Städte und seine Söldner die Dörfer.' },
      { wenn: (w) => w.frei(6), text: 'Betreibt unter der Schwarzen Schlucht ein geheimes Gefängnis für alle, die ihm im Weg stehen.' },
      { wenn: (w) => w.hat(9, 'elara'), text: 'Elara glaubt, dass er den älteren Sohn König Osrics auf der Jagd töten ließ.' },
      { wenn: (w) => w.frei(9), text: 'Sein Hauptquartier ist die Festung Nachtfels jenseits des Frostpasses.' },
      { wenn: (w) => w.fertig(10), text: (w) => (w.wahl.urteil === 'gnade' ? 'Steht in Valenfurt vor Gericht und hört allen zu, die durch ihn jemanden verloren haben.' : 'Liegt in der Gruft der Grenzwacht.') },
    ],
  },
  {
    id: 'serik',
    name: 'Serik',
    rolle: 'Der Anführer einer Söldnergruppe',
    wesen: 'Höflich, spöttisch und käuflich, aber nicht ohne Regeln. Er nimmt nichts persönlich, am wenigsten den Tod.',
    kennt: (w) => w.hat(7, 'serik') || w.hat(9, 'serik'),
    geschichte: [
      { wenn: (w) => w.hat(7, 'serik'), text: 'Hauptmann der Roten Schar, dreihundert Söldner aus dem Süden in Malrecs Sold. Zwei Regeln: Der Sold kommt vorher, und Kinder rührt man nicht an.' },
      {
        wenn: (w) => w.hat(9, 'serik'),
        text: (w) =>
          ({
            bezahlt: 'Ließ sich von Lorian unter der weißen Flagge fürs Wegbleiben bezahlen und zog mit der Roten Schar ab.',
            ehre: 'Schickte seine Leute fort, als Lorian ihn an seine Regeln erinnerte. Er selbst blieb, weil er Malrec sein Wort gegeben hatte.',
            kampf: 'Lehnte unter der weißen Flagge jedes Angebot ab und stellte sich mit der Roten Schar in Malrecs zweite Reihe.',
          })[w.wahl.serik] ?? 'Traf Lorian unter der weißen Flagge.',
      },
      { wenn: (w) => w.hat(9, 'serik_feld') && w.wahl.serik !== 'bezahlt', text: 'Fiel auf dem Feld vor Nachtfels. Er hat es nicht persönlich genommen.' },
    ],
  },
]
