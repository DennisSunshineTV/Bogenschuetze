// Größe der HUD-Teile, in Prozent (100 = Standard). Wird im Browser gespeichert und gilt für alle Spielstände.
// Neuer Schlüssel, seit die Grundgrößen unten gelten: Alte Werte würden sonst doppelt wirken.
const SCHLUESSEL = 'bogenschuetze-hud-2'
export const MIN = 60
export const MAX = 150

export const BEREICHE = [
  { id: 'minimap', name: 'Minikarte', unter: 'Oben rechts' },
  { id: 'info', name: 'Infokästchen', unter: 'Uhrzeit · Wetter · Geld · Spielzeit' },
  { id: 'werte', name: 'Lebensanzeige', unter: 'Unten links' },
  { id: 'aufgaben', name: 'Aufgaben', unter: 'Oben links' },
  { id: 'kompass', name: 'Kompass', unter: 'Oben in der Mitte' },
  { id: 'heimlich', name: 'Schleichanzeige', unter: 'Unten in der Mitte' },
]

const STANDARD = Object.fromEntries(BEREICHE.map((b) => [b.id, 100]))

// Grundgröße je Teil, vom Nutzer ausgewählt: Das ist 100 % im Regler.
const GRUND = { minimap: 0.6, info: 1, werte: 1, aufgaben: 0.92, kompass: 1.05, heimlich: 1.1 }
const faktor = (g, k) => (g[k] / 100) * GRUND[k]

export function leseHud() {
  const groesse = { ...STANDARD }
  try {
    const s = JSON.parse(localStorage.getItem(SCHLUESSEL))
    for (const k in STANDARD) if (s?.[k] >= MIN && s[k] <= MAX) groesse[k] = s[k]
  } catch {
    // Kein oder kaputter Eintrag: Standard
  }
  return groesse
}

let aktuell = null

/**
 * Passen die vier Kästchen neben die Minimap und bleibt dem Kompass genug Platz?
 * Sonst bekommt <html> die Klasse hud-eng und die Kästchen rücken unter die Minimap.
 */
function pruefeEng() {
  const g = aktuell ?? leseHud()
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
  const neben = (2.8 + 17.7 * faktor(g, 'info') + 12.5 * faktor(g, 'minimap')) * rem
  const links = (1.6 + 20 * faktor(g, 'aufgaben')) * rem
  const kompass = 18 * rem * faktor(g, 'kompass')
  document.documentElement.classList.toggle('hud-eng', innerWidth - 2 * Math.max(neben, links) < kompass)
}

/** Setzt die Größen als CSS-Variablen --hud-minimap, --hud-info, --hud-werte, --hud-aufgaben, --hud-kompass und --hud-heimlich. */
export function wendeHudAn(groesse = leseHud()) {
  aktuell = groesse
  for (const k in STANDARD) document.documentElement.style.setProperty(`--hud-${k}`, String(faktor(groesse, k)))
  if (!wendeHudAn.lauscht) {
    wendeHudAn.lauscht = true
    window.addEventListener('resize', pruefeEng)
  }
  pruefeEng()
  window.dispatchEvent(new Event('resize')) // die Aufgabenliste prüft dann ihren Platz neu
}

export function speichereHud(groesse) {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(groesse))
  } catch {
    // Speicher voll oder gesperrt: gilt dann nur bis zum Neuladen
  }
  wendeHudAn(groesse)
}

export const hudStandard = () => ({ ...STANDARD })
