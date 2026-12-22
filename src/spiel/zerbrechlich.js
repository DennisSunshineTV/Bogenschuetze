import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { zufall } from '../three/helfer.js'

const ANZAHL = 18
const O = Math.PI / 2
const ARTEN = ['fass', 'kiste', 'krug']

function form(art) {
  const teile = []
  const teil = (geo, farbe, x = 0, y = 0, z = 0) => {
    const g = (geo.index ? geo.toNonIndexed() : geo).translate(x, y, z)
    const c = new THREE.Color(farbe)
    const n = g.attributes.position.count
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => c.getComponent?.(i % 3) ?? [c.r, c.g, c.b][i % 3]), 3))
    g.deleteAttribute('uv')
    teile.push(g)
  }
  if (art === 'fass') {
    teil(new THREE.LatheGeometry([[0, 0], [0.27, 0], [0.34, 0.24], [0.35, 0.42], [0.34, 0.6], [0.27, 0.84], [0, 0.84]].map(([x, y]) => new THREE.Vector2(x, y)), 12), 0x6b4a2c)
    for (const y of [0.14, 0.7]) teil(new THREE.TorusGeometry(0.315, 0.022, 5, 14).rotateX(O), 0x3a3c3f, 0, y, 0)
  } else if (art === 'kiste') {
    teil(new THREE.BoxGeometry(0.62, 0.56, 0.62), 0x7a5a36, 0, 0.29, 0)
    for (const y of [0.05, 0.53]) for (const s of [-1, 1]) {
      teil(new THREE.BoxGeometry(0.68, 0.08, 0.06), 0x4d3520, 0, y, s * 0.31)
      teil(new THREE.BoxGeometry(0.06, 0.08, 0.68), 0x4d3520, s * 0.31, y, 0)
    }
  } else teil(new THREE.LatheGeometry([[0, 0], [0.15, 0], [0.27, 0.22], [0.26, 0.38], [0.12, 0.54], [0.13, 0.64], [0.17, 0.68]].map(([x, y]) => new THREE.Vector2(x, y)), 12), 0x9a6242)
  const g = mergeGeometries(teile)
  g.computeVertexNormals()
  return g
}

/** Fässer, Kisten und Krüge, die mit Klinge oder Pfeil zu Bruch gehen. Sie stehen immer an denselben Plätzen an einer Wand. */
export class Zerbrechliches {
  liste = []
  splitter = []

