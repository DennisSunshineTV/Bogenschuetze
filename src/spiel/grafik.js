// Grafik-Einstellungen. Werden im Browser gespeichert und gelten für alle Spielstände.
const SCHLUESSEL = 'bogenschuetze-grafik'

export const AUFLOESUNGEN = [
  { id: '4k', name: '4K', breite: 3840, hoehe: 2160 },
  { id: '2k', name: '2K', breite: 2560, hoehe: 1440 },
  { id: '1080p', name: '1080p', breite: 1920, hoehe: 1080, standard: true },
  { id: '720p', name: '720p', breite: 1280, hoehe: 720 },
]

// faktor: Größe der Schattenkarten im Verhältnis zu „Hoch“ (das ist die bisherige Größe), höchstens 4096.
export const SCHATTEN = [
  { id: 'leicht', name: 'Leicht', faktor: 0.5, text: 'Grob, am schnellsten' },
  { id: 'mittel', name: 'Mittel', faktor: 0.75, text: 'Ausgewogen' },
  { id: 'hoch', name: 'Hoch', faktor: 1, text: 'Klare Schatten', standard: true },
  { id: 'sehrhoch', name: 'Sehr hoch', faktor: 2, text: 'Fein und scharf' },
]

// Beleuchtung der Häuser: wie hell erleuchtete Fenster nachts glühen (Vielfaches der Tagesfarbe)
export const BELEUCHTUNG = [
  { id: 'leicht', name: 'Leicht', glanz: 1.6, text: 'Schwaches Kerzenlicht' },
  { id: 'mittel', name: 'Mittel', glanz: 2.8, text: 'Warmer Schein' },
  { id: 'hoch', name: 'Hoch', glanz: 4.2, text: 'Hell erleuchtet', standard: true },
  { id: 'sehrstark', name: 'Sehr stark', glanz: 6.5, text: 'Strahlende Fenster' },
]

/** Wie stark erleuchtete Fenster bei voller Nacht glühen. */
export const fensterGlanz = (stufe) => (BELEUCHTUNG.find((x) => x.id === stufe) ?? BELEUCHTUNG[2]).glanz

// Nachbearbeitung: Leuchten um Lichter und die düstere Farbstimmung
export const EFFEKTE = [
  { id: 'an', name: 'An', text: 'Leuchtende Lichter, düstere Farben', standard: true },
  { id: 'aus', name: 'Aus', text: 'Schneller auf schwachen Rechnern' },
]

export const grafikStandard = () => ({ aufloesung: '1080p', schatten: 'hoch', beleuchtung: 'hoch', effekte: 'an' })

export function leseGrafik() {
  const g = grafikStandard()
  try {
    const s = JSON.parse(localStorage.getItem(SCHLUESSEL))
    if (AUFLOESUNGEN.some((a) => a.id === s?.aufloesung)) g.aufloesung = s.aufloesung
    if (SCHATTEN.some((a) => a.id === s?.schatten)) g.schatten = s.schatten
    if (BELEUCHTUNG.some((a) => a.id === s?.beleuchtung)) g.beleuchtung = s.beleuchtung
    if (EFFEKTE.some((a) => a.id === s?.effekte)) g.effekte = s.effekte
  } catch {
    // Kein oder kaputter Eintrag: Standard
  }
  return g
}

export function speichereGrafik(g) {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(g))
  } catch {
    // Speicher voll oder gesperrt: gilt dann nur bis zum Neuladen
  }
}

/**
 * Pixeldichte, mit der das Spiel bei dieser Fenstergröße in der gewählten Auflösung zeichnet.
 * Das Bild passt in die Auflösung (bei 16:9 genau) und wird auf das Fenster gestreckt.
 */
export function pixeldichte(aufloesung, b, h) {
  const a = AUFLOESUNGEN.find((x) => x.id === aufloesung) ?? AUFLOESUNGEN[2]
  // Ein Hauch mehr, damit beim Abrunden keine Zeile fehlt (sonst z. B. 1280 × 719)
  return Math.max(0.25, Math.min(a.breite / b, a.hoehe / h) + 0.0006)
}

/** Setzt die Schattenstufe für alle Lichter der Szene. Bereits gezeichnete Schattenkarten werden neu angelegt. */
export function setzeSchatten(renderer, szene, stufe) {
  const s = SCHATTEN.find((x) => x.id === stufe) ?? SCHATTEN[2]
  renderer.shadowMap.needsUpdate = true
  szene.traverse((o) => {
    if (o.isLight && o.castShadow && o.shadow) {
      o.userData.grundKarte ??= o.shadow.mapSize.x
      const groesse = Math.min(4096, Math.max(256, Math.round(o.userData.grundKarte * s.faktor)))
      if (o.shadow.mapSize.x !== groesse) {
        o.shadow.mapSize.set(groesse, groesse)
        o.shadow.map?.dispose()
        o.shadow.map = null
      }
    }
  })
}
