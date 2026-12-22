import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { zufall } from '../three/helfer.js'
import { Burgbauten } from './burgbauten.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const O = Math.PI / 2

/** Belagerungsgerät, Schanzen und Feldlager für Kapitel 9. Vorderseite ist +z. */
export class Kriegsbauten extends Burgbauten {
  constructor(kollision, boden) {
    super(kollision, boden)
    const { M } = this
    const tuch = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide })
    M.plane.color.set(0x7d6f55)
    M.rost = tuch(0x6e3420)
    M.weiss = tuch(0xcfc6b0)
    M.sack = tuch(0x8d7850)
    M.erde = tuch(0x4d4030)
    M.seil = tuch(0x9a8458)
    M.pech = new THREE.MeshStandardMaterial({ color: 0x100d0b, roughness: 0.35 })
  }

  /** Feldzeichen des Widerstands: rostrotes Tuch mit weißem Kreuz an hoher Stange. */
  feldzeichen(h = 5) {
    const { M } = this
    this.stab(M.balken, V(0, -0.4, 0), V(0, h, 0), 0.09)
    this.stab(M.balken, V(-0.75, h - 0.3, 0), V(0.75, h - 0.3, 0), 0.06)
    this.add(M.eisen, new THREE.ConeGeometry(0.06, 0.4, 5), 0, h + 0.2, 0)
    const form = new THREE.Shape([[-0.65, 0], [0.65, 0], [0.65, -1.9], [0.33, -1.6], [0, -2.1], [-0.33, -1.6], [-0.65, -1.9]].map(([x, y]) => new THREE.Vector2(x, y)))
    this.add(M.rost, new THREE.ShapeGeometry(form), 0, h - 0.3, 0.07)
    for (const z of [0.09, 0.05]) {
      this.add(M.weiss, new THREE.PlaneGeometry(0.16, 1), 0, h - 1.1, z)
      this.add(M.weiss, new THREE.PlaneGeometry(0.8, 0.16), 0, h - 0.95, z)
    }
  }

  /** Tribock. arm: 0 gesenkt, 1 abgefeuert. Schießt nach -z. */
  tribock(arm = 0) {
    const { M } = this
    const [b, l, h] = [2.6, 6.4, 4.4]
    for (const s of [-1, 1]) {
      const x = (s * b) / 2
      this.stab(M.balken, V(x, 0.25, -l / 2), V(x, 0.25, l / 2), 0.32)
      this.stab(M.balken, V(x, 0.3, -1.9), V(x * 0.75, h, 0), 0.24)
      this.stab(M.balken, V(x, 0.3, 1.9), V(x * 0.75, h, 0), 0.24)
      this.stab(M.balken, V(x, 1.9, -1.15), V(x, 1.9, 1.15), 0.16)
      for (const z of [-2.4, 2.4]) this.add(M.bretter, new THREE.CylinderGeometry(0.55, 0.55, 0.18, 12).rotateZ(O), x + s * 0.28, 0.5, z)
    }
    for (const z of [-l / 2, 0, l / 2]) this.stab(M.balken, V(-b / 2, 0.25, z), V(b / 2, 0.25, z), 0.26)
    this.stab(M.eisen, V(-b * 0.42, h, 0), V(b * 0.42, h, 0), 0.2)
    // Wurfarm mit Gegengewicht vorn und Schlinge hinten
    const w = arm ? 1.15 : -0.5
    const punkt = (d) => V(0, h + Math.sin(w) * d, Math.cos(w) * d)
    this.stab(M.balken, punkt(-1.7), punkt(5.2), 0.3, 0.24)
    const korb = punkt(-1.7)
    this.stab(M.balken, korb, V(0, korb.y - 0.9, korb.z), 0.12)
    this.quader(M.bretter, 1.5, 1.3, 1.2, 0, korb.y - 2.1, korb.z, 1.5)
    const ende = punkt(5.2)
    this.stab(M.seil, ende, V(0, Math.max(0.4, ende.y - 1.6), ende.z - 1.2), 0.05)
    if (!arm) this.add(M.fels, new THREE.DodecahedronGeometry(0.38), 0, 0.5, ende.z - 1.2)
    for (let i = 0; i < 5; i++) this.add(M.fels, new THREE.DodecahedronGeometry(0.36), b / 2 + 0.9 + (i % 3) * 0.6, 0.25 + (i > 2 ? 0.45 : 0), 2 + (i % 2) * 0.5)
    this.sperre(0, 0, b + 0.7, l, 3)
  }

  /** Balliste auf einem Bock. Zielt nach -z. */
  balliste() {
    const { M } = this
    for (const [x, z] of [[-0.6, 0.7], [0.6, 0.7], [0, -0.8]]) this.stab(M.balken, V(x, 0, z), V(0, 1.1, 0), 0.14)
    this.stab(M.balken, V(0, 1.15, 1.3), V(0, 1.35, -1.5), 0.2)
    for (const s of [-1, 1]) {
      this.stab(M.balken, V(0, 1.3, -1.1), V(s * 1.35, 1.4, -0.6), 0.12)
      this.stab(M.seil, V(s * 1.35, 1.4, -0.6), V(0, 1.3, 0.7), 0.025)
    }
    this.stab(M.bretter, V(0, 1.36, 0.8), V(0, 1.52, -1.9), 0.05)
    this.add(M.eisen, new THREE.ConeGeometry(0.07, 0.3, 4).rotateX(-O), 0, 1.53, -2)
    this.sperreRund(0, 0, 0.9, 1.4)
  }

  /** Rammbock unter einem Schutzdach. */
  rammbock() {
    const { M } = this
    const [b, l, h] = [2.4, 6, 2.6]
    for (const s of [-1, 1]) {
      for (const z of [-l / 2 + 0.3, 0, l / 2 - 0.3]) this.stab(M.balken, V((s * b) / 2, 0.4, z), V((s * b) / 2, h, z), 0.2)
      this.stab(M.balken, V((s * b) / 2, 0.5, -l / 2), V((s * b) / 2, 0.5, l / 2), 0.24)
      for (const z of [-1.9, 1.9]) this.add(M.bretter, new THREE.CylinderGeometry(0.6, 0.6, 0.2, 12).rotateZ(O), (s * (b + 0.4)) / 2, 0.55, z)
      this.add(M.bretter, new THREE.BoxGeometry(1.75, 0.1, l + 0.5).rotateZ(-s * 0.7), s * 0.68, h + 0.5, 0)
    }
    this.add(M.balken, new THREE.CylinderGeometry(0.34, 0.34, l + 1.6, 10).rotateX(O), 0, 1.35, -0.6)
    this.add(M.eisen, new THREE.ConeGeometry(0.42, 0.9, 8).rotateX(-O), 0, 1.35, -l / 2 - 1.8)
    for (const z of [-1.8, 1.8]) for (const s of [-1, 1]) this.stab(M.seil, V(s * 0.3, 1.4, z), V(s * 0.7, h, z), 0.05)
    this.sperre(0, 0, b + 0.6, l + 0.4, 3)
  }

  /** Schräge Spitzpfähle gegen Reiter, Länge entlang x, Spitzen nach +z. */
  spitzpfaehle(l) {
    const { M, r } = this
    for (let x = -l / 2; x <= l / 2; x += 0.55) {
      const y = 1.5 + r() * 0.3
      this.stab(M.balken, V(x, -0.2, -0.5), V(x + (r() - 0.5) * 0.2, y, 0.7), 0.13)
      this.add(M.bretter, new THREE.ConeGeometry(0.08, 0.35, 5).rotateX(0.7), x, y + 0.1, 0.78)
    }
    this.sperre(0, 0.1, l, 1.1, 1.5)
  }

  /** Erdwall mit Palisade, Länge entlang x, Feindseite +z. */
  schanzwall(l) {
    const { M, r } = this
    const form = new THREE.Shape([new THREE.Vector2(-1.6, -0.6), new THREE.Vector2(1.9, -0.6), new THREE.Vector2(0.7, 0.9), new THREE.Vector2(-0.5, 0.9)])
    this.add(M.erde, new THREE.ExtrudeGeometry(form, { depth: l, bevelEnabled: false }).translate(0, 0, -l / 2).rotateY(-O), 0, 0, 0)
    for (let x = -l / 2 + 0.15; x < l / 2; x += 0.34) {
      const h = 1.5 + r() * 0.4
      this.add(M.bretter, new THREE.CylinderGeometry(0.15, 0.16, h, 6), x, 0.7 + h / 2, 0.1)
      this.add(M.bretter, new THREE.ConeGeometry(0.15, 0.3, 6), x, 0.85 + h, 0.1)
    }
    this.sperre(0, 0.1, l, 2.2, 2.4)
  }

  // ---------- Versorgungslager ----------
  getreidestapel() {
    const { M, r } = this
    for (let y = 0; y < 3; y++) for (let i = 0; i < 4 - y; i++) for (const z of [-0.5, 0.5]) this.add(M.sack, new THREE.SphereGeometry(0.5, 8, 6).scale(1, 0.55, 0.85), (i - (3 - y) / 2) * 0.95, 0.27 + y * 0.48, z * (1.1 - y * 0.2) + (r() - 0.5) * 0.1, r() * 0.4)
    this.quader(M.bretter, 4.4, 0.08, 2.4, 0, -0.02, 0)
    this.sperre(0, 0, 4, 2.1, 1.6)
  }

  pechfaesser() {
    const { M } = this
    for (const [x, z, y] of [[-0.8, -0.5, 0], [0, -0.5, 0], [0.8, -0.5, 0], [-0.4, 0.35, 0], [0.4, 0.35, 0], [-0.4, -0.3, 0.95], [0.4, -0.3, 0.95]]) {
      this.add(M.bretter, new THREE.CylinderGeometry(0.36, 0.36, 0.92, 10), x, y + 0.46, z)
      for (const q of [0.2, 0.72]) this.add(M.eisen, new THREE.CylinderGeometry(0.38, 0.38, 0.06, 10), x, y + q, z)
      this.add(M.pech, new THREE.CircleGeometry(0.3, 10).rotateX(-O), x, y + 0.93, z)
    }
    this.sperre(0, -0.1, 2.4, 1.8, 1.9)
  }

  waffenwagen() {
    this.karren()
    for (let i = 0; i < 9; i++) this.stab(this.M.balken, V(-0.5 + i * 0.12, 1.05 + (i % 3) * 0.08, -1.5), V(-0.5 + i * 0.12, 1.1 + (i % 3) * 0.08, 1.3), 0.04)
    this.sperre(0, 0, 1.8, 2.6, 1.5)
  }

  futterschuppen() {
    const { M } = this
    for (const x of [-2, 2]) for (const z of [-1.4, 1.4]) this.stab(M.balken, V(x, 0, z), V(x, 2.6, z), 0.18)
    this.add(M.stroh, new THREE.BoxGeometry(4.8, 0.16, 1.9).rotateX(0.5), 0, 2.9, 0.85)
    this.add(M.stroh, new THREE.BoxGeometry(4.8, 0.16, 1.9).rotateX(-0.5), 0, 2.9, -0.85)
    for (const [x, y] of [[-1.1, 0], [0.2, 0], [1.3, 0], [-0.5, 0.8], [0.8, 0.8]]) this.quader(M.stroh, 1.15, 0.8, 1.6, x, y, 0, 1)
    this.sperre(0, 0, 4.2, 2.8, 2.4)
  }

  /** Was nach dem Feuer übrig bleibt. */
  verkohlt() {
    const { M, r } = this
    for (let i = 0; i < 12; i++) this.stab(M.kohle, V((r() - 0.5) * 3.4, 0.05, (r() - 0.5) * 2), V((r() - 0.5) * 3, 0.2 + r() * 0.8, (r() - 0.5) * 1.8), 0.14)
    this.add(M.kohle, new THREE.CylinderGeometry(2, 2.4, 0.08, 12), 0, 0.02, 0)
  }

  // ---------- Festung ----------
  /** Mauerturm mit hölzernem Wehrgang und Spitzdach. */
  wehrturm(b, h, licht = true) {
    const { M } = this
    this.quader(M.burg, b, h + 14, b, 0, -14, 0, 4)
    this.quader(M.holz, b + 1.3, 2.6, b + 1.3, 0, h, 0, 2)
    for (const w of [0, O, Math.PI, -O]) {
      const [s, c] = [Math.sin(w), Math.cos(w)]
      for (const q of [-0.32, 0, 0.32]) {
        const [x, z] = [q * b * c + (s * (b + 1.32)) / 2, -q * b * s + (c * (b + 1.32)) / 2]
        this.add(licht && q === 0 ? M.licht : M.dunkel, new THREE.PlaneGeometry(0.5, 0.7), x, h + 1.4, z, w)
      }
      this.add(M.dunkel, new THREE.PlaneGeometry(0.35, 1.5), (s * (b + 0.04)) / 2, h * 0.55, (c * (b + 0.04)) / 2, w)
    }
    this.add(M.schiefer, new THREE.ConeGeometry(b * 1.02, b * 0.75, 4, 1, true).rotateY(Math.PI / 4), 0, h + 2.6 + b * 0.36, 0)
    this.sperre(0, 0, b, b, h)
  }

  /** Mauer mit hölzernem Wehrgang zwischen zwei Punkten in Weltkoordinaten. */
  wehrmauer(ax, az, bx, bz, y, h) {
    this.auf(0, 0, y, 0, () => this.mauerStueck(ax, az, bx, bz, { h, dicke: 2.2, unten: 14 }))
    const l = Math.hypot(bx - ax, bz - az)
    this.auf((ax + bx) / 2, (az + bz) / 2, y, Math.atan2(bx - ax, bz - az) + O, () => {
      this.quader(this.M.holz, l, 1.7, 3.1, 0, h - 0.5, 0, 2)
      for (const s of [-1, 1]) this.add(this.M.schiefer, new THREE.BoxGeometry(l, 0.14, 2.1).rotateX(s * 0.5), 0, h + 1.65, s * 0.85)
    })
  }

  /** Das verschlossene Tor in der Durchfahrt des Torhauses. */
  festungstor() {
    const { M } = this
    this.quader(M.holz, 6, 7.2, 0.5, 0, 0, 0, 1.6)
    for (const y of [0.8, 2.6, 4.4, 6]) this.quader(M.eisen, 6, 0.24, 0.62, 0, y, 0)
    this.quader(M.eisen, 0.16, 7.2, 0.62, 0, 0, 0)
    for (const x of [-2.4, -1.6, -0.8, 0.8, 1.6, 2.4]) for (const y of [1.7, 3.5, 5.2]) this.add(M.eisen, new THREE.ConeGeometry(0.11, 0.45, 6).rotateX(O), x, y, 0.45)
    // Malrecs Zeichen
    this.add(M.gold, new THREE.OctahedronGeometry(0.75).scale(0.8, 1.5, 0.3), 0, 3.6, 0.34)
    this.sperre(0, 0, 6, 1, 7)
  }

  /** Grabhügel mit Steinkreis. */
  menhir(h) {
    const geo = new THREE.CylinderGeometry(h * 0.16, h * 0.26, h, 5, 3)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.sin(p.getY(i) * 3) * 0.08)
    geo.computeVertexNormals()
    this.add(this.M.fels, geo, 0, h / 2 - 0.3, 0, this.r() * 6)
    this.sperreRund(0, 0, h * 0.24, h)
  }
}

