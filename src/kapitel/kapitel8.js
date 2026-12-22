// Kapitel 8: Texte, Orte, Aufgaben, Gegner und Fundsachen. Norden ist -z, Maße in Metern.
// Die Felder sind in kapitel1.js bis kapitel7.js erklärt. Zusätzlich hier:
// wahl: Antworten am Ende eines Dialogs (Folgen: siehe Spiel.#folge). text darf eine Funktion der früheren Entscheidungen sein.
// lausch: [Sprecher, Satz], läuft ab, solange Lorian geduckt in der Nähe bleibt. bei: der Punkt wandert zum besiegten Gegner.
// bis: die Marke verschwindet, sobald einer dieser Orte entdeckt ist.
// KAPITEL.jagdNach: nach diesem Punkt jagt ihn der ganze Palast. SPERRGEBIETE.ausser: erlaubt nach diesem Punkt.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel8.js'

const quests = plane(QUESTS)
export { QUESTS }

import { PALAST, RAEUME, TIEF, UNTEN } from './palastplan.js'

const O = Math.PI / 2
const N = Math.PI

export const KAPITEL = {
  nummer: 8,
  stadt: true,
  alltag: { schlaf: 25 }, // Das Gesinde arbeitet bis tief in die Nacht.
  titel: 'Der Verrat des Königshauses',
  einleitung:
    'Über dem Wasserfall von Valenfurt steht der Königspalast. Heute Nacht empfängt der Großkanzler die hohen Häuser des Reiches, und irgendwo hinter diesen Mauern sitzt der Mann mit dem grünen Siegel. Der König zeigt sich nicht mehr. Lorian muss hinein, zuhören und jemanden finden, dem er trauen kann.',
  ende: 'Der Verräter hat den Standort von Lord Malrecs Hauptquartier enthüllt: die Festung Nachtfels, hoch im Norden, jenseits des Frostpasses.',
  figurenSicht: 60,
  leute: 'Gast des Hofes',
  jagdNach: 'verhoer',
}

export const START = { x: 0, z: 131, blick: 0 }

export const UMRISS = [[PALAST.x0, PALAST.z0], [PALAST.x1, PALAST.z0], [PALAST.x1, 96], [PALAST.x0, 96]]
export const WEGE = [[[0, 142], [0, 97]]]
// Grundriss für die Karte, je Etage. Geheime Räume fehlen darauf.
export const PLAN = {
  oben: RAEUME.filter((q) => !/^(geheim|besprechung|koenigsgang)/.test(q.id)).map((q) => q.r),
  unten: UNTEN.map((q) => q.r),
}

const ort = (id, name, x, z, r, mehr = {}) => ({ id, name, x, z, r, flach: false, unten: false, ...mehr })
export const ORTE = [
  ort('garten', 'Königliche Gärten', 0, 78, 14),
  ort('halle', 'Eingangshalle', 0, 27, 5),
  ort('kueche', 'Palastküche', -25, 27, 5),
  ort('westhof', 'Brunnenhof', -21, 0, 8),
  ort('osthof', 'Hof der Leibwache', 21, 0, 8),
  ort('bibliothek', 'Bibliothek', -47, 1, 8),
  ort('bankett', 'Bankettsaal', 47, 1, 8),
  ort('waffen', 'Waffenkammer', 25, 27, 4),
  ort('koenig', 'Gemach des Königs', -49, -33, 6, { geheim: true }),
  ort('rat', 'Ratssaal', 49, -33, 6, { geheim: true }),
  ort('kanzler', 'Arbeitszimmer des Großkanzlers', 49, -55, 6, { geheim: true }),
  ort('kapelle', 'Schlosskapelle', 49, -74, 5, { geheim: true }),
  ort('schatz', 'Schatzkammer', 25, -43, 3, { geheim: true }),
  ort('besprechung', 'Geheimer Besprechungsraum', -25, -43, 3, { geheim: true }),
  ort('turm', 'Nordturm', -49, -74, 5, { geheim: true }),
  ort('thron', 'Thronsaal', 0, -46, 9),
  ort('weinkeller', 'Weinkeller', -25, 27, 7, { unten: true, geheim: true }),
  ort('gruft', 'Gruft der Könige', 0, -107, 7, { unten: true, geheim: true }),
  ort('grotte', 'Bootsgrotte', 38, -58, 9, { unten: true, geheim: true }),
  ...quests.ORTE,
]

/** Private Bereiche. In der Livree eines Kammerdieners darf Lorian in den Westflügel. */
export const SPERRGEBIETE = [
  { x0: 13, x1: 59, z0: 19, z1: 35 }, // Waffenkammer und Wachstube
  { x0: -59, x1: -15, z0: -65, z1: -19, ausser: 'livree' }, // Gemächer
  { x0: -59, x1: -39, z0: -83, z1: -65 }, // Nordturm
  { x0: -33, x1: -17, z0: -51, z1: -35 }, // geheimer Besprechungsraum
  { x0: 15, x1: 59, z0: -83, z1: -21 }, // Ostflügel mit Rat und Kanzler
  { x0: -17, x1: 17, z0: -89, z1: -33 }, // Thronsaal
]

