// Wie lange die Meldungen unten rechts im Spiel stehen bleiben (Optionen → Spiel), in Sekunden. Standard 10.
// Der Wert liegt am globalen Objekt, damit Spiel und Optionen immer denselben sehen.
export const MELDEDAUER_MIN = 5
export const MELDEDAUER_MAX = 20
export const MELDEDAUER_STANDARD = 10
const SCHLUESSEL = 'bogenschuetze-meldedauer'
const ABLAGE = '__bogenschuetzeMeldedauer'

const begrenze = (n) => Math.min(MELDEDAUER_MAX, Math.max(MELDEDAUER_MIN, Math.round(n)))

export function leseMeldedauer() {
  if (globalThis[ABLAGE] == null) {
    let n = MELDEDAUER_STANDARD
    try {
      const roh = Number(localStorage.getItem(SCHLUESSEL))
      if (roh) n = begrenze(roh)
    } catch {
      /* Standard */
    }
    globalThis[ABLAGE] = n
  }
  return globalThis[ABLAGE]
}

export function speichereMeldedauer(n) {
  globalThis[ABLAGE] = begrenze(n)
  try {
    localStorage.setItem(SCHLUESSEL, String(globalThis[ABLAGE]))
  } catch {
    /* ohne Speicherrecht gilt es nur bis zum Neuladen */
  }
}
