// Kapitel 9: Texte, Orte, Aufgaben, Truppen und Kampfereignisse. Norden ist -z, Maße in Metern.
// Die Felder sind in kapitel1.js bis kapitel8.js erklärt. Zusätzlich hier:
// EREIGNISSE: siehe Spiel.#ereignisse. SOLDATEN.stuermt: verliert sein Ziel nie. PUNKTE.laut: so weit hört man es.
// VERBUENDETE: siehe spiel/verbuendete.js.

import { plane } from '../quests/plan.js'
import { QUESTS } from '../quests/kapitel9.js'

const quests = plane(QUESTS)
export { QUESTS }

const O = Math.PI / 2
const N = Math.PI

export const KAPITEL = {
  nummer: 9,
  titel: 'Der letzte Widerstand',
  einleitung:
    'Hinter dem Frostpass öffnet sich ein weites, bewaldetes Tal. Auf dem Berg in seiner Mitte steht Nachtfels, Lord Malrecs Festung. Ysolde hat zusammengerufen, wer ihr noch folgt, doch es sind zu wenige. Lorian muss Verbündete finden, das Heer bewaffnen und den Weg zum Tor freikämpfen.',
  ende: 'Das Heer des Widerstands hat das Tal genommen. Lorian steht vor den Toren von Malrecs Festung.',
  figurenSicht: 100,
  leute: 'Kämpferin des Widerstands',
}

export const START = { x: 0, z: 147, blick: 0 }

/** Mitte der Festung auf dem Berg. */
export const FESTUNG = { x: 0, z: -118, y: 26 }
/** Die Straße den Berg hinauf: x, z, Höhe. */
export const BERGSTRASSE = [[0, -28, 0.8], [-12, -44, 3.6], [-30, -55, 8.4], [-37, -69, 13], [-27, -80, 18.4], [-12, -79, 22.4], [0, -83, 25.6], [0, -92, 26]]

const ort = (id, name, x, z, r, mehr = {}) => ({ id, name, x, z, r, ...mehr })
export const ORTE = [
  ort('heerlager', 'Lager des Widerstands', 0, 114, 27, { y: 1.6, gross: true }),
  ort('uebung', 'Bogenschießplatz', 45, 114, 14, { y: 1.8 }),
  ort('birkenried', 'Birkenried', -98, 52, 23, { y: 2.4 }),
  ort('unterau', 'Unterau', 98, 86, 17, { y: 2.6 }),
  ort('jagdhuette', 'Jagdhütte im Eschenwald', 112, 20, 11, { y: 4 }),
  ort('koehler', 'Köhlerhütte', 62, 48, 9, { y: 1.4 }),
  ort('ulmenhof', 'Ulmenhof', -96, -30, 17, { y: 3 }),
  ort('haselhof', 'Haselhof', -72, 106, 15, { y: 2 }),
  ort('schlachtfeld', 'Das weite Feld', 0, 14, 24, { y: 0.5 }),
  ort('wagen', 'Eisentransport', 58, -4, 9, { geheim: true, y: 1.2 }),
  ort('versorgung', 'Malrecs Versorgungslager', 96, -50, 19, { y: 2.8 }),
  ort('schanze', 'Die Schanze', 0, -32, 9, { flach: false }),
  ort('nachtfels', 'Nachtfels', 0, -84, 8, { flach: false }),
  ort('huegelgrab', 'Hügelgrab des ersten Königs', -108, -84, 12, { y: 5, geheim: true }),
  ort('grenzwacht', 'Alte Grenzwacht', 122, -18, 8, { y: 6, geheim: true }),
  ...quests.ORTE,
]

export const WEGE = [
  [[0, 158], [0, 112], [2, 60], [0, 20], [0, -28]],
  BERGSTRASSE.map(([x, z]) => [x, z]),
  [[1, 64], [-40, 60], [-76, 54], [-98, 52]],
  [[-4, 108], [-34, 108], [-70, 104]],
  [[1, 70], [34, 60], [62, 51], [84, 72], [98, 84]],
  [[64, 50], [88, 32], [108, 22]],
  [[2, 20], [34, 6], [58, -7], [74, -30], [84, -41]],
  [[-98, 50], [-104, 10], [-96, -22]],
  [[-98, -36], [-110, -58], [-107, -76]],
  [[112, 16], [120, 0], [122, -12]],
]

export const HAEUSER = [
  // Birkenried
  { x: -110, z: 62, d: 2.4, b: 9, t: 7, og: 2.2, first: 3.8, fachwerk: true },
  { x: -94, z: 67, d: 3.0, b: 9, t: 7, first: 4 },
  { x: -112, z: 45, d: 1.4, b: 9, t: 7, first: 4, vordach: true },
  { x: -101, z: 36, d: 0.2, b: 9.5, t: 7, og: 2.2, first: 4, fachwerk: true },
  { x: -86, z: 40, d: -0.5, b: 8, t: 6.4, first: 3.8 },
  // Unterau
  { x: 109, z: 92, d: -1.7, b: 9, t: 7, og: 2.2, first: 4, fachwerk: true },
  { x: 97, z: 98, d: 3.1, b: 9, t: 7, first: 4, vordach: true },
  { x: 86, z: 91, d: 1.7, b: 8, t: 6.4, first: 3.8 },
  { x: 107, z: 77, d: -0.7, b: 8, t: 6.4, first: 3.8 },
]
/** Kornfelder: x, z, Breite, Tiefe, Drehung. */
export const FELDER = [[-46, 36, 26, 17, 0.1], [45, 32, 24, 14, -0.12], [-72, 26, 18, 14, 0.3], [76, 14, 18, 13, 0.2], [-52, 82, 16, 11, 0.1], [-46, 4, 22, 13, -0.1]]

