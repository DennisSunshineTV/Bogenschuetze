// Schaden je Gegner- und Tierart, im Admin-Menu einstellbar. Der Server merkt sich nur die Abweichungen
// vom Standard ({ art: schaden }) und schickt sie mit jedem /api/ich an alle Spieler.
import { WERTE } from './gegner.js'
import { ARTEN } from './wildtiere.js'

/** Höchster Schaden, den das Admin-Menu zulässt (der Server prüft dieselbe Grenze). */
export const SCHADEN_MAX = 500

// Zwei Arten heißen im Spiel „Bandit“; im Admin-Menu müssen sie unterscheidbar sein.
const NAMEN = { banditbogen: 'Bandit mit Bogen' }

const eintrag = (art, werte) => ({ art, name: NAMEN[art] ?? werte.name, standard: werte.schaden, werte })
const gegner = Object.entries(WERTE).filter(([, w]) => w.schaden !== undefined).map(([art, w]) => eintrag(art, w))
const tiere = Object.entries(ARTEN).filter(([, w]) => w.schaden !== undefined).map(([art, w]) => eintrag(art, w))

/** Für das Admin-Menu: Gegner, Bosse und Tiere, jeweils mit Standardwert. */
export const SCHADEN_GRUPPEN = [
  { titel: 'Gegner', arten: gegner.filter((e) => !e.werte.boss) },
  { titel: 'Bosse', arten: gegner.filter((e) => e.werte.boss) },
  { titel: 'Tiere', arten: tiere },
]

const ALLE = new Map([...gegner, ...tiere].map((e) => [e.art, e]))

/** Setzt die Werte direkt in die Tabellen der Arten; laufende Gegner und Tiere teilen sie und treffen sofort anders. */
export function wendeSchadenAn(abweichungen) {
  for (const e of ALLE.values()) {
    const wert = abweichungen?.[e.art]
    e.werte.schaden = Number.isFinite(wert) && wert >= 0 && wert <= SCHADEN_MAX ? wert : e.standard
  }
}

/** Die gerade gültigen Werte, nur was vom Standard abweicht. */
export function aktuelleAbweichungen() {
  const aus = {}
  for (const e of ALLE.values()) if (e.werte.schaden !== e.standard) aus[e.art] = e.werte.schaden
  return aus
}