export const AUFGABEN = [
  { id: 'eindringen', text: 'Dringe in den Königspalast ein', ziel: 1, zaehlt: 'orte', orte: ['halle', 'kueche', 'westhof', 'osthof'] },
  { id: 'belauschen', text: 'Belausche geheime Gespräche', ziel: 3, nach: 'kraehe' },
  { id: 'verbuendeter', text: 'Rette Prinzessin Ysolde aus dem Nordturm', ziel: 1, nach: 'l_besprechung' },
  { id: 'stellen', text: 'Stelle den Verräter im Thronsaal', ziel: 1, zaehlt: 'besiegt', ids: ['gk'], nach: 'ysolde' },
  { id: 'gestaendnis', text: 'Bring Grauwald zum Reden', ziel: 1, nach: 'gk' },
  { id: 'flucht', text: 'Entkomme durch den Fluchtweg hinter dem Thron', ziel: 1, nach: 'verhoer' },
  // Nebenmissionen
  { id: 'beweise', text: 'Sammle Beweise gegen den Verräter', ziel: 4, nach: 'kraehe', freiwillig: true },
  { id: 'heilung', text: 'Pflücke Königskraut im Garten', ziel: 3, nach: 'arzt', freiwillig: true },
  { id: 'koenig', text: 'Bring dem König das Gegengift', ziel: 1, nach: 'arzt2', freiwillig: true, belohnung: { muenzen: 40 } },
  { id: 'truhen', text: 'Finde die Truhen des Palasts', ziel: 5, freiwillig: true },
]

const truhe = (id, x, z, blick, gibt, mehr) => ({ id, x, z, aufgabe: 'truhen', truhe: true, blick, aktion: 'Truhe öffnen', gibt, ...mehr })
const beweis = (id, x, z, aktion, wer, text) => ({ id, x, z, hoch: 0.87, sammel: 'dokument', aufgabe: 'beweise', aktion, wer, text })
const fundort = (art, aktion, gibt, orte) => orte.map(([x, z], i) => ({ id: `${art}${i}`, x, z, aktion, sammel: art, gibt }))
const DRINNEN = ['garten', 'weinkeller', 'halle', 'kueche']