// ---------- Heer ----------
/** Einfacher Soldat in einem Stück, Blick nach -z. art: 'speer' | 'schwert' | 'reiter' */
export function heerfigur(art, feind = false) {
  const teile = []
  const teil = (geo, farbe, x = 0, y = 0, z = 0) => {
    const g = (geo.index ? geo.toNonIndexed() : geo).translate(x, y, z)
    g.deleteAttribute('uv')
    const c = new THREE.Color(farbe)
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3))
    teile.push(g)
  }
  const rock = feind ? 0x4d1613 : 0x232b38
  const y = art === 'reiter' ? 0.75 : 0
  if (art === 'reiter') {
    const fell = 0x3a2517
    teil(new THREE.SphereGeometry(0.36, 9, 6).scale(0.85, 0.95, 2), fell, 0, 1.12, 0)
    teil(new THREE.CylinderGeometry(0.13, 0.22, 0.85, 7).rotateX(-0.7), fell, 0, 1.55, -0.78)
    teil(new THREE.SphereGeometry(0.15, 7, 5).scale(0.8, 0.9, 1.8), fell, 0, 1.85, -1.16)
    teil(new THREE.CylinderGeometry(0.03, 0.09, 0.8, 5).rotateX(0.35), 0x120d0a, 0, 0.98, 0.78)
    for (const x of [-0.17, 0.17]) for (const z of [-0.5, 0.5]) teil(new THREE.CylinderGeometry(0.08, 0.05, 0.95, 5), fell, x, 0.46, z)
    teil(new THREE.BoxGeometry(0.66, 0.1, 0.62), 0x4a2f1c, 0, 1.44, 0)
  } else for (const x of [-0.11, 0.11]) teil(new THREE.CylinderGeometry(0.085, 0.075, 0.6, 5), 0x1d1814, x, 0.3, 0)
  // Mantel, Gürtel, Arme, Kopf mit Eisenhut
  teil(new THREE.CylinderGeometry(0.19, 0.3, 0.62, 8), rock, 0, y + 0.72, 0)
  teil(new THREE.CylinderGeometry(0.23, 0.19, 0.5, 8), rock, 0, y + 1.22, 0)
  teil(new THREE.CylinderGeometry(0.205, 0.205, 0.07, 8), 0x4a3320, 0, y + 1.01, 0)
  for (const x of [-0.27, 0.27]) teil(new THREE.CylinderGeometry(0.085, 0.06, 0.58, 5).rotateX(x > 0 ? 0.35 : 0.1), rock, x, y + 1.18, -0.05)
  teil(new THREE.SphereGeometry(0.115, 7, 6), 0x9a7055, 0, y + 1.6, 0)
  const stahl = feind ? 0x3a3c40 : 0x8b939a
  teil(new THREE.SphereGeometry(0.145, 9, 5, 0, Math.PI * 2, 0, O), stahl, 0, y + 1.62, 0)
  teil(new THREE.CylinderGeometry(0.15, 0.21, 0.05, 10), stahl, 0, y + 1.62, 0)
  if (art !== 'schwert') {
    teil(new THREE.CylinderGeometry(0.018, 0.018, 2.7, 4), 0x4a3522, 0.34, y + 1.3, -0.16)
    teil(new THREE.ConeGeometry(0.045, 0.26, 4), 0x9aa0a6, 0.34, y + 2.76, -0.16)
  } else {
    teil(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 10).rotateX(O), feind ? 0x6e1a18 : 0x5a3a22, 0, y + 1.15, 0.27)
    teil(new THREE.SphereGeometry(0.08, 6, 4), stahl, 0, y + 1.15, 0.3)
  }
  const geo = mergeGeometries(teile)
  geo.computeVertexNormals()
  return geo
}

