// Spielstand auf dem Server: jedes Konto hat eine eigene Speicherdatei, damit man an jedem PC weiterspielen kann.
// Im Browser bleibt der Stand in localStorage (schnell, auch kurz ohne Netz); jede Änderung geht kurz danach hoch.

import { STAND_SCHLUESSEL, beobachteSpielstand } from '../spiel/spielstand.js'

const BESITZER = 'bogenschuetze-besitzer' // wem der Stand in diesem Browser gehört
const WARTEN = 2000 // nach dem letzten Sichern so lange warten, dann hochladen

let aktiv = false
let uhr = null

function sammle() {
  const daten = {}
  for (const k of STAND_SCHLUESSEL) {
    const wert = localStorage.getItem(k)
    if (wert != null) daten[k] = JSON.parse(wert)
  }
  return daten
}

function verteile(daten) {
  for (const k of STAND_SCHLUESSEL) {
    if (daten?.[k] != null) localStorage.setItem(k, JSON.stringify(daten[k]))
    else localStorage.removeItem(k)
  }
}

function hochladen() {
  clearTimeout(uhr)
  uhr = null
  if (!aktiv) return Promise.resolve()
  const text = JSON.stringify({ daten: sammle() })
  return fetch('/api/spielstand', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: text, keepalive: text.length < 60_000 }).catch(() => {
    // Ohne Netz: beim nächsten Sichern wieder versuchen
  })
}

beobachteSpielstand(() => {
  if (!aktiv) return
  clearTimeout(uhr)
  uhr = setTimeout(hochladen, WARTEN)
})

// Wird die Seite geschlossen, während noch etwas wartet: sofort hochladen.
window.addEventListener('pagehide', () => uhr && hochladen())

/** Nach dem Einloggen: Stand vom Server holen. Hat der Server noch keinen, wird der eigene aus diesem Browser hochgeladen. */
export async function verbindeWolke(name) {
  aktiv = false
  const antwort = await fetch('/api/spielstand', { credentials: 'same-origin' })
  if (!antwort.ok) throw new Error('Spielstand nicht abrufbar')
  const { daten } = await antwort.json()
  const besitzer = localStorage.getItem(BESITZER)
  if (daten) verteile(daten)
  else if (besitzer && besitzer !== name) verteile(null) // Stand eines anderen Kontos: nicht übernehmen
  localStorage.setItem(BESITZER, name)
  aktiv = true
  if (!daten && Object.keys(sammle()).length) hochladen()
}

/** Vor dem Abmelden: was noch wartet, sofort hochladen. */
export const wolkeJetzt = () => (aktiv && uhr ? hochladen() : Promise.resolve())

/** Abgemeldet: der Stand gehört dem Konto, nicht diesem PC. Also hier löschen (er liegt ja auf dem Server). */
export function trenneWolke() {
  aktiv = false
  verteile(null)
  localStorage.removeItem(BESITZER)
}
