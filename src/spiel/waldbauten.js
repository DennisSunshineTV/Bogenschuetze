import * as THREE from 'three'
import { Bauwerke } from './bauwerke.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)

/** Bauten des Dunkelwalds: Brücken, Türme, Palisade, Gang, Wasserfallfelsen. */
export class Waldbauten extends Bauwerke {
  leitern = []

  constructor(kollision, boden) {
    super(kollision, boden.hoehe)
    this.boden = boden
    this.M.moos = new THREE.MeshStandardMaterial({ color: 0x3c4628, roughness: 1, flatShading: true, side: THREE.DoubleSide })
    this.M.bronze = new THREE.MeshStandardMaterial({ color: 0x9a7440, roughness: 0.45, metalness: 0.7, side: THREE.DoubleSide })
  }

  /** Begehbare Fläche um den aktuellen Ort. hoehe: Zahl oder Funktion (x, z) über dem Boden. */
  flaeche(b, t, hoehe) {
    const { x, y, z, cos, sin } = this.ort
    this.boden.flaechen.push({
      x, z, cos, sin, hx: b / 2, hz: t / 2, weite: Math.hypot(b, t) / 2,
      y: typeof hoehe === 'function' ? (lx, lz) => y + hoehe(lx, lz) : () => y + hoehe,
    })
  }

  /** Der Flusspunkt nahe x, z und die Drehung quer zum Fluss. */
  amFluss(x, z) {
    const { punkte } = this.boden.fluss.linie
    const weit = (p) => Math.hypot(p.x - x, p.z - z)
    let i = 1
    for (let k = 1; k < punkte.length - 1; k++) if (weit(punkte[k]) < weit(punkte[i])) i = k
    const p = punkte[i]
    return { p, drehung: Math.atan2(punkte[i + 1].x - punkte[i - 1].x, punkte[i + 1].z - punkte[i - 1].z) + Math.PI / 2 }
  }

  /** Bogenbrücke quer über den Fluss, so nah wie möglich an x, z. */
  bruecke(x, z, laenge = 15, breite = 3.4) {
    const { M, r } = this
    const { p, drehung } = this.amFluss(x, z)
    this.an(p.x, p.z, drehung, () => {
      const wasser = this.boden.spiegel(p.s) - this.ort.y
      const halb = laenge / 2
      const deck = (_, lz) => wasser + 1.15 + 1.15 * (1 - (lz / halb) ** 2)
      const bogen = (lz) => wasser - 0.5 + 2.1 * Math.sqrt(Math.max(0, 1 - (lz / 3.6) ** 2))
      const n = 20
      const t = laenge / n + 0.02
      for (let k = 0; k < n; k++) {
        const lz = ((k + 0.5) / n - 0.5) * laenge
        const oben = deck(0, lz)
        const unten = Math.abs(lz) < 3.6 ? bogen(lz) : wasser - 2
        this.quader(M.stein, breite + 0.7, oben - unten, t, 0, unten, lz, 2.2)
        for (const s of [-1, 1]) {
          const hoch = r() < 0.16 ? 0.35 : 0.85 + r() * 0.08
          this.quader(M.stein, 0.36, hoch, t, s * (breite / 2 + 0.17), oben, lz, 2)
          if (r() < 0.4) this.add(M.moos, new THREE.DodecahedronGeometry(0.22 + r() * 0.2).scale(1, 0.4, 1.4), s * (breite / 2 + 0.3), oben + hoch, lz)
        }
      }
      for (const s of [-1, 1]) {
        this.sperre(s * (breite / 2 + 0.25), 0, 0.5, laenge, deck(0, 0) + 0.85, wasser - 2)
        for (const q of [-1, 1]) this.quader(M.stein, 0.75, 1.9, 0.75, s * (breite / 2 + 0.2), wasser + 0.4, q * halb, 2)
      }
      this.flaeche(breite, laenge, deck)
    })
  }

