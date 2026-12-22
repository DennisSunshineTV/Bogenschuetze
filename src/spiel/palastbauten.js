import * as THREE from 'three'
import { satteldach, spitzbogen, steinTextur, wolkenTextur } from '../three/helfer.js'
import { Stadtbauten } from './stadtbauten.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const O = Math.PI / 2

/** Bauten des Königspalasts: Marmorsäulen, Kerzen, Thron, Möbel, Gärten. */
export class Palastbauten extends Stadtbauten {
  constructor(kollision, boden, etagen) {
    super(kollision, boden, etagen)
    const { M } = this
    const mat = (color, tex, rauh, metall = 0, relief = 2) => new THREE.MeshStandardMaterial({ color, map: tex, bumpMap: tex, bumpScale: relief, roughness: rauh, metalness: metall, side: THREE.DoubleSide })
    const fliesen = steinTextur(81, 2, 2, 3)
    const gross = steinTextur(82, 4, 2, 3)
    M.marmor = mat(0x8f8778, gross, 0.55)
    M.putz2 = mat(0x6f6250, wolkenTextur(0xb0b0b0, 0xffffff, 83), 0.9, 0, 0)
    M.taefel = mat(0x59402b, steinTextur(84, 2, 5, 6), 0.55)
    M.schwarz = mat(0x4a4d52, gross, 0.42, 0.2)
    M.spiegel = mat(0x77695a, fliesen, 0.2, 0.15, 0.6)
    M.schwarzspiegel = mat(0x3d3836, fliesen, 0.14, 0.35, 0.6)
    M.dielen = mat(0x5e4530, steinTextur(85, 10, 2, 3), 0.5)
    M.hof = mat(0x6e6a64, steinTextur(86, 6, 6, 6), 0.8)
    M.fassade = mat(0x8a8172, steinTextur(87, 6, 3, 4), 0.85)
    M.saeule = new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.28, metalness: 0.25 })
    M.saeulehell = new THREE.MeshStandardMaterial({ color: 0x9a8f7d, roughness: 0.35, metalness: 0.05 })
    M.bronzen = new THREE.MeshStandardMaterial({ color: 0x9a6a34, roughness: 0.36, metalness: 0.85, side: THREE.DoubleSide })
    M.glanzgold = new THREE.MeshStandardMaterial({ color: 0xc99a45, roughness: 0.3, metalness: 0.9, side: THREE.DoubleSide })
    M.wachs = new THREE.MeshStandardMaterial({ color: 0xd8c9a0, roughness: 0.8, emissive: 0x5a3a14 })
    M.flamme = new THREE.MeshBasicMaterial({ color: 0xffc060 })
    M.samt = new THREE.MeshStandardMaterial({ color: 0x5c1a1e, roughness: 0.95, side: THREE.DoubleSide })
    M.koenigsblau = new THREE.MeshStandardMaterial({ color: 0x22365e, roughness: 0.95, side: THREE.DoubleSide })
    M.trauer = new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.95, side: THREE.DoubleSide })
    M.mond = new THREE.MeshBasicMaterial({ color: 0x2b4359 })
    M.rosette = new THREE.MeshBasicMaterial({ color: 0x8fd6d2 })
    const laub = wolkenTextur(0x4a4a4a, 0xffffff, 88)
    M.hecke = new THREE.MeshStandardMaterial({ color: 0x3c5a34, map: laub, bumpMap: laub, bumpScale: 8, roughness: 1 })
    M.rose = new THREE.MeshStandardMaterial({ color: 0xa83248, roughness: 0.8 })
  }

  // ---------- Säulen und Licht ----------
  /** Hohe Säule mit Bronzebändern und ausladendem Kapitell. */
  marmorsaeule(x, z, h, r = 0.5, mat = this.M.saeule) {
    const { M } = this
    this.quader(mat, r * 3, 0.5, r * 3, x, 0, z, 2)
    this.add(M.bronzen, new THREE.TorusGeometry(r * 1.1, r * 0.2, 6, 18).rotateX(O), x, 0.62, z)
    this.add(mat, new THREE.CylinderGeometry(r * 0.86, r, h - 0.5, 16), x, (h + 0.5) / 2, z)
    const k = Math.min(1.8, h * 0.16)
    this.add(M.bronzen, new THREE.CylinderGeometry(r * 1.65, r * 0.9, k, 12, 1, true), x, h - k / 2 - 0.3, z)
    this.quader(M.bronzen, r * 3.5, 0.3, r * 3.5, x, h - 0.3, z)
    for (const y of [h * 0.2, h - k - 0.45]) this.add(M.bronzen, new THREE.TorusGeometry(r * 0.96, r * 0.1, 6, 18).rotateX(O), x, y, z)
    this.sperreRund(x, z, r * 1.3, h)
  }

  kerze(x, y, z, h = 0.24) {
    this.add(this.M.wachs, new THREE.CylinderGeometry(0.028, 0.034, h, 6), x, y + h / 2, z)
    this.add(this.M.flamme, new THREE.ConeGeometry(0.026, 0.11, 5), x, y + h + 0.05, z)
  }

  #schein(x, y, z) {
    const [wx, wz] = this.welt(x, z)
    this.laternen.push([wx, this.ort.y + y, wz])
  }

  /** Stehender Kerzenleuchter. licht: 0 leuchtet nur selbst. */
  standleuchter(x, z, licht = 0, h = 1.7, n = 6) {
    const { M } = this
    this.add(M.eisen, new THREE.CylinderGeometry(0.05, 0.22, 0.12, 8), x, 0.06, z)
    this.stab(M.eisen, V(x, 0, z), V(x, h, z), 0.06)
    this.add(M.bronzen, new THREE.TorusGeometry(0.34, 0.025, 5, 16).rotateX(O), x, h, z)
    for (let i = 0; i < n; i++) {
      const w = (i / n) * Math.PI * 2
      const [kx, kz] = [x + Math.cos(w) * 0.34, z + Math.sin(w) * 0.34]
      this.stab(M.bronzen, V(x, h - 0.18, z), V(kx, h, kz), 0.025)
      this.kerze(kx, h, kz, 0.18 + (i % 3) * 0.06)
    }
    this.kerze(x, h, z, 0.36)
    this.#schein(x, h + 0.35, z)
    if (licht) this.brand(x, h + 0.36, z, 0.02, 0.1, { rauch: false, licht })
    this.sperreRund(x, z, 0.2, h)
  }

  /** Kronleuchter an einer Kette, Ring auf Höhe y. */
  kronleuchter(x, y, z, decke, licht = 16, r = 0.9) {
    const { M } = this
    this.stab(M.eisen, V(x, y + 0.7, z), V(x, decke, z), 0.04)
    for (const [ring, hoch, n] of [[r, y, 10], [r * 0.55, y + 0.4, 6]]) {
      this.add(M.bronzen, new THREE.TorusGeometry(ring, 0.04, 6, 24).rotateX(O), x, hoch, z)
      for (let i = 0; i < n; i++) {
        const w = (i / n) * Math.PI * 2
        this.kerze(x + Math.cos(w) * ring, hoch, z + Math.sin(w) * ring, 0.2)
        if (i % 2 === 0) this.stab(M.eisen, V(x, y + 0.8, z), V(x + Math.cos(w) * ring, hoch, z + Math.sin(w) * ring), 0.025)
      }
    }
    this.#schein(x, y + 0.4, z)
    if (licht) this.brand(x, y + 0.35, z, 0.02, 0.1, { rauch: false, licht })
  }

  /** Wandleuchter mit drei Kerzen, Wand bei z = 0, Vorderseite +z. */
  wandleuchter(licht = 0, y = 2.3) {
    const { M } = this
    this.quader(M.bronzen, 0.14, 0.5, 0.05, 0, y - 0.35, 0.03)
    for (const x of [-0.22, 0, 0.22]) {
      this.stab(M.bronzen, V(0, y - 0.2, 0.05), V(x, y, 0.26), 0.03)
      this.kerze(x, y, 0.26, 0.17)
    }
    this.#schein(0, y + 0.25, 0.26)
    if (licht) this.brand(0, y + 0.24, 0.26, 0.02, 0.1, { rauch: false, licht, lz: 0.6 })
  }

  // ---------- Wandschmuck ----------
  /** Gemälde in Goldrahmen, Vorderseite +z. */
  gemaelde(b, h, y) {
    const { M, r } = this
    this.quader(M.glanzgold, b + 0.24, h + 0.24, 0.07, 0, y - 0.12, 0.035)
    this.quader([M.koenigsblau, M.samt, M.gruen, M.taefel][Math.floor(r() * 4)], b, h, 0.02, 0, y, 0.075)
    // Angedeutete Figur
    this.add(M.saeulehell, new THREE.CircleGeometry(b * 0.13, 12), 0, y + h * 0.66, 0.088)
    this.add(M.trauer, new THREE.CircleGeometry(b * 0.3, 12, 0, Math.PI), 0, y + h * 0.18, 0.087)
  }

  /** Langer Behang mit dem Wappen des Königs oder Malrecs Schlange, Vorderseite +z. */
  behang(b, h, y, schlange = false) {
    const { M } = this
    this.stab(M.bronzen, V(-b / 2 - 0.15, y + h, 0.12), V(b / 2 + 0.15, y + h, 0.12), 0.06)
    const form = new THREE.Shape([[-b / 2, h], [b / 2, h], [b / 2, b * 0.4], [0, 0], [-b / 2, b * 0.4]].map(([x, yy]) => new THREE.Vector2(x, yy)))
    this.add(schlange ? M.trauer : M.koenigsblau, new THREE.ShapeGeometry(form), 0, y, 0.1)
    const mitte = y + h * 0.58
    if (schlange) {
      const s = b * 0.32
      const kurve = new THREE.CatmullRomCurve3([[0.9, 0.9], [0.2, 1.35], [-0.75, 0.95], [-0.5, 0.25], [0.5, -0.25], [0.75, -0.95], [-0.2, -1.35], [-0.95, -0.85]].map(([x, yy]) => V(x * s, yy * s, 0)))
      this.add(M.bronzen, new THREE.TubeGeometry(kurve, 28, b * 0.045, 5), 0, mitte, 0.13)
      this.add(M.bronzen, new THREE.ConeGeometry(b * 0.09, b * 0.25, 5).rotateZ(-2.2), 0.95 * s, mitte + 0.72 * s, 0.13)
    } else {
      this.add(M.glanzgold, new THREE.TorusGeometry(b * 0.24, b * 0.03, 5, 20), 0, mitte, 0.12)
      for (const x of [-0.16, 0, 0.16]) this.add(M.glanzgold, new THREE.ConeGeometry(b * 0.07, b * (x ? 0.2 : 0.28), 4), x * b, mitte, 0.12)
    }
  }

  /** Mondhelles Spitzbogenfenster in einer Innenwand, Vorderseite +z. */
  mondfenster(b, h, y) {
    const { M } = this
    this.add(M.mond, spitzbogen(b, h), 0, y, 0.02)
    const k = h - b * 0.75
    for (const s of [-1, 1]) {
      this.stab(M.bronzen, V((s * b) / 2, y, 0.05), V((s * b) / 2, y + k, 0.05), 0.09)
      this.stab(M.bronzen, V((s * b) / 2, y + k, 0.05), V(0, y + h, 0.05), 0.09)
      this.quader(M.samt, 0.5, h + 0.3, 0.12, s * (b / 2 + 0.32), y - 0.4, 0.08)
    }
    this.stab(M.eisen, V(0, y, 0.05), V(0, y + h - 0.1, 0.05), 0.05)
    for (let q = y + 0.8; q < y + k; q += 0.8) this.stab(M.eisen, V(-b / 2, q, 0.05), V(b / 2, q, 0.05), 0.035)
  }

  // ---------- Thronsaal ----------
  /** Großes Rundfenster mit Maßwerk, Vorderseite +z. */
  rundfenster(y, r) {
    const { M } = this
    this.add(M.rosette, new THREE.CircleGeometry(r, 48), 0, y, 0.02)
    for (const [ring, d] of [[r, 0.26], [r * 0.82, 0.1], [r * 0.3, 0.1]]) this.add(M.saeule, new THREE.TorusGeometry(ring, d, 6, 48), 0, y, 0.08)
    for (let i = 0; i < 8; i++) {
      const w = (i / 8) * Math.PI * 2
      const p = (d) => V(Math.cos(w) * d, y + Math.sin(w) * d, 0.08)
      this.stab(M.saeule, p(r * 0.3), p(r), 0.1)
      const q = w + Math.PI / 8
      this.add(M.saeule, new THREE.TorusGeometry(r * 0.24, 0.06, 5, 20), Math.cos(q) * r * 0.56, y + Math.sin(q) * r * 0.56, 0.08)
      this.add(M.saeule, new THREE.TorusGeometry(r * 0.1, 0.05, 5, 14), p(r * 0.68).x, p(r * 0.68).y, 0.09)
    }
  }

  /** Der schwarze Thron mit Stachellehne und Maske, Blick nach +z. */
  thron() {
    const { M } = this
    this.quader(M.saeule, 3, 0.3, 2.6, 0, 0, 0.2)
    this.quader(M.saeule, 1.8, 0.75, 1.5, 0, 0.3, 0)
    this.quader(M.samt, 1.3, 0.14, 1.2, 0, 1.05, 0.1)
    for (const s of [-1, 1]) {
      this.quader(M.saeule, 0.34, 0.8, 1.5, s * 0.85, 1, 0)
      this.add(M.bronzen, new THREE.SphereGeometry(0.2, 10, 8), s * 0.85, 1.88, 0.68)
    }
    this.quader(M.saeule, 2.1, 4.2, 0.35, 0, 0.3, -0.7)
    this.quader(M.bronzen, 1.3, 2.4, 0.06, 0, 1.4, -0.5)
    for (let i = -4; i <= 4; i++) {
      const h = 2.9 - Math.abs(i) * 0.38
      this.add(M.saeule, new THREE.ConeGeometry(0.12, h, 5), i * 0.3, 4.3 + h / 2, -0.7)
      this.add(M.saeule, new THREE.ConeGeometry(0.1, 1.5, 5).rotateZ(-Math.sign(i || 1) * 1.1), Math.sign(i || 1) * 1.6, 1.6 + Math.abs(i) * 0.75, -0.7)
    }
    // Maske mit Hörnern und Sonnenscheibe
    this.add(M.bronzen, new THREE.SphereGeometry(0.42, 12, 10).scale(0.8, 1.15, 0.5), 0, 5.3, -0.5)
    for (const s of [-1, 1]) {
      this.add(M.rosette, new THREE.SphereGeometry(0.06, 6, 5), s * 0.14, 5.38, -0.28)
      this.add(M.bronzen, new THREE.ConeGeometry(0.11, 1, 6).rotateZ(-s * 0.7), s * 0.55, 5.85, -0.5)
    }
    this.add(M.glanzgold, new THREE.TorusGeometry(0.36, 0.07, 6, 24), 0, 4.2, -0.48)
    this.sperre(0, -0.2, 3, 1.8, 5)
  }

  /** Prunkstuhl mit hoher Lehne, Blick nach +z. */
  prunkstuhl() {
    const { M } = this
    this.quader(M.holz, 0.7, 0.5, 0.65, 0, 0, 0)
    this.quader(M.samt, 0.58, 0.07, 0.55, 0, 0.5, 0.02)
    this.quader(M.holz, 0.72, 1.1, 0.1, 0, 0.4, -0.3)
    this.add(M.bronzen, new THREE.SphereGeometry(0.32, 10, 8).scale(0.85, 1.3, 0.25), 0, 1.6, -0.27)
    this.add(M.samt, new THREE.SphereGeometry(0.2, 8, 6).scale(0.85, 1.3, 0.25), 0, 1.6, -0.22)
    this.add(M.bronzen, new THREE.ConeGeometry(0.07, 0.35, 5), 0, 2.15, -0.28)
    for (const s of [-1, 1]) this.quader(M.bronzen, 0.08, 0.3, 0.6, s * 0.34, 0.5, 0)
  }

  /** Eingelegte Goldringe im Boden. */
  bodenringe(r) {
    const { M } = this
    this.add(M.saeule, new THREE.CylinderGeometry(r * 0.72, r * 0.76, 0.1, 48), 0, 0.03, 0)
    for (const [ring, d] of [[r, 0.14], [r * 0.9, 0.05], [r * 0.7, 0.1], [r * 0.45, 0.06]]) this.add(M.bronzen, new THREE.RingGeometry(ring - d, ring, 56).rotateX(-O), 0, ring < r * 0.75 ? 0.086 : 0.012, 0)
    for (let i = 0; i < 24; i++) {
      const w = (i / 24) * Math.PI * 2
      this.add(M.bronzen, new THREE.RingGeometry(0.16, 0.22, 12).rotateX(-O), Math.cos(w) * r * 0.81, 0.012, Math.sin(w) * r * 0.81)
    }
  }

  // ---------- Möbel ----------
  /** Lange Tafel mit Stühlen und Kerzen, Länge entlang x. */
  tafeltisch(l, { stuehle = true, licht = 0, decken = true } = {}) {
    const { M, r } = this
    this.quader(M.holz, l, 0.1, 1.3, 0, 0.75, 0, 1.5)
    if (decken) this.quader(M.samt, l * 0.96, 0.012, 0.6, 0, 0.85, 0)
    for (const x of [-1, 1]) this.quader(M.holz, 0.24, 0.75, 0.9, x * (l / 2 - 0.4), 0, 0, 1.5)
    const n = Math.floor(l / 1.25)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * l
      if (stuehle) for (const s of [-1, 1]) this.teil(x, s * 1.05, s > 0 ? Math.PI : 0, () => this.prunkstuhl())
      if (!decken) continue
      for (const s of [-1, 1]) {
        this.add(M.eisen, new THREE.CylinderGeometry(0.15, 0.11, 0.03, 12), x, 0.87, s * 0.42)
        this.add(M.glanzgold, new THREE.CylinderGeometry(0.045, 0.03, 0.15, 7), x + 0.24, 0.93, s * 0.36)
      }
      if (i % 2 === 0) for (const q of [-0.1, 0, 0.1]) this.kerze(x + q * 2, 0.86, 0, 0.16 + r() * 0.12)
    }
    if (licht) this.brand(0, 1.25, 0, 0.02, 0.1, { rauch: false, licht })
    if (decken) this.#schein(0, 1.15, 0)
    this.sperre(0, 0, l, stuehle ? 2.6 : 1.3, 0.9)
  }

  /** Himmelbett, Kopfende bei -z. */
  himmelbett(stoff = this.M.samt) {
    const { M } = this
    const [b, t] = [2.3, 2.8]
    this.quader(M.holz, b, 0.5, t, 0, 0, 0, 1.5)
    this.quader(M.plane, b - 0.15, 0.22, t - 0.15, 0, 0.5, 0)
    this.quader(stoff, b - 0.1, 0.08, t * 0.62, 0, 0.71, t * 0.17)
    for (const x of [-0.5, 0.5]) this.quader(M.tuch, 0.75, 0.2, 0.45, x, 0.72, -t / 2 + 0.4)
    this.quader(M.holz, b, 1.8, 0.12, 0, 0, -t / 2, 1.5)
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      this.quader(M.holz, 0.13, 3, 0.13, (x * b) / 2, 0, (z * t) / 2)
      this.quader(stoff, 0.32, 2.7, 0.32, (x * b) / 2, 0.25, (z * t) / 2)
    }
    this.quader(stoff, b + 0.25, 0.3, t + 0.25, 0, 2.85, 0)
    this.add(M.glanzgold, new THREE.ConeGeometry(0.16, 0.4, 6), 0, 3.35, 0)
    this.sperre(0, 0, b, t, 1)
  }

  /** Schrank mit Goldbeschlag, Rücken bei -z. */
  schrank(b = 1.8) {
    const { M } = this
    this.quader(M.holz, b, 2.4, 0.6, 0, 0, 0, 1.5)
    this.quader(M.bronzen, b + 0.12, 0.12, 0.68, 0, 2.4, 0)
    this.quader(M.trauer, 0.03, 2.2, 0.02, 0, 0.1, 0.3)
    for (const s of [-1, 1]) this.add(M.glanzgold, new THREE.SphereGeometry(0.05, 6, 5), s * 0.12, 1.2, 0.33)
    this.sperre(0, 0, b, 0.6, 2.4)
  }

  /** Großer Kamin mit Feuer, Rücken bei -z. */
  prunkkamin(licht = 22) {
    const { M } = this
    for (const s of [-1, 1]) this.quader(M.saeulehell, 0.45, 1.7, 0.7, s * 1.1, 0, 0.1)
    this.quader(M.saeulehell, 3, 0.35, 0.9, 0, 1.7, 0.1)
    this.quader(M.marmor, 2.2, 2.4, 0.4, 0, 2.05, -0.05, 2)
    this.quader(M.kohle, 1.8, 1.7, 0.1, 0, 0, -0.18)
    for (const x of [-0.3, 0.1, 0.4]) this.stab(M.balken, V(x - 0.3, 0.14, 0), V(x + 0.3, 0.2, 0.2), 0.14)
    this.brand(0, 0.15, 0.08, 0.32, 0.9, { rauch: false, licht, lz: 0.6 })
    this.sperre(0, 0.05, 2.8, 0.9, 3)
  }

  /** Haufen aus Goldmünzen mit Kelchen. */
  goldhaufen(s = 1) {
    const { M, r } = this
    this.add(M.glanzgold, new THREE.SphereGeometry(s, 14, 8, 0, Math.PI * 2, 0, O).scale(1, 0.42, 1), 0, 0, 0)
    for (let i = 0; i < 34 * s; i++) {
      const w = r() * 6.3
      const d = s * (0.7 + r() * 0.6)
      this.add(M.glanzgold, new THREE.CylinderGeometry(0.05, 0.05, 0.015, 8), Math.cos(w) * d, 0.02, Math.sin(w) * d)
    }
    this.add(M.glanzgold, new THREE.CylinderGeometry(0.12, 0.05, 0.3, 8), 0.2 * s, 0.5 * s, 0.2 * s)
    this.sperreRund(0, 0, s * 0.8, 0.5)
  }

  /** Steinsarg mit liegendem König. */
  sarkophag() {
    const { M } = this
    this.quader(M.quader, 1.5, 0.9, 2.7, 0, 0, 0, 1.5)
    this.quader(M.statue, 1.7, 0.18, 2.9, 0, 0.9, 0, 1.5)
    this.add(M.statue, new THREE.CapsuleGeometry(0.3, 1.2, 4, 10).rotateX(O).scale(1, 0.7, 1), 0, 1.2, 0.2)
    this.add(M.statue, new THREE.SphereGeometry(0.17, 10, 8), 0, 1.24, -0.85)
    this.add(M.glanzgold, new THREE.TorusGeometry(0.16, 0.03, 5, 14).rotateX(0.2), 0, 1.24, -0.98)
    this.sperre(0, 0, 1.7, 2.9, 1.2)
  }

  /** Weinfass auf der Seite, Boden bei +z. */
  weinfass(r = 0.8) {
    const { M } = this
    this.add(M.holz, new THREE.CylinderGeometry(r, r, 1.7, 16).rotateX(O), 0, r + 0.12, 0)
    for (const z of [-0.6, 0, 0.6]) this.add(M.eisen, new THREE.TorusGeometry(r + 0.01, 0.03, 5, 20), 0, r + 0.12, z)
    this.quader(M.balken, r * 1.8, 0.2, 1.4, 0, 0, 0)
    this.stab(M.bronzen, V(0, r * 0.6, 0.85), V(0, r * 0.6, 1.02), 0.06)
    this.sperre(0, 0, r * 2, 1.8, r * 2)
  }

  // ---------- Garten ----------
  /** Geschnittene Hecke, Länge entlang x. */
  hecke(l, h = 2.2, d = 1.1) {
    const { M } = this
    this.quader(M.hecke, l, h, d, 0, -0.1, 0, 2)
    this.sperre(0, 0, l, d, h)
  }

  /** Rechteck aus Hecken in Weltkoordinaten. luecken: Seiten mit einem Durchgang in der Mitte. */
  heckenrahmen(x0, z0, x1, z1, luecken) {
    const seiten = { n: [x0, z0, x1, z0], s: [x0, z1, x1, z1], w: [x0, z0, x0, z1], o: [x1, z0, x1, z1] }
    for (const [name, [ax, az, bx, bz]] of Object.entries(seiten)) {
      const quer = az === bz
      const l = quer ? bx - ax : bz - az
      const teile = luecken.includes(name) ? [[0, l / 2 - 1.6], [l / 2 + 1.6, l]] : [[0, l]]
      for (const [a, b] of teile) {
        const m = (a + b) / 2
        this.auf(quer ? ax + m : ax, quer ? az : az + m, 0, quer ? 0 : O, () => this.hecke(b - a + (quer ? 1.1 : -1.1)))
      }
    }
    for (const x of [x0, x1]) for (const z of [z0, z1]) this.auf(x, z, 0, 0, () => {
      this.add(this.M.hecke, new THREE.SphereGeometry(0.95, 10, 8), 0, 2.7, 0)
    })
  }

  /** Dichter Busch zum Verstecken. */
  gebuesch(s = 1) {
    const { M, r } = this
    for (let i = 0; i < 7; i++) this.add(M.hecke, new THREE.IcosahedronGeometry(s * (0.45 + r() * 0.25), 1), (r() - 0.5) * 1.7 * s, s * (0.35 + r() * 0.35), (r() - 0.5) * 1.7 * s)
  }

  rosenbeet(b, t) {
    const { M, r } = this
    this.beet(b, t)
    for (let i = 0; i < b * t * 2.5; i++) this.add(i % 4 ? M.rose : M.plane, new THREE.IcosahedronGeometry(0.07), (r() - 0.5) * (b - 0.4), 0.34 + r() * 0.16, (r() - 0.5) * (t - 0.4))
  }

  /** Runder Pavillon mit acht Säulen. */
  pavillon(r = 3) {
    const { M } = this
    this.add(M.marmor, new THREE.CylinderGeometry(r + 0.4, r + 0.6, 0.12, 24), 0, 0.03, 0)
    for (let i = 0; i < 8; i++) {
      const w = ((i + 0.5) / 8) * Math.PI * 2
      const [x, z] = [Math.cos(w) * r, Math.sin(w) * r]
      this.add(M.saeulehell, new THREE.CylinderGeometry(0.14, 0.17, 3, 10), x, 1.5, z)
      this.sperreRund(x, z, 0.2, 3)
    }
    this.add(M.saeulehell, new THREE.CylinderGeometry(r + 0.35, r + 0.35, 0.35, 24), 0, 3.15, 0)
    this.add(M.ziegel, new THREE.SphereGeometry(r + 0.3, 24, 8, 0, Math.PI * 2, 0, O).scale(1, 0.62, 1), 0, 3.3, 0)
    this.add(M.glanzgold, new THREE.ConeGeometry(0.14, 1, 8), 0, 5.7, 0)
    this.laterne(0, 2.5, 0.2, 16)
  }

  /** Rosenranken an einem Spalier, Wand bei z = 0, Vorderseite +z. */
  ranken(h, b = 1.4) {
    const { M, r } = this
    for (let x = -b / 2; x <= b / 2 + 0.01; x += b / 4) this.stab(M.alt, V(x, 0, 0.1), V(x, h, 0.1), 0.05)
    for (let y = 0.3; y < h; y += 0.42) this.stab(M.alt, V(-b / 2, y, 0.12), V(b / 2, y, 0.12), 0.05)
    for (let i = 0; i < h * 26; i++) this.add(i % 6 ? M.hecke : M.rose, new THREE.IcosahedronGeometry(i % 6 ? 0.1 + r() * 0.1 : 0.07), (r() - 0.5) * b * 1.5, r() * (h + 0.2), 0.12 + r() * 0.14)
  }

  // ---------- Türen und Dächer ----------
  /**
   * Geschlossene Tür als eigene Gruppe, damit sie sich öffnen kann. art: tor | eisen | gold | regal | bild.
   * Gibt { gruppe, setze(f) } zurück, f = 0 zu, 1 offen. Die Tür liegt in der x-Achse, Mitte bei 0.
   */
  tuerblatt(b, h, art) {
    const { M, r } = this
    if (art === 'gitter') return this.#gittertor(b, h)
    const zwei = b > 2.5
    const breite = zwei ? b / 2 : b
    const gruppe = new THREE.Group()
    const mat = { tor: M.holz, eisen: M.holz, gold: M.saeule, regal: M.holz, bild: M.glanzgold }[art]
    const fluegel = (zwei ? [-1, 1] : [-1]).map((s) => {
      const f = new THREE.Group()
      f.position.x = (s * b) / 2
      const box = (m, bb, hh, tt, x, y, z) => {
        const q = new THREE.Mesh(new THREE.BoxGeometry(bb, hh, tt), m)
        q.position.set(-s * x, y, z)
        q.castShadow = q.receiveShadow = true
        f.add(q)
      }
      box(mat, breite, h, 0.16, breite / 2, h / 2, 0)
      for (const z of [-0.1, 0.1]) {
        if (art === 'regal') for (let i = 0; i < 24; i++) box([M.samt, M.plane, M.koenigsblau, M.gruen][Math.floor(r() * 4)], 0.13, 0.42, 0.12, 0.18 + (i % 8) * 0.23, 0.4 + Math.floor(i / 8) * 0.72, z * 1.2)
        else if (art === 'bild') box(M.gruen, breite * 0.82, h * 0.82, 0.05, breite / 2, h / 2, z * 0.8)
        else {
          const beschlag = art === 'gold' ? M.glanzgold : M.eisen
          for (const y of [0.18, 0.5, 0.82]) box(beschlag, breite * 0.94, 0.1, 0.04, breite / 2, h * y, z)
          if (art === 'gold') for (const y of [0.34, 0.66]) box(M.bronzen, breite * 0.5, breite * 0.5, 0.04, breite / 2, h * y, z)
          box(beschlag, 0.08, 0.3, 0.1, breite - 0.2, 1.1, z)
        }
      }
      gruppe.add(f)
      return [f, s]
    })
    return { gruppe, setze: (w) => fluegel.forEach(([f, s]) => (f.rotation.y = s * w * 1.62)) }
  }

  /** Schmiedeeisernes Tor mit Spitzen, Ranken und goldenem Wappen, oben gewölbt. */
  #gittertor(b, h) {
    const { M } = this
    const gruppe = new THREE.Group()
    const breite = b / 2
    const fluegel = [-1, 1].map((s) => {
      const f = new THREE.Group()
      f.position.x = s * breite
      const teil = (mat, geo, x, y, z = 0) => {
        const m = new THREE.Mesh(geo, mat)
        m.position.set(-s * x, y, z)
        m.castShadow = true
        f.add(m)
      }
      const oben = (x) => h * (0.7 + 0.26 * Math.sin(((x / breite) * Math.PI) / 2))
      for (let x = 0.1; x < breite; x += 0.23) {
        teil(M.eisen, new THREE.CylinderGeometry(0.024, 0.024, oben(x), 6), x, oben(x) / 2)
        teil(M.eisen, new THREE.ConeGeometry(0.055, 0.26, 5), x, oben(x) + 0.12)
      }
      for (const y of [0.25, 1.3, 2.7]) teil(M.eisen, new THREE.BoxGeometry(breite, 0.08, 0.07), breite / 2, y)
      for (const x of [0.04, breite - 0.05]) teil(M.eisen, new THREE.BoxGeometry(0.09, oben(x), 0.09), x, oben(x) / 2)
      for (const [x, y, r] of [[0.7, 2, 0.36], [1.5, 2, 0.36], [2.3, 2, 0.36], [1.1, 3.2, 0.3], [2, 3.4, 0.34]]) {
        teil(M.eisen, new THREE.TorusGeometry(r, 0.026, 6, 20), x, y, 0.03)
        teil(M.eisen, new THREE.TorusGeometry(r * 0.5, 0.022, 6, 14), x, y, 0.03)
      }
      // Je ein halbes Wappen
      teil(M.glanzgold, new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20, 1, false, s > 0 ? 0 : Math.PI, Math.PI).rotateX(O), breite - 0.02, 3, 0.05)
      teil(M.glanzgold, new THREE.ConeGeometry(0.16, 0.7, 5), breite - 0.2, 3.75, 0.04)
      gruppe.add(f)
      return [f, s]
    })
    return { gruppe, setze: (w) => fluegel.forEach(([f, s]) => (f.rotation.y = s * w * 1.5)) }
  }

  /** Satteldach mit Giebeln, First entlang z. */
  palastdach(b, f, t) {
    const { M } = this
    this.add(M.ziegel, satteldach(b, f, t), 0, 0, 0)
    this.stab(M.bronzen, V(0, f, -t / 2), V(0, f, t / 2), 0.25)
    for (const z of [-1, 1]) {
      const form = new THREE.Shape([new THREE.Vector2(-b / 2 + 0.6, 0), new THREE.Vector2(b / 2 - 0.6, 0), new THREE.Vector2(0, f - 0.35)])
      const geo = new THREE.ShapeGeometry(form)
      const uv = geo.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4)
      this.add(M.fassade, geo, 0, 0, z * (t / 2 + 0.04), z > 0 ? 0 : Math.PI)
      this.add(M.glanzgold, new THREE.ConeGeometry(0.16, 1.8, 6), 0, f + 0.8, z * (t / 2 - 0.2))
    }
  }
}
