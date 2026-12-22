import * as THREE from 'three'
import { Bau, spitzbogen, steinTextur } from '../three/helfer.js'
import { Linie } from './natur.js'
import { Waldbauten } from './waldbauten.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const O = Math.PI / 2

/** Bauten des Dorfs am Fluss: Häuser, Markt, Schmiede, Mühle, Hafen, Abtei. */
export class Dorfbauten extends Waldbauten {
  raeume = [] // begehbare Innenräume mit Decke

  constructor(kollision, boden) {
    super(kollision, boden)
    const { M } = this
    M.stein.color.set(0xb09a78)
    M.dach.color.set(0x7a6a58)
    M.putz.color.set(0xc9b68f)
    const abgeleitet = (von, color) => Object.assign(von.clone(), { color: new THREE.Color(color) })
    M.dachmoos = abgeleitet(M.dach, 0x6f7036)
    M.alt = abgeleitet(M.bretter, 0x5d5040) // verwittertes Holz an Brücken, Mühle und Stegen
    M.grau = abgeleitet(M.stein, 0xa9a79c)
    M.schiefer = abgeleitet(M.dach, 0x66717a)
    M.tuch = abgeleitet(M.plane, 0xc9b98f)
    M.blau = abgeleitet(M.plane, 0x47606b)
    M.gruen = abgeleitet(M.plane, 0x66713f)
    M.fisch = new THREE.MeshStandardMaterial({ color: 0x9aa6a8, roughness: 0.35, metalness: 0.3 })
    M.obst = new THREE.MeshStandardMaterial({ color: 0x9c3d22, roughness: 0.7 })
    M.wasser = new THREE.MeshStandardMaterial({ color: 0x5f7d85, roughness: 0.15 })
    M.warm = new THREE.MeshBasicMaterial({ color: 0xc9772c })
    M.warm.userData.nachtglanz = true // leuchtet nachts kräftig (himmelslauf.js)
  }

