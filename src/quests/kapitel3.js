// Nebenquests im Dorf am Fluss. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel3.js'

export const QUESTS = [
  ...HAUPT,
  {
    id: 'muehle', name: 'Die kaputte Wassermühle', stufe: 1, schaltet: 'muehleLaeuft',
    text: 'Das große Rad steht still. Soldaten haben die Teile verstreut, damit niemand ohne ihre Erlaubnis mahlt.',
    ziel: 'Sammle die Bauteile und hilf dem Müller, das Mühlrad wieder in Gang zu setzen.',
    hinweis: 'Am Ostufer, gleich bei der Wassermühle',
    geber: {
      x: 33.5, z: 13, person: 'mueller', blick: 1.2, wer: 'Müller Tobbe',
      text: ['Hörst du das? Nein. Eben. Vierzig Jahre Klappern, und jetzt ist es still. Ich schlafe seit Wochen nicht.', 'Sie haben mir das Zahnrad, die Welle und den Hammer weggenommen und in die Büsche geworfen. Aus Bosheit. Es war nicht einmal ein Befehl.'],
      ja: 'Ich suche die Teile.', dann: 'Das Zahnrad ist das runde. Ich sage es nur, weil der letzte Helfer mit einem Wagenrad kam.',
    },
    schritte: [
      { text: 'Finde Zahnrad, Welle und Hammer am Ostufer', suche: { x: 52, z: 8, r: 34 }, punkte: [
        { x: 60, z: -12, ding: 'zahnrad', aktion: 'Zahnrad aufheben' }, { x: 60, z: 33, ding: 'welle', aktion: 'Welle aufheben' }, { x: 33, z: -20, ding: 'werkzeug', aktion: 'Hammer aufheben' },
      ] },
      { text: 'Bring dem Müller die Bauteile', rueckkehr: ['Rad, Welle, Hammer. Halt mal hier. Nein, da. Nicht den Daumen!', 'Sie läuft! Hörst du? Klapp, klapp, klapp. Heute Nacht schlafe ich wie ein Stein. Der Händler auf dem Markt soll dir von jetzt an weniger abnehmen, das regle ich.'] },
    ],
    belohnung: { ep: 90, muenzen: 30, rabatt: 5 },
  },
  {
    id: 'schmied', name: 'Der Auftrag des Schmieds', stufe: 1,
    text: 'Der Dorfschmied könnte eine Klinge schmieden, die ihren Namen verdient. Ihm fehlen nur Eisenerz, Holz und Leder.',
    ziel: 'Beschaffe Eisenerz, Holz und Leder für eine neue Waffe.',
    hinweis: 'Im Dorf, neben der Schmiede',
    geber: {
      x: -11.5, z: 9, person: 'junge', blick: -1.2, wer: 'Lehrling Finn',
      text: ['Der Meister redet nicht gern, wenn er hämmert. Also rede ich. Er will dir eine Klinge machen. Eine richtige.', 'Aber die Soldaten haben das gute Eisen beschlagnahmt. Im Nordwesten liegt Erz im Boden, bei den Hügeln. Dazu Hartholz und Leder vom Bauernhof im Süden. Der Bauer weiß Bescheid.'],
      ja: 'Ich besorge alles.', dann: 'Zweimal Erz, einmal Holz, einmal Leder. Ich habe es aufgeschrieben, aber ich kann noch nicht schreiben.',
    },
    schritte: [
      { text: 'Beschaffe Eisenerz, Hartholz und Leder', punkte: [
        { x: -62, z: -78, ding: 'erz', aktion: 'Eisenerz brechen' }, { x: -47, z: -88, ding: 'erz', aktion: 'Eisenerz brechen' },
        { x: -44, z: -68, sammel: 'holz', aktion: 'Hartholz nehmen' }, { x: -74, z: 62, ding: 'leder', aktion: 'Leder nehmen' },
      ] },
      { text: 'Bring das Material zur Schmiede', rueckkehr: ['Meister! Er hat alles! Er nickt. Das ist viel, bei ihm.', 'Hier, die Klinge. Er sagt … nein, er sagt nichts. Aber er hat sie zweimal poliert. Bei mir poliert er nie.'] },
    ],
    belohnung: { ep: 90, ausruestung: 'flussklinge', muenzen: 10 },
  },
  {
    id: 'lina', name: 'Die verschwundene Fischerstochter', stufe: 2,
    text: 'Lina wollte nur nach den Reusen sehen. Das war gestern Abend. Ihre Mutter steht seitdem am Hafen.',
    ziel: 'Suche entlang des Flusses nach dem Mädchen und begleite es sicher nach Hause.',
    hinweis: 'Am Fischereihafen, bei den Booten',
    geber: {
      x: 7, z: 58, person: 'baeuerin', blick: -0.8, wer: 'Fischersfrau Gesa',
      text: ['Sie heißt Lina. Neun Jahre, blonde Haare, redet ohne Punkt. Sie wollte flussabwärts, zu den hinteren Reusen.', 'Alle sagen, sie kommt schon wieder. Alle sagen das und sehen mich nicht an.'],
      ja: 'Ich gehe den Fluss entlang.', dann: 'Ruf ihren Namen. Sie antwortet immer. Das ist ja das Schlimme.',
    },
    schritte: [
      { text: 'Folge dem Fluss nach Süden und suche nach Spuren von Lina', kette: true, punkte: [
        { x: 13, z: 94, ding: 'spur', blick: 2.8, aktion: 'Spuren untersuchen', wer: 'Spuren', text: ['Kleine nackte Füße im Schlamm. Sie hüpft auf einem Bein. Dann auf dem anderen.'] },
        { x: 22, z: 112, ding: 'amulett', aktion: 'Kette aufheben', wer: 'Linas Kette', text: ['Eine Kette aus Schneckenhäusern. Der Faden ist gerissen. Daneben Wolfsspuren, frisch.'] },
      ] },
      { text: 'Finde Lina am Ufer', punkte: [{ x: 32, z: 126, person: 'kind', da: true, wach: false, geht: true, blick: 0.6, aktion: 'Lina ansprechen', wer: 'Lina', text: ['Bist du ein Räuber? Du siehst aus wie ein Räuber. Aber wie ein netter.', 'Da waren Wölfe, und ich bin auf den Stein, und der Stein ist kalt, und ich habe ihnen Geschichten erzählt, bis sie eingeschlafen sind. Können wir jetzt heim?'] }] },
      { text: 'Begleite Lina zu ihrer Mutter', art: 'begleite', leute: [{ person: 'kind', name: 'Lina' }], von: { x: 32, z: 126 }, nach: { x: 7, z: 58, r: 6 }, wachen: [{ art: 'wolf', x: 8, z: 104 }, { art: 'wolf', x: 3, z: 98 }, { art: 'wolf', x: 14, z: 84 }] },
      { text: 'Sprich mit Gesa', rueckkehr: ['Lina! Du … wo sind deine Schuhe? Nein. Egal. Komm her.', 'Ich habe nicht viel. Aber was ich habe, ist deins. Und am Freitag gibt es Fisch, dein Leben lang.'] },
    ],
    belohnung: { ep: 110, muenzen: 25, traenke: 2 },
  },
  {
    id: 'dieb', name: 'Der Dieb auf dem Marktplatz', stufe: 2,
    text: 'Auf dem Markt verschwinden Geldbeutel. Die Goldschmiedin hat den Dieb gesehen, aber er ist schneller als sie. Und schneller als alle anderen.',
    ziel: 'Verfolge den Dieb durch die Gassen und hol die gestohlenen Wertsachen zurück.',
    hinweis: 'Auf dem Marktplatz im Dorf',
    geber: {
      x: -23, z: -10, person: 'marktfrau', blick: 0.4, wer: 'Goldschmiedin Mareike',
      text: ['Drei Ringe und eine Brosche. Aus der Auslage, vor meinen Augen. Er hat sich sogar verbeugt.', 'Dort drüben am Brunnen steht er noch und tut, als wäre er eine Säule. Geh langsam hin. Wenn er dich bemerkt, rennt er.'],
      ja: 'Er rennt nicht weit.', dann: 'Dann nimm die Beine in die Hand. Er hat zwei flinke und kein Gewissen, das bremst.',
    },
    schritte: [
      { text: 'Verfolge den Dieb und halte ihn fest', art: 'jage', person: 'schmuggler', wer: 'Der Dieb', tempo: 6.1, start: { x: -24, z: 10, blick: 1 }, weg: [
        [-20, 24], [-20, 40], [-34, 43], [-42, 34], [-47, 24], [-52, 10], [-52, -6], [-48, -14], [-32, -10], [-26, -20], [-14, -30], [-12, -50], [-34, -58], [-50, -44], [-60, -44],
      ] },
      { text: 'Bring die Wertsachen zurück', rueckkehr: ['Drei Ringe, eine Brosche und ein Holzlöffel. Der Löffel ist nicht meiner, aber ich nehme ihn.', 'Ich sage es den anderen Händlern. Wer hier Diebe fängt, zahlt keine Fremdenpreise mehr.'] },
    ],
    belohnung: { ep: 105, muenzen: 30, rabatt: 5 },
  },
  {
    id: 'turnier', name: 'Das Turnier der Bogenschützen', stufe: 3,
    text: 'Trotz allem hält der Osten sein Sommerturnier ab. Hella die Rote hat es dreimal gewonnen und sucht jemanden, der sie ins Schwitzen bringt.',
    ziel: 'Tritt gegen die besten Schützen der Region an und gewinne das Turnier.',
    hinweis: 'Auf der Schützenwiese im Osten, an der Straße zum Hohlweg',
    orte: [{ id: 'schuetzenwiese', name: 'Schützenwiese', x: 80, z: 4, r: 15 }],
    bauten: (bau) => {
      for (const [x, z] of [[67, -4], [67, 12]]) bau.an(x, z, 0.4, () => bau.fass(0, 0))
      bau.zaun([[70, -7.5], [92, -9]], 0.1)
    },
    statisten: [{ x: 65.5, z: 9.5, person: 'jaeger', blick: -1.6 }, { x: 64, z: 11, person: 'adliger', blick: -1.4 }, { x: 66, z: -6, person: 'buergerin', blick: -1.8 }],
    geber: {
      x: 64, z: 7, person: 'buerger', blick: -1.5, wer: 'Turniermeister Odo',
      text: ['Willkommen zum neunundvierzigsten Sommerturnier! Das fünfzigste feiern wir groß, falls es eines gibt.', 'Zehn Pfeile. Gold zählt zehn, Rot sieben, Weiß fünf, der Rand drei. Junker Falk kam auf 48 Punkte, Hella die Rote auf 56. Du musst sie schlagen, nicht erreichen.'],
      ja: 'Schreib mich auf.', dann: 'Name? „Niemand“. Der Dritte heute. Stell dich in den Kreis.',
    },
    schritte: [
      { text: 'Schieße im Turnier mehr als 56 Punkte', art: 'schiesse', los: 'Turnier beginnen', stand: { x: 68, z: 4 }, schuesse: 10, gegen: [['Junker Falk', 48], ['Hella die Rote', 56]], ziele: [
        { x: 82, z: 1, r: 0.65 }, { x: 86, z: 8, r: 0.65, h: 1.6 }, { x: 92, z: 3, r: 0.7, h: 1.8 },
      ] },
      { text: 'Hol dir den Siegerpreis ab', rueckkehr: ['Meine Damen, meine Herren: Niemand hat gewonnen! Nein, setzt euch wieder. Er heißt so.', 'Hella sagt, nächstes Jahr bringt sie dich um. Sie meint es herzlich. Der Langbogen gehört dir.'] },
    ],
    belohnung: { ep: 120, muenzen: 40, ausruestung: 'flussbogen', titel: 'fluss' },
  },
]