export const PUNKTE = [
  // ---------- Vor dem Palast ----------
  {
    id: 'kraehe', x: 3.4, z: 124, person: 'kraehe', wach: true, blick: 2.6, markiert: true, aktion: 'Mit der Krähe sprechen', wer: 'Die Krähe',
    text: [
      'Zehn Jahre habe ich in diesem Palast Protokolle geschrieben. Heute stehen die Tore offen, aber nur für die, die man sehen will.',
      'Der Mann, den wir suchen, sitzt rechts vom Thron: Isidor Grauwald, der Großkanzler. Nur glaubt uns das niemand. Du musst hören, was er plant, und jemanden vom Königshaus auf unsere Seite ziehen.',
      'Drei Wege führen hinein. Der Haushofmeister am Gartentor prüft die Gäste. An der Westmauer wachsen Rosenranken bis oben hin. Und ganz im Westen führt der alte Abfluss in den Weinkeller.',
      'Drinnen gilt: Wer durch die Säle geht, ist ein Gast. Wer eine Waffe hebt oder in die Privatgemächer schleicht, ist ein Dieb. Wie willst du hinein?',
    ],
    wahl: [
      { text: 'Durch das Tor, als Gast.', wert: 'tor', zeigt: ['haushofmeister'], antwort: ['Dann merk dir einen Namen: das Haus Falkenried. Ihr Jagdmeister hat eine Einladung und liegt betrunken in der Taverne.'] },
      { text: 'Über die Mauer.', wert: 'mauer', zeigt: ['ranken'], antwort: ['Westlich des Tores, etwa auf halber Höhe des Gartens. Spring auf der anderen Seite in die Hecken und warte, bis die Streife vorbei ist.'] },
      { text: 'Durch den Abfluss.', wert: 'abfluss', zeigt: ['abfluss'], antwort: ['Der Schacht liegt draußen vor der Westmauer. Nimm dich in Acht, Schmuggler benutzen ihn auch. Er endet unter der Küche.'] },
    ],
    zeigt: ['l_garten'],
  },
  {
    id: 'haushofmeister', x: 2.2, z: 99.4, bis: DRINNEN, person: 'adliger', wach: true, blick: N, aktion: 'Mit dem Haushofmeister sprechen', wer: 'Haushofmeister', schalter: 'gartentor',
    text: ['Halt. Der Großkanzler empfängt heute Nacht die hohen Häuser. Ihr seht mir nicht nach einem hohen Haus aus. Wer seid Ihr?'],
    wahl: [
      { text: 'Ein Bote mit einem Brief für Großkanzler Grauwald.', falsch: true, antwort: ['Briefe an den Großkanzler nimmt nur seine eigene Wache entgegen, mein Freund. Jeder Bote weiß das. Wachen!'] },
      { text: 'Der Jagdmeister des Hauses Falkenried.', wert: 'falkenried', antwort: ['Falkenried … ja, hier steht es. Das erklärt den Bogen. Lasst ihn auf dem Rücken, dann vergesse ich, dass ich ihn gesehen habe. Tretet ein.'] },
      { text: '(20 Münzen in seine Hand legen)', wert: 'bestochen', kostet: 20, antwort: ['Ah. Das Haus … Zwanzig. Eine alte Familie. Willkommen im Palast.'] },
    ],
  },
  { id: 'ranken', x: -63, z: 70, bis: DRINNEN },
  { id: 'abfluss', x: -79, z: 24.4, bis: DRINNEN },

  // ---------- Diener und Verkleidung ----------
  {
    id: 'zofe', x: -29, z: 30.8, person: 'magd', wach: true, blick: N, aktion: 'Mit der Zofe sprechen', wer: 'Zofe',
    text: [
      'Du? Der Hauptmann schläft nicht, und du offenbar auch nicht. Seit der Kanzlei suchen sie überall nach dir.',
      'Sie sagen, Prinzessin Ysolde sei krank. Ich bringe ihr seit neun Tagen das Essen, und jeden Abend steht es unberührt vor ihrer Tür. Dort ist niemand.',
      'In die Gemächer kommt nur die Dienerschaft. In der Dienerkammer nebenan liegt eine Livree in der Truhe. Sie müsste dir passen. Aber der Nordturm und alles, was dem Großkanzler gehört, bleibt auch für Diener verboten.',
    ],
    zeigt: ['livree', 'd1'],
  },
  { id: 'livree', x: -55.4, z: 32.4, truhe: true, blick: N, aktion: 'Livree eines Kammerdieners anziehen', wer: 'Livree', text: ['Dunkelblaues Tuch, goldene Knöpfe. Über der Rüstung sitzt es eng. Im Westflügel wird sich niemand mehr nach Lorian umdrehen.'] },
  { id: 'koechin', x: -31, z: 25.4, person: 'wirtin', wach: true, blick: O, aktion: 'Mit der Köchin sprechen', wer: 'Köchin', laden: 'wirt', text: ['Zweihundert Gäste, und keiner sagt danke. Wenn du Hunger hast, leg eine Münze hin und steh nicht im Weg.'] },

  // ---------- Geheime Gespräche ----------
  {
    id: 'l_garten', x: -32, z: 61.4, radius: 3, aufgabe: 'belauschen', nach: 'kraehe',
    lausch: [
      ['Graf', 'Hinter der Hecke hört uns niemand. Also: Wie lange noch?'],
      ['Malrecs Bote', 'Bis die Tore offen sind. Dann gehört Euch das ganze Flusstal.'],
      ['Graf', 'Und die Prinzessin? Sie hat den Großkanzler vor allen Leuten einen Lügner genannt.'],
      ['Malrecs Bote', 'Die Prinzessin ist krank. So steht es in der Bekanntmachung.'],
      ['Graf', 'Und wo ist sie wirklich?'],
      ['Malrecs Bote', 'Das weiß nur, wer heute Nacht im Besprechungsraum am Westkorridor sitzt. Ihr gehört nicht dazu.'],
    ],
    zeigt: ['l_besprechung', 'gemaelde'],
  },
  { id: 'gemaelde', x: -25, z: -29.2, radius: 1.8, aktion: 'Das Gemälde untersuchen', wer: 'Gemälde', schalter: 'gemaelde', text: ['Ein Jagdbild in schwerem Rahmen. Am Rand ist das Gold abgegriffen. Dahinter zieht es kalt, und jemand spricht.'] },
  {
    id: 'l_besprechung', x: -25, z: -33, radius: 2.6, aufgabe: 'belauschen', nach: 'l_garten',
    lausch: [
      ['Hauptmann', 'Ysolde sitzt im Nordturm. Sie isst nicht, sie redet nicht, aber sie hat zweimal versucht, das Schloss zu öffnen.'],
      ['Malrecs Spion', 'Und der Schlüssel?'],
      ['Hauptmann', 'Liegt beim Großkanzler auf dem Schreibtisch, im Ostflügel.'],
      ['Malrecs Spion', 'Wenn der Mond untergeht, holt er sie in den Thronsaal. Entweder sie unterschreibt den Thronverzicht, oder sie folgt ihrem Vater.'],
      ['Hauptmann', 'Der König lebt noch.'],
      ['Malrecs Spion', 'Noch. In der Kapelle wartet einer mit der nächsten Flasche.'],
    ],
    zeigt: ['k_turm', 'l_kapelle', 'turmtuer'],
  },
  {
    id: 'l_kapelle', x: 43.4, z: -69, radius: 2.8, aufgabe: 'belauschen', nach: 'l_besprechung',
    lausch: [
      ['Hofkaplan', 'Drei Tropfen in den Abendwein, jeden Tag. Ich kann das nicht mehr.'],
      ['Malrecs Bote', 'Ihr könnt es seit dem Frühjahr. Ihr könnt es auch noch ein paar Tage.'],
      ['Hofkaplan', 'Er fragt nach seiner Tochter. Er weiß nicht einmal mehr, welches Jahr wir haben.'],
      ['Malrecs Bote', 'Dann merkt er auch nicht, wer in seinem Namen unterschreibt.'],
    ],
    zeigt: ['arzt'],
  },

  // ---------- Beweise ----------
  beweis('d1', -50, -57, 'Tagebuch lesen', 'Tagebuch der Prinzessin', ['„Vater hat heute drei Befehle unterschrieben, die er nicht gelesen hat. Grauwald hielt ihm die Hand.“', '„Ich habe es vor dem ganzen Rat gesagt. Niemand hat mich angesehen.“ Danach sind die Seiten leer.']),
  beweis('d2', 49, -33, 'Ratsprotokoll lesen', 'Ratsprotokoll', ['„Seine Majestät ist verhindert. Der Großkanzler spricht für die Krone.“ So beginnt jedes Protokoll seit dem Frühjahr.', 'Die Stimmen der Häuser sind schon eingetragen. Die Sitzung ist erst morgen.']),
  beweis('d3', 48.4, -58.4, 'Brief mit grünem Siegel lesen', 'Brief mit grünem Siegel', ['„Mein Lord. Die Rüstung, die Ihr mir geschickt habt, sitzt wie eine zweite Haut. Ich werde sie tragen, wenn der Thron leer ist.“', 'Grünes Wachs, darin der Daumen mit der Narbe. Isidor Grauwald hat unterschrieben.']),
  beweis('d4', -25, -43, 'Plan der Stadttore lesen', 'Plan der Stadttore', ['Valenfurt von oben. Jedes Tor hat eine Uhrzeit und einen Namen. Es sind die neuen Namen aus den Wachlisten.', 'Am Königstor steht: „Grauwald selbst.“']),

  // ---------- Türen und Schlüssel ----------
  { id: 'k_turm', x: 49.8, z: -58.4, hoch: 0.87, sammel: 'schluessel', aktion: 'Schlüssel zum Nordturm nehmen', zeigt: ['turmtuer'] },
  { id: 'turmtuer', x: -37.4, z: -73, radius: 2.2, aktion: 'Nordturm aufschließen', wer: 'Nordturm', schalter: 'turm', frei: ['k_turm'], gesperrt: 'Verschlossen. Der Schlüssel liegt im Arbeitszimmer des Großkanzlers.', zeigt: ['ysolde'] },
  { id: 'k_schatz', x: 48, z: 27, hoch: 0.87, sammel: 'schluessel', aktion: 'Schlüssel zur Schatzkammer nehmen', zeigt: ['schatztuer'] },
  { id: 'schatztuer', x: 35.2, z: -43, radius: 2, aktion: 'Schatzkammer aufschließen', wer: 'Schatzkammer', schalter: 'schatz', frei: ['k_schatz'], gesperrt: 'Verschlossen. Den Schlüssel verwahrt die Wachstube.' },
  { id: 'regal', x: -48, z: -14.8, radius: 1.8, aktion: 'Am roten Buch ziehen', wer: 'Bücherregal', schalter: 'regal', text: ['„Vom Bau geheimer Wege“, steht auf dem Rücken. Das Buch kippt nach vorn, und das ganze Regal gibt nach.'] },
  { id: 'koenigsbild', x: -50, z: -19, radius: 1.6, aktion: 'Riegel hinter dem Wandbild lösen', wer: 'Geheimgang', schalter: 'koenigsbild', text: ['Durch zwei Löcher in der Leinwand sieht Lorian das Gemach des Königs. Der Riegel ist gut geölt.'] },
  { id: 'throntuer', x: 0, z: -30.8, radius: 2.4, aktion: 'Das Tor zum Thronsaal öffnen', wer: 'Thronsaal', schalter: 'thronsaal', frei: ['ysolde', 'l_kapelle', 'q:testament:3', 'q:erbin:3', 'q:rat:3'], gesperrt: (erledigt) => (erledigt.has('ysolde') && erledigt.has('l_kapelle') ? 'Noch nicht. Erst müssen das Testament, die junge Erbin und die Beweise gegen den Rat gesichert sein.' : erledigt.has('ysolde') ? 'Noch nicht. Erst in der Kapelle lauschen, wer den König vergiftet.' : 'Verriegelt. Nur jemand aus dem Königshaus kennt den Mechanismus.'), zeigt: ['konfrontation'], text: ['Lorian drückt die drei Kronen im Türblatt, so wie Ysolde es ihm gezeigt hat. Tief im Holz fällt ein Riegel.'] },

  // ---------- Die Verbündete ----------
  {
    id: 'ysolde', x: -52, z: -76, person: 'prinzessin', wach: true, geht: true, blick: -O, aufgabe: 'verbuendeter', nach: 'turmtuer', ruhig: true, aktion: 'Prinzessin Ysolde befreien', wer: 'Prinzessin Ysolde',
    text: [
      'Noch ein Wächter? Nein. Du trägst Staub von draußen an den Stiefeln. Wer schickt dich?',
      'Edric lebt? Dann ist noch nicht alles verloren. Mein Vater wird vergiftet, und Grauwald regiert mit seiner Hand. Heute Nacht soll ich auf den Thron verzichten.',
      'Er wartet im Thronsaal auf mich. Das Tor öffnet sich nur, wenn man die drei Kronen im Holz zugleich drückt. Hinter dem Thron liegt außerdem der Fluchtweg der Könige.',
      'Ich stehe in deiner Schuld, und ich will kämpfen. Was soll ich tun?',
    ],
    wahl: [
      { text: 'Sag der Leibwache die Wahrheit. Sie soll sich zurückziehen.', wert: 'leibwache', entfernt: ['lb1', 'lb2', 'lb3', 'lb4', 'fl1', 'fl2'], antwort: ['Sie haben mir als Kind das Reiten beigebracht. Mir werden sie zuhören. Geh, die Vorhalle wird leer sein, wenn du kommst.'] },
      { text: 'Bring dich in Sicherheit. Ich mache das allein.', wert: 'sicherheit', gibt: { ausruestung: 'koenigsbogen', pfeile: 15 }, antwort: ['Dann geh nicht mit leeren Händen. Das ist der Bogen meines Vaters. Sie haben ihn hier oben bei den alten Sachen vergessen, genau wie mich.'] },
    ],
    zeigt: ['throntuer'],
  },

  // ---------- Der Verräter ----------
  {
    id: 'konfrontation', x: 0, z: -56.4, steht: [0, -58], person: 'verraeter', wach: true, geht: true, blick: N, radius: 4, nach: 'throntuer', aktion: 'Den Großkanzler stellen', wer: 'Isidor Grauwald',
    text: [
      'Ich hatte eine Prinzessin erwartet und bekomme einen Bogenschützen. Der Mann aus dem Schattenhain, nehme ich an. Du hast mich viel Schlaf gekostet.',
      'Sieh dich um. Dreißig Jahre stand ich neben diesem Stuhl und habe zugesehen, wie ein müder König ein müdes Land verwaltet. Malrec verwaltet nicht. Malrec herrscht.',
      'Und wenn er kommt, sitzt hier jemand, der ihm die Tür aufhält. Also, Schütze: Was hast du mir zu sagen?',
    ],
    wahl: [
      { text: 'Ergib dich. Es ist vorbei.', wert: 'ergeben', antwort: ['Vorbei? Diese Rüstung hat Malrec selbst schmieden lassen. Komm her und sieh nach, was vorbei ist.'] },
      { text: '(Die Beweise auf den Boden werfen)', wert: 'beweise', braucht: 'beweise', entfernt: ['ve1', 've2'], antwort: ['Woher hast du … Wachen! Wachen, zu mir!', '(Seine beiden Männer am Thron sehen auf die Briefe, dann auf ihn. Leise schließt sich hinter ihnen eine Tür.)', 'Feiglinge. Dann eben allein.'] },
      { text: '(Schweigen und den ersten Hieb setzen)', wert: 'schweigen', trifft: ['gk', 0.8], antwort: ['Kein Wort? Wie unhöf–'] },
    ],
  },
  {
    id: 'verhoer', x: 0, z: -58, bei: 'gk', nach: 'gk', radius: 2.8, aufgabe: 'gestaendnis', aktion: 'Grauwald zum Reden bringen', wer: 'Isidor Grauwald', schalter: 'koenigsgang',
    text: [
      'Genug … genug. Die Rüstung sollte mich schützen. Er hat es geschworen.',
      'Du willst Malrec? Du wirst dort sterben, also kann ich es dir auch sagen. Seine Festung heißt Nachtfels.',
      'Weit im Norden, jenseits des Frostpasses, wo keine Karte mehr hinreicht. Folge dem gefrorenen Fluss bis zu den drei schwarzen Zinnen. Dort sammelt er sein Heer.',
      'Was geschieht jetzt mit mir?',
    ],
    wahl: [
      { text: 'Du wirst vor dem Reich für alles geradestehen.', wert: 'gnade', antwort: ['Ein Prozess … Du bist ein seltsamer Mann, Lorian.', '(Seine Hand schließt sich um ein Glockenseil. Hoch über dem Palast beginnt es zu läuten.)', 'Nur musst du dafür erst einmal lebend hier herauskommen.'] },
      { text: 'Für die Menschen im Kerker. (Ihn richten)', wert: 'rache', faellt: 'gk', antwort: ['Dann bist du nicht besser als …', '(Im Fallen reißt er an einem Glockenseil. Hoch über dem Palast beginnt es zu läuten.)'] },
    ],
    zeigt: ['schluss'],
  },
  {
    id: 'schluss', x: 41, z: -57, y: TIEF, person: 'gefangener', wach: true, blick: 2.4, aufgabe: 'flucht', nach: 'verhoer', zuletzt: true, gesperrt: 'Mit Edric ins Boot steigen', aktion: 'Mit Edric ins Boot steigen', wer: 'Edric Hollen',
    text: (wahl) => [
      'Schnell, das Boot ist klar! Der Fluss trägt uns unter dem Wasserfall hinaus, bevor sie die Gruft absuchen.',
      'Nachtfels, sagst du. Hinter dem Frostpass. Ich habe Männer gekannt, die dorthin gegangen sind. Zurückgekommen ist keiner.',
      wahl.verhoer === 'gnade' ? 'Und Grauwald lebt? Gut. Ein Toter kann nicht aussagen. Ysolde wird ihn vor den Rat stellen, sobald der Palast wieder ihr gehört.' : 'Grauwald ist tot? Dann wird er niemanden mehr verraten. Aber es wird schwerer, dem Rat zu beweisen, was er war.',
      wahl.koenig ? 'Der König hat heute Abend zum ersten Mal wieder nach seinem Schwert gefragt. Das ist dein Werk, Lorian.' : 'Der König liegt noch immer im Fieber. Wir müssen schneller sein als das Gift.',
    ],
  },
  { id: 'ysolde2', x: 44.6, z: -53.6, y: TIEF, person: 'prinzessin', wach: true, blick: 1.2, aktion: 'Mit Ysolde sprechen', wer: 'Prinzessin Ysolde', nach: 'verhoer', gibt: { kraeuter: 2 }, text: (wahl) => [wahl.ysolde === 'leibwache' ? 'Die halbe Leibwache steht wieder zu meinem Vater. Die andere Hälfte sucht gerade nach dir. Steig ein.' : 'Der Bogen steht dir. Behalte ihn, bis das hier zu Ende ist.'] },

  // ---------- Der vergiftete König ----------
  {
    id: 'arzt', x: -44, z: 11.4, person: 'heilerin', wach: true, blick: 0.6, aktion: 'Mit der Hofärztin sprechen', wer: 'Hofärztin',
    text: ['Leise, das ist eine Bibliothek. Und seit dem Frühjahr mein Versteck. Man lässt mich nicht mehr zum König.', 'Schwarze Fingernägel, Zittern, verlorene Tage: Das ist Nachtschierling. Dagegen hilft nur Königskraut, und das wächst einzig in den Gärten hier. Drei Blüten. Bring sie mir, dann mische ich ein Gegengift.'],
    zeigt: ['lilie0', 'lilie1', 'lilie2'],
  },
  ...[[41, 50], [-23, 80], [27, 83]].map(([x, z], i) => ({ id: `lilie${i}`, x, z, sammel: 'lilie', aufgabe: 'heilung', nach: 'arzt', aktion: 'Königskraut pflücken' })),
  {
    id: 'arzt2', x: -44, z: 11.4, nach: 'arzt', braucht: ['heilung'], gesperrt: 'Der Hofärztin drei Blüten bringen', aktion: 'Königskraut übergeben', wer: 'Hofärztin',
    text: ['Drei Blüten, unversehrt. Einen Moment … So. Alles auf einmal, und er wird fluchen. Das ist ein gutes Zeichen.', 'Vor seiner Tür stehen Wachen. Aber alte Paläste haben alte Wege. Ein rotes Buch im Nordregal dieser Bibliothek hat noch nie jemand ausgeliehen.'],
    zeigt: ['regal', 'koenig'],
  },
  {
    id: 'koenig', x: -47.6, z: -35, person: 'koenig', blick: -O, aufgabe: 'koenig', nach: 'arzt2', aktion: 'Dem König das Gegengift geben', wer: 'König Aldric',
    text: ['Ysolde? Nein … Du bist nicht … Bei allen Höllen, was ist das für ein Gesöff!', 'Es ist … heller. Wie lange … Grauwald. Er hat mir die Feder geführt. Ich habe es gespürt und nichts tun können.', 'Nimm diesen Ring. Wer ihn trägt, handelt in meinem Namen. Und bring mir meine Tochter zurück.'],
    wahl: [
      { text: 'Sie wird zurückkommen. Ruht Euch aus, Majestät.', wert: 'ruht', gibt: { ausruestung: 'koenigsring' }, antwort: ['Ruhen. Ich habe ein halbes Jahr geruht. Geh. Ich tue so, als schliefe ich noch.'] },
      { text: 'Euer Reich braucht einen König, keinen Kranken.', wert: 'mahnt', gibt: { ausruestung: 'koenigsring' }, antwort: ['Seit Jahren hat niemand mehr so mit mir geredet. Gut. Dann soll jemand mein Schwert putzen.'] },
    ],
  },

  // ---------- Truhen und Vorräte ----------
  truhe('t1', 34.4, 32.6, N, { ausruestung: 'gardepanzer', pfeile: 10 }),
  truhe('t2', 25, -48.6, 0, { muenzen: 90 }),
  truhe('t3', 41, 82, 0, { muenzen: 30, kraeuter: 1 }),
  truhe('t4', -34.4, 32.6, N, { muenzen: 25, pfeile: 12 }, { y: TIEF }),
  truhe('t5', 0, -112.6, 0, { muenzen: 45, kraeuter: 2 }, { y: TIEF }),
  { id: 'werk1', x: 18, z: 31, werkbank: true },
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[-24, 116], [30, 121], [-16, 32.6]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[-70, 60], [22, 108], [72, 40]]),
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[-52, 88], [54, 92], [-72, 100]]),
  ...quests.PUNKTE,
]

