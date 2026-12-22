// Die letzte Filmsequenz des Spiels, zusammengesetzt aus den Entscheidungen der Kapitel 8 bis 10.

const HELL = { wetter: 'klar', musik: 'sieg' }
const DUNKEL = { wetter: 'gewitter', musik: 'ruhig' }
const HOF = { von: [0, 7, 40], nach: [0, 12, 41], blick: [0, 14, 6], dauer: 14 }
const BRUECKE = { von: [24, 6, 104], nach: [14, 9, 112], blick: [0, 5, 84], dauer: 14 }

const REICH = {
  ysolde: [
    'Als die Sonne über Nachtfels aufgeht, trägt Ysolde den schwarzen Reif nicht auf dem Kopf, sondern in der Hand. Brennar, der Schmied vom Fluss, macht daraus eine neue Krone. Sie ist kleiner.',
    'Die Zellen werden zugemauert, die Mauern bleiben. Zum ersten Mal schickt Valenfurt der Grenzwacht Brot, und zwar jeden Monat. Die Königin unterschreibt die Liste selbst.',
  ],
  rat: [
    'Vier Stücke schwarzes Eisen: eines nach Birkenried, eines zu den Bergleuten, eines nach Valenfurt, eines auf die Gräber der Grenzwacht. Damit es keiner je wieder zusammensetzt.',
    'Der erste Rat von Avaron tagt im Heerlager, auf Mehlsäcken. Schulzin Marte leitet ihn. Nach zwei Stunden streiten sie über Brückenzölle. Ysolde lächelt die ganze Zeit.',
  ],
  lorian: [
    'In dieser Nacht verlässt niemand die Festung. Ysolde reitet im Morgengrauen, ohne Abschied. Edric gibt sein Schwert ab. Die Krähe schreibt den letzten Satz nicht zu Ende.',
    'Man sagt, der neue Herr von Nachtfels sei gerecht. Man sagt es leise. Und wenn er abends auf der Mauer steht, den Bogen in der Hand, dann weiß keiner im Tal, worauf er wartet.',
  ],
}

export function endeFilm(spiel) {
  const { wahl } = spiel.stand
  const dunkel = wahl.krone === 'lorian'
  const art = dunkel ? DUNKEL : HELL
  const [reich1, reich2] = REICH[wahl.krone] ?? REICH.ysolde
  const folgen = [
    wahl.urteil === 'gnade'
      ? 'Malrec steht in Valenfurt vor Gericht. Es dauert elf Wochen, weil jeder sprechen darf, der jemanden verloren hat. Er hört allen zu.'
      : 'Malrec liegt in der Gruft der Grenzwacht, in dem Grab, das fünfzehn Jahre leer stand. Seinen Namen hat jemand zu Ende geschrieben.',
    wahl.verhoer === 'gnade'
      ? 'Grauwalds Aussage füllt drei Bücher. Danach kann niemand mehr behaupten, er habe von nichts gewusst.'
      : 'Von Grauwalds Verrat bleibt nur, was Lorian erzählt. Manche glauben es bis heute nicht.',
  ]
  const soldaten =
    wahl.r_deserteure === 'schattenhain'
      ? 'Die Männer, die in Schattenhain dabei waren, gehen zurück und bauen die Häuser wieder auf. Sie bitten nicht um Verzeihung. Sie bringen Balken.'
      : wahl.r_deserteure
        ? 'Die Fahnenflüchtigen werden die neue Grenzwacht. Ihre Röcke haben sie selbst gefärbt.'
        : 'An der Grenze stehen wieder Wachen. Diesmal schickt ihnen jemand Brot.'
  const leute = [
    dunkel ? '' : soldaten,
    wahl.r_berg ? 'Die Bergleute von Eisenklamm schließen ihre Mine und öffnen eine Schenke. Sie heißt „Zum offenen Tor“.' : '',
    wahl.koenig ? 'König Aldric züchtet Rosen. Schlecht, sagt die Hofärztin, aber mit Hingabe.' : 'König Aldric wird im Palastgarten begraben, unter den Rosen, zwischen denen nie Königskraut gepflückt wurde.',
  ].filter(Boolean).join(' ')
  // Auch nach dem Film bleibt es Morgen, oder eben Nacht.
  const bleibt = (s) => Object.assign(s.vorFilm, { stunde: dunkel ? 1 : 7.5, lage: s.himmelslauf.lage, wert: { ...s.himmelslauf.wert } })
  return [
    { von: [0, 3.4, -54], nach: [0, 2.8, -62], blick: [0, 4, -88], dauer: 7, musik: art.musik, text: dunkel ? 'Der Bogenschütze aus Schattenhain setzt sich.' : 'Im Thronsaal von Nachtfels brennt zum ersten Mal Licht, das niemand befohlen hat.' },
    { ...HOF, ...art, stunde: dunkel ? 0.5 : 6.9, text: reich1 },
    { von: [-24, 13, 78], nach: [-14, 11, 74], blick: [6, 6, 30], dauer: 15, ...art, stunde: dunkel ? 0.7 : 7.2, text: folgen.join(' ') },
    { von: [-20, 5, 118], nach: [-10, 4, 124], blick: [8, 2, 110], dauer: 15, ...art, stunde: dunkel ? 0.8 : 7.5, text: leute },
    { ...BRUECKE, ...art, stunde: dunkel ? 1 : 7.8, text: reich2 },
    { von: [40, 34, 116], nach: [54, 46, 126], blick: [0, 14, 0], dauer: 10, ...art, stunde: dunkel ? 1 : 8, tu: bleibt, text: dunkel ? 'Avaron ist nicht frei. Es hat nur einen neuen Schatten.' : 'Und Lorian? Der geht nach Hause. In Schattenhain ist viel zu tun.' },
  ]
}
