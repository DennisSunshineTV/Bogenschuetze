import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { zufall } from '../three/helfer.js'

const { smoothstep, lerp } = THREE.MathUtils

const faerbe = (geo, farbe) => {
  const g = geo.index ? geo.toNonIndexed() : geo
  g.deleteAttribute('uv')
  const n = g.attributes.position.count
  const f = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const c = typeof farbe === 'function' ? farbe(g.attributes.position, i) : farbe
    f.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(f, 3))
  return g
}

/** Geglätteter Linienzug. punkte: [x, z, breite]. nah() liefert Abstand und Strecke des nächsten Punkts. */
export class Linie {
  constructor(punkte, schritt = 2.5) {
    const kurve = new THREE.CatmullRomCurve3(punkte.map(([x, z, b]) => new THREE.Vector3(x, b ?? 0, z)), false, 'centripetal')
    this.laenge = kurve.getLength()
    const n = Math.ceil(this.laenge / schritt)
    this.punkte = kurve.getSpacedPoints(n).map((p, i) => ({ x: p.x, z: p.z, breite: p.y, s: (i / n) * this.laenge }))
  }

  nah(x, z) {
    let best = { d: Infinity, s: 0, breite: 0 }
    for (let i = 1; i < this.punkte.length; i++) {
      const a = this.punkte[i - 1]
      const b = this.punkte[i]
      const dx = b.x - a.x
      const dz = b.z - a.z
      const f = THREE.MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1)
      const d = Math.hypot(x - a.x - dx * f, z - a.z - dz * f)
      if (d < best.d) best = { d, s: a.s + (b.s - a.s) * f, breite: a.breite + (b.breite - a.breite) * f }
    }
    return best
  }
}

/** Hügeliges Gelände mit ebenen Orten, Wegen und ansteigendem Rand. */
export class Boden {
  GROESSE = 360
  N = 180