export const ZIELSCHEIBEN = [{ x: 50, z: 106, y: 1.35 }, { x: 52, z: 111, y: 1.35 }, { x: 55, z: 116, y: 1.5 }, { x: 53, z: 121, y: 1.35 }, { x: 57, z: 109, y: 2.3 }]
export const KATAPULTE = [{ x: -28, z: -37 }, { x: 17, z: -37 }, { x: 40, z: -35 }]
export const VORRAETE = [
  { name: 'korn', x: 100, z: -59 },
  { name: 'pech', x: 88, z: -55 },
  { name: 'waffen', x: 101, z: -42 },
  { name: 'futter', x: 92, z: -62.5 },
]

const WELLE1 = ['w1a', 'w1b', 'w1c', 'w1d', 'w1e', 'w1f', 'w1g']
const WELLE2 = ['w2a', 'w2b', 'w2c', 'w2d', 'w2e', 'w2s1', 'w2s2', 'serik_feld', 'w2f', 'w2g', 'w2h']
const SCHANZE = ['sc1', 'sc2', 'sc3', 'sc4', 'sc5', 'sc6']

export const AUFGABEN = [
  { id: 'verbuendete', text: 'Gewinne Verbündete für den Angriff', ziel: 3, nach: 'ysolde' },
  { id: 'material', text: 'Beschaffe Eisen, Eschenholz und Pech', ziel: 3, nach: 'schmied' },
  { id: 'ruesten', text: 'Lass Waffen und Pfeile fertigen', ziel: 1, nach: 'schmied' },
  { id: 'lager', text: 'Zerstöre Malrecs Versorgungslager', ziel: 4, nach: 'ysolde' },
  { id: 'plan', text: 'Lege mit Ysolde den Schlachtplan fest', ziel: 1, nach: 'ysolde' },
  { id: 'feldschlacht', text: 'Nimm das Feld und die Schanze', ziel: 3, zaehlt: 'besiegt', ids: ['welle1', 'welle2', 'welle3'], nach: 'schlacht' },
  { id: 'general', text: 'Besiege General Sturm', ziel: 1, zaehlt: 'besiegt', ids: ['duell'], nach: 'welle3' },
  { id: 'angriff', text: 'Führe den Angriff bis vor das Tor', ziel: 2, nach: 'duell' },
  // Nebenmissionen
  { id: 'umland', text: 'Hilf bei Kämpfen im Umland', ziel: 5, zaehlt: 'besiegt', ids: ['e_dorf', 'e_jagd', 'e_wagen', 'e_hof', 'e_streife'], freiwillig: true, belohnung: { muenzen: 60 } },
  { id: 'katapulte', text: 'Sabotiere die Katapulte hinter der Schanze', ziel: 3, nach: 'edric', freiwillig: true },
  { id: 'legenden', text: 'Finde legendäre Waffen und Rüstungen', ziel: 3, nach: 'kraehe', freiwillig: true },
  { id: 'truhen', text: 'Finde die Truhen im Tal', ziel: 5, freiwillig: true },
]

const truhe = (id, x, z, blick, gibt, mehr) => ({ id, x, z, aufgabe: 'truhen', truhe: true, blick, aktion: 'Truhe öffnen', gibt, ...mehr })
const legende = (id, x, z, blick, stueck, wer, text, mehr) => ({ id, x, z, aufgabe: 'legenden', truhe: true, blick, aktion: 'Truhe öffnen', gibt: { ausruestung: stueck }, wer, text, ...mehr })
const fundort = (art, aktion, gibt, orte) => orte.map(([x, z], i) => ({ id: `${art}${i}`, x, z, aktion, sammel: art, gibt }))
/** Nur ein Zeichen auf Kompass und Karte. */
const zeichen = (id, x, z, bis, mehr) => ({ id, x, z, bis, ...mehr })
const OHNE_PECH = 'Dafür brauchst du Pech. Der Köhler am Feldrand hat welches.'
const brand = (id, i, aktion) => ({ id, x: VORRAETE[i].x, z: VORRAETE[i].z, radius: 3.4, aufgabe: 'lager', aktion, schalter: VORRAETE[i].name, frei: ['m_pech'], gesperrt: OHNE_PECH, laut: 34 })

