// Ob das Spiel von selbst speichert (Optionen → Spiel). Gilt im ganzen Browser, Standard ist an.
const SCHLUESSEL = 'bogenschuetze-autospeichern'

export function leseAutospeichern() {
  try {
    return localStorage.getItem(SCHLUESSEL) !== 'nein'
  } catch {
    return true
  }
}

export function speichereAutospeichern(an) {
  try {
    localStorage.setItem(SCHLUESSEL, an ? 'ja' : 'nein')
  } catch {
    /* ohne Speicherrecht bleibt es beim Standard */
  }
}