  constructor(spiel) {
    this.spiel = spiel
    const { welt, kap, stand } = spiel
    const r = zufall(kap.KAPITEL.nummer * 131)
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })
    const formen = Object.fromEntries(ARTEN.map((a) => [a, form(a)]))
    const wege = [...kap.SOLDATEN, ...(kap.BEWOHNER ?? [])].map((d) => d.weg)
    const anker = kap.PUNKTE.filter((p) => !p.chronik && !p.hochsitz && !p.folge && !p.station && p.personZ === undefined)
    const p = new THREE.Vector3()
    for (let versuch = 0; versuch < 5000 && this.liste.length < ANZAHL && anker.length; versuch++) {
      const a = anker[Math.floor(r() * anker.length)]
      const [w, d] = [r() * Math.PI * 2, 2.6 + r() * 4]
      const [x, z] = [a.x + Math.cos(w) * d, a.z + Math.sin(w) * d]
      const boden = welt.hoehe(a.x, a.z, a.y)
      const y = welt.hoehe(x, z, boden)
      if (Math.abs(y - boden) > 0.35 || Math.hypot(x, z) > welt.radius - 8 || (welt.wasserTiefe?.(x, z) ?? 0) > 0) continue
      if (welt.kollision.trifft(x, y + 0.4, z, 0.42)) continue
      // An einer Wand, aber nie in einem Durchgang: gegenüber müssen gut zwei Meter frei sein.
      const wand = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i * Math.PI) / 4).find((q) => welt.kollision.trifft(x + Math.cos(q) * 0.75, y + 0.5, z + Math.sin(q) * 0.75, 0, 0.35))
      if (wand === undefined) continue
      if ([-0.8, 0, 0.8].some((q) => [0.9, 1.5, 2.1].some((l) => welt.kollision.trifft(x - Math.cos(wand + q) * l, y + 0.5, z - Math.sin(wand + q) * l, 0.1)))) continue
      if (kap.PUNKTE.some((q) => Math.hypot(q.x - x, q.z - z) < 2.2 || (q.steht && Math.hypot(q.steht[0] - x, q.steht[1] - z) < 1.4))) continue
      if (welt.leitern?.some((l) => [l.unten, l.oben].some((o) => Math.hypot(o.x - x, o.z - z) < 2.6))) continue
      if (this.liste.some((q) => Math.hypot(q.pos.x - x, q.pos.z - z) < 1.1)) continue
      if (wege.some((weg) => weg.some((q, i) => this.#nah(x, z, q, weg[(i + 1) % weg.length]) < 1.3))) continue
      p.set(x, y + 1.2, z)
      if (!welt.kollision.frei(new THREE.Vector3(a.x, boden + 1.5, a.z), p, welt.hoehe)) continue
      const id = `zerbrochen${this.liste.length}`
      const art = ARTEN[Math.floor(r() * 3)]
      const mesh = new THREE.Mesh(formen[art], mat)
      mesh.position.set(x, y, z)
      mesh.rotation.y = r() * 6.3
      mesh.castShadow = mesh.receiveShadow = true
      const heil = !stand.erledigt.has(id)
      mesh.visible = heil
      welt.szene.add(mesh)
      const sperre = welt.kollision.kreis(x, z, 0.36, y - 0.5, y + 0.8)
      sperre.aus = !heil
      this.liste.push({ id, art, pos: mesh.position, mesh, sperre, heil })
    }
    const holz = new THREE.MeshStandardMaterial({ color: 0x6b4a2c, roughness: 1 })
    const span = new THREE.BoxGeometry(0.07, 0.34, 0.04)
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(span, holz)
      m.visible = false
      m.castShadow = true
      welt.szene.add(m)
      this.splitter.push({ m, v: new THREE.Vector3(), alter: 9 })
    }
  }

  #nah(x, z, [ax, az], [bx, bz]) {
    const [dx, dz] = [bx - ax, bz - az]
    const f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    return Math.hypot(x - ax - dx * f, z - az - dz * f)
  }

  /** Trifft ein Pfeil etwas? */
  bei(p) {
    return this.liste.find((q) => q.heil && p.y > q.pos.y - 0.1 && p.y < q.pos.y + 0.9 && Math.hypot(p.x - q.pos.x, p.z - q.pos.z) < 0.42)
  }

  zerbrich(q) {
    if (!q.heil) return
    const { spiel } = this
    q.heil = q.mesh.visible = false
    q.sperre.aus = true
    spiel.stand.erledigt.add(q.id)
    spiel.ton.spiele(q.art === 'krug' ? 'scherben' : 'bruch')
    spiel.laerm(q.pos, 13)
    spiel.schleichen.stoere('truemmer', q.pos)
    for (const s of this.splitter) {
      s.alter = 0
      s.start = q.pos.clone().add(new THREE.Vector3(0, 0.35, 0))
      s.v.set((Math.random() - 0.5) * 5, 1.5 + Math.random() * 3, (Math.random() - 0.5) * 5)
      s.m.visible = true
      s.boden = q.pos.y
    }
    const w = Math.random()
    spiel.sammle(spiel.reicher(w < 0.4 ? { muenzen: 2 + Math.floor(Math.random() * 5) } : w < 0.72 ? { pfeile: 2 + Math.floor(Math.random() * 3) } : w < 0.8 ? { [['schwerpfeile', 'brandpfeile', 'durchpfeile'][Math.floor(Math.random() * 3)]]: 2 } : w < 0.88 ? { holz: 1 } : { kraeuter: 1 }))
    spiel.erfahre(3)
    spiel.zaehle('kisten')
  }

  update(dt) {
    for (const s of this.splitter) {
      if (s.alter > 1.6) {
        s.m.visible = false
        continue
      }
      s.alter += dt
      const a = s.alter
      s.m.position.set(s.start.x + s.v.x * a, Math.max(s.boden + 0.04, s.start.y + s.v.y * a - 6 * a * a), s.start.z + s.v.z * a)
      if (s.m.position.y > s.boden + 0.05) s.m.rotation.set(a * s.v.x * 3, a * 4, a * s.v.z * 3)
    }
  }
}