export const PUNKTE = [
  // ---------- Lager des Widerstands ----------
  {
    id: 'ysolde', x: -6.4, z: 114, person: 'prinzessin', wach: true, blick: -O, markiert: true, aktion: 'Mit Ysolde sprechen', wer: 'Prinzessin Ysolde',
    text: (wahl) => [
      'Da oben sitzt er. Drei schwarze Türme, ein Tor, eine einzige Straße. Und davor sein halbes Heer.',
      wahl.verhoer === 'gnade'
        ? 'Grauwald hat vor dem Rat ausgesagt. Zwei Häuser haben uns danach Männer geschickt. Es reicht trotzdem nicht.'
        : 'Grauwald hat sein Geheimnis verraten und den Rest mitgenommen. Der Rat zögert. Wir sind auf uns gestellt.',
      wahl.koenig ? 'Mein Vater sitzt wieder im Sattel, keine zehn Minuten am Stück. Aber die Männer haben ihn gesehen.' : 'Mein Vater ist zu schwach, um herzukommen. Die Männer fragen nach ihm. Ich habe keine gute Antwort.',
      'Ich brauche Kämpfer. In Birkenried im Westen halten Bauern ihr Dorf allein. Im Osten jagen die Leute der Falkenrieder. In Unterau sitzen Bergleute aus Eisenklamm. Und auf dem Ulmenhof verstecken sich Männer, die Malrec weggelaufen sind.',
      'Drei von ihnen müssen wir gewinnen. Und solange sein Versorgungslager im Nordosten steht, hält er länger durch als wir. Brenn es nieder.',
    ],
    zeigt: ['schmied', 'edric', 'kraehe', 'z_dorf', 'z_jagd', 'r_berg', 'r_deserteure', 'z_lager'],
  },
  {
    id: 'edric', x: -8.4, z: 109.6, person: 'gefangener', wach: true, blick: -0.6, aktion: 'Mit Edric sprechen', wer: 'Edric Hollen',
    text: [
      'Siehst du die Schanze am Fuß des Berges? Erdwall, Pfähle, und dahinter drei Katapulte. Die decken das ganze Feld ab.',
      'Jedes Katapult, das vor der Schlacht brennt, wirft uns später keine Felsen auf den Kopf. Auch nicht auf der Bergstraße.',
      'Aber schleich dich an. Wenn die Schanze Alarm schlägt, hast du sechs Mann auf dem Hals und wir sind noch nicht so weit.',
    ],
    zeigt: ['kat0', 'kat1', 'kat2'],
  },
  {
    id: 'kraehe', x: -9.8, z: 119.4, person: 'kraehe', wach: true, blick: -1, aktion: 'Mit der Krähe sprechen', wer: 'Die Krähe',
    text: [
      'Ich habe die Nacht über alten Karten gesessen. Dieses Tal gehörte einmal dem ersten König von Avaron. Er liegt hier begraben, im Nordwesten, mitsamt seinem Bogen.',
      'Die Grenzwächter trugen Panzer aus Drachenschuppen, sagt die Chronik. Ihr letzter Turm steht im Osten, tief im Wald.',
      'Und die Wolfsklinge hat Malrec dem Hüter der Schatzkammer selbst abgenommen. Wetten, dass sie im Versorgungslager im Zelt des Kommandanten liegt?',
    ],
    zeigt: ['l_bogen', 'l_panzer', 'l_klinge'],
  },
  {
    id: 'schmied', x: 13.2, z: 115, steht: [16.6, 115.2], person: 'brennar', wach: true, tut: 'haemmern', blick: 0.35, aktion: 'Mit Brennar sprechen', wer: 'Brennar',
    text: [
      'Du! Seit du bei uns am Fluss warst, hat bei mir keiner mehr ein Banner aufgehängt. Also bin ich mitgekommen.',
      'Ich habe der Garde des alten Königs die Klingen geschmiedet. Dann kam Malrec und wollte Fesseln. Er hat sie bekommen, ich hatte eine Tochter. Diesmal bekommt er Pfeile.',
      'Ich habe Hände, ein Feuer und vierhundert Leute mit stumpfen Klingen. Was ich nicht habe: Eisen, Eschenholz und Pech.',
      'Malrecs Eisen rollt auf der Straße im Osten. Eschenholz liegt geschnitten auf dem Haselhof im Westen, da haben sich allerdings Plünderer eingenistet. Und Pech kocht der Köhler am Feldrand.',
      'Bring mir alles drei, dann hat morgen jeder im Lager Pfeile, die durch Platte gehen.',
    ],
    zeigt: ['z_wagen', 'z_hof', 'm_pech'],
  },
  {
    id: 'ruesten', x: 13.2, z: 115, nach: 'schmied', aufgabe: 'ruesten', braucht: ['material'], gesperrt: 'Brennar das Material bringen', aktion: 'Brennar das Material bringen', wer: 'Brennar', laden: 'heerlager',
    text: ['Eisen, Esche, Pech. Alles da. Leute, an die Arbeit!', 'Die ersten Spitzen sind für dich. Malrecs eigenes Eisen. Er bekommt es zurück, Stück für Stück.'],
    gibt: { ausruestung: 'heerespfeile', pfeile: 30 },
  },
  { id: 'koch', x: 9.5, z: 122.6, person: 'wirt', wach: true, blick: 0.6, aktion: 'Mit dem Lagerkoch sprechen', wer: 'Lagerkoch', laden: 'wirt', text: ['Eintopf. Frag nicht, was drin ist. Es ist heiß, und es ist für alle da.'] },
  { id: 'werk1', x: -13, z: 104, werkbank: true },

  // Elara hat das Lazarett übernommen. Hier erzählt sie, wer sie war.
  {
    id: 'elara', x: 27, z: 118.5, person: 'elara', wach: true, blick: -0.6, aktion: 'Mit Elara sprechen', wer: 'Elara', heilt: 'Von Elara versorgen lassen',
    text: [
      'Natürlich bin ich hier. Wo Krieg ist, braucht man jemanden, der hinterher näht.',
      'Du willst wissen, wer ich bin. Ich war Hofheilerin bei König Osric, damals, als die Krone noch nicht wie Malrec aussah.',
      'Ein Jagdunfall, sagt der Hof über Osrics älteren Sohn. Ich habe die Wunde gesehen. Das war ein Armbrustbolzen, kein Eberzahn. Malrec ritt an jenem Tag mit.',
      'Und seine Frau starb im Kindbett, sagt der Hof. Sie lebte noch, als man mich hinausschickte. Das Kind auch. Das weißt du inzwischen.',
      'Ich konnte nichts beweisen. Dein Vater hat mich in der Nacht aus der Stadt gebracht. Darum sitze ich an Feuern im Wald und warte auf Leute wie dich. Jetzt halt still.',
    ],
    gibt: { traenke: 2 },
  },
  // Serik unter der weißen Flagge: Seine Söldner stehen in Malrecs zweiter Reihe.
  {
    id: 'serik', x: 40, z: 40, person: 'serik', wach: true, blick: -2.4, aktion: 'Mit Serik unter der weißen Flagge sprechen', wer: 'Serik',
    text: [
      'Weiße Flagge, Bogenschütze. Ich halte mich daran, wenn du es auch tust.',
      'Morgen stehen meine Leute in Sturms zweiter Reihe. Gegen deine Bauern. Das wird hässlich.',
      'Malrec zahlt. Aber ich habe gesehen, womit: Korn aus Birkenried, Silber aus den Kirchen. Das stört mich mehr, als es einen Söldner stören sollte.',
      'Also. Mach mir ein Angebot.',
    ],
    wahl: [
      { text: '(150 Münzen) Ich zahle euch fürs Wegbleiben.', wert: 'bezahlt', kostet: 150, entfernt: ['serik_feld', 'w2d', 'w2e', 'w2s1', 'w2s2'], antwort: ['Gold ist Gold. Deins ist wenigstens nicht gestohlen.', 'Die Rote Schar zieht ab. Viel Glück, Bogenschütze. Du wirst es brauchen.'] },
      { text: 'Ihr habt Regeln. Malrec sperrt Kinder in Käfige.', wert: 'ehre', entfernt: ['w2d', 'w2e', 'w2s1', 'w2s2'], antwort: ['…', 'Ich weiß. Ich habe es die ganze Zeit gewusst. Meine Leute gehen.', 'Ich bleibe. Ich habe Malrec mein Wort gegeben, und mein Wort ist das Einzige, was ich nie verkauft habe. Wir sehen uns im Feld.'] },
      { text: 'Dann sehen wir uns im Feld.', wert: 'kampf', antwort: ['So sei es. Ich werde dich nicht schonen.', 'Und du mich bitte auch nicht. Das wäre beleidigend.'] },
    ],
  },

  // ---------- Verbündete ----------
  zeichen('z_dorf', -98, 52, ['birkenried']),
  {
    id: 'r_dorf', x: -97, z: 55, person: 'muellerin', wach: true, blick: -0.4, aufgabe: 'verbuendete', nach: 'e_dorf', ruhig: true, aktion: 'Mit der Dorfschulzin sprechen', wer: 'Schulzin Marte',
    text: [
      'Das war der dritte Überfall in diesem Monat. Der erste, nach dem noch alle Häuser stehen.',
      'Wir sind Bauern. Wir wollten nie Krieg. Aber der Krieg wohnt seit dem Frühjahr dort oben auf dem Berg und schickt uns die Rechnung.',
      'Sag deiner Prinzessin, Birkenried kommt. Mit Mistgabeln, wenn es sein muss.',
    ],
  },
  zeichen('z_jagd', 112, 20, ['jagdhuette']),
  {
    id: 'r_jaeger', x: 108.6, z: 24.4, person: 'knecht', wach: true, blick: 0.7, aufgabe: 'verbuendete', nach: 'e_jagd', ruhig: true, aktion: 'Mit dem Jagdmeister sprechen', wer: 'Jagdmeister Falkenried',
    text: (wahl) => [
      'Guter Schuss. Malrecs Spürtrupp sucht uns seit einer Woche, und heute hätten sie uns gehabt.',
      wahl.haushofmeister === 'falkenried'
        ? 'Moment. Du bist der Kerl, der in meinem Namen auf dem Fest des Großkanzlers war! Man hat mir erzählt, ich hätte mich hervorragend benommen.'
        : 'Ich bin der Jagdmeister des Hauses Falkenried. Zum Fest des Großkanzlers war ich eingeladen. Ich habe es verschlafen. Das war wohl mein Glück.',
      'Meine Leute treffen auf hundert Schritt ein Eichhörnchen. Ein Topfhelm ist größer. Wir sind dabei.',
    ],
  },
  {
    id: 'r_berg', x: 98, z: 88, person: 'schmuggler', wach: true, blick: N, aufgabe: 'verbuendete', aktion: 'Mit dem Vormann der Bergleute sprechen', wer: 'Vormann der Bergleute',
    text: [
      'Schau an. Der Mann, der uns in Eisenklamm die Ketten aufgeschlossen hat.',
      'Wir haben genug von Festungen, das sage ich dir offen. In einer haben wir gesessen, und jetzt sollen wir gegen die nächste rennen?',
      'Meine Leute haben Familien in Unterau gefunden. Gib mir einen Grund.',
    ],
    wahl: [
      { text: 'In Nachtfels sitzen die, die euch angekettet haben.', wert: 'rache', antwort: ['… Harnulfs Befehle kamen von dort oben. Das stimmt.', 'Gut. Wer Stollen graben kann, der kann auch ein Tor untergraben. Wir holen die Hacken.'] },
      { text: '(30 Münzen für die Familien geben)', wert: 'muenzen', kostet: 30, antwort: ['Das ist mehr, als wir in einem Jahr Eisenklamm gesehen haben. Damit kommen sie über den Winter.', 'Dann haben wir den Rücken frei. Wir holen die Hacken.'] },
      { text: 'Bleibt hier. Ihr habt genug getan.', wert: 'geschont', gibt: { kraeuter: 2 }, antwort: ['Das hat uns noch keiner gesagt.', '(Er sieht zu den anderen. Einer nach dem anderen steht auf.)', 'Genau deshalb kommen wir mit.'] },
    ],
  },
  {
    id: 'r_deserteure', x: -95, z: -25, person: 'darian', wach: true, blick: 0.4, aufgabe: 'verbuendete', aktion: 'Mit Darian sprechen', wer: 'Darian',
    text: [
      'Keinen Schritt weiter. Nein … kein Rot. Lorian. Ich habe gehofft, dass du kommst, und Angst davor gehabt.',
      'Wir waren sechzig, als man uns zum Dienst gepresst hat. In Schattenhain sollten wir Häuser anzünden, in denen noch Leute waren. Da sind wir gegangen.',
      'Wir kämpfen gegen ihn, wenn uns einer lässt. Aber eure Leute sehen nur die Röcke, die wir anhatten.',
    ],
    wahl: [
      { text: 'Schwört der Krone, und niemand fragt nach dem Rock.', wert: 'schwur', antwort: ['Ein Schwur. Den letzten haben wir unter der Peitsche geleistet.', 'Den hier leisten wir freiwillig. Beim Haus Avaron.'] },
      { text: 'Wer gegen Malrec steht, ist willkommen.', wert: 'offen', gibt: { pfeile: 12 }, antwort: ['Einfach so? … Dann nimm wenigstens die Pfeile. Wir haben beim Abschied das Magazin geleert.', 'Wir kommen. Und wir gehen vorn.'] },
      { text: 'Ich war in Schattenhain. (Schweigen)', wert: 'schattenhain', antwort: ['Dann weißt du, was wir getan haben.', 'Ich bitte dich nicht um Verzeihung. Ich bitte dich um einen Platz in der ersten Reihe.', '(Lorian nickt. Mehr nicht.)'] },
    ],
  },

  // ---------- Material ----------
  zeichen('z_wagen', 58, -4, ['wagen']),
  { id: 'm_eisen', x: 60.6, z: -1.6, radius: 2.6, aufgabe: 'material', nach: 'e_wagen', ruhig: true, aktion: 'Eisenbarren abladen', wer: 'Eisentransport', text: ['Zwanzig Barren unter einer Plane, jeder mit Malrecs Stempel. Der Rest des Widerstands kann sie mit einem Karren holen. Lorian bindet ein weißes Tuch an die Deichsel.'] },
  zeichen('z_hof', -72, 106, ['haselhof']),
  { id: 'm_holz', x: -78.6, z: 104, radius: 2.6, aufgabe: 'material', nach: 'e_hof', ruhig: true, aktion: 'Eschenholz begutachten', wer: 'Holzstapel', text: ['Gerade gewachsen, trocken, ohne Äste. Daraus werden tausend Pfeilschäfte. Der Bauer hat jedes Bündel sauber beschriftet. Er kommt wohl nicht mehr zurück.'], gibt: { holz: 3 } },
  {
    id: 'm_pech', x: 59.6, z: 50.4, person: 'alter', wach: true, blick: 0.5, aufgabe: 'material', aktion: 'Mit dem Köhler sprechen', wer: 'Köhler',
    text: [
      'Pech? Hab ich. Malrecs Leute holen sonst jede Woche drei Fässer. Diese Woche hab ich ihnen gesagt, der Meiler sei ausgegangen.',
      'Zwei Fässer schick ich eurem Schmied. Und hier, ein Topf für unterwegs. Brennt wie die Hölle, selbst auf nassem Holz.',
      'Ihr Lager ist im Nordosten, hinter der Straße. Von der Waldseite steht ein Pfahl schief. Mehr sag ich nicht.',
    ],
    zeigt: ['v_korn', 'v_pech', 'v_waffen', 'v_futter'],
  },

  // ---------- Versorgungslager ----------
  zeichen('z_lager', 90, -46, ['versorgung']),
  brand('v_korn', 0, 'Kornsäcke anzünden'),
  brand('v_pech', 1, 'Pechfässer anzünden'),
  brand('v_waffen', 2, 'Waffenwagen anzünden'),
  brand('v_futter', 3, 'Futterschuppen anzünden'),
  ...KATAPULTE.map(({ x, z }, i) => ({ id: `kat${i}`, x, z, radius: 4.4, aufgabe: 'katapulte', nach: 'edric', aktion: 'Katapult anzünden', schalter: `kat${i}`, frei: ['m_pech'], gesperrt: OHNE_PECH, laut: 22 })),

  // ---------- Die Schlacht ----------
  {
    id: 'schlacht', x: -6.4, z: 114, nach: 'ysolde', aufgabe: 'plan', braucht: ['verbuendete', 'ruesten', 'lager', 'haupt:verbannte', 'haupt:hoffnung', 'haupt:schwur'], gesperrt: 'Ysolde melden, dass alles bereit ist', aktion: 'Den Angriff besprechen', wer: 'Prinzessin Ysolde', schalter: 'schlacht',
    text: [
      'Sie sind alle gekommen. Hast du sie gesehen? Bauern neben Jägern, Bergleute neben Männern, die gestern noch Rot getragen haben.',
      'Und im Nordosten steht der Rauch so hoch, dass Malrec ihn vom Turm aus riechen kann. Er hat General Sturm auf die Schanze geschickt. Er hat Angst.',
      'Wir greifen über das weite Feld an. Du führst die Spitze. Eines müssen wir noch entscheiden.',
    ],
    wahl: [
      { text: 'Die Jäger umgehen sie durch den Wald.', wert: 'flanke', entfernt: ['w2f', 'w2g', 'w2h'], antwort: ['Dann trifft ihre zweite Welle auf Pfeile von der Seite. Gut. Ich gebe das Zeichen.', 'Lorian? Bleib nicht zu weit vorn. Ich brauche dich am Tor.'] },
      { text: 'Erst alle Triböcke auf ihre Schützen.', wert: 'tribock', entfernt: ['w1e', 'w1f', 'w1g'], antwort: ['Das kostet uns jeden Stein, den wir haben. Aber ohne Schützen auf dem Feld kommen wir weit.', 'Lorian? Bleib nicht zu weit vorn. Ich brauche dich am Tor.'] },
      { text: 'Die Reiter zuerst, gegen den General selbst.', wert: 'reiter', trifft: ['general', 0.75], antwort: ['Sturm auf Sturm. Er wird sie zurückschlagen, aber er wird es spüren.', 'Lorian? Bleib nicht zu weit vorn. Ich brauche dich am Tor.'] },
    ],
    zeigt: ['z_feld', 'pk1', 'pk2'],
  },
  zeichen('z_feld', 0, 14, [], { nach: 'schlacht' }),
  {
    id: 'horn', x: 0, z: -31, radius: 3.4, aufgabe: 'angriff', nach: 'duell', aktion: 'Das Horn zum Angriff blasen', wer: 'Das Horn des Generals', schalter: 'sturm', laut: 1,
    text: ['Sturms Kriegshorn liegt im Gras, schwarzes Holz mit Silberringen. Seit Jahren hat dieses Tal nur einen Ton daraus gehört: Rückzug, ihr seid verloren.', 'Lorian setzt es an und bläst zum Angriff. Hinter ihm antworten vierhundert Stimmen.'],
    zeigt: ['tor'],
  },
  {
    id: 'tor', x: 0, z: -80, radius: 3.6, aufgabe: 'angriff', nach: 'horn', zuletzt: true, ruhig: true, gesperrt: 'Vor das Tor von Nachtfels treten', aktion: 'Vor das Tor von Nachtfels treten', wer: 'Nachtfels',
    text: (wahl) => [
      'Eichenbalken, dick wie ein Mann. Eisen darüber, und in der Mitte Malrecs Zeichen. Unten im Tal rückt das Heer nach, Reihe um Reihe.',
      'Hoch über dem Tor tritt jemand an die Brüstung. Er trägt keinen Helm. Er ruft nicht einmal laut. „Der Bogenschütze aus Schattenhain. Ich habe mich gefragt, wann du kommst.“',
      wahl.r_deserteure ? '„Du bringst Bauern mit. Und meine eigenen Feiglinge.“ Er lächelt. „Komm herein, wenn du kannst.“' : '„Du bringst Bauern mit.“ Er lächelt. „Komm herein, wenn du kannst.“',
      'Lorian legt einen Pfeil auf die Sehne.',
    ],
  },

  // ---------- Legenden, Truhen, Vorräte ----------
  legende('l_bogen', -108.4, -87, 0, 'morgenrot', 'Das Grab des ersten Königs', ['Unter dem Staub von fünfhundert Jahren liegt ein Bogen, und die Sehne ist noch gespannt. Das Holz glüht rötlich, sobald Licht darauf fällt.', '„Für den, der ihn braucht, und nicht für den, der ihn will“, steht im Stein.']),
  legende('l_panzer', 122, -17.6, N, 'drachenschuppe', 'Truhe der Grenzwächter', ['Schuppe an Schuppe, dunkel wie nasser Schiefer und leichter als Leder. Drinnen hat jemand sieben Namen eingeritzt. Der letzte ist nicht zu Ende geschrieben.'], { y: 13 }),
  legende('l_klinge', 106.4, -50, -O, 'wolfsklinge', 'Beute des Kommandanten', ['In Samt gewickelt, zwischen Weinkrügen und Steuerlisten: eine schmale, helle Klinge mit einem Wolfskopf am Knauf.']),
  truhe('t1', -116.4, 53, O, { muenzen: 35, pfeile: 8 }),
  truhe('t2', -106.1, -37.85, -2.04, { muenzen: 40, kraeuter: 1 }),
  truhe('t3', -62.9, 114.4, 0.27, { muenzen: 30, pfeile: 10 }),
  truhe('t4', 114.6, 84, -O, { muenzen: 35, kraeuter: 1 }),
  truhe('t5', 118, 14, -1, { muenzen: 30, pfeile: 12 }),
  { id: 'pk1', x: 9, z: 40, truhe: true, blick: 0, aktion: 'Pfeilkiste öffnen', nach: 'schlacht', gibt: { pfeile: 20, kraeuter: 1 } },
  { id: 'pk2', x: 8.4, z: -20, truhe: true, blick: N, aktion: 'Pfeilkiste öffnen', nach: 'schlacht', gibt: { pfeile: 20, kraeuter: 2 } },
  ...fundort('holz', 'Holz aufsammeln', { holz: 2 }, [[-30, 132], [36, 72], [-84, 12], [92, 48]]),
  ...fundort('stein', 'Feuersteine aufsammeln', { steine: 2 }, [[24, 138], [-60, -14], [74, -20]]),
  ...fundort('kraut', 'Heilkraut pflücken', { kraeuter: 1 }, [[-24, 74], [80, 40], [-112, 24], [-88, -60], [104, -14]]),
  ...quests.PUNKTE,
]

