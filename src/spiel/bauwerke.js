import * as THREE from 'three'
import { Bau, steinTextur, zufall } from '../three/helfer.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const OBEN = V(0, 1, 0)
const O = Math.PI / 2

// Plätze, die Bewohner im Alltag aufsuchen. Jede Welt sammelt sie beim Bauen.
let gemeldet = []
/** Vor dem Bau einer Welt aufrufen. */
export function neueOrte() {
  gemeldet = []
}
/** Alle Türen, Sitze, Feuer, Brunnen und Stände, die seit neueOrte() gebaut wurden. */
export function orteDerWelt() {
  const orte = { tuer: [], sitz: [], feuer: [], brunnen: [], stand: [], schank: [], zelt: [] }
  for (const b of gemeldet) for (const art in b.orte) orte[art].push(...b.orte[art])
  return orte
}

/**
 * Baut Gebäude aus Einzelteilen und trägt ihre Hindernisse und Feuerstellen ein.
 * Innerhalb von an() gelten lokale Koordinaten: Tür bei +z, Boden bei y = 0.
 */
export class Bauwerke extends Bau {
  feuer = []
  r = zufall(77)
  basis = new THREE.Matrix4()

  constructor(kollision, hoehe) {
    super()
    this.orte = { tuer: [], sitz: [], feuer: [], brunnen: [], stand: [], schank: [], zelt: [] }
    gemeldet.push(this)
    this.kollision = kollision
    this.hoehe = hoehe
    const stein = steinTextur(7, 8, 5, 5)
    const bretter = steinTextur(9, 12, 1, 3)
    const ziegel = steinTextur(2, 16, 10, 3)
    const mat = (color, tex, rauh = 0.95) =>
      new THREE.MeshStandardMaterial({ color, map: tex ?? null, bumpMap: tex ?? null, bumpScale: 2.5, roughness: rauh, side: THREE.DoubleSide })
    this.M = {
      stein: mat(0x8a857a, stein),
      putz: mat(0x8d7f67),
      balken: mat(0x3a2c21),
      bretter: mat(0x6a543e, bretter),
      dach: mat(0x6b5344, ziegel),
      kohle: mat(0x17130f),
      dunkel: mat(0x080706),
      stroh: mat(0x9a7f48),
      plane: mat(0x9a8c6c),
      rot: mat(0x7a1c18),
      eisen: new THREE.MeshStandardMaterial({ color: 0x3c4044, roughness: 0.5, metalness: 0.8 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xa8823c, roughness: 0.4, metalness: 0.8 }),
      glut: new THREE.MeshBasicMaterial({ color: 0xff7a24 }),
      fels: new THREE.MeshStandardMaterial({ color: 0x6b6860, roughness: 1, flatShading: true, side: THREE.DoubleSide }),
    }
  }

  an(x, z, drehung, fn) {
    const y = this.hoehe(x, z)
    this.ort = { x, y, z, drehung, cos: Math.cos(drehung), sin: Math.sin(drehung) }
    this.basis = new THREE.Matrix4().makeRotationY(drehung).setPosition(x, y, z)
    fn(this)
    this.basis = new THREE.Matrix4()
  }

  add(material, geometrie, x = 0, y = 0, z = 0, drehungY = 0) {
    super.add(material, geometrie, x, y, z, drehungY)
    const liste = this.teile.get(material)
    liste[liste.length - 1].applyMatrix4(this.basis)
  }

  /**
   * Merkt einen Platz für die Bewohner, lokal wie beim Bauen.
   * blick lokal, Math.PI schaut nach +z. hoch: Sitzhöhe oder Höhe des Bodens über dem Ort.
   */
  merke(art, x, z, blick = 0, hoch = 0) {
    const o = this.ort
    const [wx, wz] = o ? this.welt(x, z) : [x, z]
    this.orte[art].push({ x: wx, z: wz, y: (o?.y ?? this.hoehe?.(wx, wz) ?? 0) + hoch, blick: (o?.drehung ?? 0) + blick, hoch })
  }

  welt(x, z) {
    const { x: ox, z: oz, cos, sin } = this.ort
    return [ox + x * cos + z * sin, oz - x * sin + z * cos]
  }

