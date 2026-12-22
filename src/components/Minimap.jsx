import { useEffect, useRef } from 'react'
import { maleGelaende, pergament } from './kartenmaler.js'

const WEITE = 42 // Meter vom Mittelpunkt bis zum Rand
const BEREICH = 1.6 // so viel Mal WEITE ist die gemalte Landschaft um ihre Mitte groß
const NEU_NACH = 1000 // ms: spätestens dann wird die Landschaft neu gemalt (Türen, Bewuchs)
/**
 * Runde Karte oben rechts: Lorian in der Mitte, die Blickrichtung zeigt nach oben.
 * Wege, Fluss, Häuser, Mauern und Bäume; Aufgaben als goldene Rauten (außerhalb am Rand);
 * Wachen nur, wenn Lorian sie beobachtet hat oder sie ihn suchen.
 */
export default function Minimap({ spiel }) {
  const leinwand = useRef(null)
  const nord = useRef(null)

  useEffect(() => {
    const c = leinwand.current
    const g = c.getContext('2d')
    let bild
    // Die Landschaft liegt auf einer eigenen Fläche (Mitte, Maßstab, Höhe) und wird nur neu gezeichnet,
    // wenn Lorian ein Stück gelaufen ist. Jedes Bild dreht davon nur eine Kopie: so dreht die Karte flüssig mit.
    const hinter = document.createElement('canvas')
    const h = hinter.getContext('2d')
    let mitte = null
    let zuletztGemalt = 0

    const maleLandschaft = (pos, m, jetzt) => {
      const bereich = WEITE * BEREICH
      const seite = Math.ceil(bereich * 2 * m)
      if (hinter.width !== seite) hinter.width = hinter.height = seite
      mitte = { x: pos.x, y: pos.y, z: pos.z, m }
      zuletztGemalt = jetzt
      const nah = (x, z, extra = 0) => Math.abs(x - pos.x) < bereich + extra && Math.abs(z - pos.z) < bereich + extra
      const ebene = (k) => (k.unten ?? -99) < pos.y + 2.2 && (k.oben ?? 99) > pos.y + 0.4

      h.setTransform(1, 0, 0, 1, 0, 0)
      h.clearRect(0, 0, seite, seite)
      h.setTransform(m, 0, 0, m, seite / 2 - pos.x * m, seite / 2 - pos.z * m)
      maleGelaende(h, spiel, { ausschnitt: [pos.x - bereich, pos.z - bereich, pos.x + bereich, pos.z + bereich], nah, ebene })
    }

    const zeichne = (jetzt) => {
      bild = requestAnimationFrame(zeichne)
      const groesse = c.clientWidth
      if (!groesse) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (c.width !== Math.round(groesse * dpr)) c.width = c.height = Math.round(groesse * dpr)
      const r = c.width / 2
      const m = r / WEITE // Pixel je Meter
      const { pos } = spiel.spieler
      const gier = spiel.gier

      // Landschaft neu malen: weit gelaufen, andere Ebene, anderer Maßstab, oder Türen können sich geändert haben
      const weg = mitte ? Math.max(Math.abs(pos.x - mitte.x), Math.abs(pos.z - mitte.z)) : Infinity
      if (!mitte || weg > WEITE * (BEREICH - 1.05) || Math.abs(pos.y - mitte.y) > 1.5 || mitte.m !== m || jetzt - zuletztGemalt > NEU_NACH) maleLandschaft(pos, m, jetzt)

      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, c.width, c.height)
      g.save()
      g.beginPath()
      g.arc(r, r, r - 1, 0, Math.PI * 2)
      g.clip()
      // Grund: dunkles Pergament
      const grund = pergament(g, r, r, r)
      g.fillStyle = grund
      g.fillRect(0, 0, c.width, c.height)

      // Gemalte Landschaft um Lorian drehen: Blickrichtung nach oben
      g.translate(r, r)
      g.rotate(gier)
      g.drawImage(hinter, (mitte.x - pos.x) * m - hinter.width / 2, (mitte.z - pos.z) * m - hinter.height / 2)
      g.restore()

      // Ab hier in Bildschirm-Pixeln: Punkt der Welt -> Stelle auf der Karte
      const cos = Math.cos(gier)
      const sin = Math.sin(gier)
      const stelle = (x, z) => {
        const dx = (x - pos.x) * m
        const dz = (z - pos.z) * m
        return [r + dx * cos - dz * sin, r + dx * sin + dz * cos]
      }
      const raute = (x, y, s, farbe) => {
        g.beginPath()
        g.moveTo(x, y - s)
        g.lineTo(x + s, y)
        g.lineTo(x, y + s)
        g.lineTo(x - s, y)
        g.closePath()
        g.fillStyle = farbe
        g.fill()
        g.lineWidth = 1.5 * dpr
        g.strokeStyle = 'rgb(0 0 0 / 0.7)'
        g.stroke()
      }

      // Wachen: nur beobachtete oder solche, die Lorian suchen
      for (const w of spiel.gegner) {
        if (!w.lebt || w.wartet) continue
        const sucht = w.zustand === 'kampf' || w.zustand === 'suche' || w.zustand === 'verdacht'
        if (!sucht && !w.beobachtet) continue
        if (Math.abs(w.pos.x - pos.x) > WEITE || Math.abs(w.pos.z - pos.z) > WEITE || Math.abs(w.pos.y - pos.y) > 4) continue
        const [x, y] = stelle(w.pos.x, w.pos.z)
        g.beginPath()
        g.arc(x, y, 4 * dpr, 0, Math.PI * 2)
        g.fillStyle = w.zustand === 'kampf' ? '#ff4a3a' : sucht ? '#ffa23a' : w.schlaeft ? '#8fa3b8' : '#e0574a'
        g.fill()
        g.lineWidth = 1.2 * dpr
        g.strokeStyle = 'rgb(0 0 0 / 0.75)'
        g.stroke()
      }

      // Aufgaben: goldene Rauten, weit entfernte sitzen am Rand
      for (const k of spiel.marken()) {
        let [x, y] = stelle(k.x, k.z)
        const d = Math.hypot(x - r, y - r)
        const innen = r - 9 * dpr
        const draussen = d > innen
        if (draussen) [x, y] = [r + ((x - r) / d) * innen, r + ((y - r) / d) * innen]
        if (k.art === 'neu') {
          g.font = `700 ${15 * dpr}px Cinzel, Georgia, serif`
          g.textAlign = 'center'
          g.textBaseline = 'middle'
          g.lineWidth = 3 * dpr
          g.strokeStyle = 'rgb(0 0 0 / 0.8)'
          g.strokeText('!', x, y)
          g.fillStyle = '#ffd633'
          g.fillText('!', x, y)
        } else {
          const farbe = k.art === 'quest' ? '#7fd0ff' : '#ffb570'
          if (k.verfolgt) {
            // Verfolgtes Ziel: heller Schein und größere Raute
            g.save()
            g.shadowColor = farbe
            g.shadowBlur = 10 * dpr
            raute(x, y, (draussen ? 6.5 : 7.5) * dpr, farbe)
            g.restore()
          } else raute(x, y, (draussen ? 4.5 : 5.5) * dpr, farbe)
        }
      }

      // Lorian: Pfeil in der Mitte
      g.save()
      g.translate(r, r)
      g.scale(dpr, dpr)
      g.beginPath()
      g.moveTo(0, -8)
      g.lineTo(5.5, 6)
      g.lineTo(0, 3)
      g.lineTo(-5.5, 6)
      g.closePath()
      g.fillStyle = '#fff4dc'
      g.fill()
      g.lineWidth = 1.5
      g.strokeStyle = 'rgb(0 0 0 / 0.8)'
      g.stroke()
      g.restore()

      // Norden am Rand mitdrehen
      if (nord.current) {
        const [nx, ny] = [Math.sin(gier), -Math.cos(gier)]
        nord.current.style.transform = `translate(${nx * 50}cqw, ${ny * 50}cqw) translate(-50%, -50%)`
      }
    }
    bild = requestAnimationFrame(zeichne)
    return () => cancelAnimationFrame(bild)
  }, [spiel])

  return (
    <div className="minimap" role="img" aria-label="Minimap: Umgebung, Aufgaben und beobachtete Wachen">
      <canvas ref={leinwand} />
      <span className="nord" ref={nord} aria-hidden="true">N</span>
    </div>
  )
}
