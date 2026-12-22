import * as THREE from 'three'
import { satteldach, spitzbogen, steinTextur } from '../three/helfer.js'
import { Burgbauten } from './burgbauten.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const O = Math.PI / 2

/** Begehbare Flächen auf mehreren Ebenen: Untergrund, Straße, Dächer. Ohne y ist immer die Straße gemeint. */
export class Etagen {
  #felder = new Map()

  /** strasse(x, z): Höhe der Straße. tief: Boden der Kanalisation. */
  constructor(strasse, tief) {
    Object.assign(this, { strasse, tief })
  }

  add(f) {
    for (let i = Math.floor((f.x - f.weite) / 8); i <= Math.floor((f.x + f.weite) / 8); i++) {
      for (let j = Math.floor((f.z - f.weite) / 8); j <= Math.floor((f.z + f.weite) / 8); j++) {
        const s = i * 1000 + j
        if (!this.#felder.has(s)) this.#felder.set(s, [])
        this.#felder.get(s).push(f)
      }
    }
  }

  /** Höchste Fläche, die von der Höhe y aus erreichbar ist: über einem liegende Dächer und Planken zählen nicht. */
  hoehe = (x, z, y) => {
    if (y < -1.5) return this.tief
    let h = this.strasse(x, z)
    if (y === undefined) return h
    for (const f of this.#felder.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8)) ?? []) {
      const dx = x - f.x
      const dz = z - f.z
      const lx = dx * f.cos - dz * f.sin
      const lz = dx * f.sin + dz * f.cos
      if (Math.abs(lx) > f.hx || Math.abs(lz) > f.hz) continue
      const fy = f.y(lx, lz)
      if (fy > h && fy <= y + 1.2) h = fy
    }
    return h
  }
}

/** Bauten von Valenfurt: gotische Stadthäuser, Hütten, Kathedrale, Laternen, Stadtmauer. */
export class Stadtbauten extends Burgbauten {
  laternen = [] // Lichtscheine: [x, y, z, Größe]

  constructor(kollision, boden, etagen) {
    super(kollision, boden)
    this.etagen = etagen
    this.hoehe = (x, z) => etagen.strasse(x, z)
    const { M } = this
    const mat = (color, tex, rauh = 0.9) => new THREE.MeshStandardMaterial({ color, map: tex, bumpMap: tex, bumpScale: 2.5, roughness: rauh, side: THREE.DoubleSide })
    const stein = steinTextur(21, 8, 4, 4)
    M.haus = [mat(0x6c6a6b, stein), mat(0x5b5f68, stein), mat(0x756a5f, stein)]
    M.hauswand = [mat(0x7d7364), mat(0x6a6660), mat(0x71614f)]
    M.sims = mat(0x827d76, steinTextur(22, 3, 2, 3))
    M.ziegel = mat(0x3f4a5a, steinTextur(23, 16, 10, 3), 0.5)
    M.ziegel2 = mat(0x4e4a4c, steinTextur(24, 16, 10, 3), 0.55)
    M.schmutz = mat(0x55483a, steinTextur(9, 12, 1, 3))
    M.stadtdunkel = new THREE.MeshStandardMaterial({ color: 0x0b0f16, roughness: 0.25, metalness: 0.4 })
    M.fensterlicht = new THREE.MeshBasicMaterial({ color: 0xf09a42 })
    M.fensterlicht.userData.nachtglanz = true // leuchtet nachts kräftig (himmelslauf.js)
    M.ladenlicht = new THREE.MeshBasicMaterial({ color: 0xc9772e })
    M.ladenlicht.userData.nachtglanz = true // leuchtet nachts kräftig (himmelslauf.js)
    M.glas = [0x2f5fae, 0xa83a32, 0xc98a2c, 0x3f8a5a].map((color) => new THREE.MeshBasicMaterial({ color }))
  }

  flaeche(b, t, hoehe) {
    const { x, y, z, cos, sin } = this.ort
    this.etagen.add({
      x, z, cos, sin, hx: b / 2, hz: t / 2, weite: Math.hypot(b, t) / 2,
      y: typeof hoehe === 'function' ? (lx, lz) => y + hoehe(lx, lz) : () => y + hoehe,
    })
  }

