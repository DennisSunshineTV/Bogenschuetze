// Dein Weg: Welcher der vier Spielweisen aus dem Spielkonzept Lorian bisher folgt.
// Berechnet aus den Zählern der Herausforderungen (stand.zaehler), Gewichte je Tat.
export const STILE = [
  { id: 'assassine', name: 'Assassine', titel: 'Lautloser Assassine', text: 'Gegner aus dem Schatten ausschalten', gewichte: { lautlos: 3, hinterhalt: 2, oben: 3, leichen: 2, verstecken: 1 } },
  { id: 'bogenschuetze', name: 'Bogenschütze', titel: 'Meisterhafter Bogenschütze', text: 'Ziele aus großer Entfernung treffen', gewichte: { treffer: 1, kopf: 2, weit: 3, kopfweit: 3, scheiben: 0.5 } },
  { id: 'krieger', name: 'Krieger', titel: 'Furchtloser Krieger', text: 'Feinden im direkten Kampf begegnen', gewichte: { hiebe: 1, wucht: 1, konter: 3, ausweichen: 1 } },
  { id: 'abenteurer', name: 'Abenteurer', titel: 'Rastloser Abenteurer', text: 'Die Welt erkunden, Schätze und Geheimnisse finden', gewichte: { orte: 3, truhen: 4, chronik: 4, kisten: 0.5, pluendern: 1, kraeuter: 0.5, jagd: 1 } },
]

// Unter so vielen Punkten ist der Weg noch offen
const ANFANG = 25

/** Anteile der vier Spielweisen in Prozent und die führende (null, solange zu wenig geschehen ist). */
export function spielstil(zaehler = {}) {
  const werte = STILE.map((s) => ({ ...s, wert: Object.entries(s.gewichte).reduce((summe, [id, g]) => summe + (zaehler[id] ?? 0) * g, 0) }))
  const gesamt = werte.reduce((a, s) => a + s.wert, 0)
  for (const s of werte) s.prozent = gesamt ? Math.round((s.wert / gesamt) * 100) : 25
  const vorn = werte.reduce((a, s) => (s.wert > a.wert ? s : a))
  return { anteile: werte, fuehrend: gesamt >= ANFANG ? vorn : null }
}
