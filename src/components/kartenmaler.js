// Gemeinsamer Maler für Minimap und große Karte: dunkles Pergament mit Wegen, Fluss, Bäumen, Häusern und Mauern.
const hindernisse = new WeakMap() // welt -> Liste der Mauern, Häuser und Bäume

/** Alle Hindernisse der Karte einmal aus dem Kollisionsraster holen: Häuser und Mauern als Kästen, Bäume und Felsen als Kreise. */
export function hindernisseVon(welt) {
  if (hindernisse.has(welt)) return hindernisse.get(welt)
  const alle = new Set()
  for (const liste of welt.kollision.zellen.values()) for (const k of liste) alle.add(k)
  const kaesten = []
  const kreise = []
  for (const k of alle) {
    const hoch = (k.oben ?? 9) - (k.unten ?? 0)
    if (k.r !== undefined) {
      if (k.r >= 0.25 && hoch > 1.2) kreise.push(k)
    } else if (hoch > 1.2 && k.weite > 0.7) kaesten.push(k)
  }
  const wert = { kaesten, kreise }
  hindernisse.set(welt, wert)
  return wert
}

const linie = (h, punkte) => {
  h.beginPath()
  punkte.forEach(([x, z], i) => (i ? h.lineTo(x, z) : h.moveTo(x, z)))
}

/**
 * Malt das Gelände in Weltmetern (die Umrechnung in Pixel setzt der Aufrufer per setTransform).
 * ausschnitt: [x0, z0, x1, z1] der sichtbaren Fläche. nah(x, z, extra) und ebene(k) wählen die Hindernisse aus.
 */
export function maleGelaende(h, spiel, { ausschnitt, nah = () => true, ebene = () => true, wege = true }) {
  const { WEGE = [], FLUSS, UMRISS } = spiel.kap
  const welt = spiel.welt
  const [x0, z0, x1, z1] = ausschnitt
  h.lineJoin = h.lineCap = 'round'

  // Rand der Welt: dahinter dunkel
  if (welt.radius && Math.max(Math.hypot(x0, z0), Math.hypot(x1, z1), Math.hypot(x0, z1), Math.hypot(x1, z0)) > welt.radius) {
    h.beginPath()
    h.rect(x0, z0, x1 - x0, z1 - z0)
    h.arc(0, 0, welt.radius, 0, Math.PI * 2, true)
    h.fillStyle = 'rgb(0 0 0 / 0.55)'
    h.fill('evenodd')
  }
  if (UMRISS) {
    linie(h, UMRISS)
    h.closePath()
    h.strokeStyle = 'rgb(214 190 150 / 0.5)'
    h.lineWidth = 1.2
    h.stroke()
  }
  if (FLUSS) {
    linie(h, FLUSS.punkte)
    h.strokeStyle = 'rgb(90 140 190 / 0.75)'
    h.lineWidth = FLUSS.breite ?? 7
    h.stroke()
  }
  if (wege) {
    h.strokeStyle = 'rgb(196 164 112 / 0.55)'
    h.lineWidth = 2.6
    for (const w of WEGE) {
      linie(h, w)
      h.stroke()
    }
  }

  // Bäume und Felsen, dann Häuser und Mauern
  const { kaesten, kreise } = hindernisseVon(welt)
  // Kreise sind Stämme und Felsen: als Krone etwas größer gezeichnet
  h.fillStyle = 'rgb(78 104 60 / 0.55)'
  for (const k of kreise) {
    if (k.aus || !nah(k.x, k.z, 4) || !ebene(k)) continue
    h.beginPath()
    h.arc(k.x, k.z, Math.min(4, Math.max(k.r * 2.4, 1.3)), 0, Math.PI * 2)
    h.fill()
  }
  h.fillStyle = 'rgb(150 128 100 / 0.85)'
  h.strokeStyle = 'rgb(20 16 12 / 0.9)'
  h.lineWidth = 0.35
  for (const k of kaesten) {
    if (k.aus || !nah(k.x, k.z, k.weite) || !ebene(k)) continue
    h.save()
    h.translate(k.x, k.z)
    h.transform(k.cos, -k.sin, k.sin, k.cos, 0, 0)
    h.fillRect(-k.hx, -k.hz, k.hx * 2, k.hz * 2)
    h.strokeRect(-k.hx, -k.hz, k.hx * 2, k.hz * 2)
    h.restore()
  }
}

/** Dunkler Pergamentgrund mit weichem Verlauf zur Mitte (cx, cy, r in Pixeln). */
export function pergament(g, cx, cy, r) {
  const grund = g.createRadialGradient(cx, cy, r * 0.1, cx, cy, r)
  grund.addColorStop(0, 'rgb(46 40 30 / 0.92)')
  grund.addColorStop(1, 'rgb(18 15 11 / 0.94)')
  return grund
}
