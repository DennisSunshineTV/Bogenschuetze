import * as THREE from 'three'
import { himmel, wolkenTextur, zufall } from '../three/helfer.js'
import { Kollision } from './kollision.js'
import { Boden, Streuung, bueschel, eiche, nadelbaum, nahDurchsichtig } from './natur.js'

const SCHATTEN = 2048
const SCHATTENWEITE = 36

/** Gemeinsames Gerüst der Karten ab Kapitel 2: Himmel, Licht, Gelände und Bewuchs. */
export class Landschaft {
  verstecke = []
  dunkel = 0

  constructor(renderer, { orte, wege, punkte, schneisen = [], radius, gelaende, himmel: h, nebel, hemisphaere, sonne, startwert, sicht = 1 }) {
    Object.assign(this, { orte, punkte, schneisen, radius, sicht, richtung: new THREE.Vector3(...sonne.richtung) })
    const szene = (this.szene = new THREE.Scene())
    szene.userData.land = this
    szene.fog = new THREE.FogExp2(...nebel)
    this.kuppel = himmel(...h)
    szene.add(this.kuppel)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const nurHimmel = new THREE.Scene()
    nurHimmel.add(this.kuppel.clone())
    this.umgebung = pmrem.fromScene(nurHimmel, 0, 0.1, 900)
    pmrem.dispose()
    szene.environment = this.umgebung.texture
    this.himmelslicht = new THREE.HemisphereLight(...hemisphaere)
    this.helligkeit = hemisphaere[2]
    const licht = (this.licht = new THREE.DirectionalLight(sonne.farbe, sonne.staerke))
    licht.castShadow = true
    licht.shadow.mapSize.set(SCHATTEN, SCHATTEN)
    const w = SCHATTENWEITE
    Object.assign(licht.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 1, far: 150 })
    licht.shadow.bias = -0.0008
    licht.shadow.normalBias = 0.06
    szene.add(this.himmelslicht, licht, licht.target)