/** Kampfereignisse im Umland und die Wellen der Feldschlacht. */
export const EREIGNISSE = [
  { id: 'e_dorf', x: -98, z: 52, r: 34, lage: 'Verteidige Birkenried', text: 'Malrecs Plünderer fallen über Birkenried her!', gegner: ['pl1', 'pl2', 'pl3', 'pl4', 'pl5', 'pl6'], fertig: 'Birkenried ist gerettet', zeigt: ['r_dorf'] },
  { id: 'e_jagd', x: 112, z: 20, r: 28, lage: 'Schlag den Spürtrupp zurück', text: 'Ein Spürtrupp hat die Jäger umstellt!', gegner: ['st1', 'st2', 'st3', 'st4'], fertig: 'Der Spürtrupp ist geschlagen', zeigt: ['r_jaeger'] },
  { id: 'e_wagen', x: 58, z: -4, r: 24, lage: 'Überwältige den Geleitschutz', text: 'Der Geleitschutz hat Lorian bemerkt!', gegner: ['gs1', 'gs2', 'gs3', 'gs4'], fertig: 'Der Eisentransport gehört dem Widerstand', gibt: { muenzen: 20 }, zeigt: ['m_eisen'] },
  { id: 'e_hof', x: -72, z: 106, r: 22, lage: 'Vertreibe die Plünderer', text: 'Plünderer im Haselhof!', gegner: ['pb1', 'pb2', 'pb3', 'pb4'], fertig: 'Der Haselhof ist frei', zeigt: ['m_holz'] },
  { id: 'e_streife', x: -44, z: 18, r: 24, lage: 'Hilf den Spähern', text: 'Späher des Widerstands werden im Korn angegriffen!', gegner: ['ks1', 'ks2', 'ks3', 'ks4'], fertig: 'Die Späher sind in Sicherheit', gibt: { pfeile: 10 } },
  { id: 'welle1', nach: 'schlacht', x: 0, z: 14, r: 34, lage: 'Erste Welle', text: 'Das Heer rückt vor. Malrecs erste Welle kommt!', gegner: WELLE1, fertig: 'Die erste Welle ist gebrochen' },
  { id: 'welle2', nach: 'welle1', lage: 'Zweite Welle', text: 'Ritter! Haltet die Linie!', gegner: WELLE2, fertig: 'Das Feld gehört dem Widerstand. Auf zur Schanze!' },
  { id: 'welle3', nach: 'welle2', lage: 'Nimm die Schanze', text: 'Nimm die Schanze!', gegner: SCHANZE, fertig: 'Die Schanze ist gefallen' },
  { id: 'duell', nach: 'welle3', text: 'General Sturm stellt sich selbst zum Kampf!', gegner: ['general'], fertig: 'Malrecs Heer flieht in die Festung', zeigt: ['horn'] },
  { id: 'aufstieg', nach: 'horn', x: -31, z: -58, r: 15, lage: 'Brich durch auf der Bergstraße', text: 'Nachhut auf der Bergstraße!', gegner: ['na1', 'na2', 'na3', 'na4'], fertig: 'Der Weg zum Tor ist frei' },
]

