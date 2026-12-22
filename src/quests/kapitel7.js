// Nebenquests in Valenfurt. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel7.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'dachlaeufer', name: 'Der geheimnisvolle Dachläufer', stufe: 3,
    text: 'Jede Nacht läuft jemand über die Dächer am Südtor. Die Bäcker schwören, es sei ein Geist. Die Wachen schwören, es sei keiner da.',
    ziel: 'Verfolge die vermummte Person über die Dächer und finde heraus, wer sie ist.',
    hinweis: 'An der Querstraße nördlich des Südtors',
    geber: {
      x: 12.5, z: 45, person: 'buergerin', blick: 0.2, wer: 'Bäckerin Lisbeth',
      text: ['Da oben, über meinem Ofen! Trapp, trapp, trapp. Jede Nacht. Und morgens fehlt ein Brot. Immer nur eines.', 'Hinter dem Haus lehnt eine Leiter. Ich gehe da nicht hinauf. Ich habe Knie.'],
      ja: 'Ich sehe mir das an.', dann: 'Und wenn es ein Geist ist: Er soll das Brot wenigstens bezahlen.',
    },
    schritte: [
      { text: 'Fang die vermummte Person auf den Dächern', art: 'jage', person: 'moench', wer: 'Der Dachläufer', tempo: 5.9, scheu: 9, start: { x: 27, z: 54, y: 8, blick: 1.5 }, weg: [
        [45, 54, 8], [45, 56.5, 8], [32, 56.5, 8], [32, 50, 8], [32, 42, 8], [19, 41, 8], [19, 38, 8], [32, 38, 8], [45, 38, 8], [45, 41.5, 8], [32, 41.5, 8],
      ] },
      { text: 'Sprich mit der Person unter der Kapuze', punkte: [{ x: 32, z: 39.5, y: 8, person: 'kind', blick: 0, geht: 'q:dachlaeufer:3', aktion: 'Kapuze zurückschlagen', wer: 'Nele', text: ['Au. Schon gut, schon gut. Ich bin’s nur. Nele. Elf Jahre, bald zwölf.', 'Ich bringe Nachrichten für die Krähe. Über die Straße kontrollieren sie. Über die Dächer kontrolliert keiner. Das Brot ist für unterwegs, ich hätte es noch bezahlt. Irgendwann.'] }] },
      { text: 'Erzähl Lisbeth etwas, das sie beruhigt', rueckkehr: ['Ein Geist, sagst du. Ein kleiner, hungriger, mit guten Manieren.', 'Dann lege ich ihm ab heute zwei Brote hin. Und du bekommst auch etwas. Geister soll man sich warmhalten. Und die Leute, die mit ihnen reden.'] },
    ],
    belohnung: { ep: 160, muenzen: 45, seilpfeile: 3, punkte: 1 },
  },
  {
    id: 'haendler', name: 'Die verschwundenen Händler', stufe: 2,
    text: 'Drei Händler sind in einer Woche verschwunden. Die Stadtwache nennt es „Geschäftsaufgabe“.',
    ziel: 'Sammle Hinweise in verschiedenen Stadtvierteln und finde die Händler.',
    hinweis: 'Am Großen Marktplatz',
    geber: {
      x: -9, z: 21, person: 'haendler', blick: -0.8, wer: 'Zunftmeister Rolof',
      text: ['Gewürze, Leder, Glas: drei Stände, drei Freunde, weg. Die Wache sagt, sie seien pleite. Der Glashändler besaß zwei Häuser!', 'Frag im Handwerkerviertel, im Armenviertel und oben bei den Ratsherren. Mir erzählt niemand etwas. Ich bin zu laut, sagt man.'],
      ja: 'Ich höre mich um.', dann: 'LEISE! … Siehst du, genau das meinen sie.',
    },
    schritte: [
      { text: 'Suche Hinweise im Handwerkerviertel, im Armenviertel und im Viertel der Ratsherren', punkte: [
        { x: -78, z: 31.5, person: 'junge', da: true, blick: 0.4, aktion: 'Den Lehrling befragen', wer: 'Lehrling im Handwerkerviertel', text: ['Der Lederhändler? Der hat hier noch bezahlt, dann kamen drei Männer mit einem Karren. Eine Plane darüber. Die Plane hat geniest.'] },
        { x: -57.5, z: 90, ding: 'ballen', aktion: 'Verlorenes Tuch untersuchen', wer: 'Tuch im Rinnstein', text: ['Teures Tuch, durch den Schmutz gezogen. Radspuren führen nach Osten, zu den Hinterhöfen an der Südmauer.'] },
        { x: 66, z: -39, person: 'dame', da: true, blick: 0.6, aktion: 'Die Dame befragen', wer: 'Frau eines Ratsherrn', text: ['Mein Mann sagt, das Problem mit den Händlern sei „im Hof hinter der Südwest-Zeile eingelagert“. Er dachte, ich höre nicht zu. Das denkt er seit elf Jahren.'] },
      ] },
      { text: 'Besiege die Entführer im Hinterhof westlich des Südtors', ruhig: true, wellen: [[
        { art: 'bandit', x: -30, z: 71, weg: [[-30, 71], [-24, 74]] }, { art: 'soeldner', x: -22, z: 62, blick: 1.4 }, { art: 'bandit', x: -34, z: 74, blick: -1 }, { art: 'banditbogen', x: -21, z: 75, blick: 1 },
      ]] },
      { text: 'Befreie die Händler', punkte: [{ x: -28, z: 63, person: 'wirt', da: true, wach: false, blick: -1.6, aktion: 'Fesseln lösen', wer: 'Gewürzhändler Pasco', text: ['Drei Tage unter einer Plane. Mit einem Lederhändler, der im Schlaf redet, und einem Glashändler, der weint.', 'Sie wollten unsere Vorräte für Malrecs Heer, umsonst. Wir haben abgelehnt. Wir sind Händler, umsonst ist für uns kein Preis. Für dich dagegen: beinahe.'] }] },
    ],
    belohnung: { ep: 165, muenzen: 40, rabatt: 10, versteck: 'lager' },
  },
  {
    id: 'kathedrale', name: 'Das Geheimnis der Kathedrale', stufe: 3,
    text: 'Unter der Krypta liegt noch etwas. Der alte Priester hat es sein Leben lang gewusst und sein Leben lang nicht nachgesehen.',
    ziel: 'Entdecke die versteckte Kammer unter der Kathedrale.',
    hinweis: 'In der Kathedrale, gleich hinter dem Portal',
    orte: [{ id: 'domkammer', name: 'Kammer der ersten Könige', x: -30, z: -68, r: 8, unten: true, geheim: true }],
    kammern: [{ id: 'domkammer', x: -30, z: -68, b: 12, t: 20, tief: 16, einstieg: { x: -30, z: -61 }, offen: 'q:kathedrale:1', saeulen: [[-33.5, -66], [-26.5, -66], [-33.5, -72], [-26.5, -72]], lichter: [[-34, -76.5], [-26, -76.5]], hinab: 'Unter die Kathedrale steigen', zu: 'Eine Grabplatte ohne Namen' }],
    geber: {
      x: -27.6, z: -56.4, person: 'priester', blick: 0.6, wer: 'Priester Hieronymus',
      text: ['Mein Vorgänger hat mir drei Dinge vererbt: eine zugige Kirche, eine schlechte Knieschiene und ein Geheimnis.', '„Berühre, was der König verlor, was er trug und was er war.“ Drei Zeichen in diesen Mauern: Schwert, Krone und Staub. Ich habe nie gesucht. Ich hatte Angst, etwas zu finden.'],
      ja: 'Dann suche ich für dich.', dann: 'Schwert, Krone, Staub. Genau so, wie er es sagte. Und leise, ich schlafe gegen Mittag.',
    },
    schritte: [
      { text: 'Berühre Schwert, Krone und Staub in der richtigen Reihenfolge', punkte: [
        ['Zeichen der Krone', -34.4, -62.4, 2], ['Zeichen des Staubs', -30, -77.6, 3], ['Zeichen des Schwerts', -25.4, -74.4, 1],
      ].map(([wer, x, z, nr]) => ({ x, z, ding: 'siegel', radius: 1.7, aktion: `${wer} berühren`, folge: { gruppe: 'kathedrale', nr, falsch: 'Die Zeichen erlöschen. Die Reihenfolge war falsch.' } })) },
      { text: 'Erkunde die Kammer unter der Kathedrale', punkte: [
        { in: 'domkammer', x: -30, z: -77, truhe: true, versteckt: true, blick: 0, aktion: 'Truhe der ersten Könige öffnen', gibt: { sternpfeile: 2, muenzen: 40 } },
        { in: 'domkammer', x: -25.4, z: -69, ding: 'buch', aktion: 'Königsbuch lesen', wer: 'Buch der Könige', text: ['„Der erste König von Avaron war ein Bogenmacher. Er wollte nicht König sein. Darum haben sie ihn gewählt.“'] },
      ] },
      { text: 'Erzähl dem Priester, was unter seiner Kirche liegt', rueckkehr: ['Ein Bogenmacher. All die Statuen mit Schwertern, und er war ein Bogenmacher.', 'Ich ändere die Predigt. Und du, mein Sohn: Vielleicht siehst du ihm ähnlich. Man weiß es nicht, die Statuen sind ja alle falsch.'] },
    ],
    belohnung: { ep: 175, muenzen: 30, erz: 2 },
  },
  {
    id: 'goldhaendler', name: 'Der falsche Goldhändler', stufe: 2,
    text: 'Am Markt verkauft ein freundlicher Herr Gold unter Wert. Die halbe Weststadt hat ihr Erspartes bei ihm gelassen.',
    ziel: 'Entlarve den betrügerischen Händler und hilf den betroffenen Bewohnern.',
    hinweis: 'An der Westseite des Großen Marktplatzes',
    geber: {
      x: -11, z: 13.5, person: 'baeuerin', blick: 0.9, wer: 'Wäscherin Adele',
      text: ['Er sagt, Gold ist sicherer als Münzen. Also habe ich alles umgetauscht. Zwölf Jahre Wäsche. Und jetzt wird mein Gold … grün.', 'Die Wache lacht. Er zahlt ihnen Wein. Wenn du ihn anklagst, brauchst du Beweise. Und du hast nur einen Versuch, sonst packt er zusammen.'],
      ja: 'Ich entlarve ihn.', dann: 'Frag den Schmied nach Gold, das grün wird. Und den Bettler, der sieht alles.',
    },
    schritte: [
      { text: 'Sammle Beweise gegen den Goldhändler', punkte: [
        { x: -8.5, z: 17, ding: 'flasche', aktion: 'Adeles Barren untersuchen', wer: 'Grüner Barren', text: ['Der Barren ist leicht. Wo Adele daran gerieben hat, schimmert es rötlich. Und am Rand grün.'] },
        { x: -69.5, z: 26, person: 'knecht', da: true, blick: 0.3, aktion: 'Den Gesellen des Schmieds fragen', wer: 'Schmiedegeselle', text: ['Gold wird nicht grün. Kupfer wird grün. Das ist Kupfer mit einer Haut aus Gold, dünner als ein Versprechen.'] },
        { x: 15.5, z: 26.8, person: 'bettler', da: true, blick: 1.2, aktion: 'Den Bettler fragen', wer: 'Bettler am Markt', text: ['Der feine Herr? Jeden Abend bringt ihm der Kesselflicker eine Kiste. Kesselflicker! Der hat in seinem Leben noch kein Gold gesehen. Aber Kupfer jeden Tag.'] },
      ] },
      { text: 'Stell den Goldhändler auf dem Markt zur Rede', punkte: [{ x: 8, z: -5.5, person: 'adliger', da: true, blick: 2.4, geht: true, aktion: 'Goldhändler anklagen', wer: 'Goldhändler Silvan', text: ['Mein Herr! Gold, rein wie der Morgen, billig wie der Abend. Was darf ich … oh. Sie schauen so ernst.', 'Eine Anklage? Vor all den Leuten? Dann bitte. Womit genau betrüge ich?'], wahl: [
        { text: '„Deine Barren sind aus Blei.“', wert: 'blei', antwort: ['Blei? Heben Sie ihn doch! Leicht wie eine Feder. Gute Leute, der Herr hier ist betrunken!'], scheitert: 'Die Anklage war falsch, der Händler lacht dich aus.' },
        { text: '„Deine Barren sind Kupfer mit einer Haut aus Gold.“', wert: 'kupfer', antwort: ['Kupfer? Das ist … wer hat … der Kesselflicker! Dieser Hund!', 'Schon gut, schon gut! Hier, die Kasse. Alles. Sagen Sie den Leuten, es war ein Irrtum. Ein goldener.'] },
        { text: '„Du hast das Gold im Palast gestohlen.“', wert: 'palast', antwort: ['Aus dem Palast? Wache! Dieser Herr behauptet, der Palast lasse sich bestehlen!'], scheitert: 'Die Anklage war falsch, der Händler lacht dich aus.' },
      ] }] },
      { text: 'Bring Adele das Geld der Betrogenen', rueckkehr: ['Alles? Auch das von der Witwe Kern? Auch das von den Brüdern?', 'Ich verteile es, jede Münze. Und auf dem Markt weiß ab heute jeder, wer du bist. Also, nicht wer. Aber dass.'] },
    ],
    belohnung: { ep: 165, muenzen: 50, rabatt: 5 },
  },
  {
    id: 'meisterschuetze', name: 'Der Meisterschütze von Valenfurt', stufe: 3,
    text: 'Malrec hat das Wettschießen verboten. Seitdem findet es vor der Stadtmauer statt, bei Fackelschein, mit besseren Preisen.',
    ziel: 'Gewinne den geheimen Schießwettbewerb gegen feste und bewegliche Ziele.',
    hinweis: 'Vor der Stadtmauer, östlich des Südtors',
    orte: [{ id: 'schiessplatz', name: 'Geheimer Schießplatz', x: 58, z: 113, r: 15, geheim: true }],
    bauten: (bau) => {
      bau.zaun([[45, 104], [70, 103]], 0.1)
      bau.an(42.5, 118.5, 0.4, () => { bau.fass(0, 0); bau.kiste(1, 0.3) })
    },
    statisten: [{ x: 41, z: 116.5, person: 'soldat', blick: -1.2 }, { x: 40.5, z: 109, person: 'adliger', blick: -1.8 }, { x: 39, z: 111, person: 'buergerin', blick: -1.6 }],
    geber: {
      x: 39.5, z: 114, person: 'schmuggler', blick: -1.4, wer: 'Wettmeisterin Vex',
      text: ['Kein Name, kein Wappen, kein Gejammer. Zwölf Pfeile, vier Scheiben, zwei davon tanzen.', 'Der Beste bisher ist der Rote Milan mit 66 Punkten. Schlägst du ihn, gehört dir der Meisterbogen. Und ich stelle dich jemandem vor, der nur an Leute wie dich verkauft.'],
      ja: 'Ich schieße.', dann: 'Dann in den Kreis. Bewegliche Ziele zählen genau wie die anderen, sie sind nur unhöflicher.',
    },
    schritte: [
      { text: 'Schieße im geheimen Wettbewerb mehr als 66 Punkte', art: 'schiesse', los: 'Wettbewerb beginnen', stand: { x: 45, z: 113 }, schuesse: 12, gegen: [['Die Schweigsame', 57], ['Der Rote Milan', 66]], ziele: [
        { x: 59, z: 108.5, r: 0.65 }, { x: 64, z: 118, r: 0.65, h: 1.7 }, { x: 67, z: 113, r: 0.7, h: 2, weg: [0, 0, 2.6], dauer: 6 }, { x: 62, z: 112, r: 0.7, h: 3.2, weg: [0, 0.8, 0], dauer: 4.5 },
      ] },
      { text: 'Hol dir bei Vex den Preis ab', rueckkehr: ['Der Milan schuldet mir jetzt drei Wochen Miete. Danke dafür.', 'Der Bogen ist deiner. Und dort drüben am Karren steht ab heute Meister Corvin. Er verkauft, was es nicht gibt. Sag ihm keinen Namen, er merkt ihn sich sonst.'] },
    ],
    haendler: { x: 40, z: 121, person: 'kraehe', blick: 2.6, laden: 'meisterhandel', wer: 'Meister Corvin', text: ['Vex sagt, du triffst. Dann sind wir im Geschäft. Tränke, Sternenerz, gute Spitzen. Frag nicht, woher.'] },
    belohnung: { ep: 190, muenzen: 60, ausruestung: 'meisterbogen', titel: 'valenfurt', haendler: 'Zugang zu Meister Corvin, der nur an Eingeweihte verkauft' },
  },
]
