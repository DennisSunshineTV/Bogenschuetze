// Nebenquests im Dunkelwald. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel2.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'holzfaeller', name: 'Der verschwundene Holzfäller', stufe: 1,
    text: 'Joris ist vor zwei Tagen mit der Axt in den Wald gegangen und nicht zurückgekommen. Seine Frau wartet am Waldrand.',
    ziel: 'Folge den Spuren im Wald und bring den Holzfäller nach Hause.',
    hinweis: 'Am südlichen Waldrand, nicht weit vom Weg',
    geber: {
      x: 9, z: 122, person: 'magd', blick: 1.2, wer: 'Alva',
      text: ['Zwei Tage. Joris verläuft sich nicht. Er redet mit Bäumen, da merkt man sich die Adresse.', 'Er wollte nach Westen, zu den alten Buchen. Bitte. Ich traue mich nicht weiter als bis hier.'],
      ja: 'Ich finde ihn.', dann: 'Er hat ein grünes Hemd an. Falls noch.',
    },
    schritte: [
      { text: 'Folge den Spuren des Holzfällers nach Westen', kette: true, punkte: [
        { x: -12, z: 104, ding: 'spur', blick: 1.3, aktion: 'Spuren untersuchen', wer: 'Spuren', text: ['Schwere Stiefel, ein wenig schief abgelaufen. Er ging nach Westen. Hier und da ein Tropfen Harz.'] },
        { x: -34, z: 106, ding: 'spur', blick: 1.4, aktion: 'Spuren untersuchen', wer: 'Spuren', text: ['Er ist gerannt. Daneben Pfoten, größer als meine Hand.'] },
        { x: -50, z: 108, ding: 'werkzeug', aktion: 'Axt aufheben', wer: 'Joris’ Axt', text: ['Eine Holzfälleraxt. In den Stiel ist „J + A“ geschnitzt. Von weiter westlich ruft jemand. Leise, aber beleidigt.'] },
      ] },
      { text: 'Sprich mit dem Holzfäller', punkte: [{ x: -66, z: 112, person: 'knecht', da: true, wach: false, blick: -1.2, geht: true, aktion: 'Joris aufhelfen', wer: 'Joris', text: ['Der Baum ist auf die falsche Seite gefallen. Auf meine. Zwei Tage unter einer Buche, und sie hat sich nicht einmal entschuldigt.', 'Alva schickt dich? Dann los. Ich humple, aber ich humple schnell.'] }] },
      { text: 'Begleite Joris sicher zu Alva', art: 'begleite', leute: [{ person: 'knecht', name: 'Joris' }], von: { x: -66, z: 112 }, nach: { x: 9, z: 122, r: 6 }, wachen: [{ art: 'wolf', x: -26, z: 122 }, { art: 'wolf', x: -22, z: 114 }] },
      { text: 'Sprich mit Alva', rueckkehr: ['Du Esel. Du lieber, dummer Esel. Und du, Fremder: danke.', 'Joris sagt, er schuldet dir Holz. Gute Eichenbalken. Falls du dir einmal etwas baust, wo dich niemand findet.'] },
    ],
    belohnung: { ep: 75, muenzen: 20, holz: 4, versteck: 'balken' },
  },
  {
    id: 'woelfe', name: 'Die Wölfe des Dunkelwaldes', stufe: 2,
    text: 'Im Westen lagern Jäger, die vor Malrecs Männern geflohen sind. Seit drei Nächten kreist ein Rudel um ihr Feuer.',
    ziel: 'Beschütze das Jägerlager vor dem Wolfsrudel.',
    hinweis: 'Ganz im Westen, südlich des Jagdgrunds',
    orte: [{ id: 'jaegerlager', name: 'Lager der Jäger', x: -112, z: 50, r: 11 }],
    bauten: (bau) => {
      bau.an(-112, 50, 0, () => bau.lagerfeuer())
      bau.an(-118, 47, 1.1, () => bau.zelt())
      bau.an(-115, 56, 2.6, () => bau.zelt())
      bau.an(-107, 55, 0.3, () => { bau.kiste(0, 0); bau.fass(1, 0.2, true) })
    },
    statisten: [{ x: -109.5, z: 47, person: 'jaeger', blick: 2.4 }],
    geber: {
      x: -110, z: 52.5, person: 'jaeger', blick: -0.6, wer: 'Jägerin Isgard',
      text: ['Drei Nächte. Erst haben sie uns das Fleisch genommen, dann den Hund. Heute kommen sie nicht mehr wegen des Fleisches.', 'Wir sind zu zweit, und mein Bruder sieht nur noch auf einem Auge. Bleib bis nach dem Rudel. Dann teilen wir, was wir haben.'],
      ja: 'Dann sollen sie kommen.', dann: 'Hörst du es? Sie haben dich gehört.',
    },
    schritte: [
      { text: 'Halte das Lager gegen das Wolfsrudel', start: { x: -112, z: 50, r: 11 }, ruf: 'Heulen zwischen den Bäumen. Das Rudel greift an!', wellen: [
        [{ art: 'wolf', x: -130, z: 44 }, { art: 'wolf', x: -127, z: 58 }],
        [{ art: 'wolf', x: -94, z: 40 }, { art: 'wolf', x: -92, z: 54 }, { art: 'wolf', x: -98, z: 66 }],
        [{ art: 'wolf', x: -129, z: 36 }, { art: 'wolf', x: -124, z: 66 }, { art: 'wolf', x: -92, z: 47 }, { art: 'wolf', x: -106, z: 30 }],
      ] },
      { text: 'Sprich mit Isgard', rueckkehr: ['Neun. Ich habe mitgezählt, damit ich es später erzählen kann. Du wirst darin größer sein.', 'Das Leder trug mein Vater. Waldläuferarbeit. Es hat ihn überlebt, also taugt es etwas.'] },
    ],
    belohnung: { ep: 90, muenzen: 25, felle: 3, ausruestung: 'waldleder' },
  },
  {
    id: 'fallschatz', name: 'Der Schatz unter dem Wasserfall', stufe: 2,
    text: 'Der alte Ulf schwört, dass unter dem Schleierfall eine zweite Höhle liegt. Die Räuber von früher haben dort alles versenkt, was glänzt.',
    ziel: 'Finde den geheimen Höhleneingang hinter dem Wasserfall und erkunde die Höhle.',
    hinweis: 'Im Nordwesten, am Weg zum Schleierfall',
    orte: [{ id: 'raeubergrotte', name: 'Räubergrotte', x: -101, z: -89, r: 7, unten: true, geheim: true }],
    kammern: [{ id: 'grotte', x: -101, z: -89, b: 17, t: 13, stil: 'fels', einstieg: { x: -106, z: -86 }, offen: 'q:fallschatz:1', saeulen: [[-101, -89]], lichter: [[-97, -93.5], [-104, -92]], hinab: 'In die untere Höhle steigen', zu: 'Ein Felsblock liegt über einem Spalt. Irgendwo muss ein Riegel sein' }],
    geber: {
      x: -84, z: -36, person: 'alter', blick: -0.7, wer: 'Fährtenleser Ulf',
      text: ['Hinter dem Schleierfall ist eine Höhle, das weiß jeder. Unter der Höhle ist noch eine. Das weiß ich.', 'Mein Großvater hat mitgetragen. Er sagte immer: „Wer den Schatz will, muss dem Wasser den Rücken kehren und den Stein mit dem Ring suchen.“'],
      ja: 'Das sehe ich mir an.', dann: 'Nimm trockene Socken mit. Hat er auch gesagt.',
    },
    schritte: [
      { text: 'Suche in der Höhle hinter dem Wasserfall nach dem Stein mit dem Ring', punkte: [{ x: -99.5, z: -93.5, ding: 'siegel', aktion: 'Am Ring drehen', wer: 'Stein mit Ring', text: ['Der Ring lässt sich drehen. Unter dem Boden rollt etwas Schweres zur Seite.'] }] },
      { text: 'Steig in die untere Höhle hinab und finde den Schatz', wachen: [{ art: 'bandit', in: 'grotte', x: -97, z: -86 }, { art: 'banditbogen', in: 'grotte', x: -95, z: -91, blick: 1.6 }], punkte: [
        { in: 'grotte', x: -94.6, z: -94, truhe: true, versteckt: true, blick: -1.2, aktion: 'Räuberschatz öffnen', gibt: { seilpfeile: 1, durchpfeile: 4 } },
        { in: 'grotte', x: -101, z: -94.2, ding: 'sack', aktion: 'Beutesack durchsuchen', gibt: { muenzen: 15 } },
      ] },
    ],
    belohnung: { ep: 90, muenzen: 50, traenke: 1 },
  },
  {
    id: 'handelsware', name: 'Die geraubte Handelsware', stufe: 2,
    text: 'Banditen haben dem Tuchhändler Benno den Wagen geleert. Die Ballen liegen in ihrem Lager am Fluss.',
    ziel: 'Hol die gestohlenen Waren aus dem Banditenlager zurück.',
    hinweis: 'Im Südosten des Waldrands, an der Straße',
    bauten: (bau) => bau.an(30, 92, 0.7, () => bau.karren()),
    geber: {
      x: 27, z: 95, person: 'haendler', blick: 0.4, wer: 'Tuchhändler Benno',
      text: ['Drei Ballen Tuch aus Valenfurt. Blau, rot und ein Grün, das es nicht zweimal gibt. Weg.', 'Die Räuber hausen im Osten an der Furt, mit Zelten und Turm. Die tragen jetzt vermutlich Hosen, die ich mir selbst nicht leisten kann.'],
      ja: 'Ich hole die Ballen zurück.', dann: 'Wenn schon Hosen daraus geworden sind, nehme ich auch die.',
    },
    schritte: [
      { text: 'Hol die Tuchballen aus dem Banditenlager', punkte: [[87, -2.5], [73, -3.5], [80.5, -16]].map(([x, z]) => ({ x, z, ding: 'ballen', blick: x, aktion: 'Tuchballen nehmen' })) },
      { text: 'Bring Benno seine Ware', rueckkehr: ['Das Grün! Unversehrt. Ein bisschen Blut, aber das ist zum Glück auf dem Roten.', 'Ich handle auch mit Spitzen. Nein, nicht für Kleider. Hier, gehärtet, für deine Pfeile. Geschäft ist Geschäft.'] },
    ],
    belohnung: { ep: 85, muenzen: 40, ausruestung: 'jagdspitzen' },
  },
  {
    id: 'grenzturm', name: 'Der verlassene Wachturm', stufe: 2,
    text: 'Der alte Grenzturm im Westen gilt als leer. Der frühere Turmwächter Osrik weiß es besser und will wissen, was sie in seinem Turm suchen.',
    ziel: 'Erkunde den Turm, besiege die Gegner und finde die seltene Schatzkarte.',
    hinweis: 'Im Westen, auf halbem Weg zwischen Jagdgrund und altem Grenzturm',
    geber: {
      x: -99, z: -20, person: 'bettler', blick: 0.9, wer: 'Turmwächter Osrik',
      text: ['Zwanzig Jahre habe ich den Turm dort gehütet. Es kam nie jemand. Jetzt bin ich in Rente, und plötzlich ist Betrieb.', 'Drei Halunken graben am Fuß des Turms. Die suchen meine Karte. Ich habe alle Verstecke eingezeichnet, die ich je gefunden habe. Mir war langweilig.'],
      ja: 'Ich räume deinen Turm auf.', dann: 'Aber fass den Besen nicht an.',
    },
    schritte: [
      { text: 'Besiege die Halunken am Grenzturm', ruhig: true, wellen: [[
        { art: 'bandit', x: -110, z: -30, weg: [[-110, -30], [-108, -38], [-112, -27]] }, { art: 'banditbogen', x: -121, z: -31, blick: -1.4 }, { art: 'soeldner', x: -113.5, z: -38.5, blick: 2.8 },
      ]] },
      { text: 'Suche am Turm nach der Karte', punkte: [{ x: -119.5, z: -37, ding: 'flasche', aktion: 'Vergrabene Flasche öffnen', wer: 'Osriks Karte', text: ['In der Flasche steckt eine Karte, eng beschrieben. „Truhe hinter Fall, nass.“ „Truhe bei Bär, unfreundlich.“ „Truhe am Schrein, nicht vor dem Beten öffnen.“'] }] },
    ],
    belohnung: { ep: 90, muenzen: 25, pfeile: 10, karte: ['tr1', 'tr2', 'tr3', 'tr4'] },
  },
]
