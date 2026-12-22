// Hauptquests 2.4 bis 2.6 im Dunkelwald. Aufbau der Daten: siehe ../plan.js.
const rabe = (x, z, blick, text) => ({ x, z, blick, ding: 'rabe', immer: true, radius: 2.4, aktion: 'Rabenzeichen untersuchen', wer: 'Schwarzer Rabe', text })

export const HAUPT = [
  {
    id: 'rabe', haupt: '2.4', name: 'Das Zeichen des schwarzen Raben', stufe: 1,
    auftakt: 'Untersuche das Rabenzeichen am Waldweg',
    text: 'Jemand hat schwarze Raben in die Bäume des Dunkelwalds geritzt. Jeder Schnabel zeigt in eine Richtung, und unter jedem steht ein Wort.',
    ziel: 'Folge den Rabenzeichen zum versteckten Treffpunkt.',
    hinweis: 'Am Waldweg, nicht weit vom Südrand des Dunkelwalds',
    orte: [{ id: 'rabennest', name: 'Rabennest', x: 30, z: 46, r: 9, geheim: true }],
    bauten: (bau) => {
      bau.an(30, 45, 0, () => bau.lagerfeuer())
      bau.an(24.5, 43, 0.9, () => bau.zelt())
      bau.an(36, 43, -0.8, () => bau.zelt())
      bau.an(35, 50, 0, () => { bau.kiste(0, 0, 0.9, 0.4); bau.kiste(1, 0.4, 0.7, 1); bau.fass(-0.9, 0.5) })
    },
    geber: {
      x: -4, z: 98, ding: 'rabe', blick: 0.4, wer: 'Schwarzer Rabe', aktion: 'Zeichen untersuchen', weit: 15, zeichenHoch: 2.3,
      text: ['Ein Rabe, in das helle Holz geritzt und mit Ruß geschwärzt. Kein Kind war das. Die Kerben sind frisch.', 'Der Schnabel zeigt nach Westen, tiefer in den Wald. Darunter steht ein einzelnes Wort: „Wer“.'],
      ja: 'Dem Schnabel folgen', dann: 'Wo ein Rabe sitzt, sitzt meistens noch einer.', nein: 'Weitergehen', sonst: 'Der Rabe bleibt sitzen.',
    },
    schritte: [
      { text: 'Folge den Rabenzeichen an den Bäumen', kette: true, punkte: [
        rabe(-22, 70, 0.6, ['Der zweite Rabe. Sein Schnabel zeigt nach Osten, zum Fluss hinunter. Darunter das Wort „schweigt“.']),
        rabe(6, 52, -0.8, ['Der dritte Rabe sitzt auf einem Stumpf voller Wachs. Hier haben Leute gewartet. Schnabel nach Osten. Das Wort: „hört“.']),
        rabe(18, 38, 0.8, ['Der letzte Rabe hat keinen Schnabel, sondern ein offenes Auge. Das Wort darunter: „alles“. Von Süden riecht es nach Rauch.']),
      ] },
      { text: 'Nenne am versteckten Treffpunkt die Losung', punkte: [
        {
          x: 30, z: 48.6, person: 'jaeger', da: true, blick: 0, aktion: 'Die Vermummte ansprechen', wer: 'Vermummte Frau', text: ['Halt. Drei Bögen zeigen gerade auf deinen Rücken. Wer die Bäume lesen kann, kennt auch den Satz.', 'Also?'],
          wahl: [
            { text: '„Der Rabe fliegt bei Nacht.“', wert: 'nacht', antwort: ['Hübsch. Aber geraten. Geh zurück und lies noch einmal, Fremder.'], spaeter: true },
            { text: '„Wer schweigt, hört alles.“', wert: 'losung', antwort: ['… Und er spricht es aus, als hätte er es verstanden. Senkt die Bögen.', 'Ich bin Maela. Wir sind die Raben. Köhler, Jäger, zwei Deserteure und ein Koch, der nicht kochen kann. Wir zählen Malrecs Wagen, und eines Tages halten wir sie an.', 'Du bist der aus Schattenhain. Dann haben wir denselben Weg.'] },
            { text: '„Für den König!“', wert: 'koenig', antwort: ['Welchen? Den, der schläft, oder den, der für ihn unterschreibt? Lies die Bäume noch einmal.'], spaeter: true },
          ],
        },
      ] },
    ],
    belohnung: { ep: 105, muenzen: 25, nebeltraenke: 1 },
  },
  {
    id: 'bote', haupt: '2.5', name: 'Der schweigende Bote', stufe: 2,
    auftakt: 'Suche nördlich des Flusses nach dem verschollenen Boten',
    text: 'Ein Bote der Raben ist seit zwei Tagen überfällig. Er trägt eine verschlüsselte Nachricht über Malrecs Truppen, und er kann nicht einmal um Hilfe rufen.',
    ziel: 'Rette den Boten und lass die Nachricht entschlüsseln.',
    hinweis: 'Nördlich des Flusses, südwestlich des Gefangenenlagers',
    geber: {
      x: -26, z: -52, person: 'bote', wach: false, blick: 0.7, wer: 'Schweigender Bote', aktion: 'Dem Verletzten helfen', weit: 22,
      text: ['(Der Mann hat eine alte Narbe quer über der Kehle. Er öffnet den Mund, aber es kommt kein Ton. In seinem Bein steckt ein Bolzen.)', '(Er zeichnet einen Raben in die Erde. Dann hebt er drei Finger und zeigt nach Norden. Dann hält er sich die Hand ans Ohr.)'],
      ja: 'Drei Verfolger. Verstanden.', dann: '(Er nickt und zieht ein Messer, das für Äpfel gemacht ist.)',
    },
    schritte: [
      { text: 'Halte die Verfolger des Boten auf', start: { x: -26, z: -53, r: 11 }, ruf: 'Hunde bellen. Die Verfolger sind da', wellen: [
        [{ art: 'spaeher', x: -30, z: -72 }, { art: 'schwert', x: -20, z: -72 }, { art: 'soeldner', x: -14, z: -66 }],
      ] },
      { text: 'Versorge den Boten und nimm die Nachricht', rueckkehr: ['(Er presst die Zähne zusammen, während Lorian den Bolzen herauszieht. Dann holt er einen Streifen Leder aus dem Stiefel.)', '(Auf dem Leder stehen Zeichen, keine Buchstaben. Er zeigt auf den Raben in der Erde, dann nach Süden, über den Fluss.)'], punkt: { aktion: 'Bolzen entfernen' } },
      { text: 'Bring die Nachricht zum Rabennest im Süden', punkte: [
        { x: 33.4, z: 47, person: 'moench', blick: -0.9, aktion: 'Die Nachricht übergeben', wer: 'Fenn der Schreiber', text: ['Jorge lebt? Gut. Er ist der einzige Bote, der noch nie zu viel gesagt hat.', 'Das ist unsere Rabenschrift. Der Schlüssel steckt in den drei Steinvögeln dort drüben. Jorge hat ihn mit aufgeschrieben: „Der erste sieht die Sonne aufgehen. Der zweite sieht sie untergehen. Der dritte sieht sie nie.“'] },
      ] },
      { text: 'Stelle die drei Steinvögel nach dem Hinweis ein', art: 'raetsel', typ: 'dreh', sagt: 'Die Zeichen auf den Sockeln ergeben einen Schlüssel', teile: [
        { x: 24, z: 51.5, start: 3, ziel: 1 }, { x: 27, z: 53.5, start: 1, ziel: 3 }, { x: 30, z: 54.5, start: 2, ziel: 0 },
      ] },
      { text: 'Lass Fenn die Nachricht vorlesen', punkte: [
        { x: 33.4, z: 47, gespraech: true, aktion: 'Fenn zuhören', wer: 'Fenn der Schreiber', text: ['Jetzt spricht es. „Drei Kompanien nach dem Dorf am Fluss. Eine nach Eisenklamm, mit Schmieden. Sammeln bis zum ersten Frost.“', 'Schmiede. Er holt sich keine Gefangenen, Lorian. Er holt sich Handwerker. Das wird kein Raubzug. Das wird ein Heer.'] },
      ] },
    ],
    belohnung: { ep: 110, muenzen: 30, kraeuter: 2, pfeile: 10 },
  },
  {
    id: 'verlorene', haupt: '2.6', name: 'Die Brücke der Verlorenen', stufe: 3,
    auftakt: 'Sprich mit den Flüchtlingen nordöstlich der alten Steinbrücke',
    text: 'Dutzende Menschen verstecken sich im Dunkelwald und können nicht hinaus: Königliche Soldaten halten die alte Steinbrücke und kontrollieren jeden, der hinüberwill.',
    ziel: 'Befreie die Brücke und bring die Flüchtlinge ans andere Ufer.',
    hinweis: 'Im Wald nordöstlich der alten Steinbrücke',
    geber: {
      x: -20, z: -46, person: 'wirtin', blick: 2.4, geht: true, wer: 'Odila',
      text: ['Neun Tage im Wald. Wir essen Wurzeln und nennen es Suppe. Drüben ist die Straße nach Süden, dort sucht uns keiner.', 'Aber auf der Brücke steht jetzt ein Hauptmann mit seinen Leuten. Wer hinüberwill, muss seinen Namen sagen. Wer seinen Namen sagt, kommt nicht hinüber.'],
      ja: 'Die Brücke wird frei.', dann: 'Dann packe ich. Das dauert nicht lange. Es ist ein Topf.',
    },
    schritte: [
      { text: 'Vertreibe die Soldaten von der alten Steinbrücke', ruhig: true, sagt: 'Die Brücke ist frei. Odila wartet im Wald auf dich', wellen: [[
        { art: 'hauptmann', x: -48.5, z: -12, blick: 2.4 }, { art: 'schwert', x: -42, z: -21, blick: 2.4 }, { art: 'schwert', x: -39.5, z: -19, blick: 2.4 }, { art: 'bogen', x: -53.5, z: -7, blick: 2.4 }, { art: 'soeldner', x: -56, z: -9, blick: 2.4 },
      ]] },
      { text: 'Begleite die Flüchtlinge über die Brücke nach Süden', art: 'begleite', von: { x: -20, z: -46 }, nach: { x: -60, z: 34, r: 7 },
        leute: [{ person: 'wirtin', name: 'Odila' }, { person: 'knecht', name: 'Bertram', z: -44 }, { person: 'kind', name: 'Lütte', z: -48 }],
        wachen: [{ art: 'spaeher', x: -64, z: 8, weg: [[-64, 8], [-54, 14]] }, { art: 'schwert', x: -58, z: 19, blick: 3 }] },
      { text: 'Sprich mit Odila', punkte: [
        { x: -60, z: 36, person: 'wirtin', blick: 3, aktion: 'Mit Odila sprechen', wer: 'Odila', text: ['Straße. Richtige, echte Straße. Ich hätte nie gedacht, dass ich einmal einen Pflasterstein küssen will.', 'Die anderen kommen heute Nacht nach, jetzt, wo der Weg frei ist. Wie heißt die Brücke eigentlich? Alte Steinbrücke? Nein. Ab heute heißt sie nach uns.'] },
      ] },
    ],
    belohnung: { ep: 125, muenzen: 35, traenke: 1 },
  },
]
