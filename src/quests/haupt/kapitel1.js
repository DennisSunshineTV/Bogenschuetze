// Hauptquests 1.4 bis 1.6 in Schattenhain. Aufbau der Daten: siehe ../plan.js.
const O = Math.PI / 2

export const HAUPT = [
  {
    id: 'vermaechtnis', haupt: '1.4', name: 'Das Vermächtnis der Familie', stufe: 1,
    auftakt: 'Untersuche Lorians ehemaliges Elternhaus im Westen des Dorfes',
    text: 'Am Westrand von Schattenhain steht, was von Lorians Elternhaus übrig ist. Sein Vater hat dort etwas versteckt, über das er nie gesprochen hat.',
    ziel: 'Durchsuche das Elternhaus und finde die Aufzeichnungen des Vaters.',
    hinweis: 'Am Westrand von Schattenhain',
    orte: [{ id: 'elternhaus', name: 'Lorians Elternhaus', x: -54, z: -4, r: 8 }],
    bauten: (bau) => bau.an(-54, -4, 0, () => bau.brandruine(9, 7, false)), // Die Dachbalken liegen als Quest-Schutt und verschwinden nach dem Wegräumen
    geber: {
      x: -46.6, z: -4, ding: 'brett', blick: O, wer: 'Lorians Elternhaus', aktion: 'Türschild ansehen', weit: 16, zeichenHoch: 2.2,
      text: ['„Halvard, Bogner“. Das Schild hat Lorians Vater selbst geschnitzt. Dahinter ist nicht mehr viel.', 'Zwei Winter ist Vater tot. Am letzten Abend hat er auf die Wand hinter der Werkbank gezeigt und gesagt: „Wenn du es brauchst.“ Lorian hat nie nachgesehen.'],
      ja: 'Das Haus durchsuchen', dann: 'Jetzt brauche ich es, Vater.', nein: 'Noch nicht', sonst: 'Das Haus wartet. Es kann ja nirgends mehr hin.',
    },
    schritte: [
      { text: 'Durchsuche die Ruine des Elternhauses', kette: true, punkte: [
        { x: -51.4, z: -5.8, ding: 'schutt', aktion: 'Dachbalken beiseiteräumen', wer: 'Elternhaus', text: ['Unter den Balken liegt die Werkbank, auf der Lorian seinen ersten Bogen gebaut hat. Er war krumm. Vater hat ihn trotzdem aufgehängt.'] },
        { x: -55, z: -1.7, ding: 'brett', aktion: 'Loses Wandbrett lösen', wer: 'Wand hinter der Werkbank', text: ['Das Brett klingt hohl. Dahinter ein Fach im Stein, vom Feuer verschont. Und darin eine Truhe, auf der drei Kronen eingebrannt sind.'] },
      ] },
      { text: 'Öffne die versteckte Truhe des Vaters', punkte: [{ x: -56.8, z: -6.2, truhe: true, versteckt: true, blick: 0, aktion: 'Truhe des Vaters öffnen', gibt: { pfeile: 12, durchpfeile: 2 } }] },
      { text: 'Lies die Aufzeichnungen des Vaters', punkte: [
        { x: -53.2, z: -2.2, ding: 'buch', aktion: 'Aufzeichnungen lesen', wer: 'Halvards Aufzeichnungen', text: [
          '„Ich war elf Jahre königlicher Bogenschütze in Valenfurt. Meine Frau weiß es. Mein Sohn soll es erst erfahren, wenn er fragt.“',
          '„Im letzten Winter kam ein Brief von der Grenze: kein Brot, sieben Mann, Schnee bis an die Scharten. Ich habe ihn selbst in den Saal getragen. Man hat ihn unter einen Weinkrug gelegt.“',
          '„Am nächsten Morgen habe ich den Rock ausgezogen. Den Hauptmann, der den Brief schrieb, habe ich nie vergessen. Er hieß Malrec.“',
          'Die Schrift endet hier. Lorian liest den letzten Namen dreimal.',
        ] },
      ] },
    ],
    belohnung: { ep: 90, muenzen: 20 },
  },
  {
    id: 'verteidiger', haupt: '1.5', name: 'Der letzte Verteidiger', stufe: 2,
    auftakt: 'Suche hinter der Kirche nach dem letzten Verteidiger des Dorfes',
    text: 'Hartwin hat Lorian das Schießen beigebracht. Als die Soldaten kamen, stand er allein an der Barrikade hinter der Kirche, bis ihm die Pfeile ausgingen.',
    ziel: 'Rette Hartwin und erfahre, was hinter dem Überfall steckt.',
    hinweis: 'An der Barrikade nordöstlich der Kirche',
    bauten: (bau) => {
      bau.an(27, -41, 0.4, () => bau.karren())
      bau.an(22, -43, 0, () => { bau.kiste(0, 0, 0.9, 0.2); bau.kiste(1.1, 0.3, 0.7, 0.8); bau.fass(-1.2, 0.2) })
    },
    geber: {
      x: 24, z: -38, person: 'alter', wach: false, blick: 2.6, wer: 'Hartwin', aktion: 'Deinem Ausbilder helfen', weit: 20,
      text: ['Ellbogen höher, Junge. … Lorian? Du bist spät. Du warst immer spät.', 'Vierundzwanzig Pfeile hatte ich, zweiundzwanzig haben getroffen. Der Rest steckt in der Scheune. Und ein Spieß steckt in mir. Hörst du die Stiefel? Sie suchen den, der ihren Trupp aufgehalten hat.'],
      ja: 'Diesmal stehe ich an der Barrikade.', dann: 'Dann stell dich richtig hin. Schulter zum Ziel.',
    },
    schritte: [
      { text: 'Verteidige Hartwin gegen die zurückkehrenden Soldaten', start: { x: 24, z: -40, r: 11 }, ruf: 'Soldaten! Sie kommen von Norden', wellen: [
        [{ art: 'schwert', x: 21.5, z: -64 }, { art: 'schwert', x: 28, z: -63 }],
        [{ art: 'schwert', x: 16, z: -60 }, { art: 'schwert', x: 33, z: -60 }, { art: 'bogen', x: 25, z: -66 }],
      ] },
      { text: 'Sammle Heilkräuter für Hartwins Wunde', punkte: [[36, -44], [18, -54]].map(([x, z]) => ({ x, z, sammel: 'kraut', aktion: 'Heilkraut pflücken' })) },
      { text: 'Versorge Hartwin', rueckkehr: [
        'Fest ziehen. Fester. Ich habe dich drei Jahre lang Sehnen spannen lassen, das wirst du ja wohl können.',
        'Das war kein Raubzug, Lorian. Der Hauptmann hatte eine Liste. Sie haben jeden aufgeschrieben, der einen Bogen führen oder ein Eisen schmieden kann. Und am Ende fragten sie nach deinem Vater. Mit Namen und altem Rang.',
        'Jemand fürchtet Leute, die sich an früher erinnern. Nimm meinen Bogen. Jede Kerbe ist ein Schüler, der besser wurde. Deine fehlt noch. Ich war zu stolz, es dir zu sagen.',
      ], punkt: { aktion: 'Hartwins Wunde versorgen' } },
    ],
    belohnung: { ep: 100, ausruestung: 'lehrbogen', pfeile: 15 },
  },
  {
    id: 'zuflucht', haupt: '1.6', name: 'Ein sicherer Zufluchtsort', stufe: 2,
    auftakt: 'Sprich mit den Überlebenden westlich der Kirche',
    text: 'Einige Dorfbewohner haben sich hinter der Kirche versteckt. Im Nordwald liegt eine alte Köhlerlichtung, die kein Soldat kennt. Nur der Weg dorthin wird bewacht.',
    ziel: 'Begleite die Überlebenden zum geschützten Waldlager.',
    hinweis: 'Westlich der Kirche von Schattenhain',
    orte: [{ id: 'waldlager', name: 'Geschütztes Waldlager', x: -20, z: -122, r: 10, geheim: true }],
    bauten: (bau) => {
      bau.an(-20, -123, 0, () => bau.lagerfeuer())
      bau.an(-26, -124, 1.2, () => bau.zelt())
      bau.an(-15, -127, -0.6, () => bau.zelt())
      bau.an(-14, -119, 0, () => { bau.kiste(0, 0, 0.8, 0.3); bau.fass(1, 0.3) })
    },
    statisten: [
      { x: -22, z: -119.5, person: 'magd', blick: 2.6, kommt: 'q:zuflucht:1' },
      { x: -24, z: -120.6, person: 'junge', blick: 2.2, kommt: 'q:zuflucht:1' },
    ],
    geber: {
      x: -3, z: -37, person: 'muellerin', blick: 1.8, geht: true, wer: 'Müllerin Hanne',
      text: ['Leise! Sie zählen uns noch. Wer auf der Liste fehlt, den suchen sie heute Nacht.', 'Mein Mann hat früher Kohle gebrannt, oben im Nordwald. Die Lichtung findet keiner, der sie nicht kennt. Aber zwischen hier und dort laufen Soldaten, und wir haben zwei Mistgabeln und ein Kind.'],
      ja: 'Bleibt dicht hinter mir.', dann: 'Dann los. Der Junge hält den Mund, ich habe ihm einen Apfel gegeben.',
    },
    schritte: [
      { text: 'Bring die Überlebenden sicher zum Waldlager im Norden', art: 'begleite', von: { x: -3, z: -37 }, nach: { x: -20, z: -119, r: 7 },
        leute: [{ person: 'muellerin', name: 'Hanne' }, { person: 'magd', name: 'Jette', z: -35 }, { person: 'junge', name: 'Klein Bosse', z: -39 }],
        wachen: [{ art: 'schwert', x: -14, z: -66, weg: [[-14, -66], [-2, -70]] }, { art: 'schwert', x: -22, z: -82, blick: 3 }, { art: 'bogen', x: -12, z: -92, weg: [[-12, -92], [-24, -95]] }] },
      { text: 'Sprich im Waldlager mit Hanne', punkte: [
        { x: -18, z: -119.4, person: 'muellerin', blick: 3, aktion: 'Mit Hanne sprechen', wer: 'Müllerin Hanne', text: ['Riechst du das? Alte Kohle. Riecht wie zu Hause.', 'Hier hält uns keiner mehr auf einer Liste. Such die anderen, Lorian. Und wenn du sie hast: Wir haben ein Feuer und, seit eben, auch wieder Suppe.'], gibt: { kraeuter: 2 } },
      ] },
    ],
    belohnung: { ep: 110, muenzen: 25, traenke: 2 },
  },
]
