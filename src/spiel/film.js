import * as THREE from 'three'
import { FILME } from '../kapitel/filme.js'

const { smootherstep } = THREE.MathUtils
const V = (a) => new THREE.Vector3(...a)

/**
 * Zwischensequenz: eine Folge von Einstellungen { von, nach, blick, blickNach, dauer, text, stunde, wetter, fest }.
 * Die Höhe zählt über dem Boden, mit fest: true in Weltkoordinaten.
 */
export class Film {
  nr = -1
  zeit = 0

  constructor(spiel, einstellungen, danach) {
    Object.assign(this, { spiel, einstellungen, danach })
    this.weiter()
  }

  #punkt(a, fest) {
    const p = V(a)
    if (!fest) p.y += this.spiel.welt.hoehe(p.x, p.z)
    return p
  }

  /** Nächste Einstellung. Am Ende geht es im Spiel weiter. */
  weiter() {
    this.nr++
    this.zeit = 0
    const e = this.einstellungen[this.nr]
    if (!e) return this.spiel.filmEnde(this.danach)
    const lauf = this.spiel.himmelslauf
    if (e.stunde !== undefined) lauf.stunde = e.stunde
    if (e.wetter) lauf.setzeWetter(e.wetter, true)
    e.tu?.(this.spiel)
    this.bild = { von: this.#punkt(e.von, e.fest), nach: this.#punkt(e.nach ?? e.von, e.fest), blick: this.#punkt(e.blick, e.fest), blickNach: this.#punkt(e.blickNach ?? e.blick, e.fest) }
    this.dauer = e.dauer ?? Math.max(5, 2 + (e.text?.length ?? 0) * 0.055)
  }

  get text() {
    return this.einstellungen[this.nr]?.text ?? ''
  }

  update(dt) {
    if (!this.bild) return
    this.zeit += dt
    const f = smootherstep(this.zeit / this.dauer, -0.25, 1.25)
    const { kamera } = this.spiel
    kamera.position.lerpVectors(this.bild.von, this.bild.nach, f)
    kamera.lookAt(this.bild.blick.clone().lerp(this.bild.blickNach, f))
    if (kamera.fov !== 50) {
      kamera.fov = 50
      kamera.updateProjectionMatrix()
    }
    if (this.zeit > this.dauer) this.weiter()
  }
}

/** Teilt einen Text gleichmäßig auf n Einstellungen auf. */
function verteile(text, n) {
  const saetze = text.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()) ?? [text]
  return Array.from({ length: n }, (_, i) => saetze.slice(Math.round((i * saetze.length) / n), Math.round(((i + 1) * saetze.length) / n)).join(' '))
}

export function anfangsFilm(kap) {
  const bilder = FILME[kap.KAPITEL.nummer]
  const texte = verteile(kap.KAPITEL.einleitung, bilder.length)
  return bilder.map((b, i) => ({ ...b, text: texte[i], dauer: Math.max(6, 2.5 + texte[i].length * 0.06) }))
}

/** Schluss eines Kapitels: die Kamera löst sich von Lorian. */
export function endeFilm(spiel) {
  const { KAPITEL } = spiel.kap
  const { pos } = spiel.spieler
  const { welt } = spiel
  const kopf = pos.clone()
  kopf.y += 1.4
  // Die Richtung mit dem freiesten Blick
  const weit = (w, max) => {
    let d = 1.2
    while (d < max) {
      const p = [pos.x + Math.sin(w) * d, kopf.y + 0.3 + d * 0.12, pos.z + Math.cos(w) * d]
      if (welt.kollision.trifft(...p, 0.3) || welt.hoehe(p[0], p[2], p[1]) + 0.3 > p[1]) break
      d += 0.3
    }
    return d - 0.4
  }
  const w = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).sort((a, b) => weit(b, 9) - weit(a, 9))[0]
  const d = Math.max(1.4, weit(w, 9))
  const ort = (q, l, h) => [pos.x + Math.sin(q) * l, kopf.y + h, pos.z + Math.cos(q) * l]
  const text = typeof KAPITEL.ende === 'function' ? KAPITEL.ende(spiel.stand.wahl) : KAPITEL.ende
  return [{ fest: true, von: ort(w + 0.12, Math.min(d, 2.6), 0), nach: ort(w - 0.08, d, d * 0.1), blick: kopf.toArray(), dauer: 5 + text.length * 0.05, text }]
}