const w = (id, art, weg, blick, mehr = {}) => ({ id, art, weg, blick, duldet: true, ...mehr })

export const SOLDATEN = [
  // Tor und Gärten
  w('to1', 'leibwache', [[-4.6, 99]], N),
  w('to2', 'leibwache', [[5.4, 99]], N),
  w('ga1', 'leibwache', [[-10, 40], [-10, 92]]),
  w('ga2', 'leibwache', [[10, 92], [10, 40]]),
  w('ga3', 'schwert', [[-57, 40], [-57, 92]]),
  w('ga4', 'schwert', [[57, 92], [57, 40]]),
  w('sp1', 'spion', [[-14, 66], [-52, 66]]),
  w('sp2', 'spion', [[14, 66], [52, 66]]),
  // Säle und Höfe
  w('ha1', 'leibwache', [[-4, 21.6]], N),
  w('ha2', 'leibwache', [[4, 21.6]], N),
  w('gl1', 'leibwache', [[2.6, 14], [2.6, -14]]),
  w('wh1', 'leibwache', [[-12, -14], [-12, 14]]),
  w('oh1', 'schwert', [[12, 12], [30, 12]]),
  w('oh2', 'leibwache', [[12, -14], [30, -14]]),
  w('ba1', 'leibwache', [[56, 0]], O),
  w('sp3', 'spion', [[38.4, -8], [38.4, 12]]),
  w('wk1', 'hauptmann', [[52, 31]], N),
  w('wk2', 'leibwache', [[25, 24]], -O),
  // Vorhalle: ziehen sich zurück, wenn Ysolde mit ihnen spricht.
  w('lb1', 'leibwache', [[-3.4, -30.4]], N),
  w('lb2', 'leibwache', [[3.4, -30.4]], N),
  w('lb3', 'leibwache', [[-12, -24]], -O),
  w('lb4', 'leibwache', [[12, -24]], O),
  // Westflügel
  w('we1', 'leibwache', [[-36, -26], [-36, -62]]),
  w('we2', 'schwert', [[-36, -67], [-36, -71]]),
  w('be1', 'spion', [[-22.4, -47]], O),
  { id: 'tu1', art: 'hauptmann', weg: [[-45, -72]], blick: -O },
  { id: 'tu2', art: 'soeldner', weg: [[-54, -69], [-44, -80]] },
  // Ostflügel
  w('os1', 'leibwache', [[36, -26], [36, -50]]),
  w('os2', 'schwert', [[36, -74], [36, -58]]),
  w('os3', 'leibwache', [[54, -41], [44, -41]]),
  w('os4', 'ritter', [[44, -49], [55, -49]]),
  // Thronsaal
  { id: 'gk', art: 'verraeter', weg: [[0, -58]], blick: N, erscheint: 'konfrontation', kniet: 'verhoer' },
  { id: 've1', art: 'schwert', weg: [[-13.5, -76]], blick: N, erscheint: 'gk:halb' },
  { id: 've2', art: 'ritter', weg: [[13.5, -76]], blick: N, erscheint: 'gk:halb' },
  { id: 'fl1', art: 'leibwache', weg: [[-3, -36]], blick: 0, erscheint: 'verhoer' },
  { id: 'fl2', art: 'leibwache', weg: [[3, -36]], blick: 0, erscheint: 'verhoer' },
  { id: 'fl3', art: 'bogen', weg: [[0, -35.4]], blick: 0, erscheint: 'verhoer' },
  // Unter dem Palast
  { id: 'ab1', art: 'bandit', weg: [[-62, 26], [-46, 26]], y: TIEF },
  { id: 'ab2', art: 'banditbogen', weg: [[-31, 30]], blick: O, y: TIEF },
  { id: 'gr1', art: 'soeldner', weg: [[-9, -103], [-9, -111]], y: TIEF },
  { id: 'gr2', art: 'ritter', weg: [[10, -107]], blick: O, y: TIEF },
  { id: 'gr3', art: 'bogen', weg: [[30, -107]], blick: O, y: TIEF },
  { id: 'gr4', art: 'spion', weg: [[36, -98], [36, -82]], y: TIEF },
]