const trupp = (ereignis, liste) => liste.map(([id, art, x, z]) => ({ id, art, weg: [[x, z]], erscheint: `${ereignis}:an`, stuermt: true }))
export const SOLDATEN = [
  ...trupp('e_dorf', [['pl1', 'schwert', -122, 38], ['pl2', 'soeldner', -118, 32], ['pl3', 'bogen', -121, 34], ['pl4', 'bandit', -80, 27], ['pl5', 'soeldner', -84, 25], ['pl6', 'hauptmann', -120, 30]]),
  ...trupp('e_jagd', [['st1', 'spion', 128, 32], ['st2', 'spaeher', 126, 10], ['st3', 'bogen', 124, 4], ['st4', 'wache', 98, 6]]),
  ...trupp('e_hof', [['pb1', 'bandit', -84, 96], ['pb2', 'bandit', -66, 118], ['pb3', 'banditbogen', -84, 118], ['pb4', 'bandit', -60, 98]]),
  ...trupp('e_streife', [['ks1', 'schwert', -34, 12], ['ks2', 'spaeher', -58, 14], ['ks3', 'bogen', -56, -8], ['ks4', 'wache', -38, -4]]),
  // Eisentransport: steht schon da, hält aber nur den Wagen
  { id: 'gs1', art: 'wache', weg: [[54, -7]], blick: O },
  { id: 'gs2', art: 'soeldner', weg: [[62, -8], [66, -14]] },
  { id: 'gs3', art: 'bogen', weg: [[63, 1]], blick: O },
  { id: 'gs4', art: 'ritter', weg: [[56, -1.6], [49, -2]] },
  // Versorgungslager
  { id: 'vl1', art: 'wache', weg: [[80.4, -38]], blick: 0.9 },
  { id: 'vl2', art: 'wache', weg: [[84, -34.6]], blick: 0.4 },
  { id: 'vl3', art: 'soeldner', weg: [[90, -44], [96, -52]] },
  { id: 'vl4', art: 'schwert', weg: [[96, -56], [104, -54]], schlaf: { darf: true, blick: 1.2 } },
  { id: 'vl5', art: 'bogen', weg: [[90, -51], [84, -49]] },
  { id: 'vl6', art: 'hauptmann', weg: [[102, -49], [96, -46]] },
  { id: 'vl7', art: 'ritter', weg: [[95.6, -39], [97, -46]] },
  { id: 'vl8', art: 'bogen', weg: [[97, -63]], blick: -0.6 },
  // Schanze
  { id: 'sc1', art: 'wache', weg: [[-38, -32], [-24, -31.4]] },
  { id: 'sc2', art: 'schwert', weg: [[-24, -32], [-6, -32]] },
  { id: 'sc3', art: 'bogen', weg: [[-8, -30]], blick: N },
  { id: 'sc4', art: 'bogen', weg: [[10, -30]], blick: N },
  { id: 'sc5', art: 'spaeher', weg: [[8, -33], [21, -31.6]] },
  { id: 'sc6', art: 'ritter', weg: [[47, -31], [38, -30.6]] },
  // Feldschlacht
  ...trupp('welle1', [['w1a', 'schwert', -4, -30], ['w1b', 'schwert', 0, -31], ['w1c', 'wache', 4, -30], ['w1d', 'schwert', -2, -34], ['w1e', 'bogen', 3, -34], ['w1f', 'bogen', 0, -37], ['w1g', 'bogen', -4, -37]]),
  ...trupp('welle2', [['w2a', 'ritter', -2, -30], ['w2b', 'ritter', 3, -30], ['w2c', 'wache', 0, -33], ['w2d', 'soeldner', 36, -30.4], ['w2e', 'soeldner', -32, -31], ['w2s1', 'soeldner', 30, -34], ['w2s2', 'soeldner', -27, -34], ['serik_feld', 'serik', 22, -36], ['w2f', 'hauptmann', 0, -36], ['w2g', 'bogen', 4, -36], ['w2h', 'bogen', -4, -36]]),
  { id: 'general', art: 'general', weg: [[-3, -37]], blick: N, erscheint: 'duell:an', stuermt: true },
  { id: 'gh1', art: 'ritter', weg: [[2, -39]], blick: N, erscheint: 'general:halb', stuermt: true },
  { id: 'gh2', art: 'schwert', weg: [[-8, -41]], blick: N, erscheint: 'general:halb', stuermt: true },
  { id: 'gh3', art: 'bogen', weg: [[6, -38]], blick: N, erscheint: 'general:halb', stuermt: true },
  ...trupp('aufstieg', [['na1', 'wache', -36, -70], ['na2', 'soeldner', -33, -74], ['na3', 'bogen', -28, -79], ['na4', 'ritter', -34, -72]]),
]

