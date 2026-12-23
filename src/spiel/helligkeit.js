// Helligkeit des Spiels (Optionen → Spiel): -5 dunkler bis +5 heller, 0 ist der Standard. Gilt im ganzen Browser.
const SCHLUESSEL = 'bogenschuetze-helligkeit'
export const HELL_MIN = -5
export const HELL_MAX = 5
/** Grundbelichtung des Spiels bei Stufe 0. */
const GRUND = 1.1

export function leseHelligkeit() {
  try {
    const n = Math.round(Number(localStorage.getItem(SCHLUESSEL) ?? 0))
    return Number.isFinite(n) ? Math.max(HELL_MIN, Math.min(HELL_MAX, n)) : 0
  } catch {
    return 0
  }
}

export function speichereHelligkeit(n) {
  try {
    localStorage.setItem(SCHLUESSEL, String(n))
  } catch {
    /* ohne Speicherrecht bleibt es beim Standard */
  }
}

/** Belichtung für den Renderer: jede Stufe etwa 9 % heller oder dunkler. */
export const belichtung = (n) => GRUND * 1.09 ** n