    this.boden = new Boden(orte, wege, radius, gelaende)
    this.hoehe = this.boden.hoehe
    szene.add(this.boden.mesh(wolkenTextur(0x8c8c8c, 0xffffff, 14)))
    this.kollision = new Kollision()
    this.streuung = new Streuung(szene)
    this.r = zufall(startwert)
    this.pflanzen = nahDurchsichtig(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), 1.8)
  }

  imOrt(x, z, rand = 0) {
    return this.orte.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + rand)
  }

  punktNahe(x, z, d) {
    return this.punkte.some((p) => Math.hypot(x - p.x, z - p.z) < d)
  }

  /** Darf hier etwas Großes stehen? Die Werte sind Mindestabstände. */
  frei(x, z, { weg = 4, rand = 0, punkt = 3, ufer = 1.5, platz = 1.1 } = {}) {
    const { boden, kollision } = this
    return (
      !this.imOrt(x, z, rand) &&
      boden.wegAbstand(x, z) > weg &&
      boden.uferAbstand(x, z) > ufer &&
      (!boden.gang || boden.gang.linie.nah(x, z).d > 5) &&
      !this.punktNahe(x, z, punkt) &&
      !this.schneisen.some((s) => s.nah(x, z).d < 1.6) &&
      !kollision.trifft(x, this.hoehe(x, z) + 1, z, platz)
    )
  }

  #zufallsort(weit) {
    const w = this.r() * Math.PI * 2
    const d = Math.sqrt(this.r()) * weit
    return [Math.cos(w) * d, Math.sin(w) * d, d]
  }

  /** fest: [x, z, Größe], dazu anzahl zufällige. */
  eichen(fest, anzahl) {
    const { r, hoehe, kollision } = this
    const arten = [[], [], []]
    let gesetzt = 0
    const setze = (x, z, s) => {
      const y = hoehe(x, z)
      arten[gesetzt++ % 3].push([x, y - 0.1, z, s, r() * 6.3])
      kollision.kreis(x, z, 1.4 * s, y - 1, y + 8 * s)
    }
    fest.forEach((e) => setze(...e))
    for (let n = 0, versuche = 0; n < anzahl && versuche < anzahl * 12; versuche++) {
      const [x, z, d] = this.#zufallsort(this.radius + 8)
      if (d < this.radius && !this.frei(x, z, { weg: 4.6, punkt: 4, ufer: 3, platz: 1.2 })) continue
      setze(x, z, 0.7 + r() * 0.6)
      n++
    }
    arten.forEach((liste, i) => this.streuung.add(eiche(i + 31), this.pflanzen, liste, { kachel: 40, sicht: 105 * this.sicht, schatten: true }))
  }

  /** wo(x, z, y): eigene Bedingung, wo Bäume wachsen dürfen. */
  nadelbaeume(anzahl, wo = null) {
    const { r, hoehe, kollision } = this
    const arten = [[], []]
    for (let n = 0, versuche = 0; n < anzahl && versuche < anzahl * 8; versuche++) {
      const [x, z, d] = this.#zufallsort(this.radius + 24)
      const aussen = d > this.radius
      if (!aussen && !this.frei(x, z, { weg: 5, platz: 1.2 })) continue
      if (wo && !wo(x, z, hoehe(x, z))) continue
      const h = 10 + r() * 11
      arten[n % 2].push([x, hoehe(x, z) - 0.15, z, h, r() * 6])
      if (!aussen) kollision.kreis(x, z, 0.02 * h + 0.05, hoehe(x, z) - 1, hoehe(x, z) + h * 0.8)
      n++
    }
    const mat = nahDurchsichtig(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide }), 5)
    arten.forEach((liste, i) => this.streuung.add(nadelbaum(i + 4), mat, liste, { kachel: 50, sicht: 130 * this.sicht, schatten: true }))
  }

  /** Farnfelder: wer darin schleicht, ist kaum zu sehen. fest: [x, z, Radius], dazu bis zu anzahl zufällige. */
  farn(fest, anzahl, unten, oben) {
    const { r, hoehe, kollision, boden } = this
    const form = bueschel(5, { anzahl: 26, hoehe: 1.25, breite: 0.075, streuung: 0.4, neigung: 0.75, unten, oben })
    const farne = []
    const pflanze = (x, z, weite) => {
      this.verstecke.push({ x, z, r: weite })
      const n = Math.round(weite * weite * 2.4)
      for (let i = 0; i < n; i++) {
        const w = i * 2.4
        const d = Math.sqrt((i + 0.5) / n) * weite
        const fx = x + Math.cos(w) * d
        const fz = z + Math.sin(w) * d
        const y = hoehe(fx, fz)
        if (!kollision.trifft(fx, y + 0.5, fz, 0.2) && boden.uferAbstand(fx, fz) > 0.6) farne.push([fx, y - 0.05, fz, 0.75 + r() * 0.5, r() * 6.3])
      }
    }
    fest.forEach((f) => pflanze(...f))
    for (let i = 0; i < anzahl; i++) {
      const [x, z] = this.#zufallsort(this.radius - 8)
      if (this.frei(x, z, { weg: 3.2, rand: 1, punkt: 4, ufer: 2, platz: 0 })) pflanze(x, z, 1.6 + r() * 1.8)
    }
    this.streuung.add(form, this.pflanzen, farne, { kachel: 40, sicht: 70, schatten: true })
  }

  /** ohne(x, z) hält Flächen frei, zum Beispiel Höhlen und Zelte. */
  gras(anzahl, unten, oben, ohne) {
    const { r, hoehe, boden, kollision } = this
    const form = bueschel(6, { anzahl: 11, hoehe: 0.42, breite: 0.016, streuung: 0.3, neigung: 0.5, unten, oben })
    const halme = []
    for (let i = 0; i < anzahl; i++) {
      const [x, z] = this.#zufallsort(this.radius)
      if (ohne(x, z) || boden.wegAbstand(x, z) < 1.4 + r() * 1.5 || boden.uferAbstand(x, z) < 0.5) continue
      const y = hoehe(x, z)
      if (kollision.trifft(x, y + 0.3, z, 0.1)) continue
      halme.push([x, y - 0.02, z, 0.6 + r() * 0.9, r() * 6.3])
    }
    this.streuung.add(form, this.pflanzen, halme, { kachel: 18, sicht: 40 })
  }

  steine(anzahl, farbe, ohne = () => false) {
    const { r, kollision, boden } = this
    const liste = []
    for (let i = 0; i < anzahl; i++) {
      let [x, z] = this.#zufallsort(this.radius - 2)
      // Jeder dritte Stein liegt am Ufer
      if (boden.fluss && i % 3 === 0) {
        const { punkte } = boden.fluss.linie
        const p = punkte[Math.floor(r() * punkte.length)]
        const w = r() * 6.3
        x = p.x + Math.cos(w) * (p.breite / 2 + r() * 1.5)
        z = p.z + Math.sin(w) * (p.breite / 2 + r() * 1.5)
      }
      if (boden.wegAbstand(x, z) < 2.4 || this.imOrt(x, z, -4) || this.punktNahe(x, z, 3) || this.schneisen.some((s) => s.nah(x, z).d < 1.4)) continue
      if (boden.gang?.linie.nah(x, z).d < 4 || ohne(x, z)) continue
      const s = 0.15 + r() ** 4 * 2
      const y = boden.gelaende(x, z)
      liste.push([x, y - s * 0.2, z, s, r() * 6.3])
      if (s > 0.45) kollision.kreis(x, z, s * 0.85, y - 1, y + s * 0.6)
    }
    this.streuung.add(new THREE.DodecahedronGeometry(1, 1).scale(1, 0.72, 0.9), new THREE.MeshStandardMaterial({ color: farbe, roughness: 1, flatShading: true }), liste, { kachel: 50, sicht: 100 * this.sicht, schatten: true })
  }

  /** dunkel: 0 im Freien, 1 in einer Höhle. */
  update(t, pos, dunkel = 0) {
    const { licht, kuppel } = this
    this.streuung.update(pos)
    kuppel.position.set(pos.x, 0, pos.z)
    kuppel.rotation.y = t * 0.002
    this.dunkel = THREE.MathUtils.lerp(this.dunkel, dunkel, 0.05)
    this.himmelslicht.intensity = this.helligkeit * (1 - this.dunkel * 0.55)
    this.szene.environmentIntensity = 0.5 * (1 - this.dunkel * 0.8)
    // Schatten rastern, damit sie beim Laufen nicht flimmern
    const s = ((SCHATTENWEITE * 2) / SCHATTEN) * 16
    licht.target.position.set(Math.round(pos.x / s) * s, pos.y, Math.round(pos.z / s) * s)
    licht.position.copy(licht.target.position).add(this.richtung)
  }
}