const zug = (praefix, art, punkt, plaetze, blick) =>
  plaetze.map(([x, z], i) => ({ id: `${praefix}${i}`, art, einsatz: [{ heim: [x, z], blick }, { ab: 'schlacht', und: punkt, folgt: true, heim: [x, z] }] }))
export const VERBUENDETE = [
  ...zug('ws', 'soldat', 'schlacht', [[-4.4, 103], [4.4, 103], [-6, 100.6]], 0),
  ...zug('mi', 'miliz', 'r_dorf', [[-102, 50], [-94, 48], [-100, 57]], 0.6),
  ...zug('jg', 'jaeger', 'r_jaeger', [[105.6, 20], [114, 27.6], [107, 26.4]], O),
  ...zug('ds', 'miliz', 'r_deserteure', [[-92.4, -23], [-98.4, -22.6]], 2.8),
  ...zug('bg', 'kaempfer', 'r_berg', [[94.6, 85], [101, 84.6]], 0.4),
  // Von der Leibwache kommt nur, wer sich in Kapitel 8 Ysolde angeschlossen hat.
  ...zug('lw', 'leibwache', 'schlacht', [[-10.6, 112.4], [-10.6, 115.6]], -O).map((d) => ({ ...d, wenn: ['ysolde', 'leibwache'] })),
  // Gewonnen in den Nebenquests „Der verlorene Versorgungstrupp“ und „Die verlorenen Verbündeten“
  ...zug('vt', 'soldat', 'schlacht', [[-8, 98], [8, 99]], 0).map((d) => ({ ...d, wenn: ['quest_trupp'] })),
  ...zug('ru', 'jaeger', 'schlacht', [[10.4, 104], [12.4, 106]], 0).map((d) => ({ ...d, wenn: ['quest_runa'] })),
  // Gewonnen in Hauptquests: der Schilfbund, Kommandant Harke und die Verbannten
  ...zug('sb', 'jaeger', 'schlacht', [[-12, 98], [-14, 100]], 0).map((d) => ({ ...d, wenn: ['quest_schilf'] })),
  ...zug('kh', 'leibwache', 'schlacht', [[-3, 97]], 0).map((d) => ({ ...d, wenn: ['quest_kommandant'] })),
  ...zug('vb', 'leibwache', 'schlacht', [[3, 97], [5, 96]], 0).map((d) => ({ ...d, wenn: ['quest_verbannte'] })),
  { id: 'sp1', art: 'jaeger', einsatz: [{ heim: [-44, 21], blick: 0 }, { ab: 'e_streife', heim: [-8, 74], blick: 0 }] },
  { id: 'sp2', art: 'miliz', einsatz: [{ heim: [-47, 19], blick: 0.4 }, { ab: 'e_streife', heim: [-10, 73], blick: 0 }] },
]