  sperre(x, z, b, t, hoch, unten = -1) {
    const [wx, wz] = this.welt(x, z)
    this.kollision.kasten(wx, wz, b, t, this.ort.drehung, this.ort.y + unten, this.ort.y + hoch)
  }

  sperreRund(x, z, r, hoch) {
    const [wx, wz] = this.welt(x, z)
    this.kollision.kreis(wx, wz, r, this.ort.y - 1, this.ort.y + hoch)
  }

  /** Gedrehter Balken zwischen zwei Punkten. */
  stab(mat, a, b, dicke, breite = dicke) {
    const geo = new THREE.BoxGeometry(dicke, a.distanceTo(b), breite)
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(OBEN, b.clone().sub(a).normalize()))
    const m = a.clone().lerp(b, 0.5)
    this.add(mat, geo, m.x, m.y, m.z)
  }

  brand(x, y, z, r, h, { rauch = true, licht = 0, lx = 0, lz = 0 } = {}) {
    const [wx, wz] = this.welt(x, z)
    const { cos, sin } = this.ort
    this.feuer.push({ x: wx, y: this.ort.y + y, z: wz, r, h, rauch, licht, lx: lx * cos + lz * sin, lz: -lx * sin + lz * cos })
  }

  /** Dach mit Sparren; schaden ist der Anteil fehlender Felder. First entlang x. mat: Material oder (i, j) => Material. */
  dach(b, t, h, first, schaden, mat = this.M.dach, ueber = 0.5) {
    const { r, M } = this
    const halb = t / 2 + ueber
    const unten = h - (ueber * first) / (t / 2)
    const winkel = Math.atan2(h + first - unten, halb)
    const laenge = Math.hypot(halb, h + first - unten)
    const nx = Math.max(4, Math.round((b + 0.8) / 0.95))
    const ny = 5
    const fb = (b + 0.8) / nx
    for (const s of [-1, 1]) {
      for (let i = 0; i <= nx; i += 2) {
        const x = -b / 2 - 0.4 + i * fb
        this.stab(schaden > 0.25 ? M.kohle : M.balken, V(x, unten, s * halb), V(x, h + first, 0), 0.12)
      }
      for (let i = 0; i < nx; i++) {
        for (let j = 0; j < ny; j++) {
          if (r() < schaden * (0.5 + (j / ny) * 1.1)) continue
          const f = (j + 0.5) / ny
          const geo = new THREE.BoxGeometry(fb * 1.01, 0.08, (laenge / ny) * 1.06)
          const uv = geo.attributes.uv
          for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) + i) * fb * 0.25, (uv.getY(k) + j) * laenge * 0.05)
          geo.rotateX(s * winkel + (r() - 0.5) * 0.05)
          this.add(typeof mat === 'function' ? mat(i, j) : mat, geo, -b / 2 - 0.4 + (i + 0.5) * fb, unten + (h + first - unten) * f + 0.1, s * halb * (1 - f))
        }
      }
    }
    this.stab(M.balken, V(-b / 2 - 0.4, h + first, 0), V(b / 2 + 0.4, h + first, 0), 0.2)
    const giebel = new THREE.Shape([new THREE.Vector2(-t / 2, 0), new THREE.Vector2(t / 2, 0), new THREE.Vector2(0, first)])
    return giebel
  }

  fenster(x, y, z, drehung, glut) {
    const { M } = this
    const nach = (px, py, pz) => V(px, py, pz).applyAxisAngle(OBEN, drehung).add(V(x, y, z))
    this.add(glut ? M.glut : M.dunkel, new THREE.PlaneGeometry(0.8, 0.9), x, y, z, drehung)
    for (const s of [-1, 1]) {
      this.stab(M.balken, nach(s * 0.45, -0.55, 0.02), nach(s * 0.45, 0.55, 0.02), 0.1)
      this.stab(M.balken, nach(-0.5, s * 0.5, 0.02), nach(0.5, s * 0.5, 0.02), 0.1)
    }
    this.stab(M.balken, nach(0, -0.5, 0.01), nach(0, 0.5, 0.01), 0.05)
  }

  haus({ b, t, h, first, brand, schaden, scheune }) {
    const { M, r } = this
    const wand = scheune ? M.bretter : M.putz
    this.quader(M.stein, b + 0.16, 1.1, t + 0.16, 0, -0.6, 0)
    this.quader(wand, b, h - 0.5, t, 0, 0.5, 0)
    this.quader(M.kohle, b - 0.1, 0.02, t - 0.1, 0, h, 0)
    const giebel = this.dach(b, t, h, first, schaden)
    for (const s of [-1, 1]) {
      this.add(wand, new THREE.ShapeGeometry(giebel), s * (b / 2 - 0.01), h, 0, Math.PI / 2)
      // Fachwerk an Giebel- und Längsseiten
      const x = s * (b / 2 + 0.01)
      this.stab(M.balken, V(x, h, 0), V(x, h + first, 0), 0.14)
      for (const q of [-1, 1]) this.stab(M.balken, V(x, h + 0.05, q * t * 0.3), V(x, h + first * 0.5, 0), 0.12)
      for (const y of [0.55, h * 0.58, h]) {
        this.stab(M.balken, V(x, y, -t / 2), V(x, y, t / 2), 0.15)
        this.stab(M.balken, V(-b / 2, y, s * (t / 2 + 0.01)), V(b / 2, y, s * (t / 2 + 0.01)), 0.15)
      }
      const nt = Math.round(t / 1.7)
      for (let i = 0; i <= nt; i++) this.stab(M.balken, V(x, 0.5, -t / 2 + (i * t) / nt), V(x, h, -t / 2 + (i * t) / nt), 0.15)
      const nb = Math.round(b / 1.6)
      for (let i = 0; i <= nb; i++) this.stab(M.balken, V(-b / 2 + (i * b) / nb, 0.5, s * (t / 2 + 0.01)), V(-b / 2 + (i * b) / nb, h, s * (t / 2 + 0.01)), 0.15)
      if (!scheune) {
        for (const q of [-1, 1]) this.stab(M.balken, V(q * (b / 2), 0.6, s * (t / 2 + 0.02)), V(q * (b / 2 - b / nb), h * 0.95, s * (t / 2 + 0.02)), 0.12)
      }
    }
    const vorn = t / 2 + 0.09
    for (const fx of [-0.32, 0.32]) this.fenster(fx * b, h * 0.6, vorn, 0, brand > 0.8)
    for (const s of [-1, 1]) this.fenster(s * (b / 2 + 0.09), h * 0.6, 0, (s * Math.PI) / 2, brand > 0.8 && s > 0)
    const tb = scheune ? 2.6 : 1.1
    this.quader(M.dunkel, tb, 2.15, 0.06, 0, 0, vorn - 0.03)
    if (scheune) this.quader(M.bretter, tb * 0.48, 2.05, 0.08, -tb * 0.25, 0.02, vorn + 0.03)
    for (const s of [-1, 1]) this.stab(M.balken, V((s * tb) / 2, 0, vorn), V((s * tb) / 2, 2.2, vorn), 0.16)
    this.stab(M.balken, V(-tb / 2 - 0.1, 2.2, vorn), V(tb / 2 + 0.1, 2.2, vorn), 0.18)
    if (!scheune) this.quader(M.stein, 0.8, first + 1.3, 0.8, b * 0.28, h, -t * 0.12, 2.4)

    if (brand > 0) {
      this.brand(b * 0.3, h + first * 0.75, 0, 0.9, 2.6, { licht: 40 })
      if (brand > 0.5) this.brand(-b * 0.22, h + first * 0.5, t * 0.22, 0.8, 2.2, { licht: 0 })
      if (brand > 0.8) {
        this.brand(-b * 0.32, 0.4, t / 2 + 0.4, 0.55, 1.7, { rauch: false, licht: 55, lz: 1.2 })
        this.brand(b * 0.32, h * 0.7, t / 2 + 0.2, 0.4, 1.5, { rauch: false })
      }
    }
    for (let i = 0; i < 10 * schaden; i++) {
      // Schutt vor dem Haus
      const x = (r() - 0.5) * b
      const z = t / 2 + 0.8 + r() * 1.4
      this.stab(M.kohle, V(x, 0.06, z), V(x + r() - 0.5, 0.1 + r() * 0.25, z + (r() - 0.5) * 2), 0.11)
    }
    this.sperre(0, 0, b + 0.2, t + 0.2, h + first * 0.6)
  }

  /** Bis auf Grundmauern und Balken niedergebrannt. schutt: verkohlte Balken im Inneren (fehlt, wo eine Quest sie wegräumen lässt). */
  brandruine(b, t, schutt = true) {
    const { M, r } = this
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const f = (i + 0.5) / 9
        const h = 0.5 + r() * 1.5
        this.quader(M.stein, b / 9 + 0.02, h, 0.4, (f - 0.5) * b, -0.2, (s * t) / 2, 2.4)
        if (s < 0) this.quader(M.stein, 0.4, h * 0.9, t / 9 + 0.02, (-b / 2) * 1, -0.2, (f - 0.5) * t, 2.4)
      }
      for (let i = 0; i < 4; i++) {
        const x = (i / 3 - 0.5) * b
        this.stab(M.kohle, V(x, 0, (s * t) / 2), V(x + (r() - 0.5) * 0.6, 2 + r() * 2, (s * t) / 2 + (r() - 0.5)), 0.18)
      }
      this.sperre(0, (s * t) / 2, b, 0.5, 1.6)
    }
    this.sperre(-b / 2, 0, 0.5, t, 1.6)
    if (schutt) for (let i = 0; i < 16; i++) this.stab(M.kohle, V((r() - 0.5) * b, 0.1, (r() - 0.5) * t), V((r() - 0.5) * b, 0.2 + r() * 1.2, (r() - 0.5) * t), 0.16)
    this.quader(M.stein, 1.1, 4.2, 1.1, -b / 2 + 0.6, 0, 0, 2.4)
    this.brand(0, 0.1, 0, 0.8, 1, { licht: 35 })
    this.brand(b * 0.3, 0.1, -t * 0.25, 0.4, 0.8, { rauch: false })
  }

  kirche() {
    const { M, r } = this
    const [b, t, h, first] = [8, 14, 5.2, 5]
    this.quader(M.stein, b, h + 0.6, t, 0, -0.6, -8, 2.6)
    // Dach läuft entlang z, deshalb um 90 Grad gedreht aufsetzen
    const basis = this.basis
    this.basis = basis.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(0, 0, -8))
    const giebel = this.dach(t, b, h, first, 0.35)
    for (const s of [-1, 1]) this.add(M.stein, new THREE.ShapeGeometry(giebel), s * (t / 2 - 0.01), h, 0, Math.PI / 2)
    this.basis = basis
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const z = -13.6 + i * 3.4
        this.quader(M.stein, 0.7, 4.4, 0.8, s * 4.2, -0.4, z - 1.6, 2)
        this.quader(i % 2 ? M.dunkel : M.glut, 0.05, 2.2, 0.8, s * 4.02, 1.8, z)
      }
    }
    // Turm mit brennender, zerstörter Krone
    const th = 15
    this.quader(M.stein, 5.4, th + 0.6, 5.4, 0, -0.6, 0.6, 2.6)
    for (let i = 0; i < 8; i++) {
      const f = (i / 7 - 0.5) * 5
      for (const [x, z] of [[f, 3], [f, -1.8], [2.4, f + 0.6], [-2.4, f + 0.6]]) {
        const k = 0.3 + r() * 1.7
        this.quader(M.stein, 0.74, k, 0.6, x, th, z, 2)
      }
    }
    for (const [x, z, d] of [[0, 3.33, 0], [2.73, 0.6, Math.PI / 2], [-2.73, 0.6, -Math.PI / 2]]) {
      for (const y of [8, 12]) {
        const q = new THREE.PlaneGeometry(0.9, 1.8)
        this.add(y > 10 ? M.glut : M.dunkel, q, x, y, z, d)
      }
    }
    this.quader(M.dunkel, 2, 3, 0.08, 0, 0, 3.3)
    for (const s of [-1, 1]) this.quader(M.stein, 0.4, 3.4, 0.5, s * 1.2, 0, 3.4, 2)
    this.quader(M.stein, 3, 0.5, 0.6, 0, 3.2, 3.4, 2)
    this.stab(M.bretter, V(0.6, 0.05, 4), V(-0.3, 2.4, 3.5), 1, 0.1)
    this.brand(0, th - 0.1, 0.6, 2, 4, { licht: 90 })
    this.brand(1.4, th + 0.2, 1.8, 1, 2.6)
    this.brand(0, h + first * 0.8, -11, 1, 2.6, { licht: 0 })
    this.sperre(0, -8, b + 0.6, t, h + 3)
    this.sperre(0, 0.6, 5.4, 5.4, th)
  }

  /** Begehbare Holzhütte, Tür bei +z. */
  huette(b = 7, t = 6, schaden = 0.12) {
    const { M, r } = this
    const h = 2.7
    const wand = (x, z, wb, wt, hoch = h, y = 0) => {
      this.quader(M.bretter, wb, hoch, wt, x, y - (y ? 0 : 0.3), z, 2.4)
      if (!y) this.sperre(x, z, wb, wt, h)
    }
    this.quader(M.stein, b + 0.5, 0.65, t + 0.5, 0, -0.63, 0)
    this.quader(M.bretter, b, 0.3, t, 0, -0.2, 0, 2.4)
    const seite = (b - 1.5) / 2
    for (const s of [-1, 1]) {
      wand((s * b) / 2, 0, 0.22, t)
      wand(s * (0.75 + seite / 2), t / 2, seite, 0.22)
      for (const q of [-1, 1]) this.quader(M.balken, 0.3, h + 0.2, 0.3, (s * b) / 2, -0.2, (q * t) / 2)
      this.stab(M.balken, V(s * 0.8, 0, t / 2), V(s * 0.8, 2.2, t / 2), 0.2, 0.3)
    }
    wand(0, -t / 2, b, 0.22)
    wand(0, t / 2, 1.6, 0.2, h - 2.15, 2.15)
    this.merke('tuer', 0, t / 2 + 0.9, Math.PI)
    const giebel = this.dach(b, t, h, 2.4, schaden, M.bretter, 0.6)
    for (const s of [-1, 1]) this.add(M.bretter, new THREE.ShapeGeometry(giebel), (s * b) / 2, h, 0, Math.PI / 2)
    // Einrichtung
    this.quader(M.balken, 1.5, 0.1, 0.8, b / 2 - 1.1, 0.72, -t / 2 + 0.8)
    for (const [x, z] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) this.quader(M.balken, 0.09, 0.72, 0.09, b / 2 - 1.1 + x, 0, -t / 2 + 0.8 + z)
    this.sperre(b / 2 - 1.1, -t / 2 + 0.8, 1.5, 0.8, 0.8)
    this.quader(M.bretter, 1, 0.4, 2, -b / 2 + 0.8, 0.02, 0.6)
    this.quader(M.stroh, 0.9, 0.18, 1.9, -b / 2 + 0.8, 0.42, 0.6)
    this.sperre(-b / 2 + 0.8, 0.6, 1, 2, 0.6)
    for (let i = 0; i < 4; i++) this.quader(M.balken, 0.5 + r() * 0.3, 0.16, 0.18, -b / 2 - 0.6, i * 0.16, -1.2 + r() * 0.3)
  }

  zelt(schaden = 0) {
    const { M, r } = this
    const [b, t, h] = [3, 3.6, 2.2]
    for (const s of [-1, 1]) {
      if (schaden && s > 0) {
        this.stab(M.plane, V(0.3, 0.05, -1), V(1.6, 0.1, 0.8), 1.6, 0.04)
        continue
      }
      const geo = new THREE.PlaneGeometry(Math.hypot(b / 2, h), t, 8, 6)
      const p = geo.attributes.position
      for (let i = 0; i < p.count; i++) p.setZ(i, -0.14 * Math.sin((p.getX(i) / Math.hypot(b / 2, h) + 0.5) * Math.PI) + r() * 0.02)
      geo.computeVertexNormals()
      geo.rotateX(-Math.PI / 2).rotateZ(-s * Math.atan2(h, b / 2))
      this.add(M.plane, geo, (s * b) / 4, h / 2, 0)
    }
    for (const s of [-1, 1]) this.stab(M.balken, V(0, 0, (s * t) / 2), V(0, h + 0.25, (s * t) / 2), 0.08)
    this.stab(M.balken, V(0, h, -t / 2 - 0.2), V(0, h, t / 2 + 0.2), 0.07)
    this.sperre(0, 0, b * 0.75, t, 1.6)
    // Schlafplatz vor dem Eingang
    this.merke('zelt', 0, t / 2 + 0.9, O)
  }

  lagerfeuer(an = true) {
    const { M } = this
    for (let i = 0; i < 9; i++) {
      const w = (i / 9) * 6.28
      this.add(M.fels, new THREE.DodecahedronGeometry(0.17), Math.cos(w) * 0.65, 0.05, Math.sin(w) * 0.65)
    }
    for (let i = 0; i < 5; i++) {
      const w = i * 1.26
      this.stab(an ? M.balken : M.kohle, V(Math.cos(w) * 0.5, 0.05, Math.sin(w) * 0.5), V(0, an ? 0.5 : 0.15, 0), 0.1)
    }
    if (an) this.brand(0, 0.15, 0, 0.4, 1.3, { rauch: false, licht: 28, lz: 0 })
    if (an) this.merke('feuer', 0, 0)
    this.sperreRund(0, 0, 0.6, 0.5)
  }

  /** Weiße Fahne an einer Lanze: Hier wird verhandelt, nicht gekämpft. */
  weisseFahne() {
    const { M } = this
    this.stab(M.balken, V(0, -0.3, 0), V(0.08, 3.3, 0), 0.06)
    const geo = new THREE.PlaneGeometry(1.1, 0.75, 8, 4)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5) * 0.08 * (p.getX(i) + 0.55))
    geo.computeVertexNormals()
    this.add(this.M.weiss ?? (this.M.weiss = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, roughness: 0.9, side: THREE.DoubleSide })), geo, 0.62, 2.9, 0)
  }

  banner() {
    const { M } = this
    this.stab(M.balken, V(0, -0.3, 0), V(0, 3.6, 0), 0.09)
    this.stab(M.balken, V(-0.55, 3.4, 0), V(0.55, 3.4, 0), 0.06)
    const geo = new THREE.PlaneGeometry(0.95, 1.9, 6, 10)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7 + p.getY(i) * 2) * 0.05)
    geo.computeVertexNormals()
    this.add(M.rot, geo, 0, 2.42, 0.07)
    const wappen = new THREE.OctahedronGeometry(0.2).scale(0.8, 1.5, 0.3)
    this.add(M.gold, wappen, 0, 2.6, 0.08)
  }

  brunnen() {
    const { M } = this
    this.merke('brunnen', 0, 0)
    for (let i = 0; i < 14; i++) {
      const w = (i / 14) * Math.PI * 2
      const geo = new THREE.BoxGeometry(0.5, 0.95, 0.3)
      this.add(M.stein, geo, Math.sin(w) * 1.05, 0.4, Math.cos(w) * 1.05, w)
    }
    this.add(M.dunkel, new THREE.CircleGeometry(0.95, 20).rotateX(-Math.PI / 2), 0, 0.55, 0)
    for (const s of [-1, 1]) this.stab(M.balken, V(s * 1.1, 0, 0), V(s * 1.1, 2.3, 0), 0.14)
    this.stab(M.balken, V(-1.2, 2, 0), V(1.2, 2, 0), 0.12)
    for (const s of [-1, 1]) {
      const geo = new THREE.BoxGeometry(2.8, 0.06, 1.1).rotateX(s * 0.7)
      this.add(M.bretter, geo, 0, 2.5, s * 0.42)
    }
    this.add(M.bretter, new THREE.CylinderGeometry(0.2, 0.16, 0.35, 10).rotateZ(1.5), 1.7, 0.17, 0.8)
    this.sperreRund(0, 0, 1.25, 1)
  }

  fass(x, z, liegt = false) {
    const geo = new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12, 3)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i)) < 0.2) p.setXYZ(i, p.getX(i) * 1.15, p.getY(i), p.getZ(i) * 1.15)
    if (liegt) geo.rotateZ(Math.PI / 2)
    this.add(this.M.bretter, geo, x, liegt ? 0.32 : 0.45, z)
    if (!liegt) this.sperreRund(x, z, 0.35, 0.9)
  }

  kiste(x, z, s = 0.8, d = 0) {
    const geo = new THREE.BoxGeometry(s, s, s)
    this.add(this.M.bretter, geo, x, s / 2, z, d)
    this.sperre(x, z, s, s, s)
  }

  karren() {
    const { M } = this
    this.stab(M.bretter, V(-1.3, 0.35, 0), V(1.3, 0.85, 0), 0.1, 1.5)
    for (const s of [-1, 1]) this.stab(M.bretter, V(-1.3, 0.6, s * 0.75), V(1.3, 1.1, s * 0.75), 0.45, 0.06)
    this.add(M.balken, new THREE.TorusGeometry(0.55, 0.07, 8, 18), 0.4, 0.6, 0.95)
    this.add(M.balken, new THREE.TorusGeometry(0.55, 0.07, 8, 18).rotateX(1.4), -1.3, 0.1, 1.9)
    for (let i = 0; i < 4; i++) this.stab(M.balken, V(0.4 + Math.cos(i * 0.785) * 0.5, 0.6 + Math.sin(i * 0.785) * 0.5, 0.95), V(0.4 - Math.cos(i * 0.785) * 0.5, 0.6 - Math.sin(i * 0.785) * 0.5, 0.95), 0.05)
    this.sperre(0, 0, 2.7, 1.7, 1)
  }

  /** Geflochtener Zaun entlang von Weltpunkten. */
  zaun(punkte, luecke = 0.12) {
    const { M, r } = this
    for (let k = 1; k < punkte.length; k++) {
      const [ax, az] = punkte[k - 1]
      const [bx, bz] = punkte[k]
      const l = Math.hypot(bx - ax, bz - az)
      const n = Math.round(l / 1.8)
      for (let i = 0; i < n; i++) {
        const p = (f) => [ax + (bx - ax) * f, az + (bz - az) * f]
        const [x1, z1] = p(i / n)
        const [x2, z2] = p((i + 1) / n)
        const y1 = this.hoehe(x1, z1)
        const y2 = this.hoehe(x2, z2)
        this.stab(M.balken, V(x1, y1 - 0.2, z1), V(x1 + (r() - 0.5) * 0.25, y1 + 1.15 + r() * 0.25, z1 + (r() - 0.5) * 0.25), 0.11)
        if (r() < luecke) continue
        for (let j = 0; j < 6; j++) {
          const h = 0.15 + j * 0.16
          this.stab(M.balken, V(x1, y1 + h + r() * 0.07, z1), V(x2, y2 + h + r() * 0.07, z2), 0.055)
        }
        const m = p((i + 0.5) / n)
        this.kollision.kasten(...m, 0.2, l / n, Math.atan2(bx - ax, bz - az), Math.min(y1, y2) - 1, Math.min(y1, y2) + 0.95)
      }
    }
  }

  /** Verfallenes Mauerstück. */
  mauer(x1, z1, x2, z2, h) {
    const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.8)
    const d = Math.atan2(x2 - x1, z2 - z1)
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n
      const z = z1 + ((z2 - z1) * i) / n
      const hh = h * (0.45 + 0.35 * Math.sin(i * 0.8 + x1) + this.r() * 0.3)
      if (hh < 0.35) continue
      const geo = new THREE.BoxGeometry(0.8, hh + 0.6, 0.84)
      const uv = geo.attributes.uv
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.35 + i * 0.35, uv.getY(k) * hh * 0.42)
      const y = this.hoehe(x, z)
      this.add(this.M.stein, geo, x, y + hh / 2 - 0.3, z, d)
      this.kollision.kasten(x, z, 0.8, 0.84, d, y - 1, y + hh)
    }
  }

  /** Eingestürzter Rundturm mit Eingang bei +z. */
  rundturm(radius, h) {
    const n = 34
    for (let i = 0; i < n; i++) {
      const w = (i / n) * Math.PI * 2
      const a = Math.atan2(Math.sin(w), Math.cos(w))
      if (Math.abs(a) < 0.34) continue
      const hh = h * (0.55 + 0.4 * Math.sin(w * 0.5 + 0.4)) + this.r() * 1.4
      const breite = ((2 * Math.PI * radius) / n) * 1.12
      const geo = new THREE.BoxGeometry(breite, hh + 0.6, 0.8)
      const uv = geo.attributes.uv
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.35 + i * 0.35, uv.getY(k) * hh * 0.42)
      const x = Math.sin(w) * radius
      const z = Math.cos(w) * radius
      this.add(this.M.stein, geo, x, hh / 2 - 0.3, z, w)
      const [wx, wz] = this.welt(x, z)
      this.kollision.kasten(wx, wz, breite, 0.8, this.ort.drehung + w, this.ort.y - 1, this.ort.y + hh)
    }
    for (let i = 0; i < 12; i++) {
      const w = this.r() * 6.28
      const d = radius + 1 + this.r() * 3
      const s = 0.25 + this.r() * 0.5
      this.add(this.M.stein, new THREE.BoxGeometry(s * 1.4, s, s).rotateX(this.r()).rotateZ(this.r()), Math.cos(w) * d, s * 0.3, Math.sin(w) * d, w)
    }
  }

  /** Höhle in einem Felsbuckel, Eingang bei +z. */
  hoehle(radius = 8.5, h = 5.4, feuer = true) {
    const { M, r } = this
    const geo = new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed()
    const p = geo.attributes.position
    const beule = (x, y, z) => 1 + 0.07 * Math.sin(x * 9 + z * 4) + 0.06 * Math.sin(y * 11 + z * 8)
    const pos = []
    const uv = []
    for (let i = 0; i < p.count; i += 3) {
      const ecken = [0, 1, 2].map((k) => V(p.getX(i + k), p.getY(i + k), p.getZ(i + k)))
      if (ecken.every((e) => Math.abs(Math.atan2(e.x, e.z)) < 0.4 && e.y < 0.62)) continue
      for (const e of ecken) {
        const f = beule(e.x, e.y, e.z)
        pos.push(e.x * radius * f, e.y * h * f - 0.2, e.z * radius * f)
        uv.push(0, 0)
      }
    }
    const schale = new THREE.BufferGeometry()
    schale.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    schale.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    schale.computeVertexNormals()
    this.add(M.fels, schale)
    for (let i = 0; i < 34; i++) {
      const w = (i / 34) * Math.PI * 2
      const a = Math.abs(Math.atan2(Math.sin(w), Math.cos(w)))
      if (a < 0.26) continue
      const s = 1 + r() * 1.1
      const d = radius + s * 0.35
      this.add(M.fels, new THREE.DodecahedronGeometry(s, 1).scale(1, 0.8 + r() * 0.5, 1), Math.sin(w) * d, 0.2, Math.cos(w) * d, r() * 6)
      const [wx, wz] = this.welt(Math.sin(w) * (radius - 0.2), Math.cos(w) * (radius - 0.2))
      this.kollision.kreis(wx, wz, 1.05, this.ort.y - 1, this.ort.y + h * 0.9)
    }
    // Felsbogen um den Eingang
    for (let i = 0; i <= 8; i++) {
      const w = (i / 8) * Math.PI
      const s = 0.95 + r() * 0.4
      this.add(M.fels, new THREE.DodecahedronGeometry(s, 1), -Math.cos(w) * 2.9, Math.sin(w) * 3.5, radius * (0.99 - Math.sin(w) * 0.14), r() * 6)
    }
    if (feuer) this.lagerfeuer()
  }

  kaefig(b = 2.6) {
    const { M } = this
    this.quader(M.bretter, b + 0.2, 0.15, b + 0.2, 0, 0, 0)
    this.quader(M.bretter, b + 0.2, 0.15, b + 0.2, 0, 2.2, 0)
    for (let i = 0; i <= 8; i++) {
      const f = (i / 8 - 0.5) * b
      for (const [x, z] of [[f, b / 2], [f, -b / 2], [b / 2, f], [-b / 2, f]]) this.stab(M.eisen, V(x, 0.1, z), V(x, 2.25, z), 0.045)
    }
    this.sperre(0, 0, b, b, 2.3)
  }
}