  /** Bewachsenes Dach: in Flecken wächst Moos. */
  #moosdach() {
    const w = this.r() * 6
    return (i, j) => (Math.sin(i * 0.9 + w) + Math.cos(j * 1.3 + w * 2) + this.r() * 0.8 > 1.1 ? this.M.dachmoos : this.M.dach)
  }

  #giebel(form, mat, x, y, drehung = O) {
    const geo = new THREE.ShapeGeometry(form)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.4, uv.getY(i) / 2.4)
    this.add(mat, geo, x, y, 0, drehung)
  }

  #schornstein(x, z, unten, oben, rauch = true) {
    this.quader(this.M.stein, 0.85, oben - unten, 0.85, x, unten, z, 2)
    this.quader(this.M.stein, 1.05, 0.22, 1.05, x, oben - 0.35, z, 2)
    for (const s of [-1, 1]) this.add(this.M.obst, new THREE.CylinderGeometry(0.13, 0.16, 0.42, 8), x + s * 0.2, oben + 0.2, z)
    if (!rauch) return
    const [wx, wz] = this.welt(x, z)
    this.feuer.push({ x: wx, y: this.ort.y + oben + 0.4, z: wz, r: 0.34, h: 1.3, rauch: true, kamin: true })
  }

  /** Balkenwerk rund um einen Kasten von y0 bis y1. */
  #fachwerk(b, t, y0, y1) {
    const { M } = this
    const seite = (laenge, punkt) => {
      const n = Math.round(laenge / 1.35)
      const p = (f, y) => punkt((f - 0.5) * laenge, y)
      for (const y of [y0 + 0.08, (y0 + y1) / 2, y1 - 0.06]) this.stab(M.balken, p(0, y), p(1, y), 0.16)
      for (let i = 0; i <= n; i++) this.stab(M.balken, p(i / n, y0), p(i / n, y1), 0.15)
      for (const [a, c] of [[0, 1], [n, n - 1]]) this.stab(M.balken, p(a / n, y0 + 0.1), p(c / n, y1 - 0.1), 0.12)
    }
    for (const s of [-1, 1]) {
      seite(b, (q, y) => V(q, y, s * (t / 2 + 0.01)))
      seite(t, (q, y) => V(s * (b / 2 + 0.01), y, q))
    }
  }

  #fensterMitLaden(x, y, z, drehung, hell) {
    const { M } = this
    this.fenster(x, y, z, drehung, false)
    if (hell) this.add(M.warm, new THREE.PlaneGeometry(0.72, 0.82), x + Math.sin(drehung) * 0.01, y, z + Math.cos(drehung) * 0.01, drehung)
    for (const s of [-1, 1]) {
      this.add(M.alt, new THREE.BoxGeometry(0.42, 0.95, 0.05), x + Math.cos(drehung) * s * 0.74 + Math.sin(drehung) * 0.03, y, z - Math.sin(drehung) * s * 0.74 + Math.cos(drehung) * 0.03, drehung)
    }
  }

  #tuer(z, breite = 1.1) {
    const { M } = this
    this.quader(M.alt, breite, 2.1, 0.08, 0, 0, z)
    for (const s of [-1, 1]) this.stab(M.balken, V((s * breite) / 2, 0, z + 0.04), V((s * breite) / 2, 2.15, z + 0.04), 0.17)
    this.stab(M.balken, V(-breite / 2 - 0.15, 2.2, z + 0.04), V(breite / 2 + 0.15, 2.2, z + 0.04), 0.2)
    for (const y of [0.5, 1.6]) this.quader(M.eisen, breite * 0.8, 0.06, 0.03, 0, y, z + 0.05)
    this.quader(M.stein, breite + 0.6, 0.16, 0.8, 0, -0.04, z + 0.4, 2)
  }

  /** Steinhaus, auf Wunsch mit Obergeschoss aus Stein oder Fachwerk. Tür bei +z. */
  dorfhaus({ b, t, h = 2.7, og = 0, first, fachwerk = false, vordach = false, tief = 0.7 }) {
    const { M, r } = this
    const oben = h + og
    this.quader(M.stein, b, h + tief, t, 0, -tief, 0, 2.6)
    for (const x of [-1, 1]) for (const z of [-1, 1]) this.quader(M.stein, 0.5, oben - 0.1, 0.5, x * (b / 2 - 0.16), -0.2, z * (t / 2 - 0.16), 1.6)
    const ueber = fachwerk ? 0.45 : 0
    const [bo, to] = [b + ueber, t + ueber]
    if (og) {
      this.quader(fachwerk ? M.putz : M.stein, bo, og, to, 0, h, 0, 2.6)
      if (fachwerk) {
        this.#fachwerk(bo, to, h, oben)
        for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) this.quader(M.balken, 0.18, 0.2, 0.5, (i / 5 - 0.5) * (b - 0.3), h - 0.2, s * (t / 2 + 0.1))
      }
    }
    const form = this.dach(bo, to, oben, first, 0, this.#moosdach())
    for (const s of [-1, 1]) {
      const x = s * (bo / 2 - 0.01)
      this.#giebel(form, fachwerk ? M.putz : M.stein, x, oben)
      if (!fachwerk) continue
      const a = x + s * 0.02
      this.stab(M.balken, V(a, oben, 0), V(a, oben + first, 0), 0.15)
      this.stab(M.balken, V(a, oben + first * 0.45, -to * 0.27), V(a, oben + first * 0.45, to * 0.27), 0.14)
      for (const q of [-1, 1]) this.stab(M.balken, V(a, oben + 0.05, q * to * 0.32), V(a, oben + first * 0.62, 0), 0.13)
    }
    this.#tuer(t / 2 + 0.03)
    this.merke('tuer', 0, t / 2 + 0.95, Math.PI)
    const licht = () => r() < 0.3
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) this.#fensterMitLaden(q * b * 0.31, h * 0.56, s * (t / 2 + 0.03), s > 0 ? 0 : Math.PI, licht())
      if (og) for (const q of [-0.3, 0, 0.3]) this.#fensterMitLaden(q * b, h + og * 0.55, s * (to / 2 + 0.05), s > 0 ? 0 : Math.PI, licht())
      this.#fensterMitLaden(s * (b / 2 + 0.03), h * 0.56, 0, s * O, licht())
    }
    if (vordach) {
      for (const s of [-1, 1]) {
        this.stab(M.balken, V(s * 1, 0, t / 2 + 1.5), V(s * 1, 2.3, t / 2 + 1.5), 0.16)
        this.add(M.dach, new THREE.BoxGeometry(1.55, 0.1, 1.9).rotateZ(-s * 0.72), s * 0.58, 2.72, t / 2 + 0.85)
        this.sperre(s, t / 2 + 1.5, 0.2, 0.2, 2.3)
      }
      this.stab(M.balken, V(-1, 2.3, t / 2 + 1.5), V(1, 2.3, t / 2 + 1.5), 0.15)
    }
    this.#schornstein((r() < 0.5 ? -1 : 1) * (bo / 2 - 0.5), 0, oben, oben + first + 1, r() < 0.7)
    this.sperre(0, 0, b + 0.1, t + 0.1, oben + first * 0.6, -2)
  }

  /** Schild an einem Galgen über der Tür. */
  aushang(x, y, z, zeichen) {
    const { M } = this
    this.stab(M.eisen, V(x, y + 0.5, z), V(x, y + 0.5, z + 1.2), 0.05)
    this.quader(M.bretter, 0.07, 0.75, 0.95, x, y - 0.35, z + 0.65)
    for (const s of [-1, 1]) {
      const teile = zeichen === 'krug'
        ? [new THREE.CylinderGeometry(0.17, 0.15, 0.36, 10).scale(0.3, 1, 1), new THREE.TorusGeometry(0.11, 0.03, 6, 12).rotateY(O).translate(0, 0, 0.22)]
        : [new THREE.BoxGeometry(0.04, 0.16, 0.42).translate(0, 0.12, 0), new THREE.BoxGeometry(0.04, 0.42, 0.08).translate(0, -0.08, 0)]
      for (const g of teile) this.add(M.gold, g, x + s * 0.05, y + 0.02, z + 0.65)
    }
  }

  /** Begehbare Taverne, Tür bei +z. */
  taverne(b = 13, t = 10) {
    const { M } = this
    const h = 3.1
    const og = 2.4
    const first = 4.4
    const d = 0.4
    this.quader(M.bretter, b, 0.5, t, 0, -0.48, 0, 2)
    const wand = (x, z, wb, wt) => {
      this.quader(M.stein, wb, h + 0.6, wt, x, -0.6, z, 2.6)
      this.sperre(x, z, wb, wt, h)
    }
    const seite = (b - 1.8) / 2
    for (const s of [-1, 1]) {
      wand((s * (b - d)) / 2, 0, d, t)
      wand(s * (0.9 + seite / 2), (t - d) / 2, seite, d)
      this.stab(M.balken, V(s * 0.95, 0, t / 2), V(s * 0.95, 2.4, t / 2), 0.22)
    }
    wand(0, -(t - d) / 2, b, d)
    this.quader(M.stein, 1.8, h - 2.4, d, 0, 2.4, (t - d) / 2, 2.6)
    this.stab(M.balken, V(-1.2, 2.42, t / 2), V(1.2, 2.42, t / 2), 0.24)
    // Obergeschoss als geschlossener Kasten, seine Unterseite ist die Decke
    this.quader(M.putz, b + 0.5, og, t + 0.5, 0, h, 0)
    this.#fachwerk(b + 0.5, t + 0.5, h, h + og)
    for (let i = 0; i < 7; i++) this.stab(M.balken, V((i / 6 - 0.5) * (b - 1.2), h - 0.1, -t / 2), V((i / 6 - 0.5) * (b - 1.2), h - 0.1, t / 2), 0.22)
    const form = this.dach(b + 0.5, t + 0.5, h + og, first, 0, this.#moosdach())
    for (const s of [-1, 1]) {
      this.#giebel(form, M.putz, s * (b / 2 + 0.24), h + og)
      for (const q of [-1, 1]) this.stab(M.balken, V(s * (b / 2 + 0.27), h + og, q * 3), V(s * (b / 2 + 0.27), h + og + first * 0.6, 0), 0.14)
      for (const q of [0.22, 0.38]) this.#fensterMitLaden(s * q * b, h * 0.52, t / 2 + 0.02, 0, true)
      for (const q of [-1, 1]) this.#fensterMitLaden((s * b) / 2 + s * 0.02, h * 0.52, q * 2.4, s * O, true)
      for (const q of [0.12, 0.36]) this.#fensterMitLaden(s * q * b, h + og * 0.55, t / 2 + 0.3, 0, q > 0.2)
    }
    this.aushang(1.6, 3.3, t / 2 + 0.25, 'krug')
    this.merke('tuer', 0, t / 2 + 1, Math.PI)
    this.merke('schank', 3, -1.7, Math.PI)
    // Schanktisch, Fässer, Kamin
    this.quader(M.alt, 4.6, 1.02, 0.7, 3, 0, -2.6, 2)
    this.quader(M.balken, 4.8, 0.08, 0.9, 3, 1.02, -2.6)
    this.sperre(3, -2.6, 4.8, 0.9, 1.1)
    for (let i = 0; i < 4; i++) this.add(M.bretter, new THREE.CylinderGeometry(0.42, 0.42, 0.9, 14).rotateX(O), 1.3 + i * 1.1, 0.55, -t / 2 + 0.95)
    for (let i = 0; i < 5; i++) this.add(M.bronze, new THREE.CylinderGeometry(0.06, 0.07, 0.17, 8), 1.4 + i * 0.75, 1.15, -2.75 + (i % 2) * 0.3)
    this.quader(M.stein, 1, 1.3, 2.6, -b / 2 + 0.9, 0, 0, 1.6)
    this.quader(M.stein, 0.9, h - 1.3, 1.8, -b / 2 + 0.85, 1.3, 0, 1.6)
    this.quader(M.dunkel, 0.05, 0.9, 1.5, -b / 2 + 1.42, 0.1, 0)
    this.sperre(-b / 2 + 0.9, 0, 1, 2.6, 2)
    this.brand(-b / 2 + 1.55, 0.12, 0, 0.28, 0.75, { rauch: false, licht: 20, lx: 0.9 })
    this.#schornstein(-b / 2 + 0.6, 0, h + og, h + og + first + 1)
    for (const [x, z] of [[-2.6, -2.6], [-2.8, 2.3], [3.6, 2]]) {
      this.tisch(x, z, 1.7)
      for (const s of [-1, 1]) this.quader(M.balken, 1.6, 0.45, 0.34, x, 0, z + s * 0.85)
      for (const s of [-1, 1]) for (const q of [-0.45, 0.45]) this.merke('sitz', x + q, z + s * 0.85, s > 0 ? 0 : Math.PI, 0.45)
      this.add(M.stroh, new THREE.CylinderGeometry(0.035, 0.04, 0.16, 6), x, 0.94, z)
      this.brand(x, 1.02, z, 0.03, 0.16, { rauch: false, licht: x > 0 ? 7 : 0 })
    }
    this.raeume.push({ ...this.ort, hx: b / 2, hz: t / 2, hoch: this.ort.y + h })
  }

  /** Offene Schmiede, offen nach +z. */
  schmiede(b = 9, t = 7) {
    const { M } = this
    const h = 3
    this.quader(M.stein, b, 0.5, t, 0, -0.44, 0, 2)
    this.quader(M.stein, b, h + 0.5, 0.45, 0, -0.5, -t / 2 + 0.2, 2.6)
    this.quader(M.stein, 0.45, h + 0.5, t * 0.6, -b / 2 + 0.2, -0.5, -t * 0.2, 2.6)
    this.sperre(0, -t / 2 + 0.2, b, 0.45, h)
    this.sperre(-b / 2 + 0.2, -t * 0.2, 0.45, t * 0.6, h)
    for (const x of [-1, 0, 1]) {
      this.stab(M.balken, V(x * (b / 2 - 0.25), -0.2, t / 2 - 0.25), V(x * (b / 2 - 0.25), h, t / 2 - 0.25), 0.26)
      this.sperre(x * (b / 2 - 0.25), t / 2 - 0.25, 0.26, 0.26, h)
    }
    this.stab(M.balken, V(-b / 2, h, t / 2 - 0.25), V(b / 2, h, t / 2 - 0.25), 0.28)
    const form = this.dach(b, t, h, 3.4, 0, this.#moosdach())
    for (const s of [-1, 1]) this.#giebel(form, M.alt, s * (b / 2 - 0.02), h)
    // Esse
    this.quader(M.stein, 2.2, 0.9, 1.5, -1.8, 0, -t / 2 + 1.2, 1.6)
    this.add(M.stein, new THREE.CylinderGeometry(0.55, 1.35, 1.2, 4, 1, true).rotateY(Math.PI / 4), -1.8, 2.4, -t / 2 + 1.2)
    this.quader(M.kohle, 1.5, 0.08, 0.9, -1.8, 0.88, -t / 2 + 1.25)
    this.brand(-1.8, 0.95, -t / 2 + 1.25, 0.34, 0.7, { rauch: false, licht: 26, lz: 0.9 })
    this.sperre(-1.8, -t / 2 + 1.2, 2.2, 1.5, 2)
    this.#schornstein(-1.8, -t / 2 + 1, h, h + 4.6)
    // Amboss, Wassertrog, Werkzeug
    this.add(M.balken, new THREE.CylinderGeometry(0.3, 0.34, 0.55, 10), -0.8, 0.27, 0.25)
    this.quader(M.eisen, 0.24, 0.16, 0.26, -0.8, 0.55, 0.25)
    this.quader(M.eisen, 0.62, 0.15, 0.22, -0.8, 0.7, 0.25)
    this.add(M.eisen, new THREE.ConeGeometry(0.1, 0.34, 8).rotateZ(O), -1.28, 0.78, 0.25)
    this.sperreRund(-0.8, 0.25, 0.36, 0.9)
    this.quader(M.alt, 1.5, 0.55, 0.6, 1.1, 0, -t / 2 + 1)
    this.quader(M.wasser, 1.35, 0.02, 0.46, 1.1, 0.5, -t / 2 + 1)
    this.sperre(1.1, -t / 2 + 1, 1.5, 0.6, 0.7)
    for (let i = 0; i < 6; i++) this.stab(M.eisen, V(0.4 + i * 0.35, 1.5, -t / 2 + 0.5), V(0.4 + i * 0.35, 2.1, -t / 2 + 0.5), 0.045, 0.12)
    this.tisch(3.2, -1, 1.5)
    this.aushang(b / 2 - 0.6, 2.9, t / 2, 'hammer')
  }

  /** Marktstand mit gestreiftem Tuchdach. Der Verkäufer steht bei -z. */
  marktstand(tuch, ware) {
    const { M, r } = this
    const b = 3.4
    this.quader(M.alt, b, 0.85, 1, 0, 0, 0, 2)
    this.quader(M.balken, b + 0.15, 0.07, 1.15, 0, 0.85, 0)
    this.sperre(0, 0, b, 1.1, 1)
    this.merke('stand', 0, -0.95, Math.PI)
    for (const x of [-1, 1]) {
      this.stab(M.balken, V((x * b) / 2, -0.2, 0.75), V((x * b) / 2, 2.25, 0.75), 0.1)
      this.stab(M.balken, V((x * b) / 2, -0.2, -1.6), V((x * b) / 2, 2.9, -1.6), 0.1)
    }
    const n = 8
    for (let i = 0; i < n; i++) {
      const geo = new THREE.PlaneGeometry((b + 0.6) / n, 2.95, 1, 6).rotateX(-O)
      const p = geo.attributes.position
      for (let k = 0; k < p.count; k++) {
        const f = (p.getZ(k) + 1.475) / 2.95
        p.setY(k, 2.95 - f * 0.78 - Math.sin(f * Math.PI) * 0.14)
      }
      geo.computeVertexNormals()
      const x = ((i + 0.5) / n - 0.5) * (b + 0.6)
      const mat = i % 2 ? M.tuch : tuch
      this.add(mat, geo, x, 0, -0.35)
      this.add(mat, new THREE.PlaneGeometry((b + 0.6) / n, 0.32), x, 2.02, 1.12)
    }
    if (ware === 'waffen') {
      for (let i = 0; i < 6; i++) {
        const x = -1.3 + i * 0.5
        this.stab(M.eisen, V(x, 0.95, -0.38), V(x + 0.1, 0.95, 0.4), 0.05, 0.02)
        this.stab(M.eisen, V(x - 0.09, 0.95, -0.28), V(x + 0.12, 0.95, -0.31), 0.03)
      }
      for (const x of [-1.1, -0.5, 0.6]) this.add(M.balken, new THREE.TorusGeometry(0.75, 0.022, 6, 18, 2.2).rotateZ(-1.1 + Math.PI), x + 0.5, 1.9, -1.62)
    } else if (ware === 'ruestung') {
      for (const x of [-1.05, 0, 1.05]) {
        this.add(x ? M.bretter : M.eisen, new THREE.CylinderGeometry(0.2, 0.16, 0.5, 12).scale(1, 1, 0.7), x, 1.2, 0)
        this.add(M.eisen, new THREE.SphereGeometry(0.13, 14, 8, 0, 6.3, 0, 1.7), x + 0.45, 0.95, 0.2)
      }
      for (const x of [-1, 0.3]) this.add(M.stroh, new THREE.PlaneGeometry(0.8, 1.1), x, 1.9, -1.55)
    } else if (ware === 'fisch') {
      for (let i = 0; i < 18; i++) this.add(M.fisch, new THREE.SphereGeometry(0.16, 10, 6).scale(1.5, 0.35, 0.5), (r() - 0.5) * (b - 0.5), 0.95, (r() - 0.5) * 0.7, r() * 6)
    } else {
      for (let i = 0; i < 4; i++) this.quader(M.alt, 0.66, 0.16, 0.8, -1.2 + i * 0.8, 0.92, 0)
      for (let i = 0; i < 44; i++) this.add([M.obst, M.stroh, M.gruen, M.obst][i % 4], new THREE.SphereGeometry(0.09, 8, 6), -1.2 + (i % 4) * 0.8 + (r() - 0.5) * 0.48, 1.1 + r() * 0.06, (r() - 0.5) * 0.6)
    }
  }

  /** Breite Holzbrücke über den Fluss, so nah wie möglich an x, z. */
  holzbruecke(x, z, laenge = 18, breite = 3.6) {
    const { M, r } = this
    const { p, drehung } = this.amFluss(x, z)
    this.an(p.x, p.z, drehung, () => {
      const wasser = this.boden.spiegel(p.s) - this.ort.y
      const halb = laenge / 2
      const deck = (_, lz) => wasser + 1.05 + 0.6 * (1 - (lz / halb) ** 2)
      const n = Math.round(laenge / 0.34)
      for (let i = 0; i < n; i++) {
        const lz = ((i + 0.5) / n - 0.5) * laenge
        this.quader(M.alt, breite + 0.2 + r() * 0.25, 0.1, laenge / n - 0.03, (r() - 0.5) * 0.1, deck(0, lz) - 0.1 + r() * 0.015, lz, 2)
      }
      const teile = 8
      for (const s of [-1, 1]) {
        const rand = s * (breite / 2 + 0.05)
        for (let i = 0; i < teile; i++) {
          const [a, b] = [i, i + 1].map((k) => (k / teile - 0.5) * laenge)
          const [ya, yb] = [deck(0, a), deck(0, b)]
          this.stab(M.balken, V(rand * 0.86, ya - 0.28, a), V(rand * 0.86, yb - 0.28, b), 0.32)
          for (const q of [0.38, 0.7, 1.05]) this.stab(M.alt, V(rand, ya + q + (r() - 0.5) * 0.06, a), V(rand, yb + q + (r() - 0.5) * 0.06, b), q > 1 ? 0.13 : 0.09)
        }
        for (let i = 0; i <= teile; i++) {
          const lz = (i / teile - 0.5) * laenge
          this.stab(M.alt, V(rand, deck(0, lz) - 0.35, lz), V(rand, deck(0, lz) + 1.16, lz), 0.17)
        }
        this.sperre(rand + s * 0.1, 0, 0.3, laenge, wasser + 2.6, wasser - 2)
      }
      for (const lz of [-2.2, 2.2]) {
        for (const s of [-1, 1]) {
          this.stab(M.balken, V(s * 1.5, wasser - 1.6, lz), V(s * 1.5, deck(0, lz) - 0.2, lz), 0.3)
          this.stab(M.balken, V(s * 1.5, wasser - 0.6, lz), V(-s * 1.5, deck(0, lz) - 0.3, lz), 0.16)
        }
      }
      this.flaeche(breite, laenge, deck)
    })
  }

  /** Mühle am Ostufer. Gibt das Rad zurück, das sich um seine x-Achse dreht. */
  muehle(z) {
    const { M } = this
    const { p } = this.amFluss(15, z)
    const ufer = p.x + p.breite / 2
    const [b, t] = [9, 8]
    this.an(ufer + 1.5 + b / 2, z, 0, () => {
      this.dorfhaus({ b, t, og: 2.4, first: 4, tief: 2.2 })
      for (const [x, y] of [[1.8, 0], [2.4, 0], [2.1, 0.42]]) this.add(M.tuch, new THREE.SphereGeometry(0.36, 10, 8).scale(0.9, 0.7, 1.2), x + 1.2, 0.25 + y, t / 2 + 0.7)
      this.add(M.stein, new THREE.CylinderGeometry(0.75, 0.75, 0.22, 24).rotateX(1.3), -2.6, 0.72, t / 2 + 0.45)
    })
    const spiegel = this.boden.spiegel(p.s)
    const [radius, breite, mitte] = [2.9, 1.5, spiegel + 2.2]
    const rad = new Bau()
    for (const s of [-1, 1]) {
      const x = (s * breite) / 2
      rad.add(M.alt, new THREE.TorusGeometry(radius, 0.13, 6, 36).rotateY(O), x)
      rad.add(M.alt, new THREE.TorusGeometry(radius * 0.8, 0.08, 6, 36).rotateY(O), x)
      for (let i = 0; i < 4; i++) rad.add(M.balken, new THREE.BoxGeometry(0.12, radius * 2, 0.2).rotateX((i * Math.PI) / 4), x)
    }
    for (let i = 0; i < 18; i++) rad.add(M.alt, new THREE.BoxGeometry(breite, 0.75, 0.07).translate(0, radius - 0.24, 0).rotateX((i / 18) * Math.PI * 2))
    rad.add(M.balken, new THREE.CylinderGeometry(0.2, 0.2, breite + 3.4, 10).rotateZ(O), 0.8)
    const gruppe = new THREE.Group()
    rad.fertig(gruppe)
    gruppe.position.set(ufer - 0.2, mitte, z)
    // Holzrinne, aus der das Wasser auf das Rad läuft
    this.an(ufer - 0.2, z, 0, () => {
      const y = mitte + radius + 0.45 - this.ort.y
      for (const s of [-1, 1]) this.stab(M.alt, V(s * 0.55, y + 0.2, -9), V(s * 0.55, y, 0.3), 0.42, 0.07)
      this.stab(M.alt, V(0, y, -9), V(0, y - 0.2, 0.3), 1.1, 0.07)
      this.stab(M.wasser, V(0, y + 0.16, -9), V(0, y - 0.04, 0.3), 1, 0.04)
      for (const lz of [-8.6, -4.6]) for (const s of [-1, 1]) this.stab(M.balken, V(s * 0.6, -1, lz), V(s * 0.5, y, lz), 0.2)
      this.sperre(0, 0, breite + 0.3, radius * 2, 6, -2)
    })
    return gruppe
  }

  /** Bootssteg entlang x, knapp über dem Wasser. */
  steg(x, z, laenge = 10, breite = 2) {
    const { M, r } = this
    const y = this.boden.spiegel(this.boden.fluss.linie.nah(x + laenge / 2, z).s) + 0.62
    this.an(x, z, 0, () => {
      const h = y - this.ort.y
      const n = Math.round(laenge / 0.3)
      for (let i = 0; i < n; i++) this.quader(M.alt, laenge / n - 0.03, 0.08, breite + r() * 0.2, ((i + 0.5) / n - 0.5) * laenge, h - 0.08, 0, 2)
      for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) this.stab(M.balken, V((i / 4 - 0.5) * laenge, h - 2.4, (s * breite) / 2), V((i / 4 - 0.5) * laenge, h + (i % 2 ? 0.05 : 0.7), (s * breite) / 2), 0.2)
      this.flaeche(laenge, breite, h)
    })
  }

  /** Ruderboot. Auf dem Wasser oder kieloben an Land. */
  boot(kieloben = false) {
    const { M } = this
    const geo = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, O, O)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      p.setXYZ(i, x * 2.1, Math.max(-0.7, p.getY(i)) * 0.62 + 0.14 * x * x, p.getZ(i) * 0.78 * (1 - 0.25 * x * x))
    }
    geo.computeVertexNormals()
    if (kieloben) geo.rotateX(Math.PI)
    this.add(M.alt, geo, 0, kieloben ? 0.1 : 0.3, 0)
    if (!kieloben) {
      for (const x of [-0.9, 0.1, 1]) this.quader(M.bretter, 0.28, 0.05, 1.3 - Math.abs(x) * 0.3, x, 0.12, 0)
      for (const s of [-1, 1]) this.stab(M.balken, V(-1.2, 0.3, s * 0.3), V(1.3, 0.42, s * 0.55), 0.06)
    }
    this.sperre(0, 0, 3.8, 1.4, 0.6)
  }

  /** Gestell mit trocknendem Netz. */
  netz() {
    const { M } = this
    for (const s of [-1, 1]) this.stab(M.balken, V(s * 1.7, -0.2, 0), V(s * 1.7, 2, 0), 0.1)
    this.stab(M.balken, V(-1.8, 1.9, 0), V(1.8, 1.9, 0), 0.07)
    for (let i = 0; i <= 12; i++) {
      const x = (i / 12 - 0.5) * 3.2
      this.stab(M.tuch, V(x, 1.9, 0), V(x * 0.9, 0.35 + 0.2 * Math.sin(i), 0.35), 0.016)
      if (i < 9) this.stab(M.tuch, V(-1.6, 1.8 - i * 0.17, i * 0.035), V(1.6, 1.8 - i * 0.17, i * 0.035), 0.016)
    }
  }

  vogelscheuche() {
    const { M } = this
    this.stab(M.balken, V(0, -0.3, 0), V(0, 2, 0), 0.09)
    this.stab(M.balken, V(-0.8, 1.5, 0), V(0.8, 1.5, 0), 0.07)
    this.add(M.blau, new THREE.CylinderGeometry(0.2, 0.42, 0.95, 9, 1, true), 0, 1.15, 0)
    this.add(M.stroh, new THREE.SphereGeometry(0.19, 10, 8), 0, 1.95, 0)
    this.add(M.balken, new THREE.ConeGeometry(0.34, 0.36, 10), 0, 2.16, 0)
  }

  heuhaufen(s = 1) {
    this.add(this.M.stroh, new THREE.SphereGeometry(1.5 * s, 14, 9, 0, 6.3, 0, 1.6).scale(1, 1.1, 1), 0, -0.05, 0)
    this.sperreRund(0, 0, 1.4 * s, 1.5 * s)
  }

  bank() {
    const { M } = this
    this.quader(M.alt, 1.7, 0.08, 0.45, 0, 0.45, 0)
    this.stab(M.alt, V(-0.85, 0.85, -0.25), V(0.85, 0.85, -0.25), 0.2, 0.05)
    for (const s of [-1, 1]) this.quader(M.balken, 0.1, 0.9, 0.1, s * 0.7, 0, -0.2)
    for (const s of [-1, 1]) this.quader(M.balken, 0.1, 0.45, 0.1, s * 0.7, 0, 0.16)
    this.sperre(0, 0, 1.7, 0.5, 0.6)
    for (const q of [-0.45, 0.45]) this.merke('sitz', q, 0.02, Math.PI, 0.45)
  }

  /** Wagen mit Plane, ein Rad ist abgebrochen. */
  planwagen() {
    const { M } = this
    this.stab(M.bretter, V(-1.9, 0.72, 0), V(1.9, 0.95, 0), 0.16, 1.8)
    for (const s of [-1, 1]) this.stab(M.bretter, V(-1.9, 1, s * 0.88), V(1.9, 1.23, s * 0.88), 0.5, 0.07)
    this.add(M.tuch, new THREE.CylinderGeometry(0.98, 0.98, 3.5, 16, 5, true, -O, Math.PI).rotateZ(O), 0, 1.35, 0)
    const rad = (x, y, z, liegt) => {
      const teile = [new THREE.TorusGeometry(0.58, 0.07, 8, 20), ...[0, 1, 2, 3].map((i) => new THREE.BoxGeometry(0.06, 1.1, 0.06).rotateZ(i * 0.785))]
      for (const e of teile) this.add(M.balken, liegt ? e.rotateX(O - 0.15) : e, x, y, z)
    }
    for (const s of [-1, 1]) rad(1.2, 0.62, s * 1.05)
    rad(-1.2, 0.55, -1.05)
    rad(-2, 0.12, 2, true)
    this.stab(M.balken, V(1.9, 0.8, 0), V(4, 0.2, 0), 0.1)
    this.sperre(0, 0, 4, 2.2, 2.2)
  }

  /** Abtei mit Vierungsturm. Haupttor bei +z. */
  abtei() {
    const { M } = this
    const [b, t, h, first] = [10, 30, 8, 5]
    const bogen = (x, y, z, drehung, breite = 1.1, hoehe = 3.4) => {
      this.add(M.dunkel, spitzbogen(breite, hoehe), x, y, z, drehung)
      const q = (s) => V(Math.cos(drehung) * s * (breite / 2 + 0.08), 0, -Math.sin(drehung) * s * (breite / 2 + 0.08)).add(V(x, y, z))
      for (const s of [-1, 1]) this.stab(M.grau, q(s), q(s).add(V(0, hoehe - breite * 0.5, 0)), 0.2)
    }
    const schiff = (z, drehung, sb, st, sh, sf) => {
      const basis = this.basis
      this.basis = basis.clone().multiply(new THREE.Matrix4().makeRotationY(drehung).setPosition(0, 0, z))
      this.quader(M.grau, st, sh + 1, sb, 0, -1, 0, 3)
      const form = this.dach(st, sb, sh, sf, 0, M.schiefer)
      for (const s of [-1, 1]) this.#giebel(form, M.grau, s * (st / 2 - 0.01), sh)
      this.basis = basis
    }
    schiff(0, O, b, t, h, first)
    schiff(-5, 0, 8, 22, h - 0.6, first - 0.6)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = 13.4 - i * 3.4
        this.quader(M.grau, 1, h - 1.4, 0.9, s * (b / 2 + 0.4), -0.6, z, 2)
        this.quader(M.grau, 0.7, 1.1, 0.8, s * (b / 2 + 0.2), h - 2, z, 2)
        if (i < 4) bogen(s * (b / 2 + 0.04), 2.2, z - 1.7, s * O)
      }
      bogen(s * 11.04, 2, -5, s * O, 2, 4.4)
      this.quader(M.grau, 1, 9.4, 1, s * (b / 2), -0.6, t / 2, 2)
    }
    // Turm über der Vierung mit Helm und Kreuz
    this.quader(M.grau, 7, 18.4, 7, 0, -0.6, -5, 3)
    for (const x of [-1, 1]) for (const z of [-1, 1]) this.quader(M.grau, 1.1, 19.4, 1.1, x * 3.4, -0.6, -5 + z * 3.4, 2)
    for (let i = 0; i < 4; i++) {
      const w = i * O
      for (const s of [-1, 1]) bogen(Math.sin(w) * 3.54 + Math.cos(w) * s * 1.3, 13.4, -5 + Math.cos(w) * 3.54 - Math.sin(w) * s * 1.3, w, 1.1, 3)
    }
    this.add(M.schiefer, new THREE.ConeGeometry(5.1, 6, 4, 1, true).rotateY(Math.PI / 4), 0, 20.8, -5)
    this.stab(M.gold, V(0, 23.6, -5), V(0, 25.6, -5), 0.12)
    this.stab(M.gold, V(-0.6, 24.8, -5), V(0.6, 24.8, -5), 0.12)
    // Westfassade
    bogen(0, 5.2, t / 2 + 0.04, 0, 2.8, 5)
    this.quader(M.alt, 2.4, 3.2, 0.12, 0, 0, t / 2 + 0.02, 2)
    for (const s of [-1, 1]) this.quader(M.grau, 0.6, 3.6, 0.7, s * 1.5, -0.2, t / 2 + 0.3, 2)
    this.quader(M.grau, 3.8, 0.5, 0.9, 0, 3.3, t / 2 + 0.3, 2)
    this.quader(M.grau, 4.6, 0.35, 1.8, 0, -0.2, t / 2 + 0.9, 2)
    this.sperre(0, 0, b + 1.8, t, h + 3)
    this.sperre(0, -5, 22.2, 8.2, h + 3)
    this.sperre(0, -5, 7, 7, 18)
  }

  /** Säulengang aus Spitzbögen entlang x. */
  kreuzgang(n = 5) {
    const { M } = this
    const b = n * 2.2
    for (let i = 0; i <= n; i++) {
      const x = i * 2.2 - b / 2
      this.quader(M.grau, 0.4, 2.6, 0.4, x, 0, 0, 1.5)
      this.quader(M.grau, 0.6, 0.2, 0.6, x, 2.5, 0, 1.5)
      this.sperre(x, 0, 0.4, 0.4, 3)
      if (i === n) continue
      for (const s of [-1, 1]) this.stab(M.grau, V(x + 1.1 - s * 1, 2.7, 0), V(x + 1.1, 3.5, 0), 0.25, 0.4)
    }
    this.quader(M.grau, b + 0.6, 0.5, 0.6, 0, 3.5, 0, 2)
    this.add(M.schiefer, new THREE.BoxGeometry(b + 1, 0.12, 3).rotateX(0.35), 0, 4.1, -1.2)
  }

  /** Beet mit niedrigem Rand. */
  beet(b, t) {
    const { M, r } = this
    this.quader(M.kohle, b, 0.16, t, 0, 0, 0)
    for (const s of [-1, 1]) {
      this.quader(M.alt, b + 0.15, 0.26, 0.09, 0, 0, (s * t) / 2)
      this.quader(M.alt, 0.09, 0.26, t, (s * b) / 2, 0, 0)
    }
    for (let i = 0; i < b * t * 3; i++) this.add(i % 3 ? M.gruen : M.moos, new THREE.IcosahedronGeometry(0.13 + r() * 0.1), (r() - 0.5) * (b - 0.4), 0.22, (r() - 0.5) * (t - 0.4))
  }

  /** Höhe der Decke über x, z oder Infinity im Freien. */
  zimmerdecke = (x, z) => {
    for (const q of this.raeume) {
      const dx = x - q.x
      const dz = z - q.z
      if (Math.abs(dx * q.cos - dz * q.sin) < q.hx && Math.abs(dx * q.sin + dz * q.cos) < q.hz) return q.hoch
    }
    return Infinity
  }
}