  /**
   * fluss: { punkte, von, bis } mit Wasserspiegel am Anfang und Ende.
   * gang: { punkte, tiefe, breite }, ein Graben, der oben mit Fels geschlossen wird.
   */
  /** grund(x, z): eigene Höhenform statt der sanften Hügel. aufloesung: Felder je Seite. */
  constructor(orte, wege, radius, { fluss = null, gang = null, huegel = [], wellen = 1, farben = {}, grund = null, aufloesung = 180, rand = 26 } = {}) {
    this.N = aufloesung
    this.orte = orte
    this.farben = { gras: 0x5a5c34, moos: 0x3f4a2a, erde: 0x6a543c, ...farben }
    this.flaechen = [] // begehbare Flächen über dem Gelände: Brücken, Turmplattformen
    this.fluss = fluss && { ...fluss, linie: new Linie(fluss.punkte) }
    this.gang = gang && { ...gang, linie: new Linie(gang.punkte, 1.5) }
    this.schritt = this.GROESSE / this.N
    this.wege = wege.map((w) => w.slice(1).map((b, i) => [...w[i], ...b]))
    const roh = grund ?? ((x, z) =>
      (Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.038) * 2.6 + Math.sin(x * 0.11 + z * 0.07) * 0.8 + Math.sin(z * 0.16 - x * 0.05) * 0.5) * wellen)
    const eben = orte.filter((o) => o.flach !== false).map((o) => ({ ...o, y: o.y ?? roh(o.x, o.z) * 0.5 }))
    this.werte = new Float32Array((this.N + 1) ** 2)
    for (let j = 0; j <= this.N; j++) {
      for (let i = 0; i <= this.N; i++) {
        const x = i * this.schritt - this.GROESSE / 2
        const z = j * this.schritt - this.GROESSE / 2
        let h = roh(x, z)
        for (const b of huegel) h += b.h * (1 - smoothstep(Math.hypot(x - b.x, z - b.z), b.r * 0.6, b.r))
        for (const o of eben) h = lerp(o.y + Math.sin(x * 0.4) * Math.cos(z * 0.35) * 0.08, h, smoothstep(Math.hypot(x - o.x, z - o.z), o.r * 0.85, o.r + 14))
        if (this.fluss) {
          const n = this.fluss.linie.nah(x, z)
          const spiegel = this.spiegel(n.s)
          h = lerp(spiegel + 0.9, h, smoothstep(n.d, n.breite / 2 + 1, n.breite / 2 + 14))
          h = lerp(spiegel - 0.55, h, smoothstep(n.d, n.breite / 2 - 1, n.breite / 2 + 1.4))
        }
        if (this.gang) {
          const n = this.gang.linie.nah(x, z)
          h -= this.gangTiefe(n.s) * (1 - smoothstep(n.d, gang.breite / 2, gang.breite / 2 + 1.6))
        }
        const d = Math.hypot(x, z)
        h += smoothstep(d, radius - 6, radius + 32) * rand + smoothstep(d, radius, radius + 10) * Math.sin(x * 0.3) * 1.5
        this.werte[j * (this.N + 1) + i] = h
      }
    }
  }

  spiegel(s) {
    return lerp(this.fluss.von, this.fluss.bis, s / this.fluss.linie.laenge)
  }

  gangTiefe(s) {
    return this.gang.tiefe * smoothstep(s, 0, 9) * smoothstep(this.gang.linie.laenge - s, 0, 9)
  }

  /** Abstand zum Ufer, negativ im Fluss. */
  uferAbstand(x, z) {
    if (!this.fluss) return Infinity
    const n = this.fluss.linie.nah(x, z)
    return n.d - n.breite / 2
  }

  /** Wie tief das Wasser über dem Boden steht. */
  wasserTiefe = (x, z) => {
    if (!this.fluss) return 0
    const n = this.fluss.linie.nah(x, z)
    return n.d > n.breite / 2 + 1.4 ? 0 : Math.max(0, this.spiegel(n.s) - this.hoehe(x, z))
  }

  /** Höhe, auf der man steht: Gelände oder eine Fläche darüber. */
  hoehe = (x, z) => {
    let h = this.gelaende(x, z)
    for (const f of this.flaechen) {
      const dx = x - f.x
      const dz = z - f.z
      if (Math.abs(dx) > f.weite || Math.abs(dz) > f.weite) continue
      const lx = dx * f.cos - dz * f.sin
      const lz = dx * f.sin + dz * f.cos
      if (Math.abs(lx) <= f.hx && Math.abs(lz) <= f.hz) h = Math.max(h, f.y(lx, lz))
    }
    return h
  }

  /** Exakte Höhe auf den Dreiecken des Geländes. */
  gelaende(x, z) {
    const gx = THREE.MathUtils.clamp((x + this.GROESSE / 2) / this.schritt, 0, this.N - 0.001)
    const gz = THREE.MathUtils.clamp((z + this.GROESSE / 2) / this.schritt, 0, this.N - 0.001)
    const i = Math.floor(gx)
    const j = Math.floor(gz)
    const fx = gx - i
    const fz = gz - j
    const w = this.N + 1
    const a = this.werte[j * w + i]
    const b = this.werte[(j + 1) * w + i]
    const c = this.werte[(j + 1) * w + i + 1]
    const d = this.werte[j * w + i + 1]
    return fx + fz < 1 ? a + fx * (d - a) + fz * (b - a) : c + (1 - fx) * (b - c) + (1 - fz) * (d - c)
  }

  wegAbstand(x, z) {
    let min = Infinity
    for (const w of this.wege) {
      for (const [ax, az, bx, bz] of w) {
        const dx = bx - ax
        const dz = bz - az
        const f = THREE.MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1)
        min = Math.min(min, Math.hypot(x - ax - dx * f, z - az - dz * f))
      }
    }
    return min + Math.sin(x * 0.5) * 0.35 + Math.cos(z * 0.6) * 0.35
  }

  mesh(textur) {
    const geo = new THREE.PlaneGeometry(this.GROESSE, this.GROESSE, this.N, this.N).rotateX(-Math.PI / 2)
    const p = geo.attributes.position
    const uv = geo.attributes.uv
    const r = zufall(3)
    const farben = new Float32Array(p.count * 3)
    const c = new THREE.Color()
    const gras = new THREE.Color(this.farben.gras)
    const moos = new THREE.Color(this.farben.moos)
    const erde = new THREE.Color(this.farben.erde)
    const asche = new THREE.Color(0x37322d)
    const dorf = this.orte.find((o) => o.id === 'dorf')
    const fels = this.farben.fels && new THREE.Color(this.farben.fels)
    const schnee = this.farben.schnee && new THREE.Color(this.farben.schnee)
    const w = this.N + 1
    const steil = (i) => {
      const [a, b] = [i % w, Math.floor(i / w)]
      const h = (x, y) => this.werte[THREE.MathUtils.clamp(y, 0, this.N) * w + THREE.MathUtils.clamp(x, 0, this.N)]
      return Math.max(Math.abs(h(a + 1, b) - h(a - 1, b)), Math.abs(h(a, b + 1) - h(a, b - 1))) / (2 * this.schritt)
    }
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const z = p.getZ(i)
      p.setY(i, this.werte[i])
      uv.setXY(i, x / 5, z / 5)
      c.copy(moos).lerp(gras, 0.5 + 0.5 * Math.sin(x * 0.13) * Math.cos(z * 0.1))
      if (dorf) c.lerp(asche, (1 - smoothstep(Math.hypot(x - dorf.x, z - dorf.z), 22, 52)) * 0.6)
      c.lerp(erde, 1 - smoothstep(Math.min(this.wegAbstand(x, z), this.uferAbstand(x, z) + 1), 1.2, 3.4))
      if (fels) c.lerp(fels, smoothstep(steil(i), 0.55, 1.1))
      if (schnee) c.lerp(schnee, smoothstep(this.werte[i], 40, 55) * (1 - smoothstep(steil(i), 1, 2) * 0.6))
      c.multiplyScalar(0.85 + r() * 0.3)
      farben.set([c.r, c.g, c.b], i * 3)
    }
    geo.setAttribute('color', new THREE.BufferAttribute(farben, 3))
    geo.computeVertexNormals()
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: textur, bumpMap: textur, bumpScale: 0.8, vertexColors: true, roughness: 1 }))
    m.receiveShadow = true
    m.name = 'boden' // das Wetter macht ihn bei Regen nass
    return m
  }
}