const SAGT = {
  gast: ['Habt Ihr den König gesehen? Nein? Ich auch nicht. Niemand spricht darüber.', 'Der Großkanzler lächelt neuerdings. Das macht mir mehr Angst als sein Schweigen.', 'Der Wein ist ausgezeichnet. Trinkt ihn trotzdem nicht aus.', 'Nachts hört man Schritte hinter den Wänden der Bibliothek. Ratten, sagt man mir.'],
  dame: ['Die arme Prinzessin. Krank, heißt es. Dabei hat sie letzte Woche noch den ganzen Rat angeschrien.', 'Ein Jagdmeister! Endlich jemand, der nicht über Steuern redet.', 'Der Thronsaal ist seit Tagen verschlossen. Der Großkanzler lässt ihn neu schmücken, in Schwarz.', 'In den Gärten blüht das Königskraut. Weiß, mit einem Schimmer. Angeblich heilt es alles.'],
  diener: ['Bitte nicht im Weg stehen, Herr.', 'Wer in den Westflügel will, braucht eine Livree. Mich fragt da nie jemand.', 'Der Schlüssel zur Schatzkammer liegt in der Wachstube. Vergesst, dass ich das gesagt habe.'],
  rat: ['Der Rat stimmt morgen ab. Worüber, erfahren wir morgen.', 'Ich diene der Krone. Im Augenblick weiß ich nur nicht, wessen Kopf darunter steckt.'],
  bote: ['Kennen wir uns? Dann geht weiter.'],
}
const leute = (praefix, saetze, liste, mehr = {}) =>
  liste.map(([art, ...weg], i) => {
    const s = SAGT[saetze]
    const ab = i % s.length
    return { id: `${praefix}${i}`, art, weg, blick: i * 1.7, sagt: [...s.slice(ab), ...s.slice(0, ab)], tempo: 0.9 + (i % 4) * 0.1, ...mehr }
  })