/** Einzelnes Pferd ohne Reiter, angebunden. */
export function pferdeform() {
  return heerfigur('reiter')
}

/**
 * Das Heer: Blöcke aus vielen Soldaten, die gemeinsam atmen und sich wiegen. Jede Aufstellung ist eine Liste von
 * { x, z, quer, tief, feind, reiter, y }. zeige(name) blendet genau diese Aufstellungen ein.
 */
export function heer(szene, kollision, hoehe, aufstellungen) {
  const r = zufall(909)
  const zeit = { value: 0 }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.1 })
  mat.onBeforeCompile = (s) => {
    s.uniforms.zeit = zeit
    s.vertexShader = `uniform float zeit;\n${s.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float takt = zeit * 1.6 + instanceMatrix[3].x * 2.3 + instanceMatrix[3].z * 1.7;
      transformed.x += sin(takt * 0.7) * 0.02 * position.y;
      transformed.z += cos(takt) * 0.016 * position.y;`,
    )
  }
  const formen = {}
  const form = (art, feind) => (formen[`${art}${feind}`] ??= heerfigur(art, feind))
  const h = new THREE.Object3D()
  const gruppen = {}
  for (const [name, bloecke] of Object.entries(aufstellungen)) {
    const gruppe = new THREE.Group()
    const sperren = []
    for (const b of bloecke) {
      const abstand = b.reiter ? 1.9 : 1.15
      const orte = { speer: [], schwert: [], reiter: [] }
      for (let i = 0; i < b.quer; i++) for (let j = 0; j < b.tief; j++) {
        const x = b.x + (i - (b.quer - 1) / 2) * abstand + (r() - 0.5) * 0.35
        const z = b.z + (j - (b.tief - 1) / 2) * abstand * 1.15 + (r() - 0.5) * 0.35
        orte[b.reiter ? 'reiter' : r() < 0.55 ? 'speer' : 'schwert'].push([x, z])
      }
      for (const [art, liste] of Object.entries(orte)) {
        if (!liste.length) continue
        const m = new THREE.InstancedMesh(form(art, b.feind), mat, liste.length)
        liste.forEach(([x, z], i) => {
          h.position.set(x, b.y ?? hoehe(x, z), z)
          h.rotation.y = (b.feind ? Math.PI : 0) + (b.d ?? 0) + (r() - 0.5) * 0.35
          h.scale.setScalar(0.95 + r() * 0.12)
          h.updateMatrix()
          m.setMatrixAt(i, h.matrix)
        })
        m.castShadow = m.receiveShadow = true
        m.computeBoundingSphere()
        gruppe.add(m)
      }
      if (b.y === undefined) sperren.push(kollision.kasten(b.x, b.z, b.quer * abstand + 0.2, b.tief * abstand * 1.15 + 0.2, 0, hoehe(b.x, b.z) - 3, hoehe(b.x, b.z) + 1.9))
    }
    szene.add(gruppe)
    gruppen[name] = { gruppe, sperren }
  }
  return {
    zeige(...namen) {
      for (const [name, g] of Object.entries(gruppen)) {
        g.gruppe.visible = namen.includes(name)
        g.sperren.forEach((s) => (s.aus = !g.gruppe.visible))
      }
    },
    update: (t) => (zeit.value = t),
  }
}

