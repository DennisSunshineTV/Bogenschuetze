import { AUSRUESTUNG } from './ausruestung.js'

// Das Bogenschießen in Zahlen. Alles sind Faktoren auf einen gewöhnlichen Bogen, siehe GRUND.

/** Gewöhnlicher Bogen: Spannzeit in Sekunden, Pfeiltempo in m/s, Schaden, Dauer des Nachlegens und des Ladens der Armbrust. */
export const GRUND = { spannzeit: 1.8, tempo: 58, schaden: 48, nachlegen: 0.5, laden: 2.2 }
/** Erdanziehung in m/s², wie in Wirklichkeit. */
export const ERDE = 9.81
export const KOPFTREFFER = 3.2

/**
 * pfeil: Schaden. tempo: Pfeiltempo und damit Reichweite. spannen: wie schnell er gespannt ist.
 * streuung: Abweichung des Pfeils. schwanken: Unruhe beim Zielen. zoom: stärkster Zielzoom.
 */
export const BAUARTEN = {
  jagd: { name: 'Jagdbogen', text: 'schnell und leicht', pfeil: 0.85, spannen: 1.5, tempo: 0.93, streuung: 1, schwanken: 0.75, zoom: 2 },
  lang: { name: 'Langbogen', text: 'hohe Reichweite und Schaden', pfeil: 1.15, spannen: 0.88, tempo: 1.2, streuung: 0.9, schwanken: 1, zoom: 3 },
  krieg: { name: 'Kriegsbogen', text: 'stark gegen Rüstungen, schwer zu spannen', pfeil: 1.2, spannen: 0.72, tempo: 1.08, durchschlag: 1.9, streuung: 1, schwanken: 1.3, zoom: 2.5 },
  komposit: { name: 'Kompositbogen', text: 'schnell und vielseitig', pfeil: 1.05, spannen: 1.25, tempo: 1.1, streuung: 0.8, schwanken: 0.85, zoom: 2.5 },
  meister: { name: 'Meisterbogen', text: 'besonders präzise', pfeil: 1.15, spannen: 1.05, tempo: 1.2, streuung: 0.12, schwanken: 0.35, zoom: 4 },
  armbrust: { name: 'Armbrust', text: 'sofort bereit, starker Durchschlag, langsames Laden (R)', pfeil: 1.5, spannen: 1, tempo: 1.12, durchschlag: 2, streuung: 0.6, schwanken: 0.6, zoom: 2 },
}

/**
 * Schlüssel: Feld im Spielstand. schaden, tempo, durchschlag: Faktoren. luft: Luftwiderstand je Meter.
 * heil: Der Pfeil lässt sich wieder aufheben. farbe: Zeichen in der Anzeige.
 */
export const PFEILE = {
  pfeile: { art: 'holz', name: 'Holzpfeile', einer: 'Holzpfeil', text: 'Leicht und überall zu bekommen', schaden: 1, tempo: 1, luft: 0.0022, heil: true, farbe: '#d9b98a' },
  schwerpfeile: { art: 'schwer', name: 'Schwere Pfeile', einer: 'Schwerer Pfeil', text: 'Viel Schaden, werfen Gegner zurück, fallen aber früher', schaden: 1.55, tempo: 0.8, luft: 0.0012, durchschlag: 1.2, heil: true, farbe: '#aab4bd' },
  durchpfeile: { art: 'durch', name: 'Durchschlagspfeile', einer: 'Durchschlagspfeil', text: 'Gehen durch Rüstung, Schild und mehrere Gegner', schaden: 1.05, tempo: 1.05, luft: 0.0016, durchschlag: 3, heil: true, farbe: '#7fc0ff' },
  brandpfeile: { art: 'brand', name: 'Brandpfeile', einer: 'Brandpfeil', text: 'Setzen Ziele und Boden in Brand', schaden: 0.8, tempo: 0.9, luft: 0.0032, farbe: '#ff9346' },
  giftpfeile: { art: 'gift', name: 'Giftpfeile', einer: 'Giftpfeil', text: 'Schwächen und verlangsamen das Ziel lange', schaden: 0.6, tempo: 1, luft: 0.0022, farbe: '#8fe06a' },
  seilpfeile: { art: 'seil', name: 'Seilpfeile', einer: 'Seilpfeil', text: 'Fesseln Gegner oder spannen ein Kletterseil an einem Hochsitz', schaden: 0.3, tempo: 0.82, luft: 0.004, farbe: '#e6d3a0' },
  sternpfeile: { art: 'stern', name: 'Spezialpfeile', einer: 'Spezialpfeil', text: 'Sterneneisen: zerspringt beim Aufschlag und trifft alles ringsum', schaden: 1, tempo: 1, luft: 0.002, farbe: '#a8c4ff' },
  bolzen: { art: 'bolzen', name: 'Bolzen', einer: 'Bolzen', text: 'Kurz und schwer, nur für die Armbrust', schaden: 1, tempo: 1, luft: 0.0026, heil: true, farbe: '#c9a0a0' },
}
/** Alles, was auf eine Bogensehne passt. Bolzen gehören zur Armbrust. */
export const PFEILARTEN = Object.keys(PFEILE).filter((k) => k !== 'bolzen')
/** Was gerade verschossen wird. */
export const munition = (s) => (AUSRUESTUNG[s.bogen]?.bauart === 'armbrust' ? 'bolzen' : s.pfeilart)
/** Besondere Pfeile zu Beginn: keine. Lorian startet nur mit 20 Holzpfeilen, alles andere findet, kauft oder baut er im Spiel. */
export const ERSTE_PFEILE = { schwerpfeile: 0, durchpfeile: 0, brandpfeile: 0, giftpfeile: 0, seilpfeile: 0, sternpfeile: 0 }

