// Was in einem Gebiet neu ist, wenn Lorian nach dem Ende des Kapitels zurückkehrt:
// eine Seite der Chronik, die die Krähe schreibt, und Versprengte, die die Wege unsicher machen.

const WER = 'Chronik von Avaron'
/** kapitel: { x, z, y, hinweis, text }. Der Hinweis steht in der Aufgabe. */
export const CHRONIK = {
  1: { x: 9, z: -23, hinweis: 'vor der Kirche von Schattenhain', text: ['Schattenhain, im ersten Winter danach. Jemand hat an der Kirchentür einen Kranz aufgehängt, für jeden Namen ein Zweig.', 'Siebenundvierzig Zweige. Ich habe sie gezählt und dann noch einmal. Danach habe ich angefangen zu schreiben. – K.'] },
  2: { x: 26, z: -28, hinweis: 'am verlassenen Wachturm', text: ['Im Dunkelwald bauen sie die Käfige ab und machen Hühnerställe daraus. Der Müller sagt, das sei das erste Mal, dass ihm ein Käfig gefällt.'] },
  3: { x: -20, z: 8, hinweis: 'auf dem Markt am Fluss', text: ['Im Dorf am Fluss streiten sie wieder über Fischpreise. Lautstark, stundenlang, ohne sich umzusehen, ob jemand zuhört.', 'Ich habe nie etwas Schöneres gehört.'] },
  4: { x: 4, z: 8, hinweis: 'am Vorposten unter Eisenklamm', text: ['Eisenklamm steht leer. Die Zugbrücke bleibt unten, haben die Bergleute beschlossen. Ein Tor, das sich nicht mehr schließen lässt, ist nur noch ein Dach gegen den Regen.'] },
  5: { x: 3, z: 128, hinweis: 'am Rand des Nebelmoors', text: ['Drei Jahre habe ich hier im Schilf gewohnt und mich für tot ausgegeben. Es war nicht schwer. Schwer war, damit wieder aufzuhören.'] },
  6: { x: 4, z: 122, hinweis: 'in der Schwarzen Schlucht', text: ['Die Mönche, die den Kerker einst gruben, nannten ihn „Haus der Stille“. Edric hat das Schild abgenommen. Er sagt, er habe genug Stille gehabt.'] },
  7: { x: 5, z: 84, hinweis: 'hinter dem Südtor von Valenfurt', text: ['Valenfurt zündet seine Laternen wieder an, auch im Armenviertel. Die Ratskanzlei hat die Akten der Spitzel öffentlich verbrannt.', 'Vorher haben sie mich hineinsehen lassen. Meine war die dickste. Ich gebe zu, ich war ein wenig stolz.'] },
  8: { x: 5, z: 104, hinweis: 'vor dem Gartentor des Palasts', text: ['Die Gärten stehen jetzt jedem offen. Gestern hat ein Kind aus dem Armenviertel den Gärtner gefragt, warum die Rosen Zäune haben.', 'Heute haben sie keine mehr.'] },
  9: { x: 3, z: 70, hinweis: 'auf der Straße zum weiten Feld', text: ['Auf dem Feld vor Nachtfels haben die Bauern jedes Grab mit Steinen eingefasst, damit der Pflug es im Frühjahr nicht trifft. Niemand hat es ihnen gesagt.'] },
  10: { x: 5, z: 100, hinweis: 'vor der Zugbrücke von Nachtfels', text: ['Zuletzt Nachtfels. Eine Festung ist nur ein Haus, in dem jemand Angst hatte.', 'Ich habe alles aufgeschrieben, wie es war, auch das, was keinem gefällt. Den Anfang macht ein Satz: „In Schattenhain lebte ein Jäger.“ Den Schluss lasse ich offen. Er gehört dir. – K.'] },
}

const VERSPRENGTE = ['bandit', 'banditbogen', 'bandit', 'spaeher', 'soeldner']

/** Gilt als erledigt, sobald das Kapitel abgeschlossen ist. */
export const NACH_DEM_ENDE = 'kapitel:fertig'

/** Ergänzt ein Kapitel um die Nebenaufgabe, die nach seinem Abschluss dazukommt. */
export function mitRueckkehr(kap) {
  const c = CHRONIK[kap.KAPITEL.nummer]
  if (!c) return kap
  const { x, z, y, text, hinweis } = c
  const nach = NACH_DEM_ENDE
  return {
    ...kap,
    PUNKTE: [...kap.PUNKTE, { id: 'chronik', chronik: true, nach, markiert: true, aufgabe: 'chronik', x, z, y, radius: 2, sammel: 'dokument', aktion: 'Chronikseite lesen', wer: WER, text }],
    AUFGABEN: [...kap.AUFGABEN, { id: 'chronik', text: `Finde die Chronikseite ${hinweis}`, ziel: 1, nach, freiwillig: true }],
  }
}

/** Fünf Versprengte auf den Posten früherer Gegner, bei jedem Besuch andere. */
export function versprengte(kap, spieler) {
  const posten = kap.SOLDATEN.filter((d) => !d.fest && !d.erscheint && d.weg.every(([x, z]) => Math.hypot(x - spieler.x, z - spieler.z) > 30))
  return VERSPRENGTE.flatMap((art, i) => {
    if (!posten.length) return []
    const [d] = posten.splice(Math.floor(Math.random() * posten.length), 1)
    return [{ id: `streuner${i}`, art, weg: d.weg, y: d.y, blick: d.blick }]
  })
}