/**
 * Einschläge von Malrecs Katapulten: ein Ring am Boden warnt, dann kracht ein brennender Fels herunter.
 * bereich(pos) liefert den Abstand zwischen zwei Schüssen in Sekunden oder 0 für Ruhe. hoch, schraeg: woher der Fels kommt.
 */
export function einschlaege(szene, hoehe, bereich, { hoch = 46, schraeg = 38, schaden = 26 } = {}) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-O), new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }))
  const fels = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55), new THREE.MeshStandardMaterial({ color: 0x2a211c, emissive: 0xff5a14, emissiveIntensity: 0.9, roughness: 1 }))
  const staub = Array.from({ length: 14 }, () => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22), new THREE.MeshStandardMaterial({ color: 0x4a3c2c, roughness: 1 }))
    szene.add(m)
    m.visible = false
    return { m, v: new THREE.Vector3() }
  })
  szene.add(ring, fels)
  ring.visible = fels.visible = false
  const WARNUNG = 1.7
  const WEITE = 2.7
  let schuss = null
  let naechster = 0
  let knall = -9
  return {
    gefahr(pos, t) {
      const pause = bereich(pos)
      for (const s of staub) {
        const a = t - knall
        s.m.visible = a < 1.3
        if (s.m.visible) s.m.position.set(ring.position.x + s.v.x * a, ring.position.y + s.v.y * a - 6 * a * a, ring.position.z + s.v.z * a)
      }
      if (!schuss) {
        if (!pause) naechster = t + 3
        if (!pause || t < naechster) return null
        const w = Math.random() * 6.3
        const d = Math.random() * 6.5
        const [x, z] = [pos.x + Math.cos(w) * d, pos.z + Math.sin(w) * d]
        schuss = { x, z, y: hoehe(x, z), t }
        ring.position.set(x, schuss.y + 0.25, z)
        ring.visible = fels.visible = true
      }
      const f = (t - schuss.t) / WARNUNG
      ring.scale.setScalar(WEITE * (1.5 - 0.5 * Math.min(1, f)))
      ring.material.opacity = 0.35 + 0.45 * Math.abs(Math.sin(t * 9))
      fels.position.set(schuss.x, schuss.y + hoch * (1 - f) + 0.3, schuss.z - schraeg * (1 - f))
      fels.rotation.set(t * 5, t * 3, 0)
      if (f < 1) return null
      const nah = Math.hypot(pos.x - schuss.x, pos.z - schuss.z) < WEITE && pos.y - schuss.y < 2
      const von = new THREE.Vector3(schuss.x, schuss.y, schuss.z)
      schuss = null
      knall = t
      naechster = t + pause * (0.7 + Math.random() * 0.6)
      ring.visible = fels.visible = false
      staub.forEach((s) => s.v.set((Math.random() - 0.5) * 9, 3 + Math.random() * 5, (Math.random() - 0.5) * 9))
      return { ton: 'donner', von, schaden: nah ? schaden : 0 }
    },
  }
}

/** Geschosse der eigenen Triböcke, die im Bogen zur Festung fliegen. bahnen: [von, nach, Versatz] */
export function wurfgeschosse(szene, bahnen) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x2a211c, emissive: 0xff6a1e, emissiveIntensity: 1.4, roughness: 1 })
  const steine = bahnen.map(([von, nach, versatz]) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.7), mat)
    m.visible = false
    szene.add(m)
    return { m, von: V(...von), nach: V(...nach), versatz }
  })
  return (t, aktiv) => {
    for (const s of steine) {
      const f = ((t + s.versatz) % 9) / 3.6
      s.m.visible = aktiv && f < 1
      if (!s.m.visible) continue
      s.m.position.lerpVectors(s.von, s.nach, f)
      s.m.position.y += 34 * 4 * f * (1 - f)
      s.m.rotation.set(t * 4, t * 3, 0)
    }
  }
}