const SAGT = {
  lager: ['Mein Vater hat mir seinen Helm gegeben. Er ist mir zu groß. Ich habe Stroh hineingestopft.', 'Nachts sieht man Licht in den drei Türmen. Immer im mittleren. Er schläft wohl auch nicht.', 'Vierhundert Leute, und jeder flüstert, wenn du vorbeigehst.', 'Auf dem Bogenschießplatz hat noch keiner alle fünf Scheiben getroffen.', 'Wenn das vorbei ist, will ich nie wieder Eintopf essen.'],
  dorf: ['Die Plünderer kamen immer von Süden. Jetzt kommen sie von überall.', 'Unser Korn steht reif. Wenn wir es nicht holen, holt es das Heer. Irgendein Heer.', 'Auf dem Ulmenhof brennt nachts Licht. Dabei wohnt dort seit Jahren keiner mehr.', 'Im Hügelgrab heulen Wölfe. Echte, keine Gespenster.'],
  unterau: ['Die Bergleute reden nicht viel. Aber sie haben uns das Dach geflickt.', 'Tief im Wald steht ein alter Turm. Oben liegt etwas, sagen die Kinder. Die Leiter hält noch.', 'Vom Haselhof ist keiner zurückgekommen.'],
}
const leute = (praefix, saetze, wer, liste) =>
  liste.map(([art, ...weg], i) => {
    const s = SAGT[saetze]
    const ab = i % s.length
    return { id: `${praefix}${i}`, art, wer, weg, blick: i * 1.7, sagt: [...s.slice(ab), ...s.slice(0, ab)], tempo: 0.9 + (i % 4) * 0.1 }
  })
