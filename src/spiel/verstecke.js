import * as THREE from 'three'
import { zufall } from '../three/helfer.js'
import { winkelDiff } from './gegner.js'

const { clamp } = THREE.MathUtils
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const ANZAHL = 9
const MIT_PLANE = [4, 6, 7, 8, 10] // Burgen und Städte: Vorräte unter einer Plane statt Heu

/** Abstand eines Punktes zur Strecke a-b. */
function nah(x, z, [ax, az], [bx, bz]) {
  const [dx, dz] = [bx - ax, bz - az]
  const f = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1)
  return Math.hypot(x - ax - dx * f, z - az - dz * f)
}

/** Heuhaufen und abgedeckte Vorräte, in die Lorian ganz hineinkriechen kann. Sie stehen immer an denselben Plätzen nahe den Streifen. */
export class Verstecke {
  liste = []

  constructor(spiel) {
    const { welt, kap } = spiel
    const nummer = kap.KAPITEL.nummer
    const plane = MIT_PLANE.includes(nummer)
    const r = zufall(nummer * 977 + 5)
    this.holz = new THREE.MeshStandardMaterial({ color: 0x4d3520, roughness: 0.95 })
    this.stoff = plane
      ? new THREE.MeshStandardMaterial({ color: 0x5a5342, roughness: 1, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: 0xb8994e, roughness: 1, flatShading: true })
    const passt = this.#pruefer(spiel)
    const anker = kap.SOLDATEN.filter((d) => !d.fest).flatMap((d) => d.weg.map(([x, z]) => ({ x, z, y: d.y })))
    for (let versuch = 0; versuch < 6000 && this.liste.length < ANZAHL && anker.length; versuch++) {
      const a = anker[Math.floor(r() * anker.length)]
      const [w, d] = [r() * Math.PI * 2, 3 + r() * 9]
      const [x, z] = [a.x + Math.cos(w) * d, a.z + Math.sin(w) * d]
      const grund = welt.hoehe(a.x, a.z, a.y)
      const y = welt.hoehe(x, z, grund)
      const wand = passt(x, y, z, V(a.x, grund, a.z))
      if (wand === false) continue
      const bild = plane ? this.#plane(r) : this.#heuhaufen(r)
      bild.position.set(x, y, z)
      bild.rotation.y = wand === null ? r() * 6.3 : Math.PI / 2 - wand
      welt.szene.add(bild)
      const v = { x, y, z, r: 0.9, heu: true, name: plane ? 'unter der Plane' : 'im Heu', sperre: welt.kollision.kreis(x, z, 0.95, y - 0.5, y + 1.35) }
      this.liste.push(v)
      welt.verstecke.push(v)
    }
  }

  /** Prüft einen Platz: false, wenn er nicht taugt, sonst die Richtung der Wand oder null im Freien. */
  #pruefer({ welt, kap }) {
    const { kollision, hoehe } = welt
    const wege = [...kap.SOLDATEN, ...(kap.BEWOHNER ?? [])].map((d) => [...d.weg, d.weg[0]])
    const aufWeg = (weg, x, z, d) => weg.some((q, i) => nah(x, z, q, weg[i + 1] ?? q) < d)
    return (x, y, z, a) => {
      if (Math.abs(y - a.y) > 1.6 || Math.hypot(x, z) > welt.radius - 8 || (welt.wasserTiefe?.(x, z) ?? 0) > 0) return false
      if (this.liste.some((q) => Math.hypot(q.x - x, q.z - z) < 13)) return false
      if (kollision.trifft(x, y + 0.5, z, 1.2) || kollision.trifft(x, y + 1.4, z, 1.1)) return false
      if ([0, 1, 2, 3, 4, 5].some((i) => Math.abs(hoehe(x + Math.cos(i) * 1.1, z + Math.sin(i) * 1.1, y) - y) > 0.4)) return false
      // Wände ringsum: gegenüber einer Wand muss Platz zum Vorbeigehen bleiben.
      const wand = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4).filter((q) => [1.7, 2.6, 3.4].some((l) => kollision.trifft(x + Math.cos(q) * l, y + 0.7, z + Math.sin(q) * l)))
      if (wand.length > 4 || wand.some((q) => wand.some((p) => Math.PI - Math.abs(winkelDiff(p, q)) < 0.1))) return false
      if (kap.PUNKTE.some((q) => Math.hypot(q.x - x, q.z - z) < 3 || (q.steht && Math.hypot(q.steht[0] - x, q.steht[1] - z) < 2.4))) return false
      if (welt.leitern?.some((l) => [l.unten, l.oben].some((o) => Math.hypot(o.x - x, o.z - z) < 3.2))) return false
      if (Math.hypot(kap.START.x - x, kap.START.z - z) < 5) return false
      if (wege.some((weg) => aufWeg(weg, x, z, 1.9)) || (kap.WEGE ?? []).some((weg) => aufWeg(weg, x, z, 2.6))) return false
      if (!kollision.frei(V(a.x, a.y + 1.5, a.z), V(x, y + 1.2, z), hoehe)) return false
      return wand[0] ?? null
    }
  }

  #teil(g, geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    g.add(m)
    return m
  }

  #heuhaufen(r) {
    const g = new THREE.Group()
    const form = new THREE.SphereGeometry(1.12, 14, 9, 0, Math.PI * 2, 0, Math.PI / 2)
    const p = form.attributes.position
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.09 * Math.sin(p.getX(i) * 9 + p.getY(i) * 13) * Math.cos(p.getZ(i) * 11)
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * 1.32 * k, p.getZ(i) * k)
    }
    form.computeVertexNormals()
    this.#teil(g, form, this.stoff)
    // Lose Halme und eine Heugabel
    const halme = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.42, 0.014), this.stoff, 90)
    const o = new THREE.Object3D()
    for (let i = 0; i < 90; i++) {
      const [w, h] = [r() * 6.3, r() * r() * 1.1]
      const weit = 1.14 * Math.sqrt(Math.max(0, 1 - (h / 1.48) ** 2))
      o.position.set(Math.cos(w) * weit, h + 0.05, Math.sin(w) * weit)
      o.rotation.set(r() * 3, w, r() * 3)
      o.updateMatrix()
      halme.setMatrixAt(i, o.matrix)
    }
    g.add(halme)
    this.#teil(g, new THREE.CylinderGeometry(0.018, 0.022, 1.7, 6), this.holz, 0.55, 1.35, 0.2).rotation.z = -0.35
    return g
  }

  /** Ein Tuch über gestapelten Kisten, eine steht noch davor. */
  #plane(r) {
    const g = new THREE.Group()
    const tuch = new THREE.PlaneGeometry(2.5, 2.3, 22, 20).rotateX(-Math.PI / 2)
    const p = tuch.attributes.position
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i)]
      const rand = Math.max(Math.abs(x) - 0.78, Math.abs(z) - 0.7, 0)
      const y = (x > 0.1 ? 1.02 : 1.24) + 0.05 * Math.sin(x * 5 + z * 4) - rand * 3
      const eng = 1 - rand * 0.42
      p.setXYZ(i, x * eng + (rand > 0 ? 0.03 * Math.sin(z * 14) : 0), Math.max(0.03, y), z * eng + (rand > 0 ? 0.04 * Math.sin(x * 13) : 0))
    }
    tuch.computeVertexNormals()
    this.#teil(g, tuch, this.stoff)
    this.#teil(g, new THREE.BoxGeometry(0.46, 0.46, 0.46), this.holz, 1.05, 0.23, 0.45 - r() * 0.6).rotation.y = r()
    return g
  }
}
