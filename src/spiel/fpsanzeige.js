// Ob oben rechts die Bilder pro Sekunde (FPS) stehen (Optionen → Spiel). Gilt im ganzen Browser, Standard ist aus.
const SCHLUESSEL = 'bogenschuetze-fps'
/** Ereignis, damit eine offene Anzeige die Änderung sofort übernimmt. */
export const FPS_GEAENDERT = 'bogenschuetze-fps-geaendert'

export function leseFpsAnzeige() {
  try {
    return localStorage.getItem(SCHLUESSEL) === 'ja'
  } catch {
    return false
  }
}

export function speichereFpsAnzeige(an) {
  try {
    localStorage.setItem(SCHLUESSEL, an ? 'ja' : 'nein')
  } catch {
    /* ohne Speicherrecht bleibt es beim Standard */
  }
  window.dispatchEvent(new Event(FPS_GEAENDERT))
}

// VSYNC (Optionen → Spiel): begrenzt das Spiel auf 60 Bilder pro Sekunde. Standard ist aus.
// Der Wert liegt am globalen Objekt, damit das Spiel und die Optionen immer denselben sehen (auch wenn eine Datei neu geladen wurde).
const VSYNC = 'bogenschuetze-vsync'
const ABLAGE = '__bogenschuetzeVsync'

export function leseVsync() {
  if (globalThis[ABLAGE] == null) {
    try {
      globalThis[ABLAGE] = localStorage.getItem(VSYNC) === 'an'
    } catch {
      globalThis[ABLAGE] = false
    }
  }
  return globalThis[ABLAGE]
}

export function speichereVsync(an) {
  globalThis[ABLAGE] = an
  try {
    localStorage.setItem(VSYNC, an ? 'an' : 'aus')
  } catch {
    /* ohne Speicherrecht gilt es nur bis zum Neuladen */
  }
}