/** Pfeile am Lagerfeuer: Holzpfeile aus Holz und Federn, besondere Pfeile meist aus Holzpfeilen. aus: verbrauchter Vorrat. */
export const REZEPTE = [
  { id: 'pfeile', gibt: { pfeile: 5 }, aus: { holz: 1, federn: 2 } },
  { id: 'schwer', gibt: { schwerpfeile: 3 }, aus: { holz: 1, steine: 2, federn: 1 } },
  { id: 'durch', gibt: { durchpfeile: 2 }, aus: { holz: 1, steine: 2, federn: 1 } },
  { id: 'brand', gibt: { brandpfeile: 3 }, aus: { pfeile: 3, felle: 1 } },
  { id: 'gift', gibt: { giftpfeile: 3 }, aus: { pfeile: 3, gift: 1 } },
  { id: 'seil', gibt: { seilpfeile: 1 }, aus: { pfeile: 1, seil: 1 } },
  { id: 'bolzen', gibt: { bolzen: 4 }, aus: { holz: 1, steine: 1 } },
]

/** Alle Bögen, die Lorian besitzt. Jagdbogen und einfachen Langbogen hat er von Anfang an. */
/** Den Einfachen Langbogen hat Lorian immer; alle anderen Bögen (auch den Jagdbogen) findet er, etwa in Truhen. */
export const boegenVon = (s) => ['langbogen', ...s.ausruestung.filter((id) => AUSRUESTUNG[id]?.art === 'bogen')]

const guete = (id) => {
  const a = AUSRUESTUNG[id]
  const b = BAUARTEN[a.bauart]
  if (a.bauart === 'armbrust') return 0 // ergänzt den Bogen, ersetzt ihn aber nie von selbst
  return (a.pfeil ?? 1) * (a.spannen ?? 1) * b.pfeil * Math.sqrt(b.spannen)
}
export const besser = (a, b) => guete(a) > guete(b)

/** Der getragene Bogen. Ältere Spielstände haben keinen gewählt, dort ist es der beste. */
export function bogenVon(s) {
  const alle = boegenVon(s)
  return alle.includes(s.bogen) ? s.bogen : alle.reduce((a, b) => (besser(b, a) ? b : a))
}

/** Werte eines Bogens für die Anzeige, jeweils 1 = gewöhnlich. */
export function bogenWerte(id) {
  const a = AUSRUESTUNG[id]
  const b = BAUARTEN[a.bauart]
  return { schaden: (a.pfeil ?? 1) * b.pfeil, tempo: a.bauart === 'armbrust' ? 0.35 : (a.spannen ?? 1) * b.spannen, weite: b.tempo ** 2, ruhe: 1 / (0.5 * b.streuung + 0.5 * b.schwanken) }
}

/** Fall eines Pfeils nach der Strecke d mit Anfangstempo v und Luftwiderstand k. */
export function fall(d, v, k) {
  const t = (Math.exp(k * d) - 1) / (k * v)
  return 0.5 * ERDE * t * t
}