/** Löst Laub auf, das näher als weite Meter an der Kamera ist, damit Äste nicht die Sicht versperren. */
export function nahDurchsichtig(material, weite) {
  material.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
      if (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) > smoothstep(${(weite * 0.6).toFixed(2)}, ${weite.toFixed(2)}, length(vViewPosition))) discard;`,
    )
  }
  material.customProgramCacheKey = () => `nah${weite}`
  return material
}

/** Nadelbaum von 1 m Höhe, Stamm und Äste in einem Stück. */
export function nadelbaum(startwert) {
  const r = zufall(startwert)
  const teile = [faerbe(new THREE.CylinderGeometry(0.006, 0.02, 1, 6).translate(0, 0.48, 0), new THREE.Color(0x3b2e23))]
  const dunkel = new THREE.Color(0x16241b)
  const hell = new THREE.Color(0x3d5535)
  const n = 12
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1)
    const rad = 0.19 * (1 - f * 0.93) * (0.85 + r() * 0.3)
    const h = 0.12
    const y = 0.2 + f * 0.72
    const geo = new THREE.ConeGeometry(rad, h, 10, 1, true)
    const p = geo.attributes.position
    for (let k = 0; k < p.count; k++) {
      if (p.getY(k) > 0) continue
      const zacke = k % 2 ? 0.68 : 1.08
      p.setXYZ(k, p.getX(k) * zacke, p.getY(k) - (k % 2 ? -0.02 : 0.025), p.getZ(k) * zacke)
    }
    geo.rotateY(r() * 6).rotateX((r() - 0.5) * 0.14).translate((r() - 0.5) * 0.012, y, (r() - 0.5) * 0.012)
    teile.push(faerbe(geo, (pos, k) => dunkel.clone().lerp(hell, Math.min(1, Math.hypot(pos.getX(k), pos.getZ(k)) / 0.17))))
  }
  const g = mergeGeometries(teile)
  g.computeVertexNormals()
  return g
}

/** Uralte Eiche in echter Größe: Wurzeln, knorrige Äste, Laubwolken und hängendes Moos. */
export function eiche(startwert) {
  const r = zufall(startwert)
  const teile = []
  const rinde = new THREE.Color(0x3a2c22)
  const moos = new THREE.Color(0x39402a)
  const oben = new THREE.Vector3(0, 1, 0)
  const v = (x, y, z) => new THREE.Vector3(x, y, z)
  const blatt = { pos: [], farbe: [], normale: [] }
  const dreieck = (ecken, n, farbe) => {
    for (const e of ecken) {
      blatt.pos.push(e.x, e.y, e.z)
      blatt.normale.push(n.x, n.y, n.z)
      blatt.farbe.push(farbe.r, farbe.g, farbe.b)
    }
  }
  const stueck = (a, b, r1, r2, seiten) => {
    const d = b.clone().sub(a)
    const geo = new THREE.CylinderGeometry(r2, r1, d.length() * 1.08, seiten, 1, true)
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(oben, d.normalize()))
    const m = a.clone().lerp(b, 0.5)
    const f = rinde.clone().lerp(moos, r() * 0.5).multiplyScalar(0.8 + r() * 0.4)
    teile.push(faerbe(geo.translate(m.x, m.y, m.z), f))
  }
  const laub = (mitte, weite) => {
    const ton = new THREE.Color(0x1d2a18).lerp(new THREE.Color(0x46552e), r())
    for (let i = 0; i < 30; i++) {
      const n = v(r() - 0.5, r() - 0.4, r() - 0.5).normalize()
      const p = mitte.clone().addScaledVector(n, weite * (0.5 + r() * 0.6))
      p.y = mitte.y + (p.y - mitte.y) * 0.6
      const a = v(r() - 0.5, r() - 0.5, r() - 0.5).normalize()
      const b = a.clone().cross(n).normalize()
      const g = 0.34 + r() * 0.4
      dreieck([p.clone().addScaledVector(a, g), p.clone().addScaledVector(a, -g * 0.6).addScaledVector(b, g * 0.8), p.clone().addScaledVector(a, -g * 0.6).addScaledVector(b, -g * 0.8)], n, ton)
    }
  }
  const bart = (p) => {
    const l = 0.8 + r() * 2
    const w = r() * 6.3
    const q = v(Math.cos(w) * 0.06, 0, Math.sin(w) * 0.06)
    const f = moos.clone().multiplyScalar(0.7)
    dreieck([p.clone().add(q), p.clone().sub(q), p.clone().add(v((r() - 0.5) * 0.3, -l, (r() - 0.5) * 0.3))], v(0, 0.6, 0.6), f)
  }
  const ast = (von, richtung, laenge, radius, tiefe) => {
    let p = von
    let d = richtung.clone()
    let rad = radius
    const n = tiefe === 0 ? 5 : 3
    for (let i = 0; i < n; i++) {
      d.add(v(r() - 0.5, r() - 0.42, r() - 0.5).multiplyScalar(0.75)).normalize()
      const ziel = p.clone().addScaledVector(d, laenge / n)
      stueck(p, ziel, rad, rad * 0.78, tiefe === 0 ? 7 : 4)
      p = ziel
      rad *= 0.78
      if (r() < 0.6) bart(p.clone().add(v(0, -rad * 0.6, 0)))
      if (tiefe < 2 && i > 0) ast(p, d.clone().add(v(r() - 0.5, r() * 0.6, r() - 0.5).multiplyScalar(1.6)).normalize(), laenge * 0.52, rad * 0.62, tiefe + 1)
      if (tiefe > 0 && i > 0) laub(p, 1.5 + r())
    }
    laub(p, 1.9 + r() * 0.8)
  }
  // Stamm, leicht gedreht und geneigt
  let p = v(0, -0.5, 0)
  let rad = 1.35
  const neigung = v((r() - 0.5) * 0.35, 1, (r() - 0.5) * 0.35)
  for (let i = 0; i < 6; i++) {
    const ziel = p.clone().addScaledVector(neigung, 1.25).add(v((r() - 0.5) * 0.35, 0, (r() - 0.5) * 0.35))
    const neu = [1, 0.88, 0.83, 0.82, 0.86, 0.9][i]
    stueck(p, ziel, rad, neu, 10)
    rad = neu
    p = ziel
  }
  const aeste = 6
  for (let i = 0; i < aeste; i++) {
    const w = (i / aeste) * 6.28 + r()
    ast(p.clone().add(v(0, -0.3 - r() * 1.6, 0)), v(Math.cos(w), 0.35 + r() * 0.6, Math.sin(w)).normalize(), 6.5 + r() * 3, 0.5, 0)
  }
  // Wurzeln
  for (let i = 0; i < 7; i++) {
    const w = (i / 7) * 6.28 + r() * 0.6
    const l = 2.4 + r() * 1.8
    const punkt = (f) => v(Math.cos(w + f * 0.5) * (0.7 + f * l), 1.15 * (1 - f) ** 2.2 - 0.12 * f, Math.sin(w + f * 0.5) * (0.7 + f * l))
    for (let k = 0; k < 4; k++) stueck(punkt(k / 4), punkt((k + 1) / 4), 0.42 * (1 - k / 5), 0.42 * (1 - (k + 1) / 5), 5)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(blatt.pos, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(blatt.normale, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(blatt.farbe, 3))
  return mergeGeometries([...teile, geo])
}

/** Kahler, verästelter Baum in echter Größe. */
export function kahlerBaum(startwert) {
  const r = zufall(startwert)
  const teile = []
  const farbe = new THREE.Color(0x2b2520)
  const oben = new THREE.Vector3(0, 1, 0)
  const ast = (von, dir, laenge, radius, tiefe) => {
    let p = von
    let d = dir
    let rad = radius
    const n = tiefe === 0 ? 5 : 3
    for (let i = 0; i < n; i++) {
      d = d.clone().add(new THREE.Vector3(r() - 0.5, (r() - 0.3) * 0.5, r() - 0.5).multiplyScalar(0.5)).normalize()
      const ziel = p.clone().addScaledVector(d, laenge / n)
      const rad2 = rad * 0.8
      const geo = new THREE.CylinderGeometry(rad2, rad, (laenge / n) * 1.06, tiefe > 1 ? 3 : 6, 1, true)
      geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(oben, d))
      const m = p.clone().lerp(ziel, 0.5)
      teile.push(faerbe(geo.translate(m.x, m.y, m.z), farbe))
      p = ziel
      rad = rad2
      if (tiefe < 3 && i > (tiefe ? -1 : 0)) {
        const seite = new THREE.Vector3(r() - 0.5, 0.2 + r() * 0.3, r() - 0.5).normalize()
        ast(p, d.clone().lerp(seite, 0.65).normalize(), laenge * 0.58, rad * 0.62, tiefe + 1)
      }
    }
  }
  ast(new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0.05, 1, 0).normalize(), 5.5, 0.24, 0)
  return mergeGeometries(teile)
}

/** Runder Busch aus vielen Blättern, 1 m hoch. farben: [innen, außen]. */
export function busch(startwert, [innen, aussen]) {
  const r = zufall(startwert)
  const a = new THREE.Color(innen)
  const b = new THREE.Color(aussen)
  const pos = []
  const farben = []
  const normalen = []
  const v = (x, y, z) => new THREE.Vector3(x, y, z)
  for (let k = 0; k < 4; k++) {
    const mitte = v((r() - 0.5) * 0.7, 0.45 + r() * 0.25, (r() - 0.5) * 0.7)
    for (let i = 0; i < 40; i++) {
      const n = v(r() - 0.5, r() - 0.3, r() - 0.5).normalize()
      const p = mitte.clone().addScaledVector(n, 0.25 + r() * 0.3)
      const q = v(r() - 0.5, r() - 0.5, r() - 0.5).normalize()
      const s = q.clone().cross(n).normalize()
      const g = 0.16 + r() * 0.12
      const c = a.clone().lerp(b, Math.min(1, Math.max(0, n.y * 0.5 + 0.35 + (r() - 0.5) * 0.5)))
      for (const e of [p.clone().addScaledVector(q, g), p.clone().addScaledVector(q, -g * 0.6).addScaledVector(s, g * 0.8), p.clone().addScaledVector(q, -g * 0.6).addScaledVector(s, -g * 0.8)]) {
        pos.push(e.x, e.y, e.z)
        farben.push(c.r, c.g, c.b)
        normalen.push(n.x, n.y, n.z)
      }
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(farben, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normalen, 3))
  return geo
}

/** Büschel aus gebogenen Halmen oder Blättern. */
export function bueschel(startwert, { anzahl, hoehe, breite, streuung, neigung, unten, oben }) {
  const r = zufall(startwert)
  const a = new THREE.Color(unten)
  const b = new THREE.Color(oben)
  const pos = []
  const farben = []
  const normalen = []
  for (let i = 0; i < anzahl; i++) {
    const w = r() * 6.28
    const d = Math.sqrt(r()) * streuung
    const h = hoehe * (0.6 + r() * 0.6)
    const kipp = neigung * (0.4 + r())
    const x = Math.cos(w) * d
    const z = Math.sin(w) * d
    const quer = [-Math.sin(w) * breite, Math.cos(w) * breite]
    const punkt = (f, s) => [x + Math.cos(w) * kipp * h * f * f + quer[0] * s, h * f * (1 - kipp * 0.25 * f), z + Math.sin(w) * kipp * h * f * f + quer[1] * s]
    const p = [punkt(0, -0.6), punkt(0, 0.6), punkt(0.55, -1), punkt(0.55, 1), punkt(1, 0)]
    const f = [0, 0, 0.55, 0.55, 1]
    for (const k of [0, 1, 2, 1, 3, 2, 2, 3, 4]) {
      pos.push(...p[k])
      const c = a.clone().lerp(b, f[k])
      farben.push(c.r, c.g, c.b)
      normalen.push(Math.cos(w) * 0.3, 0.95, Math.sin(w) * 0.3)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(farben, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normalen, 3))
  return geo
}

/**
 * Verteilt viele Kopien eines Objekts auf Kacheln, die einzeln ausgeblendet werden.
 * orte: [x, y, z, groesse, drehung]
 */
export class Streuung {
  kacheln = []

  constructor(szene) {
    this.szene = szene
  }

  add(geo, mat, orte, { kachel = 45, sicht = Infinity, schatten = false } = {}) {
    const felder = new Map()
    for (const o of orte) {
      const s = `${Math.floor(o[0] / kachel)},${Math.floor(o[2] / kachel)}`
      if (!felder.has(s)) felder.set(s, [])
      felder.get(s).push(o)
    }
    const h = new THREE.Object3D()
    for (const liste of felder.values()) {
      const m = new THREE.InstancedMesh(geo, mat, liste.length)
      let mx = 0
      let mz = 0
      liste.forEach(([x, y, z, s, d], i) => {
        h.position.set(x, y, z)
        h.rotation.set(0, d, 0)
        h.scale.setScalar(s)
        h.updateMatrix()
        m.setMatrixAt(i, h.matrix)
        mx += x / liste.length
        mz += z / liste.length
      })
      m.castShadow = schatten
      m.receiveShadow = true
      m.computeBoundingSphere()
      this.szene.add(m)
      this.kacheln.push({ m, x: mx, z: mz, sicht: sicht + kachel * 0.6 })
    }
  }

  update(pos) {
    for (const k of this.kacheln) k.m.visible = Math.hypot(k.x - pos.x, k.z - pos.z) < k.sicht
  }
}