  /** Turm mit Leiter an der Seite +z. Auf der Plattform kann man stehen. */
  wachturm(h, { holz = false, b = 4.2 } = {}) {
    const { M, r } = this
    const halb = b / 2
    const vorn = halb + 0.12
    if (holz) {
      this.quader(M.bretter, b - 0.3, h, b - 0.3, 0, -0.4, 0, 2.2)
      for (const x of [-1, 1]) for (const z of [-1, 1]) this.stab(M.balken, V(x * halb, -0.5, z * halb), V(x * halb, h + 3, z * halb), 0.26)
      for (const s of [-1, 1]) {
        this.stab(M.balken, V(-halb, 0.3, s * halb), V(halb, h - 0.4, s * halb), 0.16)
        this.stab(M.balken, V(s * halb, 0.3, -halb), V(s * halb, h - 0.4, halb), 0.16)
      }
      this.quader(M.bretter, b + 0.5, 0.3, b + 0.5, 0, h - 0.3, 0, 2)
      this.add(M.stroh, new THREE.ConeGeometry(b * 0.92, 1.7, 4, 1, true).rotateY(Math.PI / 4), 0, h + 3.7, 0)
    } else {
      this.quader(M.stein, b, h + 0.6, b, 0, -0.6, 0, 2.6)
      this.quader(M.stein, b + 0.5, 0.35, b + 0.5, 0, h - 0.35, 0, 2.6)
      for (const x of [-1, 1]) for (const z of [-1, 1]) this.quader(M.stein, 0.7, h * 0.6, 0.7, x * halb, -0.6, z * halb, 2)
      this.add(M.dunkel, new THREE.PlaneGeometry(0.5, 1.3), 0, h * 0.6, -halb - 0.02, Math.PI)
      for (let i = 0; i < 12; i++) {
        const w = r() * 6.28
        const s = 0.25 + r() * 0.5
        this.add(M.stein, new THREE.BoxGeometry(s * 1.4, s, s).rotateX(r()).rotateZ(r()), Math.cos(w) * (b + r()), s * 0.3, Math.sin(w) * (b + r()), w)
      }
    }
    // Brüstung mit Lücke über der Leiter
    for (let seite = 0; seite < 4; seite++) {
      const w = (seite * Math.PI) / 2
      const quer = seite % 2 === 0
      const [tx, tz] = quer ? [b / 5, 0.34] : [0.34, b / 5]
      for (let i = 0; i < 5; i++) {
        if (seite === 0 && i === 2) continue
        const q = ((i + 0.5) / 5 - 0.5) * b
        const hoch = holz ? 0.9 : 0.75 + (i % 2 ? 0 : 0.35) - r() * 0.15
        const x = q * Math.cos(w) + halb * Math.sin(w)
        const z = -q * Math.sin(w) + halb * Math.cos(w)
        this.quader(holz ? M.bretter : M.stein, tx, hoch, tz, x, h, z, 2)
        this.sperre(x, z, tx, tz, h + hoch, h - 0.1)
      }
    }
    const sprosse = (y) => vorn + 0.35 * (1 - y / (h + 0.9))
    for (const s of [-1, 1]) this.stab(M.balken, V(s * 0.28, 0, sprosse(0)), V(s * 0.28, h + 0.9, vorn), 0.08)
    for (let y = 0.3; y < h + 0.6; y += 0.36) this.stab(M.balken, V(-0.3, y, sprosse(y)), V(0.3, y, sprosse(y)), 0.06)
    this.sperre(0, 0, b, b, h)
    this.flaeche(b, b, h)
    const nach = (lz) => {
      const [x, z] = this.welt(0, lz)
      return { x, z }
    }
    this.leitern.push({ unten: nach(halb + 0.75), oben: nach(halb - 0.8), y0: this.ort.y, y1: this.ort.y + h })
  }

  /** Runde Palisade. offen(w) lässt Lücken; w = 0 zeigt nach +z. */
  palisade(radius, offen) {
    const { M, r } = this
    const n = Math.round((2 * Math.PI * radius) / 0.36)
    const winkel = (i) => Math.atan2(Math.sin((i / n) * Math.PI * 2), Math.cos((i / n) * Math.PI * 2))
    for (let i = 0; i < n; i++) {
      const w = winkel(i)
      if (offen(w)) continue
      const x = Math.sin(w) * radius
      const z = Math.cos(w) * radius
      const [wx, wz] = this.welt(x, z)
      const y = this.hoehe(wx, wz) - this.ort.y
      const h = 3.5 + r() * 0.6
      const d = 0.17 + r() * 0.04
      this.add(M.bretter, new THREE.CylinderGeometry(d, d * 1.1, h, 6, 1, true), x, y + h / 2 - 0.3, z, r() * 6)
      this.add(M.bretter, new THREE.ConeGeometry(d, 0.42, 6, 1, true), x, y + h - 0.09, z)
      this.kollision.kreis(wx, wz, 0.26, this.ort.y + y - 1, this.ort.y + y + h)
      if (i % 5 || [1, 2, 3, 4, 5].some((k) => offen(winkel(i + k)))) continue
      const w2 = winkel(i + 5)
      for (const q of [1, 2.6]) this.stab(M.balken, V(x * 0.992, y + q, z * 0.992), V(Math.sin(w2) * radius * 0.992, y + q, Math.cos(w2) * radius * 0.992), 0.11)
    }
  }