export const BEWOHNER = [
  ...leute('la', 'lager', 'Kämpfer des Widerstands', [['knecht', [-14, 107]], ['magd', [8, 106], [8, 119]], ['buerger', [-20.4, 109.6], [-17, 102]], ['junge', [5, 127], [-5, 128]], ['schmuggler', [32, 118]], ['baeuerin', [32.4, 112]], ['moench', [-16, 124], [-8, 125]], ['fischer', [12, 105]]]),
  ...leute('bi', 'dorf', 'Bewohner von Birkenried', [['baeuerin', [-104, 56], [-92, 58]], ['alter', [-106, 50]], ['knecht', [-90, 46], [-98, 43]], ['kind', [-100, 60], [-92, 53]], ['magd', [-96, 52], [-104, 47]], ['junge', [-95, 60], [-101, 63]]]),
  ...leute('un', 'unterau', 'Bewohner von Unterau', [['marktfrau', [92, 82], [103, 86]], ['alter', [101, 91]], ['magd', [93, 90], [98, 81]], ['knecht', [97, 84], [104, 80]], ['kind', [95, 86], [100, 90]]]),
]

export const TIERE = [
  { id: 'wo1', art: 'wolf', x: -104, z: -72 },
  { id: 'wo2', art: 'wolf', x: -114, z: -74 },
  { id: 'wo3', art: 'wolf', x: -99, z: -86 },
  { id: 'hi1', art: 'hirsch', x: 84, z: 60 },
  { id: 'hi2', art: 'hirsch', x: -76, z: -8 },
  { id: 'hi3', art: 'hirsch', x: -70, z: -2 },
  { id: 'hi4', art: 'hirsch', x: 128, z: 46 },
  { id: 'eb1', art: 'eber', x: -122, z: 0 },
]
