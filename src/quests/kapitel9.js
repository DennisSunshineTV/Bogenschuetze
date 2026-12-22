// Nebenquests im Krieg um Avaron. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel9.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'bauern', name: 'Die Hoffnung der Bauern', stufe: 3,
    text: 'Unterau liegt abseits, und genau das hat Malrecs Söldner angelockt. Die Bauern haben Mistgabeln, Mut und keinen Plan.',
    ziel: 'Verteidige das abgelegene Bauerndorf gegen Malrecs Söldner.',
    hinweis: 'In Unterau, im Südosten',
    geber: {
      x: 94, z: 85, person: 'baeuerin', blick: 0.8, wer: 'Bäuerin Walburga',
      text: ['Heute früh war ein Reiter hier. „Alles Korn bis zum Abend, sonst Feuer.“ Er hat meine Gans mitgenommen. Als Anzahlung.', 'Wir gehen nicht weg. Wohin denn? Aber kämpfen haben wir nie gelernt. Wir haben melken gelernt.'],
      ja: 'Ich bleibe, bis sie weg sind.', dann: 'Dann stell dich in die Mitte. Von dort siehst du alle drei Wege. Und falls du die Gans siehst: Sie heißt Hilde.',
    },
    schritte: [
      { text: 'Verteidige Unterau gegen die Söldner', start: { x: 98, z: 84, r: 13 }, ruf: 'Die Söldner kommen!', wellen: [
        [{ art: 'soeldner', x: 78, z: 66 }, { art: 'bandit', x: 82, z: 64 }, { art: 'bogen', x: 80, z: 60 }],
        [{ art: 'soeldner', x: 118, z: 68 }, { art: 'bandit', x: 121, z: 72 }, { art: 'banditbogen', x: 124, z: 66 }, { art: 'bandit', x: 114, z: 64 }],
        [{ art: 'soeldner', x: 76, z: 80 }, { art: 'soeldner', x: 78, z: 70 }, { art: 'hauptmann', x: 84, z: 62 }, { art: 'bogen', x: 120, z: 66 }],
      ] },
      { text: 'Sprich mit Walburga', rueckkehr: ['Sie laufen. Sie laufen wirklich! Und die Gans ist auch wieder da. Sie sieht zufrieden aus. Ich glaube, sie hat jemanden gebissen.', 'Das hat mein Mann für den Krieg genäht. Dann hat er es sich anders überlegt. Zieh du es an.'] },
    ],
    belohnung: { ep: 210, muenzen: 40, ausruestung: 'widerstandsweste' },
  },
  {
    id: 'versorgung', name: 'Die Versorgung des Widerstands', stufe: 2,
    text: 'Dreihundert Leute im Lager, ein Kessel und eine Köchin, die den Mut nicht verliert, wohl aber die Geduld.',
    ziel: 'Beschaffe Nahrung, Medikamente, Holz und weitere Ressourcen.',
    hinweis: 'Im Lager des Widerstands, in der Mitte',
    geber: {
      x: 3.4, z: 118, person: 'wirtin', blick: 0.4, wer: 'Lagerköchin Hedda',
      text: ['Heute gibt es Suppe. Gestern gab es Suppe. Morgen gibt es das Wasser, in dem die Suppe war.', 'Mehl vom Haselhof, Medizin aus Unterau, trockenes Holz vom Köhler und Werkzeug vom Ulmenhof. Bring mir das, und dieses Heer marschiert.'],
      ja: 'Ich hole alles.', dann: 'Alles! Er sagt alles. Jemand soll ihm ein Denkmal kochen.',
    },
    schritte: [
      { text: 'Hol Mehl, Medizin, Holz und Werkzeug aus der Umgebung', punkte: [
        { x: -69, z: 100, ding: 'sack', aktion: 'Mehlsack nehmen' }, { x: 104, z: 90, ding: 'flasche', aktion: 'Medizin nehmen' },
        { x: 55, z: 52, sammel: 'holz', aktion: 'Trockenes Holz nehmen' }, { x: -90, z: -27, ding: 'werkzeug', aktion: 'Werkzeug nehmen' },
      ] },
      { text: 'Bring Hedda die Vorräte', rueckkehr: ['Mehl! Echtes! Ohne Tiere drin! Heute gibt es Brot, und wenn einer „Suppe“ sagt, fliegt er.', 'Wenn der Krieg vorbei ist und du ein Dach über dem Kopf hast, schicke ich dir einen Kessel und meine Nichte. Sie kocht besser als ich. Sag ihr das nie.'] },
    ],
    belohnung: { ep: 190, muenzen: 35, traenke: 2, kraeuter: 4, versteck: 'kueche' },
  },
  {
    id: 'verbuendete', name: 'Die verlorenen Verbündeten', stufe: 3,
    text: 'Runas Trupp sollte das Lager längst erreicht haben. Zuletzt sah man ihn im Osten, mit einem Verwundeten und ohne Proviant.',
    ziel: 'Finde die vermisste Gruppe von Widerstandskämpfern und begleite sie sicher ins Lager.',
    hinweis: 'Am nördlichen Rand des Lagers',
    geber: {
      x: 5, z: 101, person: 'soldat', blick: 2.8, wer: 'Wachposten Till',
      text: ['Fünf sind losgegangen, um Runa zu suchen. Fünf sind zurückgekommen, ohne Runa. Meine Schwester ist bei ihr.', 'Die letzte Spur war beim Köhler im Osten. Sie ist klug, sie lässt immer Zeichen. Man muss nur hinsehen.'],
      ja: 'Ich sehe hin.', dann: 'Sie ritzt Kerben. Drei kurz, eine lang.',
    },
    schritte: [
      { text: 'Folge Runas Zeichen vom Köhler nach Nordosten', kette: true, punkte: [
        { x: 70, z: 46, ding: 'spur', aktion: 'Zeichen untersuchen', wer: 'Kerben im Holz', text: ['Drei kurz, eine lang. Daneben Fußspuren, eine davon schleift. Sie gehen nach Norden.'] },
        { x: 78, z: 27, ding: 'handschuh', aktion: 'Handschuh untersuchen', wer: 'Verlorener Handschuh', text: ['Blutig, aber sauber verbunden. Der Daumen zeigt absichtlich nach Osten. Runa ist wirklich klug.'] },
      ] },
      { text: 'Sprich mit Runa', punkte: [{ x: 87, z: 14, person: 'jaeger', blick: 0.8, da: true, wach: false, aktion: 'Mit Runa sprechen', wer: 'Runa', text: ['Pfeil runter, er gehört zu uns. Du hast die Kerben gelesen? Dann war es ja nicht umsonst.', 'Jost kann gehen, aber nicht rennen. Zwischen hier und dem Lager steht eine Streife. Du gehst vor, wir gehen da, wo du gegangen bist.'] }] },
      { text: 'Bring Runa und Jost sicher ins Lager', art: 'begleite', leute: [{ person: 'jaeger', name: 'Runa' }, { person: 'soldat', name: 'Jost' }], von: { x: 86, z: 16 }, nach: { x: 6, z: 97, r: 7 },
        wachen: [{ art: 'soeldner', x: 50, z: 62, weg: [[50, 62], [56, 66]] }, { art: 'bandit', x: 46, z: 66, blick: 2 }, { art: 'banditbogen', x: 42, z: 60, blick: 2.4 }], sagt: 'Till rennt seiner Schwester entgegen' },
    ],
    belohnung: { ep: 220, muenzen: 30, verbuendete: 'runa', punkte: 1 },
  },
  {
    id: 'elite', name: 'Die Prüfung der Elite-Bogenschützen', stufe: 3,
    text: 'Die weißen Falken waren die besten Schützen Avarons. Drei leben noch. Eine davon sucht Nachfolger, und sie sucht gründlich.',
    ziel: 'Triff alle beweglichen Ziele, bevor die Zeit abläuft.',
    hinweis: 'Auf dem Bogenschießplatz, östlich des Lagers',
    geber: {
      x: 37, z: 109, person: 'jaeger', blick: -0.9, wer: 'Falkenmeisterin Sigrun',
      text: ['Fünf Scheiben stehen. Drei tanzen. Fünfzig Sekunden. Wer danebenschießt, schießt noch einmal, die Zeit läuft trotzdem.', 'Früher haben wir das im Galopp gemacht. Aber die Pferde wurden müde, sich zu schämen.'],
      ja: 'Ich bin bereit.', dann: 'In den Kreis. Atme aus, nicht ein.',
    },
    schritte: [
      { text: 'Triff alle acht Ziele in 50 Sekunden', art: 'schiesse', los: 'Prüfung beginnen', stand: { x: 39, z: 113.5 }, schuesse: 20, treffer: 8, zeit: 50, ziele: [
        ...[0, 1, 2, 3, 4].map((welt) => ({ welt })),
        { x: 60, z: 113, h: 3.4, r: 0.65, weg: [0, 0, 2.6], dauer: 6 }, { x: 48.5, z: 115.5, h: 2.6, r: 0.6, weg: [0, 0.7, 0], dauer: 4 }, { x: 47, z: 106, h: 2.4, r: 0.6, weg: [1.6, 0, 0], dauer: 5 },
      ] },
      { text: 'Sprich mit Sigrun', rueckkehr: ['Acht. Ich habe mitgezählt, obwohl ich nicht musste.', 'Das sind unsere Schäfte. Weißer Falke, von Hand gebunden. Jetzt sind wir wieder vier.'] },
    ],
    belohnung: { ep: 220, sternpfeile: 6, durchpfeile: 8, ausruestung: 'legendenpfeile' },
  },
  {
    id: 'banner', name: 'Das Banner der Freiheit', stufe: 2,
    text: 'Über der alten Grenzwacht wehte das Banner der ersten Könige. Die Burg ist verlassen, das Banner blieb.',
    ziel: 'Hol das alte Banner aus der verlassenen Burg und bring es ins Lager.',
    hinweis: 'Im Lager des Widerstands, auf der Westseite',
    geber: {
      x: -13, z: 125, person: 'alter', blick: -0.8, wer: 'Veteran Osric',
      text: ['Dreißig Jahre stand ich auf der Grenzwacht, im Osten. Als wir abzogen, vergaß ich das Banner. Ich. Der Bannerträger.', 'Ein Heer ohne Banner ist eine Menge Leute auf einer Wiese. Hol es mir. Ich selbst schaffe nicht einmal mehr den Weg zur Latrine.'],
      ja: 'Ich hole das Banner.', dann: 'Es liegt im Schutt vor dem Turm. Und sag dem Turm einen Gruß.',
    },
    schritte: [
      { text: 'Hol das Banner aus der alten Grenzwacht', wachen: [{ art: 'soeldner', x: 119, z: -8, weg: [[119, -8], [126, -10]] }, { art: 'wache', x: 126, z: -24, blick: 0.4 }], punkte: [{ x: 120, z: -13, ding: 'banner', aktion: 'Banner bergen', wer: 'Banner der ersten Könige', text: ['Ein weißer Bogen auf blauem Grund. Unten hat jemand klein hineingestickt: „Osric, vergiss es nicht.“'] }] },
      { text: 'Pflanze das Banner in der Mitte des Lagers auf', punkte: [{ x: 0, z: 106, ding: 'banner', danach: true, immer: true, aktion: 'Banner aufpflanzen', wer: 'Lager des Widerstands', text: ['Erst wird es still. Dann steht einer auf. Dann stehen alle.'] }] },
      { text: 'Sprich mit Osric', rueckkehr: ['Ich sehe es von hier. Meine Augen sind schlecht, aber das sehe ich.', 'Bannerträger Osric meldet sich ab. Bannerträger Lorian meldet sich an. So. Jetzt ist es amtlich.'] },
    ],
    belohnung: { ep: 210, muenzen: 40, erz: 1, titel: 'banner' },
  },
]