  fackel(x, z, licht = 16) {
    const { M } = this
    this.an(x, z, this.r() * 6, () => {
      this.stab(M.balken, V(0, -0.3, 0), V(0.05, 1.9, 0), 0.07)
      this.add(M.eisen, new THREE.CylinderGeometry(0.12, 0.06, 0.24, 8, 1, true), 0.05, 1.95, 0)
      this.brand(0.05, 1.95, 0, 0.15, 0.75, { rauch: false, licht })
    })
  }

  /** Begehbares Rundzelt mit spitzem Dach, Eingang bei +z. */
  grosszelt(radius = 4, teppich = true) {
    const { M } = this
    const n = 10
    const h = 2.1
    const breite = 2 * radius * Math.sin(Math.PI / n)
    const mitte = radius * Math.cos(Math.PI / n)
    for (let i = 0; i < n; i++) {
      const w = (i / n) * Math.PI * 2
      const [px, pz] = [Math.sin(w - Math.PI / n) * radius, Math.cos(w - Math.PI / n) * radius]
      this.stab(M.balken, V(px, -0.2, pz), V(px, h + 0.15, pz), 0.09)
      if (i === 0) continue
      const geo = new THREE.PlaneGeometry(breite, h, 6, 1)
      const p = geo.attributes.position
      for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 9) * 0.035)
      geo.computeVertexNormals()
      const [x, z] = [Math.sin(w) * mitte, Math.cos(w) * mitte]
      this.add(M.plane, geo, x, h / 2, z, w)
      const [wx, wz] = this.welt(x, z)
      this.kollision.kasten(wx, wz, breite, 0.16, this.ort.drehung + w, this.ort.y - 1, this.ort.y + h)
    }
    const dach = new THREE.ConeGeometry(radius * 1.12, 2.5, n, 6, true).rotateY(Math.PI / n)
    const p = dach.attributes.position
    for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) - 0.55 * Math.sin(((p.getY(k) + 1.25) / 2.5) * Math.PI))
    dach.computeVertexNormals()
    this.add(M.plane, dach, 0, h + 1.2, 0)
    this.stab(M.balken, V(0, 0, 0), V(0, h + 3.1, 0), 0.12)
    this.sperreRund(0, 0, 0.1, h)
    this.add(M.gold, new THREE.OctahedronGeometry(0.14), 0, h + 3.2, 0)
    if (teppich) this.add(M.rot, new THREE.CylinderGeometry(radius * 0.8, radius * 0.8, 0.05, 20), 0, 0.02, 0)
    for (const s of [-1, 1]) this.stab(M.balken, V(s * 2.4, 0, radius + 1.2), V(s * 1.25, h, radius - 0.15), 0.025)
  }

  tisch(x, z, b = 1.8) {
    const { M } = this
    this.quader(M.balken, b, 0.1, 0.9, x, 0.75, z)
    for (const q of [-1, 1]) for (const p of [-1, 1]) this.quader(M.balken, 0.09, 0.75, 0.09, x + q * (b / 2 - 0.1), 0, z + p * 0.35)
    this.quader(M.plane, b * 0.6, 0.012, 0.6, x, 0.855, z)
    this.add(M.eisen, new THREE.CylinderGeometry(0.05, 0.06, 0.1, 8), x + b * 0.36, 0.9, z - 0.2)
    this.sperre(x, z, b, 0.9, 0.85)
  }

  /** Rundschild, schräg angelehnt. */
  schild() {
    this.add(this.M.bronze, new THREE.SphereGeometry(0.85, 24, 8, 0, Math.PI * 2, 0, 0.65).translate(0, -0.68, 0).scale(1, 0.6, 1).rotateX(Math.PI / 2 - 0.35), 0, 0.5, 0)
  }

  waffenstaender() {
    const { M } = this
    for (const s of [-1, 1]) {
      this.stab(M.balken, V(s * 0.8, 0, -0.35), V(s * 0.8, 1.2, 0.1), 0.07)
      this.stab(M.balken, V(s * 0.8, 0, 0.45), V(s * 0.8, 1.2, 0), 0.07)
    }
    this.stab(M.balken, V(-0.95, 1.1, 0), V(0.95, 1.1, 0), 0.07)
    for (let i = 0; i < 5; i++) {
      const x = -0.6 + i * 0.3
      this.stab(M.balken, V(x, 0, 0.5), V(x + 0.05, 2.1, -0.15), 0.035)
      this.add(M.eisen, new THREE.ConeGeometry(0.045, 0.28, 4), x + 0.05, 2.2, -0.18)
    }
    this.sperre(0, 0, 1.9, 0.8, 1.2)
  }

  /** Gitterwagen, mit dem die Gefangenen fortgebracht werden. */
  gitterwagen() {
    const { M } = this
    this.quader(M.bretter, 3.2, 0.2, 1.9, 0, 0.75, 0)
    this.quader(M.bretter, 3.2, 0.14, 1.9, 0, 2.55, 0)
    for (let i = 0; i <= 9; i++) for (const z of [-0.9, 0.9]) this.stab(M.eisen, V((i / 9 - 0.5) * 3.1, 0.9, z), V((i / 9 - 0.5) * 3.1, 2.6, z), 0.045)
    for (let i = 0; i <= 5; i++) for (const x of [-1.55, 1.55]) this.stab(M.eisen, V(x, 0.9, (i / 5 - 0.5) * 1.8), V(x, 2.6, (i / 5 - 0.5) * 1.8), 0.045)
    for (const x of [-1, 1]) {
      for (const z of [-1.05, 1.05]) {
        this.add(M.balken, new THREE.TorusGeometry(0.55, 0.07, 8, 20), x, 0.58, z)
        for (let i = 0; i < 4; i++) {
          const [c, s] = [Math.cos(i * 0.785) * 0.5, Math.sin(i * 0.785) * 0.5]
          this.stab(M.balken, V(x + c, 0.58 + s, z), V(x - c, 0.58 - s, z), 0.05)
        }
      }
    }
    this.stab(M.balken, V(1.6, 0.7, 0), V(3.6, 0.2, 0), 0.1)
    this.sperre(0, 0, 3.3, 2.3, 2.7)
  }

  /** Alter Steinkreis mit Altar. */
  schrein() {
    const { M, r } = this
    this.quader(M.stein, 2.2, 0.9, 1.1, 0, -0.1, 0, 2)
    this.quader(M.stein, 2.6, 0.22, 1.4, 0, 0.8, 0, 2)
    this.sperre(0, 0, 2.6, 1.4, 1)
    for (let i = 0; i < 9; i++) {
      const w = (i / 9) * 6.28 + 0.3
      const h = 2 + r() * 1.6
      const [x, z] = [Math.cos(w) * 6, Math.sin(w) * 6]
      this.add(M.fels, new THREE.BoxGeometry(0.9, h, 0.6, 2, 3, 2).rotateZ((r() - 0.5) * 0.25), x, h / 2 - 0.3, z, -w)
      this.add(M.moos, new THREE.DodecahedronGeometry(0.5).scale(1.1, 0.4, 0.8), x, h - 0.35, z)
      this.sperreRund(x, z, 0.55, h)
    }
    for (const s of [-1, 1]) this.brand(s * 0.9, 1.02, 0, 0.06, 0.3, { rauch: false, licht: s > 0 ? 6 : 0 })
  }

  /** Felsmassiv über einer Höhle. Davor fällt das Wasser herab. */
  fallfelsen() {
    const { M, r } = this
    this.hoehle(8.5, 5.4, false)
    for (let i = 0; i < 90; i++) {
      const s = 1.5 + r() * 1.3
      const x = (r() - 0.5) * 21
      const z = 7.4 - r() * 17
      const kuppel = 5.4 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / 90))
      const y = Math.max(kuppel + s * 0.75, 1 + r() * 7)
      if (y > 10 - Math.abs(x) * 0.35) continue
      this.add(M.fels, new THREE.DodecahedronGeometry(s, 1).scale(1.15, 0.85, 1), x, y, z, r() * 6)
    }
    for (const x of [-4, -2.2, 0, 2.2, 4]) this.add(M.fels, new THREE.DodecahedronGeometry(1.7, 1).scale(1.1, 0.8, 1), x, 8.1 - Math.abs(x) * 0.12, 7.6, r() * 6)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) this.add(M.fels, new THREE.DodecahedronGeometry(1.6 + r() * 0.6, 1), s * (4.6 + r()), i * 1.9, 8 + r(), r() * 6)
      this.sperreRund(s * 5, 8.2, 1.7, 6)
    }
  }

  /** Felsdecke und Wände über dem Graben, den das Gelände für den Gang lässt. */
  gang() {
    const { M, r, boden } = this
    const { linie } = boden.gang
    const { punkte } = linie
    const [halb, hoch, ab, bis] = [3, 3.5, 5, linie.laenge - 4.5]
    const ringe = []
    for (let i = 1; i < punkte.length - 1; i++) {
      const p = punkte[i]
      if (p.s < ab || p.s > bis) continue
      const [a, b] = [punkte[i - 1], punkte[i + 1]]
      const l = Math.hypot(b.x - a.x, b.z - a.z)
      const [qx, qz] = [-(b.z - a.z) / l, (b.x - a.x) / l]
      const y = boden.gelaende(p.x, p.z)
      for (const s of [-1, 1]) this.kollision.kreis(p.x + qx * s * (halb - 0.1), p.z + qz * s * (halb - 0.1), 0.95, y - 1, y + 6.5)
      ringe.push(
        Array.from({ length: 11 }, (_, k) => {
          const w = (k / 10) * Math.PI
          const f = halb * (1 + (r() - 0.5) * 0.14)
          return V(p.x - Math.cos(w) * f * qx, y - 0.5 + Math.sin(w) * (hoch + 0.5) * (f / halb), p.z - Math.cos(w) * f * qz)
        }),
      )
    }
    const pos = []
    for (let i = 1; i < ringe.length; i++) {
      for (let k = 0; k < 10; k++) {
        const [a, b, c, d] = [ringe[i - 1][k], ringe[i][k], ringe[i][k + 1], ringe[i - 1][k + 1]]
        for (const e of [a, b, c, a, c, d]) pos.push(e.x, e.y, e.z)
      }
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
    geo.computeVertexNormals()
    this.add(M.fels, geo)
    // Stützbalken innen, Felsbrocken außen
    ringe.forEach((ring, i) => {
      const [a, b] = [ring[0], ring[10]]
      const mitte = a.clone().lerp(b, 0.5)
      if (i % 4 === 0) {
        const unten = [a, b].map((e) => e.clone().lerp(mitte, 0.3).setY(mitte.y + 0.3))
        const oben = unten.map((e) => e.clone().setY(mitte.y + 3.3))
        this.stab(M.balken, unten[0], oben[0], 0.22)
        this.stab(M.balken, unten[1], oben[1], 0.22)
        this.stab(M.balken, oben[0], oben[1], 0.24)
      }
      for (const e of [a, b]) {
        const s = 0.7 + r() * 0.7
        const aussen = e.clone().lerp(mitte, -0.3)
        this.add(M.fels, new THREE.DodecahedronGeometry(s, 1).scale(1, 0.8, 1), aussen.x, boden.gelaende(aussen.x, aussen.z) + 0.2, aussen.z, r() * 6)
      }
    })
    for (const i of [8, Math.floor(ringe.length / 2), ringe.length - 9]) {
      const e = ringe[i][0].clone().lerp(ringe[i][10], 0.26)
      this.fackel(e.x, e.z, 11)
    }
    this.gangmass = { linie, halb, hoch, ab, bis }
  }

  /** Höhe der Gangdecke über x, z oder Infinity im Freien. */
  decke = (x, z) => {
    const g = this.gangmass
    if (!g) return Infinity
    const { von, bis } = (g.feld ??= {
      von: { x: Math.min(...g.linie.punkte.map((p) => p.x)) - g.halb, z: Math.min(...g.linie.punkte.map((p) => p.z)) - g.halb },
      bis: { x: Math.max(...g.linie.punkte.map((p) => p.x)) + g.halb, z: Math.max(...g.linie.punkte.map((p) => p.z)) + g.halb },
    })
    if (x < von.x || x > bis.x || z < von.z || z > bis.z) return Infinity
    const n = g.linie.nah(x, z)
    if (n.d > g.halb || n.s < g.ab || n.s > g.bis) return Infinity
    return this.boden.gelaende(x, z) - 0.5 + (g.hoch + 0.5) * Math.sqrt(1 - (n.d / g.halb) ** 2)
  }
}
