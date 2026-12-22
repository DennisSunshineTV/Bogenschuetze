// Nebenquests in Schattenhain. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel1.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'erbstueck', name: 'Das verlorene Familienerbstück', stufe: 1,
    text: 'Der alte Wendelin hat beim Überfall alles verloren. Irgendwo in seinem niedergebrannten Haus liegt noch das Amulett seiner Frau.',
    ziel: 'Finde das Amulett im zerstörten Wohnhaus und bring es zurück.',
    hinweis: 'Im Osten von Schattenhain, zwischen den letzten Häusern',
    geber: {
      x: 27, z: 3, person: 'alter', blick: 1.6, wer: 'Wendelin',
      text: ['Neunundvierzig Jahre habe ich in diesem Haus gewohnt. Jetzt ist es eine Feuerstelle mit Aussicht.', 'Das Amulett meiner Frau liegt noch darin. Im Westen, das ausgebrannte Haus neben dem Brunnen. Meine Hände zittern zu sehr zum Graben.'],
      ja: 'Ich suche danach.', dann: 'Sie hieß Ilse. Falls du mit dem Amulett reden musst, damit es sich zeigt.',
    },
    schritte: [
      { text: 'Räume den Schutt im niedergebrannten Haus beiseite', kette: true, punkte: [
        { x: -18.6, z: -10, ding: 'schutt', aktion: 'Schutt wegräumen', wer: 'Niedergebranntes Haus', text: ['Balken, Asche, ein halber Webstuhl. Darunter ist der Boden noch warm.'] },
        { x: -15.2, z: -5.8, ding: 'amulett', aktion: 'Amulett aufheben', wer: 'Amulett', text: ['Ein kleines Amulett, die Kette geschwärzt, der Stein heil. Hinten steht: „Ilse. Bis morgen.“'] },
      ] },
      { text: 'Bring Wendelin das Amulett', rueckkehr: ['„Bis morgen.“ Das habe ich ihr jeden Abend gesagt.', 'Nimm das hier, Junge. Gold wärmt mich nicht mehr. Das Ding hier schon.'] },
    ],
    belohnung: { ep: 50, muenzen: 20, traenke: 1 },
  },
  {
    id: 'jaeger', name: 'Der verwundete Jäger', stufe: 1,
    text: 'Ein Jäger liegt mit einer Pfeilwunde tief im Westwald. Ohne Heilkräuter übersteht er die Nacht nicht.',
    ziel: 'Sammle Heilkräuter und versorge den Jäger.',
    hinweis: 'Tief im Wald nordwestlich der alten Hütte',
    geber: {
      x: -112, z: -46, person: 'knecht', wach: false, blick: 0.8, wer: 'Rurik der Jäger', aktion: 'Dem Verletzten helfen', weit: 20,
      text: ['Halt … ach. Kein Soldat. Soldaten fragen nicht erst.', 'Ein Pfeil in der Seite. Den habe ich herausgezogen, das war dumm. Hier wächst Heilkraut, drei gute Büschel würden reichen. Ich komme nur nicht hin.'],
      ja: 'Bleib liegen. Ich hole sie.', dann: 'Ich hatte nichts anderes vor.',
    },
    schritte: [
      { text: 'Sammle Heilkräuter in der Nähe des Jägers', punkte: [[-125, -38], [-100, -30], [-103, -64]].map(([x, z]) => ({ x, z, sammel: 'kraut', aktion: 'Heilkraut pflücken' })) },
      { text: 'Versorge den Jäger', rueckkehr: ['Beiß zu, hat mein Vater immer gesagt. Er meinte Bären. Bei Kräutern stimmt es auch.', 'Es brennt. Das ist gut. Rurik schuldet dir ein Leben, und die Wölfe schulden dir ein Abendessen.'], punkt: { aktion: 'Wunde versorgen' } },
    ],
    belohnung: { ep: 60, traenke: 2, felle: 2, muenzen: 10 },
  },
  {
    id: 'vorraete', name: 'Die gestohlenen Vorräte', stufe: 2,
    text: 'Die Soldaten haben den Wintervorrat des Dorfes geplündert und in einem aufgegebenen Lager im Norden gestapelt.',
    ziel: 'Hol die Lebensmittel aus dem verlassenen Soldatenlager zurück.',
    hinweis: 'Am Südrand von Schattenhain, bei den Weidezäunen',
    geber: {
      x: 1.5, z: 52, person: 'magd', blick: 0, wer: 'Magd Jorid',
      text: ['Mehl, Speck, die Äpfel. Alles auf ihre Karren. Und dann haben sie die Hälfte einfach im Wald stehen lassen, weil ein Rad gebrochen ist.', 'Im Nordosten, ein verlassenes Lager. Zwei Wachen passen auf, dass die Mäuse nicht zu viel abbekommen.'],
      ja: 'Das Dorf bekommt sein Essen zurück.', dann: 'Dann koche ich. Es wird nicht gut, aber warm.',
    },
    schritte: [
      { text: 'Hol die Vorräte aus dem verlassenen Lager', wachen: [
        { art: 'schwert', x: 62, z: -87, weg: [[62, -87], [54, -86], [61, -92]] }, { art: 'schwert', x: 56, z: -92.5, blick: 2.6 },
      ], punkte: [
        { x: 58, z: -93, ding: 'sack', aktion: 'Mehlsäcke nehmen' }, { x: 63.5, z: -91.5, ding: 'kiste', aktion: 'Kiste mit Äpfeln nehmen' }, { x: 53, z: -88, ding: 'sack', aktion: 'Säcke mit Speck nehmen' },
      ] },
      { text: 'Bring die Vorräte zu Jorid', rueckkehr: ['Der Speck ist angeknabbert. Von etwas mit Stiefeln.', 'Damit kommen wir durch den Winter, Lorian. Hier, das haben die Leute zusammengelegt. Sag nicht nein.'] },
    ],
    belohnung: { ep: 75, muenzen: 35, traenke: 1, pfeile: 10 },
  },
  {
    id: 'falke', name: 'Das Auge des Falken', stufe: 2,
    text: 'Der Falkner Aldo hat auf dem Übungsplatz zehn Scheiben aufgestellt, jede weiter als die vorige. Bisher hat niemand alle getroffen.',
    ziel: 'Triff zehn unterschiedlich weit entfernte Zielscheiben.',
    hinweis: 'Am Übungsplatz im Südosten',
    geber: {
      x: 30, z: 68, person: 'mueller', blick: -1.2, wer: 'Falkner Aldo',
      text: ['Mein Falke sieht eine Maus aus dreihundert Schritt. Er ist trotzdem enttäuscht von mir.', 'Zehn Scheiben, sechzehn Pfeile. Stell dich in den Kreis. Wer alle trifft, bekommt den Bogen, für den ich zu alt geworden bin.'],
      ja: 'Ich versuche es.', dann: 'Der Falke sieht zu. Kein Druck.', nein: 'Ein andermal.',
    },
    schritte: [
      { text: 'Triff alle zehn Scheiben vom Kreis aus', art: 'schiesse', stand: { x: 35.5, z: 73 }, schuesse: 16, treffer: 10, ziele: [
        ...[0, 1, 2, 3, 4].map((welt) => ({ welt })),
        { x: 42, z: 76.5, h: 1.2 }, { x: 45, z: 69.5, h: 1.5 }, { x: 58, z: 63, h: 1.8 }, { x: 61, z: 72.6, h: 1.4, r: 0.5 }, { x: 57, z: 74, h: 3, r: 0.5 },
      ] },
      { text: 'Hol dir bei Aldo den Preis ab', rueckkehr: ['Zehn von zehn. Der Falke hat genickt. Das macht er sonst nur bei Mäusen.', 'Der Bogen gehört dir. Leicht, schnell, und er zieht ein wenig nach links, wenn man ihn beleidigt.'] },
    ],
    belohnung: { ep: 80, ausruestung: 'falkenbogen', titel: 'falke' },
  },
  {
    id: 'sternruine', name: 'Das Geheimnis der alten Ruine', stufe: 2,
    text: 'Im Nordwald stehen Steine, die auf keiner Karte sind. Eine Tafel spricht von drei Wächtern und einer Truhe, die sich nur dem Aufmerksamen öffnet.',
    ziel: 'Löse das Rätsel der drei Wächter und öffne die Schatztruhe.',
    hinweis: 'Versteckt im Nordwald, östlich der alten Ruine',
    orte: [{ id: 'sternruine', name: 'Vergessene Sternruine', x: 8, z: -116, r: 11, geheim: true }],
    bauten: (bau) => {
      bau.mauer(-2, -108, -3, -118, 2.4)
      bau.mauer(0, -126, 10, -127, 3)
      bau.mauer(19, -122, 18.5, -112, 2)
      for (const [x, z, h] of [[2, -109, 3.2], [14, -109, 1.6], [15.5, -124, 3.6], [-1, -122, 2.2]]) {
        bau.an(x, z, 0.2, () => {
          bau.quader(bau.M.stein, 0.8, h, 0.8, 0, -0.2, 0, 2)
          bau.quader(bau.M.stein, 1.1, 0.25, 1.1, 0, h - 0.2, 0, 2)
          bau.sperre(0, 0, 0.8, 0.8, h)
        })
      }
    },
    geber: {
      x: 8, z: -110, ding: 'tafel', blick: 0, wer: 'Verwitterte Tafel', aktion: 'Inschrift lesen', weit: 13, zeichenHoch: 2.2,
      text: ['„Drei Wächter halten den Stern. Der Falke grüßt die Sonne, wenn sie kommt. Der Wolf heult ihr nach, wenn sie geht.“', '„Der Bär aber kehrt beiden den Rücken und blickt in den Winter.“ Darunter ein Schlüsselloch ohne Schlüssel.'],
      ja: 'Die Wächter ausrichten', dann: 'Falke links, Wolf in der Mitte, Bär rechts. Ihre steinernen Köpfe lassen sich drehen.', nein: 'Weitergehen', sonst: 'Die Tafel läuft nicht weg.',
    },
    schritte: [
      { text: 'Drehe Falke, Wolf und Bär in die richtige Richtung', art: 'raetsel', typ: 'dreh', sagt: 'Stein knirscht. Das Schloss der Truhe springt auf', teile: [
        { x: 3, z: -116, start: 2, ziel: 1 }, { x: 8, z: -118, start: 0, ziel: 3 }, { x: 13, z: -116, start: 1, ziel: 0 },
      ] },
      { text: 'Öffne die Schatztruhe', punkte: [{ x: 8, z: -122.5, truhe: true, versteckt: true, blick: 0, aktion: 'Schatztruhe öffnen', gibt: { sternpfeile: 2, brandpfeile: 3 } }] },
    ],
    belohnung: { ep: 80, muenzen: 45, punkte: 1 },
  },
]