/** Kopfsteinpflaster, das sich dem Gelände anlegt und an den Rändern ausläuft. */
export function pflaster(szene, boden, strassen, platz) {
  const pos = []
  const uv = []
  const farbe = []
  const index = []
  const punkt = (x, z, deckung) => {
    pos.push(x, boden.gelaende(x, z) + 0.035, z)
    uv.push(x / 2.2, z / 2.2)
    farbe.push(1, 1, 1, deckung)
  }
  const netz = (ab, reihen, spalten) => {
    for (let i = 0; i < reihen - 1; i++) {
      for (let k = 0; k < spalten - 1; k++) {
        const a = ab + i * spalten + k
        index.push(a, a + 1, a + spalten, a + 1, a + spalten + 1, a + spalten)
      }
    }
  }
  for (const { punkte, halb } of strassen) {
    const linie = new Linie(punkte, 0.8).punkte
    const ab = pos.length / 3
    linie.forEach((p, i) => {
      const a = linie[Math.max(0, i - 1)]
      const b = linie[Math.min(linie.length - 1, i + 1)]
      const l = Math.hypot(b.x - a.x, b.z - a.z)
      for (let k = 0; k <= 8; k++) {
        const q = (k / 4 - 1) * halb
        punkt(p.x + ((b.z - a.z) / l) * q, p.z - ((b.x - a.x) / l) * q, k % 8 ? Math.min(1, (1 - Math.abs(k / 4 - 1)) * 2.6) : 0)
      }
    })
    netz(ab, linie.length, 9)
  }
  const ab = pos.length / 3
  const ringe = Math.ceil(platz.r / 0.8)
  for (let i = 0; i <= ringe; i++) {
    for (let k = 0; k <= 60; k++) {
      const w = (-k / 60) * Math.PI * 2
      const d = (i / ringe) * platz.r * (1 + 0.04 * Math.sin(w * 5))
      punkt(platz.x + Math.cos(w) * d, platz.z + Math.sin(w) * d, Math.min(1, ((ringe - i) / ringe) * 6))
    }
  }
  netz(ab, ringe + 1, 61)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(farbe, 4))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const map = steinTextur(41, 16, 14, 9)
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map, bumpMap: map, bumpScale: 4, color: 0x857a69, roughness: 0.85, vertexColors: true, transparent: true, depthWrite: false,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }))
  m.receiveShadow = true
  m.renderOrder = -1
  szene.add(m)
}
