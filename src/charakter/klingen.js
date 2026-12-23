import { AUSRUESTUNG } from './ausruestung.js'

// Der Nahkampf in Zahlen. Schaden je Waffe steht hier, der Faktor hieb eines Stücks in ausruestung.js.

/**
 * dauer: Sekunden für einen leichten Hieb. weite: Reichweite in Metern. winkel: halber Schwung im Bogenmaß.
 * kraft: Ausdauer je leichtem Hieb. deckung: Anteil, den ein Block abfängt. hinterhalt: Faktor gegen Ahnungslose.
 * bricht: Auch leichte Hiebe gehen durch Schilde und Rüstung. beidhaendig: ohne Parierdolch.
 */
export const KLINGEN = {
  dolch: { name: 'Dolch', text: 'sehr schnell, tödlich aus dem Hinterhalt', schaden: 22, dauer: 0.38, weite: 1.9, winkel: 0.8, kraft: 8, deckung: 0.5, hinterhalt: 4 },
  kurz: { name: 'Kurzschwert', text: 'schnell und wendig', schaden: 29, dauer: 0.46, weite: 2.1, winkel: 1, kraft: 10, deckung: 0.7, hinterhalt: 3 },
  einhand: { name: 'Einhandschwert', text: 'ausgewogen, gute Deckung', schaden: 36, dauer: 0.56, weite: 2.4, winkel: 1.05, kraft: 13, deckung: 0.8, hinterhalt: 2.2 },
  lang: { name: 'Langschwert', text: 'weite Schwünge gegen mehrere Gegner, kostet Kraft', schaden: 50, dauer: 0.8, weite: 2.9, winkel: 1.5, kraft: 20, deckung: 0.85, hinterhalt: 2.2, beidhaendig: true },
  axt: { name: 'Axt', text: 'bricht Schilde und Rüstungen, schlechte Deckung', schaden: 45, dauer: 0.74, weite: 2.3, winkel: 0.9, kraft: 18, deckung: 0.5, hinterhalt: 2.2, bricht: true },
}

export const AUSDAUER = { voll: 100, erholung: 20, warten: 0.7, ausweichen: 20 }
/** Sekunden nach dem Heben der Waffe, in denen ein Block zum Konter wird. */
export const KONTERZEIT = 0.24

/** Alle Nahkampfwaffen, die Lorian besitzt. Der Jagddolch steckt immer an der Hüfte. */
export const klingenVon = (s) => ['jagddolch', ...(s.schwert ? ['soldatenschwert'] : []), ...s.ausruestung.filter((id) => AUSRUESTUNG[id]?.art === 'schwert')]

const guete = (id) => {
  const { schaden, dauer } = KLINGEN[AUSRUESTUNG[id].bauart]
  return ((AUSRUESTUNG[id].hieb ?? 1) * schaden) / Math.sqrt(dauer)
}
export const schaerfer = (a, b) => guete(a) > guete(b)

/** Die gezogene Waffe. Ältere Spielstände haben keine gewählt, dort ist es die beste. */
export function klingeVon(s) {
  const alle = klingenVon(s)
  return alle.includes(s.klinge) ? s.klinge : alle.reduce((a, b) => (schaerfer(b, a) ? b : a))
}

/** Werte für die Anzeige, jeweils von 0 bis 1. */
export function klingenWerte(id) {
  const { hieb = 1, bauart } = AUSRUESTUNG[id]
  const k = KLINGEN[bauart]
  return { schaden: Math.min(1, (k.schaden * hieb) / 125), tempo: 0.36 / k.dauer, weite: (k.weite - 1.2) / 1.7, deckung: k.deckung }
}