  /** Textur einer Fläche in Metern statt 0..1. */
  #meter(geo, m = 4) {
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / m, uv.getY(i) / m)
    return geo
  }

  /** Spitzbogenfenster mit Rahmen, Unterkante auf y. hell: Licht dahinter. */
  bogenfenster(x, y, z, drehung, b, h, hell) {
    const { M } = this
    const [c, s] = [Math.cos(drehung), Math.sin(drehung)]
    const p = (q, py, vor = 0.03) => V(x + c * q + s * vor, y + py, z - s * q + c * vor)
    this.add(hell ? M.fensterlicht : M.stadtdunkel, spitzbogen(b, h), x, y, z, drehung)
    const k = h - b * 0.75
    for (const q of [-1, 1]) {
      this.stab(M.sims, p((q * b) / 2, -0.05), p((q * b) / 2, k), 0.1)
      this.stab(M.sims, p((q * b) / 2, k), p(0, h + 0.05), 0.1)
    }
    this.stab(M.sims, p(-b / 2 - 0.12, -0.08), p(b / 2 + 0.12, -0.08), 0.13, 0.13)
    this.stab(M.eisen, p(0, 0), p(0, h - 0.15), 0.045)
    this.stab(M.eisen, p(-b / 2, k * 0.6), p(b / 2, k * 0.6), 0.045)
  }

  /** Stadthaus mit gotischer Fassade, Front bei +z. begeh: niedriges Dach, auf dem man laufen kann. */
  stadthaus({ b, t, h, first, begeh, stil, laden, balkon }) {
    const { M, r } = this
    const wand = stil === 'stadt' ? M.hauswand[Math.floor(r() * 3)] : M.haus[Math.floor(r() * 3)]
    const dach = r() < 0.6 ? M.ziegel : M.ziegel2
    const vorn = t / 2
    this.quader(wand, b, h + 0.4, t, 0, -0.4, 0, 3)
    this.quader(M.stein, b + 0.12, 0.8, t + 0.16, 0, -0.2, 0, 2)
    const stock = h > 7.5 ? 3 : 2
    const sh = (h - 3.1) / (stock - 1)
    // Gesimse und Lisenen
    for (let i = 0; i < stock; i++) this.quader(M.sims, b + 0.1, 0.2, 0.3, 0, i === stock - 1 ? h - 0.2 : 3 + i * sh, vorn + 0.06, 2)
    for (const s of [-1, 1]) this.quader(M.sims, 0.34, h, 0.28, s * (b / 2 - 0.17), 0, vorn + 0.05, 2)
    const n = Math.max(2, Math.floor(b / 2.3))
    for (let i = 1; i < stock; i++) {
      const y = 3.1 + (i - 1) * sh + 0.65
      for (let k = 0; k < n; k++) {
        const x = ((k + 0.5) / n - 0.5) * (b - 0.8)
        const tuer = balkon && i === 1 && k === Math.floor(n / 2)
        this.bogenfenster(x, tuer ? 3.25 : y, vorn + 0.02, 0, 0.85, tuer ? 2.2 : Math.min(1.8, sh - 0.9), r() < 0.5)
        if (k % 2 === 0) this.add(r() < 0.25 ? M.fensterlicht : M.stadtdunkel, spitzbogen(0.7, 1.4), x, y, -vorn - 0.02, Math.PI)
      }
    }
    // Erdgeschoss: Tür und Schaufenster oder Wohnfenster
    const tx = (r() < 0.5 ? -1 : 1) * (b / 2 - 1.3)
    this.quader(M.holz, 1.15, 2.25, 0.1, tx, 0, vorn + 0.02, 1.5)
    for (const s of [-1, 1]) this.quader(M.sims, 0.2, 2.4, 0.3, tx + s * 0.68, 0, vorn + 0.05, 1.5)
    this.quader(M.sims, 1.7, 0.24, 0.4, tx, 2.35, vorn + 0.08, 1.5)
    this.quader(M.stein, 1.7, 0.14, 0.7, tx, 0, vorn + 0.4, 2)
    this.merke('tuer', tx, vorn + 1, Math.PI)
    const sx = -Math.sign(tx) * 0.9
    const sb = b - 3.4
    if (laden) {
      const nf = Math.max(1, Math.round(sb / 1.5))
      this.quader(M.holz, sb + 0.2, 0.7, 0.22, sx, 0.1, vorn + 0.06, 1.5)
      for (let k = 0; k < nf; k++) {
        const x = sx + ((k + 0.5) / nf - 0.5) * sb
        this.add(M.ladenlicht, new THREE.PlaneGeometry(sb / nf - 0.14, 1.35), x, 1.52, vorn + 0.05)
        for (let q = 0; q < 3; q++) this.quader([M.holz, M.obst, M.bronze][Math.floor(r() * 3)], 0.16 + r() * 0.16, 0.2 + r() * 0.35, 0.12, x + (r() - 0.5) * (sb / nf - 0.5), 0.84, vorn + 0.1)
        this.stab(M.holz, V(x - sb / nf / 2, 0.8, vorn + 0.08), V(x - sb / nf / 2, 2.3, vorn + 0.08), 0.12)
      }
      this.stab(M.holz, V(sx + sb / 2, 0.8, vorn + 0.08), V(sx + sb / 2, 2.3, vorn + 0.08), 0.12)
      // Vordach, je nach Laden aus Tuch oder Schiefer
      const tuch = [M.rot, M.blau, M.gruen, dach, dach][Math.floor(r() * 5)]
      this.add(tuch, new THREE.BoxGeometry(sb + 0.5, 0.07, 1.4).rotateX(0.42), sx, 2.55, vorn + 0.62)
      for (const s of [-1, 1]) this.stab(M.eisen, V(sx + s * (sb / 2), 2.0, vorn + 0.05), V(sx + s * (sb / 2), 2.3, vorn + 1.15), 0.05)
      this.laterne(tx - Math.sign(tx) * 0.95, 2.75, vorn + 0.45, r() < 0.5 ? 9 : 0)
    } else {
      for (let k = 0; k < 2; k++) this.bogenfenster(sx + (k - 0.5) * sb * 0.55, 1.1, vorn + 0.02, 0, 0.8, 1.4, r() < 0.45)
      if (r() < 0.45) this.laterne(tx - Math.sign(tx) * 0.95, 2.6, vorn + 0.35, 0)
    }
    if (balkon) {
      const x = ((Math.floor(n / 2) + 0.5) / n - 0.5) * (b - 0.8)
      const bb = Math.min(3, b - 1.2)
      const bx = THREE.MathUtils.clamp(x, -b / 2 + bb / 2, b / 2 - bb / 2)
      this.quader(M.holz, bb, 0.14, 1.15, bx, 3.05, vorn + 0.6, 1.5)
      this.quader(M.holz, bb + 0.1, 0.1, 0.1, bx, 4, vorn + 1.14)
      for (let k = 0; k <= 8; k++) this.quader(M.holz, 0.06, 0.85, 0.06, bx + (k / 8 - 0.5) * bb, 3.18, vorn + 1.14)
      for (const s of [-1, 1]) {
        this.quader(M.holz, 0.09, 0.1, 1.1, bx + (s * bb) / 2, 4, vorn + 0.6)
        this.stab(M.holz, V(bx + s * (bb / 2 - 0.2), 2.3, vorn + 0.06), V(bx + s * (bb / 2 - 0.2), 3.05, vorn + 0.95), 0.12)
      }
    }
    this.sperre(0, 0, b, t, begeh ? h : h + first * 0.55, -1)
    if (begeh) this.#laufdach(b, t, h, first, dach, wand)
    else this.#steildach(b, t, h, first, dach, wand)
  }

  /** Flaches Satteldach, First entlang x, mit Kamin und Gaube. */
  #laufdach(b, t, h, f, dach, wand) {
    const { M, r } = this
    const halb = t / 2
    const lang = Math.hypot(halb + 0.35, f * (1 + 0.35 / halb))
    const w = Math.atan2(f, halb)
    for (const s of [-1, 1]) {
      const geo = new THREE.BoxGeometry(b, 0.14, lang)
      const uv = geo.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * b) / 4, (uv.getY(i) * lang) / 4)
      geo.rotateX(s * w)
      this.add(dach, geo, 0, h + f - (Math.sin(w) * lang) / 2 - 0.07, (s * Math.cos(w) * lang) / 2)
    }
    this.stab(M.sims, V(-b / 2, h + f, 0), V(b / 2, h + f, 0), 0.18)
    const giebel = new THREE.Shape([new THREE.Vector2(-halb, 0), new THREE.Vector2(halb, 0), new THREE.Vector2(0, f - 0.05)])
    for (const s of [-1, 1]) this.add(wand, this.#meter(new THREE.ShapeGeometry(giebel)), s * (b / 2 - 0.02), h, 0, O)
    this.flaeche(b, t, (_, lz) => h + f * (1 - Math.abs(lz) / halb))
    const kx = (r() < 0.5 ? -1 : 1) * (b / 2 - 1.1)
    const kz = -halb * 0.55
    this.kamin(kx, kz, h, h + f + 1.1)
  }

  /** Steiler Giebel zur Straße mit Fenster, Maßwerkspitze und Kamin. */
  #steildach(b, t, h, f, dach, wand) {
    const { M, r } = this
    this.add(dach, satteldach(b + 0.3, f, t + 0.5), 0, h - 0.02, 0)
    const giebel = new THREE.Shape([new THREE.Vector2(-b / 2, 0), new THREE.Vector2(b / 2, 0), new THREE.Vector2(0, f - 0.1)])
    const v = t / 2
    this.add(wand, this.#meter(new THREE.ShapeGeometry(giebel), 3), 0, h, v + 0.27)
    this.add(wand, this.#meter(new THREE.ShapeGeometry(giebel), 3), 0, h, -v - 0.27, Math.PI)
    this.bogenfenster(0, h + 0.6, v + 0.29, 0, 1, Math.min(2.1, f * 0.45), r() < 0.5)
    for (const s of [-1, 1]) {
      this.stab(M.sims, V(s * (b / 2 + 0.12), h - 0.05, v + 0.3), V(0, h + f + 0.08, v + 0.3), 0.22)
      this.quader(M.sims, 0.4, 1.3, 0.4, s * (b / 2 - 0.1), h - 0.2, v + 0.1, 1.5)
      this.add(M.ziegel, new THREE.ConeGeometry(0.3, 1.3, 4).rotateY(Math.PI / 4), s * (b / 2 - 0.1), h + 1.7, v + 0.1)
    }
    this.add(M.eisen, new THREE.ConeGeometry(0.12, 1.5, 6), 0, h + f + 0.7, v + 0.25)
    this.add(M.eisen, new THREE.SphereGeometry(0.13, 8, 6), 0, h + f + 0.35, v + 0.25)
    this.kamin((r() < 0.5 ? -1 : 1) * b * 0.28, -t * 0.2, h + 0.5, h + f * 0.62 + 1.6, false)
  }

  kamin(x, z, unten, oben, sperren = true) {
    const { M, r } = this
    this.quader(M.stein, 0.8, oben - unten, 0.8, x, unten, z, 2)
    this.quader(M.sims, 1, 0.2, 1, x, oben - 0.3, z, 2)
    if (sperren) this.sperre(x, z, 0.8, 0.8, oben, unten)
    if (r() > 0.45) return
    const [wx, wz] = this.welt(x, z)
    this.feuer.push({ x: wx, y: this.ort.y + oben + 0.1, z: wz, r: 0.34, h: 1.2, rauch: true, kamin: true })
  }

  /** Ärmliches Haus aus schiefen Brettern und bröckelndem Putz. */
  armenhaus({ b, t, h, first, begeh }) {
    const { M, r } = this
    const vorn = t / 2
    const holz = r() < 0.6
    this.quader(holz ? M.schmutz : M.hauswand[1], b, h + 0.4, t, 0, -0.4, 0, 2.4)
    const n = Math.round(b / 1.5)
    for (const s of [-1, 1]) {
      for (let i = 0; i <= n; i++) this.stab(M.balken, V((i / n - 0.5) * b, 0, s * (vorn + 0.02)), V((i / n - 0.5) * b + (r() - 0.5) * 0.15, h, s * (vorn + 0.02)), 0.15)
      for (const y of [h * 0.52, h - 0.05]) this.stab(M.balken, V(-b / 2, y, s * (vorn + 0.03)), V(b / 2, y + (r() - 0.5) * 0.1, s * (vorn + 0.03)), 0.14)
    }
    const tx = (r() < 0.5 ? -1 : 1) * b * 0.22
    this.quader(M.stadtdunkel, 1, 2, 0.05, tx, 0, vorn + 0.03)
    this.merke('tuer', tx, vorn + 0.9, Math.PI)
    this.stab(M.bretter, V(tx - 0.25, 0, vorn + 0.08), V(tx - 0.2, 2, vorn + 0.08), 0.5, 0.06)
    this.fenster(-tx * 1.1, 1.5, vorn + 0.05, 0, false)
    if (r() < 0.55) this.add(M.ladenlicht, new THREE.PlaneGeometry(0.76, 0.86), -tx * 1.1, 1.5, vorn + 0.06)
    if (h > 4.5) for (const s of [-1, 1]) this.fenster(s * b * 0.24, h - 1.1, vorn + 0.05, 0, false)
    if (r() < 0.6) this.add(M.plane, new THREE.BoxGeometry(2, 0.05, 1.2).rotateX(0.35), tx, 2.4, vorn + 0.55)
    this.sperre(0, 0, b, t, begeh ? h : h + first * 0.5, -1)
    if (begeh) this.#laufdach(b, t, h, first, M.schmutz, M.schmutz)
    else {
      this.add(M.schmutz, satteldach(t + 0.7, first, b + 0.3), 0, h, 0, O)
      this.kamin(b * 0.28, -t * 0.15, h, h + first + 0.8, false)
    }
    // Wäscheleine und Gerümpel
    if (r() < 0.4) this.fass(b / 2 - 0.5, vorn + 0.5)
    if (r() < 0.3) this.kiste(-b / 2 + 0.6, vorn + 0.55, 0.6, r())
  }

  /** Hängende Laterne an einer Wand oder einem Pfosten. licht: 0 leuchtet nur selbst. */
  laterne(x, y, z, licht = 0) {
    const { M } = this
    this.stab(M.eisen, V(x, y + 0.35, z - 0.4), V(x, y + 0.35, z), 0.04)
    this.add(M.fensterlicht, new THREE.CylinderGeometry(0.11, 0.08, 0.3, 6), x, y, z)
    this.add(M.eisen, new THREE.ConeGeometry(0.17, 0.18, 6), x, y + 0.24, z)
    this.add(M.eisen, new THREE.CylinderGeometry(0.06, 0.1, 0.05, 6), x, y - 0.17, z)
    const [wx, wz] = this.welt(x, z)
    this.laternen.push([wx, this.ort.y + y, wz])
    if (licht) this.brand(x, y - 0.12, z, 0.05, 0.22, { rauch: false, licht, lz: 0.5 })
  }

  /** Straßenlaterne auf hohem Eisenpfosten mit runder Glaskugel. */
  strassenlaterne(licht = 15) {
    const { M } = this
    this.quader(M.sims, 0.4, 0.35, 0.4, 0, -0.05, 0, 1)
    this.add(M.eisen, new THREE.CylinderGeometry(0.05, 0.08, 3, 8), 0, 1.6, 0)
    this.stab(M.eisen, V(-0.3, 2.75, 0), V(0.3, 2.75, 0), 0.04)
    this.add(M.fensterlicht, new THREE.SphereGeometry(0.2, 12, 10), 0, 3.3, 0)
    this.add(M.eisen, new THREE.ConeGeometry(0.16, 0.24, 8), 0, 3.58, 0)
    this.laternen.push([this.ort.x, this.ort.y + 3.3, this.ort.z])
    this.brand(0, 3.12, 0, 0.05, 0.25, { rauch: false, licht })
    this.sperreRund(0, 0, 0.2, 3)
  }

  /** Lichterkette quer über die Straße, lokal entlang x. */
  lichterkette(breite, y) {
    const n = Math.round(breite / 1.4)
    let vor = null
    for (let i = 0; i <= n; i++) {
      const f = i / n - 0.5
      const p = V(f * breite, y - 0.9 * (1 - 4 * f * f), 0)
      if (vor) this.stab(this.M.eisen, vor, p, 0.025)
      if (i > 0 && i < n) {
        this.add(this.M.fensterlicht, new THREE.SphereGeometry(0.08, 8, 6), p.x, p.y - 0.12, 0)
        if (i % 2) {
          const [wx, wz] = this.welt(p.x, 0)
          this.laternen.push([wx, this.ort.y + p.y - 0.12, wz])
        }
      }
      vor = p
    }
  }

  /** Leiter von (0, 0) auf der Straße an eine Wand bei -z hinauf bis h. */
  leiter(h, tief = 0) {
    const { M } = this
    for (const s of [-1, 1]) this.stab(M.balken, V(s * 0.27, -tief, 0.05), V(s * 0.27, h + 0.7, -0.35), 0.08)
    for (let y = 0.3 - tief; y < h + 0.4; y += 0.36) {
      const z = 0.05 - (0.4 * (y + tief)) / (h + 0.7 + tief)
      this.stab(M.balken, V(-0.3, y, z), V(0.3, y, z), 0.055)
    }
  }

  /** Planke zwischen zwei Dächern, a und b in Weltkoordinaten. */
  planke({ a, b, y0, y1 }) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    this.auf((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, Math.atan2(b[0] - a[0], b[1] - a[1]), () => {
      for (const s of [-0.36, 0, 0.36]) this.stab(this.M.bretter, V(s, y0 - 0.05, -l / 2), V(s, y1 - 0.05, l / 2), 0.09, 0.34)
      this.flaeche(1.15, l, (_, lz) => y0 + (y1 - y0) * (lz / l + 0.5))
    })
  }

  /** Viereckiger Mauerturm mit Zinnen und Spitzhelm. */
  mauerturm(b = 8, h = 14) {
    const { M } = this
    this.quader(M.burg, b, h + 1, b, 0, -1, 0, 4)
    this.quader(M.quader, b + 0.7, 0.5, b + 0.7, 0, h - 0.5, 0, 2)
    for (let i = 0; i < 4; i++) {
      const w = i * O
      const p = (x, z) => V(x * Math.cos(w) + z * Math.sin(w), 0, -x * Math.sin(w) + z * Math.cos(w))
      this.zinnen(p(-b / 2, b / 2), p(b / 2, b / 2), h)
      const f = p(0, b / 2 + 0.03)
      this.add(i % 2 ? M.fensterlicht : M.stadtdunkel, spitzbogen(0.6, 1.8), f.x, h - 4, f.z, w)
    }
    this.add(M.ziegel, new THREE.ConeGeometry(b * 0.62, b * 1.1, 4, 1, true).rotateY(Math.PI / 4), 0, h + b * 0.55, 0)
    this.sperre(0, 0, b, b, h)
  }

  /** Hoher gotischer Turm mit Fialen und spitzem Helm. */
  gotikturm(b, h, spitze, lichtanteil = 0.2, wand = this.M.haus[1]) {
    const { M, r } = this
    const oben = h * 0.4
    this.quader(wand, b, h - oben + 3, b, 0, -3, 0, 5)
    this.quader(M.sims, b * 1.08, 0.5, b * 1.08, 0, h - oben, 0, 3)
    this.quader(wand, b * 0.82, oben, b * 0.82, 0, h - oben, 0, 5)
    this.quader(M.sims, b * 0.92, 0.5, b * 0.92, 0, h, 0, 3)
    this.add(M.ziegel, new THREE.ConeGeometry(b * 0.48, spitze, 8), 0, h + spitze / 2, 0)
    this.add(M.eisen, new THREE.ConeGeometry(b * 0.02 + 0.05, spitze * 0.2, 5), 0, h + spitze * 1.06, 0)
    const p = b * 0.12
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        this.quader(wand, p * 1.8, h - oben + 1.5, p * 1.8, x * b * 0.5, 0, z * b * 0.5, 4)
        this.add(M.ziegel, new THREE.ConeGeometry(p * 1.3, b * 0.75, 4), x * b * 0.5, h - oben + 1.5 + b * 0.37, z * b * 0.5)
        this.add(M.ziegel, new THREE.ConeGeometry(p, b * 0.8, 4), x * b * 0.4, h + b * 0.4, z * b * 0.4)
      }
    }
    for (let i = 0; i < 4; i++) {
      const w = i * O
      const aussen = (d, q) => [Math.sin(w) * d + Math.cos(w) * q, Math.cos(w) * d - Math.sin(w) * q]
      const [ux, uz] = aussen(b * 0.5 + 0.05, 0)
      this.add(r() < lichtanteil ? M.fensterlicht : M.stadtdunkel, spitzbogen(b * 0.3, (h - oben) * 0.45), ux, (h - oben) * 0.4, uz, w)
      for (const s of [-1, 1]) {
        const [ox, oz] = aussen(b * 0.41 + 0.05, s * b * 0.18)
        this.add(r() < lichtanteil ? M.fensterlicht : M.stadtdunkel, spitzbogen(b * 0.18, oben * 0.7), ox, h - oben * 0.86, oz, w)
      }
    }
  }

  /** Begehbare Kathedrale mit Doppelturm, Portal bei +z. */
  kathedrale(b, t) {
    const { M } = this
    const [h, first, d] = [15, 8, 0.9]
    const grau = M.haus[0]
    const vorn = t / 2
    const wand = (x, z, wb, wt, hoch = h) => {
      this.quader(grau, wb, hoch + 0.6, wt, x, -0.6, z, 4)
      this.sperre(x, z, wb, wt, h + 4)
    }
    for (const s of [-1, 1]) wand(s * (b / 2 - d / 2), 0, d, t)
    wand(0, -vorn + d / 2, b, d)
    const seite = (b - 3) / 2
    for (const s of [-1, 1]) wand(s * (1.5 + seite / 2), vorn - d / 2, seite, d)
    this.quader(grau, 3, h - 4, d, 0, 4, vorn - d / 2, 4)
    this.quader(M.platten, b, 0.08, t, 0, -0.055, 0, 3)
    this.quader(M.kohle, b - 0.4, 0.1, t - 0.4, 0, h, 0)
    this.add(M.ziegel, satteldach(b + 0.8, first, t), 0, h, 0)
    this.raeume.push({ ...this.ort, hx: b / 2, hz: t / 2, hoch: h })
    // Portal: gestaffelte Bögen, Rosette, Wimperg
    for (let i = 0; i < 4; i++) {
      const w = 1.6 + i * 0.32
      const z = vorn + 0.1 + i * 0.16
      for (const s of [-1, 1]) {
        this.quader(M.sims, 0.24, 3.4, 0.24, s * w, 0, z, 1.5)
        this.stab(M.sims, V(s * w, 3.4, z), V(0, 5.2 + i * 0.4, z), 0.24)
      }
    }
    this.add(M.glas[0], new THREE.CircleGeometry(2.1, 28), 0, 9.6, vorn + 0.05)
    this.add(M.sims, new THREE.TorusGeometry(2.15, 0.2, 6, 28), 0, 9.6, vorn + 0.1)
    for (let i = 0; i < 12; i++) {
      const w = (i / 12) * Math.PI * 2
      this.stab(M.sims, V(Math.cos(w) * 0.5, 9.6 + Math.sin(w) * 0.5, vorn + 0.1), V(Math.cos(w) * 2.1, 9.6 + Math.sin(w) * 2.1, vorn + 0.1), 0.09)
      this.add(M.glas[1 + (i % 2)], new THREE.CircleGeometry(0.3, 10), Math.cos(w + 0.26) * 1.5, 9.6 + Math.sin(w + 0.26) * 1.5, vorn + 0.07)
    }
    const form = new THREE.Shape([new THREE.Vector2(-b / 2, 0), new THREE.Vector2(b / 2, 0), new THREE.Vector2(0, first - 0.1)])
    this.add(grau, this.#meter(new THREE.ShapeGeometry(form)), 0, h, vorn + 0.02)
    // Zwei Türme vor den Seitenschiffen
    for (const s of [-1, 1]) {
      this.teil(s * (b / 2 + 0.6), vorn - 2.4, 0, () => {
        this.gotikturm(5.6, 30, 17, 0.35, grau)
        this.sperre(0, 0, 6.8, 6.8, 30)
      })
    }
    // Strebepfeiler, hohe Buntglasfenster, innen Säulen mit Fackeln
    for (let i = 0; i < 5; i++) {
      const z = vorn - 8.5 - i * 5.2
      for (const s of [-1, 1]) {
        this.quader(M.sims, 1.6, 8.5, 0.9, s * (b / 2 + 0.7), -0.4, z + 2.4, 2.5)
        this.stab(M.sims, V(s * (b / 2 + 1.1), 8.2, z + 2.4), V(s * (b / 2), 12.6, z + 2.4), 0.5)
        this.add(M.ziegel, new THREE.ConeGeometry(0.5, 2.6, 4), s * (b / 2 + 0.9), 9.4, z + 2.4)
        this.sperre(s * (b / 2 + 0.7), z + 2.4, 1.6, 0.9, 8.5)
        for (const [x, dreh] of [[s * (b / 2 + 0.03), s * O], [s * (b / 2 - d - 0.03), -s * O]]) {
          this.add(M.glas[i % 4], spitzbogen(1.9, 7.5), x, 4, z, dreh)
          const q = (o) => x + Math.sin(dreh) * o
          for (const y of [5.4, 7, 8.6]) this.stab(M.sims, V(q(0.05), y, z - 0.95), V(q(0.05), y, z + 0.95), 0.08)
          this.stab(M.sims, V(q(0.05), 4, z), V(q(0.05), 11.3, z), 0.09)
          this.add(M.glas[(i + 1) % 4], new THREE.CircleGeometry(0.5, 12), q(0.04), 9.6, z, dreh)
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const z = vorn - 6 - i * 4.6
      for (const s of [-1, 1]) {
        const x = s * 3.6
        this.add(M.sims, new THREE.CylinderGeometry(0.42, 0.5, h - 3, 8), x, (h - 3) / 2, z)
        this.quader(M.sims, 1.2, 0.5, 1.2, x, 0, z, 1.5)
        this.quader(M.sims, 1.1, 0.35, 1.1, x, h - 3.2, z, 1.5)
        this.stab(M.sims, V(x, h - 3, z), V(0, h - 0.1, z), 0.35)
        this.sperreRund(x, z, 0.55, h)
        if (i % 2 === 0) this.wandfackel(x - s * 0.55, 2.7, z, 12)
        if (i > 0 && i < 5) {
          this.quader(M.holz, 2.2, 0.45, 0.5, s * 1.7, 0, z + 1.3, 1.5)
          this.quader(M.holz, 2.2, 0.5, 0.08, s * 1.7, 0.45, z + 1.5, 1.5)
          this.sperre(s * 1.7, z + 1.3, 2.2, 0.55, 0.9)
        }
      }
    }
    // Altar mit Kerzen
    const az = -vorn + 4
    this.quader(M.sims, 7, 0.18, 3.6, 0, 0, az - 0.4, 2)
    this.quader(M.quader, 3, 1.05, 1.1, 0, 0.15, az - 0.6, 2)
    this.quader(M.rot, 1.1, 0.03, 1.14, 0, 1.2, az - 0.6)
    this.sperre(0, az - 0.6, 3, 1.2, 1.3)
    this.stab(M.gold, V(0, 1.2, az - 0.8), V(0, 2.8, az - 0.8), 0.1)
    this.stab(M.gold, V(-0.45, 2.3, az - 0.8), V(0.45, 2.3, az - 0.8), 0.1)
    for (const x of [-1.2, -0.9, 0.9, 1.2]) {
      this.add(M.stroh, new THREE.CylinderGeometry(0.035, 0.04, 0.3, 6), x, 1.35, az - 0.6)
      this.brand(x, 1.5, az - 0.6, 0.03, 0.16, { rauch: false, licht: x === 0.9 ? 12 : 0 })
    }
    this.add(M.glas[2], spitzbogen(3.4, 9), 0, 4, -vorn + d + 0.04)
    for (const x of [-0.6, 0.6]) this.stab(M.sims, V(x, 4, -vorn + d + 0.1), V(x, 11.6, -vorn + d + 0.1), 0.12)
  }

  /** Springbrunnen mit Statue in der Mitte des Marktplatzes. */
  marktbrunnen(radius = 2.6) {
    const { M } = this
    this.add(M.sims, new THREE.CylinderGeometry(radius, radius + 0.15, 0.75, 8, 1, true), 0, 0.35, 0)
    this.add(M.sims, new THREE.RingGeometry(radius - 0.35, radius + 0.1, 8).rotateX(-O), 0, 0.73, 0)
    this.add(M.stadtdunkel, new THREE.CircleGeometry(radius - 0.2, 8).rotateX(-O), 0, 0.55, 0)
    this.teil(0, 0, 0, () => this.statue(0.62, 1.7))
    this.sperreRund(0, 0, radius + 0.1, 0.9)
    this.merke('brunnen', 0, 0)
  }

  /** Eisenzaun entlang lokaler Punkte. */
  gitterzaun(x1, z1, x2, z2, h = 2.1) {
    const { M } = this
    const l = Math.hypot(x2 - x1, z2 - z1)
    const n = Math.round(l / 0.24)
    const p = (f, y) => V(x1 + (x2 - x1) * f, y, z1 + (z2 - z1) * f)
    for (let i = 0; i <= n; i++) this.stab(M.eisen, p(i / n, 0), p(i / n, h + (i % 2) * 0.12), 0.035)
    for (const y of [0.25, h - 0.25]) this.stab(M.eisen, p(0, y), p(1, y), 0.05)
    this.teil((x1 + x2) / 2, (z1 + z2) / 2, Math.atan2(x2 - x1, z2 - z1) + O, () => this.sperre(0, 0, l, 0.2, h))
  }

  /** Anschlagtafel, Vorderseite bei +z. */
  tafel() {
    const { M } = this
    for (const s of [-1, 1]) this.quader(M.balken, 0.1, 2.1, 0.1, s * 0.75, -0.1, 0)
    this.quader(M.bretter, 1.5, 1.05, 0.08, 0, 0.95, 0.04, 1.2)
    this.add(M.ziegel, new THREE.BoxGeometry(1.8, 0.06, 0.5).rotateX(0.3), 0, 2.12, 0.05)
    for (const x of [-0.5, 0.5]) this.quader(M.plane, 0.3, 0.42, 0.01, x, 1.2, 0.09)
    this.sperre(0, 0, 1.6, 0.2, 2)
  }

  /** Bücherregal mit Akten, Rücken bei -z. */
  regal() {
    const { M, r } = this
    this.quader(M.holz, 2.4, 2.6, 0.5, 0, 0, 0, 1.5)
    for (const y of [0.4, 1.1, 1.8]) for (let i = 0; i < 8; i++) this.quader([M.rot, M.plane, M.balken, M.gruen][Math.floor(r() * 4)], 0.12 + r() * 0.1, 0.32 + r() * 0.2, 0.3, -1 + i * 0.27, y, 0.22)
    this.sperre(0, 0, 2.4, 0.5, 2.6)
  }

  /** Höhe der Decke über x, z für jemanden auf Höhe y. */
  deckeBei(x, z, y) {
    const h = this.zimmerdecke(x, z)
    return y < h ? h : Infinity
  }
}