const sprecher = (id, art, wer, x, z, blick) => ({ id, art, wer, weg: [[x, z]], blick, sagt: SAGT.bote })

export const BEWOHNER = [
  // Sprecher der belauschten Gespräche
  sprecher('s1', 'adliger', 'Graf', -33, 50.6, -O),
  sprecher('s2', 'bote', 'Fremder Bote', -31, 50.6, O),
  sprecher('s3', 'bote', 'Hauptmann', -27.4, -43, -O),
  sprecher('s4', 'schmuggler', 'Fremder', -22.6, -43, O),
  sprecher('s5', 'priester', 'Hofkaplan', 48, -76, -O),
  sprecher('s6', 'bote', 'Fremder Bote', 50, -76, O),
  ...leute('gg', 'gast', [['adliger', [-4.4, 88], [-4.4, 74]], ['adliger', [5, 58], [5, 42]], ['adliger', [20, 66]], ['buerger', [-22, 66]], ['adliger', [32, 48]], ['adliger', [-5.6, 110]]]),
  ...leute('gd', 'dame', [['dame', [-5.4, 58], [-5.4, 42]], ['dame', [21.4, 65]], ['dame', [33.4, 49]], ['dame', [-22, 64.6]], ['dame', [4.4, 90], [4.4, 74]], ['dame', [-32, 82]]]),
  ...leute('ha', 'gast', [['adliger', [-6, 28]], ['adliger', [5.6, 25], [-3, 31]], ['adliger', [-2.6, 10], [-2.6, -12]]]),
  ...leute('hd', 'dame', [['dame', [-6.8, 26.6]], ['dame', [3, -3], [3, 11]], ['dame', [-18, 11]]]),
  ...leute('ho', 'gast', [['adliger', [-17, 12]], ['buerger', [-28, -8], [-14, -8]], ['adliger', [-40, -9]], ['alter', [-40, 4]]]),
  ...leute('bg', 'gast', [['adliger', [44, 7.4]], ['adliger', [49.6, -7]], ['adliger', [54, 11], [40.4, 14]], ['buerger', [44, -12]]]),
  ...leute('bd', 'dame', [['dame', [45.4, 7.6]], ['dame', [50.8, -6.8]], ['dame', [40.4, -13], [54, -13]]]),
  ...leute('vr', 'rat', [['adliger', [-7, -26]], ['alter', [-6, -25]], ['adliger', [7, -26]]]),
  ...leute('di', 'diener', [['diener', [-25, 38], [-25, 40], [-13, 40]], ['magd', [-27, 22.4], [-21, 32]], ['diener', [-21, 16], [-21, 11.6]], ['diener', [38.4, 15.4], [54, 15.4]], ['magd', [-35, -24.6], [-35, -50]], ['diener', [-52, 27], [-42, 27]]], { wer: 'Diener' }),
]

export const TIERE = []
