import * as THREE from 'three'
import { Bauwerke } from '../spiel/bauwerke.js'
import { Feuer } from '../spiel/feuer.js'
import { Kollision } from '../spiel/kollision.js'
import { Boden, Streuung, bueschel, eiche, nadelbaum, nahDurchsichtig } from '../spiel/natur.js'
import { himmel, wolkenTextur, zufall } from '../three/helfer.js'
import { ORTE, PUNKTE, WEGE, ZIELSCHEIBEN } from './versteck.js'

export const RADIUS = 80
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const O = Math.PI / 2
// Die Hütte: 14 m breit (x), 10 m tief (z), Wände 3,4 m hoch, Tür nach +z
const B = 14
const T = 10
const H = 3.4
const TUER = 1.6

/** Baut Lorians Versteck. welt.zeigeAusbau(stufe) blendet die Ausbauten ein, stufe(id) gibt ihre Stufe. */
export function waldversteck(renderer) {
  const szene = new THREE.Scene()
  szene.fog = new THREE.FogExp2(0x4d4436, 0.011)
  const kuppel = himmel(0x1a1c22, 0xc98a45, 12)
  szene.add(kuppel)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const nurHimmel = new THREE.Scene()
  nurHimmel.add(kuppel.clone())
  const umgebung = pmrem.fromScene(nurHimmel, 0, 0.1, 900)
  pmrem.dispose()
  szene.environment = umgebung.texture
  szene.environmentIntensity = 0.45

  szene.add(new THREE.HemisphereLight(0xc9c2b4, 0x4a3f30, 2.2))
  const sonne = new THREE.DirectionalLight(0xffb977, 3.1)
  sonne.castShadow = true
  sonne.shadow.mapSize.set(2048, 2048)
  Object.assign(sonne.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 130 })
  sonne.shadow.bias = -0.0008
  sonne.shadow.normalBias = 0.06
  szene.add(sonne, sonne.target)

  const boden = new Boden(ORTE, WEGE, RADIUS, {
    huegel: [{ x: 16, z: -20, r: 14, h: 4 }, { x: -50, z: -10, r: 22, h: 5 }, { x: 46, z: 8, r: 18, h: 4 }],
    farben: { gras: 0x55603a, moos: 0x3a4a28 },
  })
  // Der Dielenboden der Hütte liegt eine Handbreit über dem Gelände.
  const grund0 = boden.gelaende(0, 0)
  const y0 = grund0 + 0.12
  boden.flaechen.push({ x: 0, z: 0, weite: 9, hx: B / 2, hz: T / 2, cos: 1, sin: 0, y: () => y0 })
  const { hoehe } = boden
  const erde = wolkenTextur(0x8c8c8c, 0xffffff, 21)
  erde.anisotropy = 8
  szene.add(boden.mesh(erde))

  const kollision = new Kollision()
  const bau = new Bauwerke(kollision, hoehe)
  const { M } = bau
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra })
  Object.assign(M, {
    fell: mat(0x5b4330, { roughness: 1 }),
    fellHell: mat(0x8a7458, { roughness: 1 }),
    pergament: mat(0xd6c497),
    teppich: mat(0x6e2b1d, { roughness: 1 }),
    muster: mat(0xb0773a, { roughness: 1 }),
    kerze: mat(0xeee2c4),
    flamme: new THREE.MeshBasicMaterial({ color: 0xffcf6a }),
    knochen: mat(0xd8ccb0),
    gruen: mat(0x3e5a2c, { roughness: 1, side: THREE.DoubleSide }),
    bluete: mat(0x9a6db0),
    glas: new THREE.MeshStandardMaterial({ color: 0x9fc4b0, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    flasche: [mat(0x3f7a4a, { roughness: 0.3 }), mat(0x7a2a3a, { roughness: 0.3 }), mat(0x3a5a8a, { roughness: 0.3 })],
    wolf: mat(0x5d5a55, { roughness: 1 }),
  })
  const r = zufall(612)
  /** Wie bau.an(0, 0, 0), aber auf dem Gelände statt auf dem Dielenboden: für alles rund um die Hütte. */
  const draussen = (b, fn) => {
    b.ort = { x: 0, y: grund0, z: 0, drehung: 0, cos: 1, sin: 0 }
    b.basis = new THREE.Matrix4().setPosition(0, grund0, 0)
    fn(b)
    b.basis = new THREE.Matrix4()
  }

  // Kleine Teile, die überall vorkommen
  const tisch = (b, x, z, bt, tt, hoch = 0.85, d = 0) => {
    b.quader(M.bretter, bt, 0.08, tt, x, hoch - 0.08, z)
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.quader(M.balken, 0.1, hoch - 0.08, 0.1, x + sx * (bt / 2 - 0.12), 0, z + sz * (tt / 2 - 0.12))
    b.sperre(x, z, bt, tt, hoch + d)
  }
  const kerze = (b, x, y, z, h = 0.16) => {
    b.add(M.kerze, new THREE.CylinderGeometry(0.035, 0.04, h, 8), x, y + h / 2, z)
    b.add(M.flamme, new THREE.SphereGeometry(0.022, 6, 4).scale(1, 1.8, 1), x, y + h + 0.03, z)
  }
  const laterne = (b, x, y, z) => {
    b.quader(M.eisen, 0.22, 0.03, 0.22, x, y, z)
    b.quader(M.eisen, 0.24, 0.04, 0.24, x, y + 0.34, z)
    b.add(M.flamme, new THREE.BoxGeometry(0.16, 0.28, 0.16), x, y + 0.18, z)
    b.add(M.eisen, new THREE.ConeGeometry(0.15, 0.14, 4).rotateY(Math.PI / 4), x, y + 0.43, z)
  }
  const krug = (b, x, y, z) => {
    b.add(M.eisen, new THREE.CylinderGeometry(0.06, 0.055, 0.13, 10), x, y + 0.065, z)
    b.add(M.eisen, new THREE.TorusGeometry(0.035, 0.01, 4, 8, Math.PI).rotateZ(-O), x + 0.07, y + 0.07, z)
  }
  const flasche = (b, x, y, z, i) => {
    const m = M.flasche[i % 3]
    b.add(m, new THREE.CylinderGeometry(0.05, 0.06, 0.16, 8), x, y + 0.08, z)
    b.add(m, new THREE.CylinderGeometry(0.018, 0.02, 0.08, 6), x, y + 0.2, z)
  }
  const buendel = (b, x, y, z, n = 7, laenge = 0.8, d = 0) => {
    for (let i = 0; i < n; i++) {
      const w = (i / n) * 6.28
      const [dx, dz] = [Math.cos(w) * 0.04, Math.sin(w) * 0.04]
      const [cx, cz] = [Math.cos(d) * laenge / 2, -Math.sin(d) * laenge / 2]
      b.stab(M.balken, V(x - cx + dx, y + dz, z - cz), V(x + cx + dx, y + dz, z + cz), 0.012)
    }
  }
  const pflanze = (b, x, y, z, s = 1) => {
    for (let i = 0; i < 5; i++) b.add(M.gruen, new THREE.ConeGeometry(0.05 * s, 0.32 * s, 4).rotateZ((r() - 0.5) * 0.9).rotateX((r() - 0.5) * 0.9), x + (r() - 0.5) * 0.14 * s, y + 0.14 * s, z + (r() - 0.5) * 0.14 * s)
    if (r() < 0.5) b.add(M.bluete, new THREE.SphereGeometry(0.035 * s, 5, 4), x, y + 0.3 * s, z)
  }

  // ---------- Die Hütte ----------
  bau.an(0, 0, 0, () => {
    // Boden, Wände aus Bruchstein, Eckpfosten und Balken
    bau.quader(M.bretter, B, 0.3, T, 0, -0.3, 0, 2)
    bau.quader(M.stein, B + 0.5, H, 0.5, 0, 0, -T / 2)
    bau.sperre(0, -T / 2, B + 0.5, 0.5, H)
    for (const s of [-1, 1]) {
      bau.quader(M.stein, 0.5, H, T, (s * B) / 2, 0, 0)
      bau.sperre((s * B) / 2, 0, 0.5, T, H)
      const breite = B / 2 - TUER
      bau.quader(M.stein, breite + 0.25, H, 0.5, s * (TUER + breite / 2 + 0.125), 0, T / 2)
      bau.sperre(s * (TUER + breite / 2 + 0.125), T / 2, breite + 0.25, 0.5, H)
      // Türrahmen
      bau.quader(M.balken, 0.26, 2.75, 0.62, s * (TUER + 0.05), 0, T / 2)
      for (const z of [-T / 2 + 0.3, T / 2 - 0.3]) bau.quader(M.balken, 0.24, H, 0.24, (s * (B / 2 - 0.3)), 0, z)
    }
    bau.quader(M.balken, TUER * 2 + 0.4, 0.3, 0.64, 0, 2.6, T / 2)
    bau.quader(M.stein, TUER * 2 + 0.2, H - 2.9, 0.5, 0, 2.9, T / 2)
    // Die offene Tür lehnt innen an der Wand.
    bau.add(M.bretter, new THREE.BoxGeometry(1.5, 2.55, 0.08).rotateY(-0.25), -TUER - 0.85, 1.3, T / 2 - 0.45)
    for (const y of [0.5, 2]) bau.add(M.eisen, new THREE.BoxGeometry(1.2, 0.08, 0.1).rotateY(-0.25), -TUER - 0.85, y, T / 2 - 0.4)
    bau.sperre(-TUER - 0.85, T / 2 - 0.45, 1.5, 0.3, 2.6)
    // Deckenbalken
    for (const z of [-2.8, 0, 2.8]) bau.quader(M.balken, B, 0.24, 0.26, 0, H - 0.24, z)
    for (const x of [-4, 0, 4]) bau.quader(M.balken, 0.2, 0.22, T, x, H - 0.02, 0)
    const giebel = bau.dach(B, T, H, 3, 0, M.dach, 0.6)
    for (const s of [-1, 1]) bau.add(M.stein, new THREE.ShapeGeometry(giebel), (s * (B + 0.5)) / 2, H, 0, O)
    // Teppich
    bau.quader(M.teppich, 5.6, 0.02, 4, 0, 0.04, 0.6)
    bau.quader(M.muster, 5.2, 0.022, 0.12, 0, 0.04, -1.2)
    bau.quader(M.muster, 5.2, 0.022, 0.12, 0, 0.04, 2.4)
    for (const s of [-1, 1]) bau.quader(M.muster, 0.12, 0.022, 3.4, s * 2.5, 0.04, 0.6)

    // ---------- Kamin an der Westwand ----------
    const kx = -B / 2 + 0.75
    bau.quader(M.stein, 1.5, 0.14, 3.2, kx + 0.15, 0, -1)
    for (const s of [-1, 1]) bau.quader(M.stein, 1, 1.35, 0.65, kx, 0, -1 + s * 1.05)
    bau.quader(M.stein, 1.05, 0.45, 2.9, kx, 1.3, -1)
    bau.quader(M.kohle, 0.1, 1.35, 1.5, kx - 0.42, 0, -1)
    bau.quader(M.balken, 0.5, 0.14, 3.3, kx + 0.55, 1.72, -1)
    bau.quader(M.stein, 0.95, H - 1.75, 2.3, kx - 0.05, 1.75, -1)
    bau.quader(M.stein, 1, 3.4, 1.2, kx - 0.1, H, -1)
    for (let i = 0; i < 3; i++) bau.stab(M.balken, V(kx - 0.2, 0.2, -1.5 + i * 0.5), V(kx + 0.2, 0.35, -1.3 + i * 0.4), 0.11)
    bau.brand(kx, 0.2, -1, 0.34, 0.85, { rauch: false, licht: 24, lx: 0.9 })
    bau.feuer.push({ x: kx - 0.1, y: H + 3.5, z: -1, r: 0.34, h: 1.2, rauch: true, kamin: true })
    bau.sperre(kx, -1, 1.2, 3, H)
    for (const z of [-2.2, -1.9, 0.1, 0.4]) kerze(bau, kx + 0.55, 1.86, z, 0.12 + r() * 0.1)
    // Ein Hirschschädel über dem Sims
    bau.add(M.knochen, new THREE.BoxGeometry(0.22, 0.26, 0.42), kx + 0.5, 2.55, -1)
    for (const s of [-1, 1]) {
      bau.stab(M.knochen, V(kx + 0.5, 2.7, -1 + s * 0.1), V(kx + 0.45, 3.05, -1 + s * 0.45), 0.04)
      bau.stab(M.knochen, V(kx + 0.47, 2.9, -1 + s * 0.3), V(kx + 0.5, 3.15, -1 + s * 0.25), 0.03)
    }
    // Holzkorb und Schürhaken
    bau.quader(M.balken, 0.6, 0.4, 0.5, kx + 0.3, 0, 1.2)
    for (let i = 0; i < 3; i++) bau.stab(M.bretter, V(kx + 0.1, 0.45, 1.05 + i * 0.12), V(kx + 0.5, 0.45, 1.05 + i * 0.12), 0.1)
    bau.sperre(kx + 0.3, 1.2, 0.6, 0.5, 0.6)

    // ---------- Kräutertisch in der Nordwestecke ----------
    tisch(bau, -4.6, -4.25, 2, 0.8)
    for (let i = 0; i < 6; i++) flasche(bau, -5.4 + i * 0.28, 0.85, -4.4 + (i % 2) * 0.18, i)
    bau.add(M.stein, new THREE.CylinderGeometry(0.1, 0.07, 0.12, 10), -4, 0.91, -4.1)
    bau.stab(M.balken, V(-4.02, 0.92, -4.1), V(-3.92, 1.12, -4.05), 0.03)
    for (let i = 0; i < 5; i++) {
      const x = -5.4 + i * 0.4
      bau.stab(M.fell, V(x, 2.2, -4.55), V(x, 2.75, -4.55), 0.008)
      for (let k = 0; k < 4; k++) bau.add(M.gruen, new THREE.ConeGeometry(0.05, 0.3, 4).rotateZ(Math.PI + (k - 1.5) * 0.25), x, 2.05, -4.55)
    }
    bau.quader(M.bretter, 2.2, 0.05, 0.3, -4.6, 1.7, -4.6)
    for (let i = 0; i < 4; i++) flasche(bau, -5.4 + i * 0.45, 1.75, -4.6, i + 1)

    // ---------- Wandkarte und Plantisch an der Nordwand ----------
    bau.quader(M.balken, 2.5, 1.6, 0.06, -0.9, 1.25, -T / 2 + 0.3)
    bau.quader(M.pergament, 2.3, 1.4, 0.03, -0.9, 1.35, -T / 2 + 0.34)
    const linien = [[-1.8, 1.5, -0.4, 2.3], [-0.4, 2.3, 0.2, 1.8], [-1.2, 1.7, -0.1, 1.6], [-1.5, 2.5, -1.4, 1.5]]
    for (const [x1, y1, x2, y2] of linien) bau.stab(M.rot, V(x1, y1, -T / 2 + 0.37), V(x2, y2, -T / 2 + 0.37), 0.018, 0.005)
    for (const [x, y] of [[-1.8, 1.5], [-0.4, 2.3], [0.2, 1.8], [-1.2, 1.7], [-1.4, 1.5]]) bau.add(M.rot, new THREE.SphereGeometry(0.035, 6, 4), x, y, -T / 2 + 0.4)
    tisch(bau, -0.9, -4.3, 1.8, 0.7, 0.9)
    kerze(bau, -1.6, 0.9, -4.4)
    kerze(bau, -1.45, 0.9, -4.25, 0.1)
    bau.quader(M.pergament, 0.5, 0.01, 0.35, -0.6, 0.9, -4.25)
    bau.stab(M.eisen, V(-0.2, 0.9, -4.3), V(-0.25, 1.15, -4.32), 0.02, 0.05)

    // ---------- Bett in der Nordostecke ----------
    bau.quader(M.balken, 2.2, 0.42, 1.25, 4.7, 0, -4.05)
    bau.quader(M.stroh, 2.05, 0.14, 1.1, 4.7, 0.42, -4.05)
    bau.quader(M.balken, 0.12, 0.9, 1.25, 5.85, 0, -4.05)
    bau.sperre(4.7, -4.05, 2.3, 1.3, 0.7)

    // ---------- Waffenwand im Osten ----------
    const wx = B / 2 - 0.3
    bau.quader(M.bretter, 0.08, 1.9, 3.2, wx, 0.9, 0.4)
    for (let i = 0; i < 2; i++) {
      // Bögen
      const z = -0.7 + i * 0.5
      for (let k = 0; k < 6; k++) {
        const a = -0.85 + (k / 6) * 1.7
        const b2 = -0.85 + ((k + 1) / 6) * 1.7
        bau.stab(M.balken, V(wx - 0.08 - Math.cos(a * 1.2) * 0.12, 1.75 + a, z), V(wx - 0.08 - Math.cos(b2 * 1.2) * 0.12, 1.75 + b2, z), 0.035)
      }
      bau.stab(M.knochen, V(wx - 0.06, 0.9, z), V(wx - 0.06, 2.6, z), 0.006)
    }
    for (let i = 0; i < 3; i++) {
      // Schwerter und ein Dolch
      const z = 0.45 + i * 0.42
      const lang = i === 2 ? 0.5 : 1
      bau.quader(M.eisen, 0.03, lang, 0.07, wx - 0.07, 2.3 - lang, z)
      bau.quader(M.eisen, 0.05, 0.04, 0.28, wx - 0.08, 2.3, z)
      bau.quader(M.fell, 0.05, 0.22, 0.05, wx - 0.08, 2.34, z)
    }
    // Zwei Trophäen: ein Wolfskopf und ein Keilerkopf
    for (const [z, m] of [[1.95, M.wolf], [-1.0, M.fell]]) {
      bau.add(M.balken, new THREE.CylinderGeometry(0.3, 0.3, 0.05, 6).rotateZ(O), wx - 0.07, 2.45, z)
      bau.add(m, new THREE.SphereGeometry(0.2, 8, 6).scale(1, 1, 0.9), wx - 0.25, 2.45, z)
      bau.add(m, new THREE.ConeGeometry(0.11, 0.32, 6).rotateZ(O), wx - 0.5, 2.4, z)
      for (const s of [-1, 1]) bau.add(m, new THREE.ConeGeometry(0.05, 0.14, 4), wx - 0.2, 2.65, z + s * 0.11)
    }
    bau.add(M.rot, new THREE.CylinderGeometry(0.34, 0.34, 0.05, 14).rotateZ(O), wx - 0.06, 1.1, 1.7)
    bau.add(M.gold, new THREE.SphereGeometry(0.07, 8, 6), wx - 0.1, 1.1, 1.7)
    // Rüstungsständer
    bau.quader(M.balken, 0.08, 1.3, 0.08, wx - 0.6, 0, -1.6)
    bau.add(M.fell, new THREE.CylinderGeometry(0.2, 0.17, 0.6, 8), wx - 0.6, 1.15, -1.6)
    bau.add(M.eisen, new THREE.BoxGeometry(0.5, 0.08, 0.2), wx - 0.6, 1.45, -1.6)
    bau.sperre(wx - 0.3, 0.4, 0.5, 3.2, 2.5)
    bau.sperreRund(wx - 0.6, -1.6, 0.3, 1.6)

    // ---------- Werkbank in der Südostecke ----------
    tisch(bau, 5.1, 4.3, 2.4, 0.75, 0.9)
    buendel(bau, 4.6, 0.95, 4.3, 9, 0.8, 0.1)
    buendel(bau, 5.3, 0.95, 4.2, 7, 0.75, -0.2)
    for (let i = 0; i < 6; i++) bau.add(M.knochen, new THREE.PlaneGeometry(0.04, 0.14).rotateX(-O).rotateY(r() * 3), 5.8 + r() * 0.3, 0.91, 4.2 + r() * 0.2)
    bau.quader(M.eisen, 0.18, 0.16, 0.12, 6.05, 0.9, 4.4)
    bau.fass(6.35, 2.9)
    for (let i = 0; i < 10; i++) bau.stab(M.balken, V(6.35 + Math.cos(i) * 0.12, 0.85, 2.9 + Math.sin(i) * 0.12), V(6.35 + Math.cos(i) * 0.18, 1.55, 2.9 + Math.sin(i) * 0.18), 0.015)

    // ---------- Truhe und Vorräte in der Südwestecke ----------
    bau.quader(M.bretter, 1.4, 0.7, 0.75, -5, 0, 4.3)
    bau.add(M.bretter, new THREE.CylinderGeometry(0.37, 0.37, 1.4, 12, 1, false, 0, Math.PI).rotateZ(O).rotateX(O), -5, 0.7, 4.3)
    for (const x of [-5.6, -4.4]) bau.quader(M.gold, 0.06, 0.74, 0.8, x, 0, 4.3)
    bau.quader(M.gold, 0.14, 0.18, 0.04, -5, 0.5, 3.92)
    bau.sperre(-5, 4.3, 1.4, 0.8, 1.1)
    bau.fass(-6.3, 3.2)
    bau.fass(-6.35, 2.4)
    bau.kiste(-3.8, 4.4, 0.6, 0.2)

    // ---------- Langer Tisch in der Mitte ----------
    tisch(bau, 0, 0.6, 3.4, 1.3, 0.85)
    bau.quader(M.balken, 3.2, 0.42, 0.36, 0, 0, -0.7)
    bau.sperre(0, -0.7, 3.2, 0.36, 0.5)
    bau.quader(M.pergament, 1.5, 0.008, 1, -0.3, 0.85, 0.6)
    for (const [x1, z1, x2, z2] of [[-0.9, 0.3, -0.2, 0.9], [-0.2, 0.9, 0.3, 0.4], [-0.6, 0.8, -0.5, 0.25]]) bau.stab(M.rot, V(x1, 0.862, z1), V(x2, 0.862, z2), 0.004, 0.015)
    for (const [x, z, h] of [[0.9, 0.5, 0.22], [1.0, 0.7, 0.16], [0.82, 0.75, 0.12]]) kerze(bau, x, 0.85, z, h)
    krug(bau, -1.3, 0.85, 0.3)
    krug(bau, 1.3, 0.85, 0.95)
    bau.add(M.eisen, new THREE.CylinderGeometry(0.2, 0.16, 0.03, 14), 1.15, 0.865, 0.25)
    bau.stab(M.eisen, V(0.35, 0.87, 0.95), V(0.65, 0.87, 1.05), 0.025)
    // Laternen an den Wänden
    laterne(bau, -B / 2 + 0.45, 2.1, 2.4)
    laterne(bau, B / 2 - 0.45, 2.1, -2.8)
    laterne(bau, 2.3, 2.1, -T / 2 + 0.45)
    laterne(bau, -3, 2.1, T / 2 - 0.45)
    bau.quader(M.eisen, 0.05, 0.3, 0.05, -B / 2 + 0.3, 2.3, 2.4)
  })

  // ---------- Vor der Hütte ----------
  draussen(bau, () => {
    // Holzstapel an der Westwand
    for (let i = 0; i < 5; i++) for (let k = 0; k < 4 - (i % 2); k++) bau.add(M.bretter, new THREE.CylinderGeometry(0.11, 0.12, 1.3, 8).rotateZ(O), -B / 2 - 0.95, 0.12 + i * 0.21, -2.6 + k * 0.24 + (i % 2) * 0.12)
    bau.sperre(-B / 2 - 0.95, -2.2, 1.4, 1.1, 1.2)
    // Tafel für die Ausbauten
    for (const s of [-1, 1]) bau.quader(M.balken, 0.12, 2.2, 0.12, -3.4 + s * 0.7, -0.2, 7)
    bau.quader(M.bretter, 1.6, 1, 0.06, -3.4, 0.9, 7)
    for (const [x, y] of [[-3.8, 1.15], [-3.2, 1.25], [-3.0, 1.0]]) bau.quader(M.pergament, 0.4, 0.5, 0.02, x, y, 7.04)
    bau.sperre(-3.4, 7, 1.6, 0.2, 2)
    // Schleifstein vor der Ostwand
    for (const s of [-1, 1]) bau.quader(M.balken, 0.1, 1, 0.1, 5.4 + s * 0.3, -0.2, 8)
    bau.add(M.stein, new THREE.CylinderGeometry(0.38, 0.38, 0.12, 18).rotateZ(O), 5.4, 0.8, 8)
    bau.quader(M.bretter, 0.9, 0.06, 0.4, 5.4, 0.45, 8.5)
    bau.sperre(5.4, 8.2, 0.9, 0.8, 1.2)
  })
  // Lagerfeuer mit Sitzstämmen
  bau.an(0, 15, 0, () => bau.lagerfeuer())
  for (const [x, z, d] of [[-2.2, 0.3, 1.4], [2.1, -0.5, 1.8], [0.3, 2.3, 0.1]]) {
    bau.an(x, 15 + z, d, () => {
      bau.add(M.bretter, new THREE.CylinderGeometry(0.22, 0.24, 1.6, 10).rotateZ(O), 0, 0.22, 0)
      bau.sperre(0, 0, 1.6, 0.45, 0.45)
      bau.merke('sitz', 0, 0, 0, 0.45)
    })
  }

  // ---------- Felsnase mit dem verschütteten Stollen ----------
  const fx = 15
  const fz = -16
  bau.an(fx, fz, -0.5, () => {
    for (let i = 0; i < 14; i++) {
      const w = (i / 14) * Math.PI * 1.4 + 0.9
      const d = 3 + r() * 2
      const s = 1.8 + r() * 1.6
      bau.add(M.fels, new THREE.DodecahedronGeometry(s, 0), Math.cos(w) * d, s * 0.5, -Math.abs(Math.sin(w)) * d - 1)
    }
    bau.add(M.fels, new THREE.DodecahedronGeometry(3.6, 0).scale(1.4, 0.9, 1), 0, 2.4, -3.2)
    bau.sperre(0, -2.6, 9, 5, 5)
  })

  // ---------- Zielscheiben ----------
  const scheiben = ZIELSCHEIBEN.map((s) => {
    const y = hoehe(s.x, s.z)
    for (const q of [-1, 1]) bau.stab(M.balken, V(s.x - 0.1, y - 0.2, s.z + q * 0.45), V(s.x - 0.25, y + s.y + 0.6, s.z + q * 0.3), 0.1)
    const gruppe = new THREE.Group()
    const ringe = [[0.6, 0x9a7f48], [0.45, 0xc9bb98], [0.3, 0x7a1c18], [0.13, 0xd9c27a]]
    ringe.forEach(([rr, farbe], i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.16 + i * 0.012, 26).rotateZ(O), new THREE.MeshStandardMaterial({ color: farbe, roughness: 1 }))
      m.castShadow = true
      gruppe.add(m)
    })
    gruppe.position.set(s.x, y + s.y, s.z)
    szene.add(gruppe)
    return { gruppe, pos: gruppe.position, r: 0.6 }
  })
  bau.an(-24, 13, 0.3, () => {
    bau.fass(0, 0)
    bau.kiste(0.9, 0.3, 0.7, 0.2)
  })

  // ---------- Ausbauten, je Stufe ein- und ausblendbar ----------
  const teile = []
  const feuerstellen = [...bau.feuer]
  /** ab bis: zwischen welchen Stufen das Teil zu sehen ist. */
  const ausbau = (id, ab, bauen, bis = 9) => {
    const sperren = []
    const zaehlt = {
      kasten: (...a) => { const k = kollision.kasten(...a); sperren.push(k); return k },
      kreis: (...a) => { const k = kollision.kreis(...a); sperren.push(k); return k },
    }
    const b = new Bauwerke(zaehlt, hoehe)
    Object.assign(b.M, M)
    bauen(b)
    const gruppe = new THREE.Group()
    b.fertig(gruppe)
    szene.add(gruppe)
    teile.push({ id, ab, bis, gruppe, sperren })
  }

  // Schlafkammer: Felle, dann Vorhang und Truhe
  ausbau('schlafkammer', 1, (b) => b.an(0, 0, 0, () => {
    b.quader(M.fell, 1.6, 0.1, 1.15, 4.5, 0.56, -4.05)
    b.quader(M.fellHell, 0.9, 0.05, 1.2, 4.0, 0.62, -4.05)
    b.quader(M.pergament, 0.35, 0.12, 0.7, 5.5, 0.56, -4.05)
  }))
  ausbau('schlafkammer', 2, (b) => b.an(0, 0, 0, () => {
    b.quader(M.balken, 0.1, H, 0.1, 3.45, 0, -3.3)
    b.quader(M.balken, 2.6, 0.08, 0.08, 4.7, 2.6, -3.3)
    const vorhang = new THREE.PlaneGeometry(1.2, 2.4, 8, 1)
    const p = vorhang.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 14) * 0.05)
    vorhang.computeVertexNormals()
    b.add(M.rot, vorhang, 5.9, 1.38, -3.3)
    b.quader(M.bretter, 0.9, 0.5, 0.55, 3.0, 0, -4.4)
    b.quader(M.gold, 0.95, 0.05, 0.06, 3.0, 0.45, -4.12)
    b.sperre(3.0, -4.4, 0.9, 0.55, 0.6)
  }))

  // Werkstatt: ein Anbau an der Ostwand, dann Schäftungslade und Trockengestell
  ausbau('werkstatt', 1, (b) => draussen(b, () => {
    const x0 = B / 2 + 0.25
    for (const z of [-3.2, 3.2]) b.quader(M.balken, 0.2, 2.6, 0.2, x0 + 3.4, 0, z)
    for (let i = 0; i < 9; i++) {
      const z = -3.5 + i * 0.875
      b.stab(M.bretter, V(x0, 3.1, z), V(x0 + 3.7, 2.55, z), 0.9, 0.06)
    }
    b.quader(M.balken, 0.2, 0.2, 6.8, x0 + 3.4, 2.5, 0)
    tisch(b, x0 + 1.2, 0, 0.8, 2.6, 0.9)
    b.quader(M.eisen, 0.25, 0.25, 0.2, x0 + 1.2, 0.9, -0.9)
    for (let i = 0; i < 4; i++) b.stab(M.balken, V(x0 + 1.1, 0.92, -0.2 + i * 0.25), V(x0 + 1.35, 0.92, 0.1 + i * 0.25), 0.03)
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) b.add(M.bretter, new THREE.CylinderGeometry(0.16, 0.16, 1.4, 8).rotateX(O), x0 + 2.6 + k * 0.32, 0.16 + i * 0.28, 2.2 + (i % 2) * 0.15)
    b.sperre(x0 + 2.9, 2.3, 1.1, 1.5, 0.9)
  }))
  ausbau('werkstatt', 2, (b) => draussen(b, () => {
    const x0 = B / 2 + 0.25
    for (const z of [-2.6, -1.2]) b.quader(M.balken, 0.08, 1.8, 0.08, x0 + 2.6, 0, z)
    for (let i = 0; i < 4; i++) b.quader(M.balken, 0.06, 0.06, 1.5, x0 + 2.6, 0.5 + i * 0.4, -1.9)
    for (let i = 0; i < 14; i++) b.stab(M.bretter, V(x0 + 2.55, 0.52 + (i % 4) * 0.4, -2.5 + i * 0.08), V(x0 + 2.65, 0.52 + (i % 4) * 0.4 + 0.02, -2.5 + i * 0.08), 0.012)
    b.quader(M.balken, 0.7, 0.2, 0.5, x0 + 1.2, 0.9, 0.9)
    b.sperre(x0 + 2.6, -1.9, 0.3, 1.6, 1.8)
  }))

  // Schmiedeecke: Amboss und Esse unter einem Schutzdach, dann ein Blasebalg
  ausbau('schmiede', 1, (b) => draussen(b, () => {
    b.quader(M.balken, 0.5, 0.5, 0.5, 7.2, 0, 9)
    b.quader(M.eisen, 0.75, 0.2, 0.3, 7.2, 0.5, 9)
    b.add(M.eisen, new THREE.ConeGeometry(0.12, 0.3, 4).rotateZ(-O), 7.7, 0.62, 9)
    b.quader(M.stein, 1.2, 0.9, 1.1, 8.3, 0, 7.4)
    b.quader(M.glut, 0.8, 0.04, 0.7, 8.3, 0.9, 7.4)
    b.quader(M.stein, 0.6, 1.8, 0.6, 8.6, 0.9, 7.1)
    for (const [x, z] of [[4.4, 10.3], [9.2, 10.3]]) b.quader(M.balken, 0.18, 2.6, 0.18, x, 0, z)
    for (let i = 0; i < 6; i++) b.stab(M.bretter, V(3.9 + i * 0.95, 3.2, T / 2 + 0.3), V(3.9 + i * 0.95, 2.6, 10.6), 0.94, 0.06)
    b.sperre(7.2, 9, 0.6, 0.6, 1)
    b.sperre(8.3, 7.4, 1.2, 1.1, 2.7)
  }))
  ausbau('schmiede', 2, (b) => draussen(b, () => {
    b.add(M.fell, new THREE.SphereGeometry(0.35, 10, 6).scale(1.3, 0.45, 0.9), 9.2, 0.75, 7.8)
    b.stab(M.balken, V(9.6, 0.75, 7.8), V(10.2, 0.85, 7.8), 0.06)
    b.quader(M.balken, 0.8, 0.55, 0.6, 9.3, 0, 7.8)
    b.sperre(9.4, 7.8, 1.2, 0.7, 1)
  }))

  // Vorratslager: ein Schuppen an der Westwand, dann eine Kellerluke
  ausbau('lager', 1, (b) => draussen(b, () => {
    const x0 = -B / 2 - 0.25
    for (const z of [1, 4.6]) b.quader(M.balken, 0.2, 2.4, 0.2, x0 - 2.6, 0, z)
    for (let i = 0; i < 5; i++) b.stab(M.bretter, V(x0, 2.9, 0.8 + i * 0.95), V(x0 - 2.9, 2.35, 0.8 + i * 0.95), 0.94, 0.06)
    for (let k = 0; k < 3; k++) b.quader(M.bretter, 0.5, 0.05, 3.2, x0 - 0.3, 0.5 + k * 0.6, 2.8)
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) b.quader(k === 1 ? M.plane : M.bretter, 0.4, 0.4, 0.4, x0 - 0.3, 0.55 + k * 0.6, 1.5 + i * 0.8 + (k % 2) * 0.2)
    for (let i = 0; i < 3; i++) b.add(M.plane, new THREE.SphereGeometry(0.3, 8, 6).scale(1, 1.3, 1), x0 - 1.4, 0.38, 1.6 + i * 0.6)
    b.sperre(x0 - 0.5, 2.8, 1, 3.4, 2.2)
    b.sperre(x0 - 1.4, 2.2, 0.7, 1.8, 0.7)
  }))
  ausbau('lager', 2, (b) => draussen(b, () => {
    const x0 = -B / 2 - 0.25
    b.quader(M.balken, 1.3, 0.06, 1.1, x0 - 1.6, 0, 4)
    b.quader(M.bretter, 1.1, 0.07, 0.9, x0 - 1.6, 0.02, 4)
    b.quader(M.eisen, 0.08, 0.1, 0.3, x0 - 1.6, 0.06, 3.7)
  }))

  // Lagerküche: Kessel im Kamin, Würste unter dem Balken, Brot auf dem Tisch
  ausbau('kueche', 1, (b) => b.an(0, 0, 0, () => {
    const kx = -B / 2 + 0.75
    for (let i = 0; i < 3; i++) {
      const w = (i / 3) * 6.28
      b.stab(M.eisen, V(kx + Math.cos(w) * 0.35, 0.1, -1 + Math.sin(w) * 0.35), V(kx, 1.05, -1), 0.025)
    }
    b.add(M.eisen, new THREE.SphereGeometry(0.26, 12, 8, 0, 6.3, 0.5, 2.3), kx, 0.62, -1)
    for (let i = 0; i < 6; i++) b.add(M.rot, new THREE.CapsuleGeometry(0.035, 0.22, 3, 6), -3.2 + i * 0.22, H - 0.5, -2.8)
    b.add(M.stroh, new THREE.SphereGeometry(0.17, 10, 6).scale(1.4, 0.7, 1), 1.1, 0.95, 0.2)
    b.add(M.stroh, new THREE.SphereGeometry(0.14, 10, 6).scale(1.3, 0.7, 1), -1.0, 0.93, 1.0)
    b.quader(M.bretter, 1.2, 0.05, 0.3, -B / 2 + 0.45, 1.55, 2.2)
    for (let i = 0; i < 4; i++) b.add(M.stein, new THREE.CylinderGeometry(0.07, 0.08, 0.2, 8), -B / 2 + 0.45, 1.7, 1.75 + i * 0.3)
  }))

  // Kräutergarten hinter der Hütte, dann ein Frühbeet unter Glas
  ausbau('garten', 1, (b) => {
    draussen(b, () => {
      for (const x of [-3.2, 0, 3.2]) {
        b.quader(M.bretter, 2.4, 0.3, 1.3, x, 0, -8.6)
        b.quader(M.kohle, 2.3, 0.02, 1.2, x, 0.29, -8.6)
        for (let i = 0; i < 6; i++) pflanze(b, x - 0.9 + (i % 3) * 0.9, 0.3, -8.9 + Math.floor(i / 3) * 0.6)
        b.sperre(x, -8.6, 2.4, 1.3, 0.35)
      }
    })
    // Der Zaun rechnet selbst in Weltkoordinaten.
    b.zaun([[-5.4, -6.8], [-5.4, -12.8], [5.4, -12.8], [5.4, -6.8]], 0.3)
  })
  ausbau('garten', 2, (b) => draussen(b, () => {
    b.quader(M.bretter, 2.4, 0.3, 1.3, 0, 0, -11.4)
    for (let i = 0; i < 6; i++) pflanze(b, -0.9 + (i % 3) * 0.9, 0.3, -11.7 + Math.floor(i / 3) * 0.6, 1.3)
    const glas = new THREE.BoxGeometry(2.4, 0.01, 1.4).rotateX(0.25)
    b.add(M.glas, glas, 0, 0.62, -11.4)
    for (const s of [-1, 1]) b.stab(M.balken, V(s * 1.2, 0.3, -12.1), V(s * 1.2, 0.8, -10.7), 0.04)
    b.sperre(0, -11.4, 2.4, 1.3, 0.8)
  }))

  // Fluchtstollen: erst Geröll, dann ein gestützter Eingang mit Lore
  const stollen = (b, fn) => b.an(fx, fz, -0.5, fn)
  ausbau('stollen', 0, (b) => stollen(b, () => {
    for (let i = 0; i < 9; i++) b.add(M.fels, new THREE.DodecahedronGeometry(0.35 + r() * 0.4, 0), (r() - 0.5) * 2.2, 0.3 + r() * 0.8, 0.4 + r() * 0.6)
    b.sperre(0, 0.5, 2.4, 1.2, 1.4)
  }), 0)
  ausbau('stollen', 1, (b) => stollen(b, () => {
    b.quader(M.dunkel, 1.9, 2.3, 0.1, 0, 0, 0.1)
    for (const s of [-1, 1]) b.quader(M.balken, 0.24, 2.5, 0.24, s * 1.05, 0, 0.3)
    b.quader(M.balken, 2.5, 0.26, 0.3, 0, 2.4, 0.3)
    for (const s of [-1, 1]) b.stab(M.eisen, V(s * 0.4, 0.04, 0.3), V(s * 0.4, 0.04, 4.5), 0.05)
    for (let i = 0; i < 6; i++) b.quader(M.balken, 1.1, 0.06, 0.16, 0, 0, 0.6 + i * 0.7)
    b.quader(M.eisen, 0.9, 0.5, 1.2, 0, 0.25, 3.4)
    for (let i = 0; i < 4; i++) b.add(M.fels, new THREE.DodecahedronGeometry(0.16, 0), (i - 1.5) * 0.18, 0.8, 3.4 + (i % 2) * 0.2)
    b.sperre(0, 3.4, 1, 1.3, 1)
    b.sperre(0, -0.1, 2.4, 0.4, 3)
  }))

  // Ausguck nordwestlich der Hütte
  ausbau('ausguck', 1, (b) => b.an(-13, -9, 0.3, () => {
    const h = 8
    for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) b.stab(M.balken, V(x * 1.15, -0.2, z * 1.15), V(x, h + 1.6, z), 0.22)
    b.quader(M.bretter, 3, 0.14, 3, 0, h, 0)
    for (const s of [-1, 1]) {
      b.quader(M.balken, 3, 0.1, 0.1, 0, h + 1, s * 1.45)
      b.quader(M.balken, 0.1, 0.1, 3, s * 1.45, h + 1, 0)
      b.stab(M.balken, V(-1.3, 1, s * 1.3), V(1.3, h - 1, s * 1.3), 0.1)
    }
    b.add(M.dach, new THREE.ConeGeometry(2.6, 1.8, 4).rotateY(Math.PI / 4), 0, h + 2.5, 0)
    for (let i = 0; i < 9; i++) b.quader(M.balken, 0.6, 0.06, 0.08, 0, i * 0.9 + 0.3, 1.55)
    for (const s of [-1, 1]) b.stab(M.balken, V(s * 0.3, 0, 1.6), V(s * 0.3, h, 1.4), 0.07)
    b.add(M.rot, new THREE.PlaneGeometry(0.8, 0.5), 0.4, h + 3.6, 0)
    b.stab(M.balken, V(0, h + 3.3, 0), V(0, h + 4.1, 0), 0.05)
    for (const [x, z] of [[-1.38, -1.38], [1.38, -1.38], [-1.38, 1.38], [1.38, 1.38]]) b.sperreRund(x, z, 0.3, h)
  }))

  bau.fertig(szene)
  const feuer = new Feuer(szene, [...feuerstellen, ...bau.feuer.filter((f) => !feuerstellen.includes(f))])
  for (const f of bau.feuer) if (f.licht && f.r > 0.45) kollision.kreis(f.x, f.z, f.r * 0.8, f.y - 0.2, f.y + 0.8)

  // Warmes Licht der Laternen in der Hütte
  const boden0 = y0
  for (const [x, z] of [[-3.5, 1.5], [3.5, -1.5]]) {
    const l = new THREE.PointLight(0xffa860, 7, 11, 1.4)
    l.position.set(x, boden0 + 2.6, z)
    szene.add(l)
  }

  // ---------- Wald ----------
  const imOrt = (x, z, rand) => ORTE.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + rand)
  const punktNahe = (x, z, d) => PUNKTE.some((p) => Math.hypot(x - p.x, z - p.z) < d)
  const streuung = new Streuung(szene)
  const tannen = [[], [], []]
  const eichen = [[], []]
  let versuche = 0
  let anzahl = 0
  while (anzahl < 1100 && versuche++ < 9000) {
    const w = r() * Math.PI * 2
    const d = Math.sqrt(r()) * (RADIUS + 30)
    const x = Math.cos(w) * d
    const z = Math.sin(w) * d
    const aussen = d > RADIUS
    if (!aussen && (boden.wegAbstand(x, z) < 3.5 || imOrt(x, z, 2) || punktNahe(x, z, 3) || kollision.trifft(x, hoehe(x, z) + 1, z, 1.1))) continue
    const h = 12 + r() * 10
    const eiche_ = r() < 0.22 && !aussen
    if (eiche_) eichen[anzahl % 2].push([x, hoehe(x, z) - 0.1, z, 0.8 + r() * 0.5, r() * 6.3])
    else tannen[anzahl % 3].push([x, hoehe(x, z) - 0.15, z, h, r() * 6.3])
    if (!aussen) kollision.kreis(x, z, eiche_ ? 0.45 : 0.02 * h + 0.05, hoehe(x, z) - 1, hoehe(x, z) + h * 0.8)
    anzahl++
  }
  const baumMat = nahDurchsichtig(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide }), 5)
  tannen.forEach((liste, i) => streuung.add(nadelbaum(i + 7), baumMat, liste, { kachel: 50, sicht: 170, schatten: true }))
  eichen.forEach((liste, i) => streuung.add(eiche(i + 31), baumMat, liste, { kachel: 50, sicht: 160, schatten: true }))

  // Farn am Rand der Lichtung: Verstecke zum Üben
  const farn = bueschel(5, { anzahl: 26, hoehe: 1.25, breite: 0.075, streuung: 0.4, neigung: 0.75, unten: 0x1f2a16, oben: 0x66743a })
  const verstecke = []
  const farne = []
  const pflanzeFarn = (x, z, weite) => {
    verstecke.push({ x, z, r: weite })
    const n = Math.round(weite * weite * 2.4)
    for (let i = 0; i < n; i++) {
      const w = i * 2.4
      const d = Math.sqrt((i + 0.5) / n) * weite
      const px = x + Math.cos(w) * d
      const pz = z + Math.sin(w) * d
      if (!kollision.trifft(px, hoehe(px, pz) + 0.5, pz, 0.2)) farne.push([px, hoehe(px, pz) - 0.05, pz, 0.75 + r() * 0.5, r() * 6.3])
    }
  }
  for (let i = 0; i < 40; i++) {
    const w = r() * Math.PI * 2
    const d = 28 + r() * 45
    const [x, z] = [Math.cos(w) * d, Math.sin(w) * d + 4]
    if (Math.hypot(x, z) < RADIUS - 6 && boden.wegAbstand(x, z) > 3.5 && !punktNahe(x, z, 4) && !imOrt(x, z, 1)) pflanzeFarn(x, z, 1.6 + r() * 1.4)
  }
  const pflanzenMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })
  streuung.add(farn, pflanzenMat, farne, { kachel: 40, sicht: 75, schatten: true })

  // Gras, nicht in der Hütte
  const gras = bueschel(6, { anzahl: 11, hoehe: 0.45, breite: 0.016, streuung: 0.3, neigung: 0.5, unten: 0x2c3018, oben: 0x8f8a4a })
  const halme = []
  for (let i = 0; i < 45000; i++) {
    const x = (r() - 0.5) * 2 * RADIUS
    const z = (r() - 0.5) * 2 * RADIUS
    if (Math.hypot(x, z) > RADIUS) continue
    if (boden.wegAbstand(x, z) < 1.4 + r() * 1.4) continue
    if (Math.abs(x) < B / 2 + 0.6 && Math.abs(z) < T / 2 + 0.6) continue
    if (kollision.trifft(x, hoehe(x, z) + 0.3, z, 0.1)) continue
    halme.push([x, hoehe(x, z) - 0.02, z, 0.6 + r() * 0.9, r() * 6.3])
  }
  streuung.add(gras, pflanzenMat, halme, { kachel: 18, sicht: 42 })

  // Felsen
  const steine = []
  for (let i = 0; i < 220; i++) {
    const x = (r() - 0.5) * 2 * (RADIUS + 10)
    const z = (r() - 0.5) * 2 * (RADIUS + 10)
    if (boden.wegAbstand(x, z) < 2.4 || imOrt(x, z, -2) || punktNahe(x, z, 3)) continue
    const s = 0.15 + r() ** 4 * 2
    steine.push([x, hoehe(x, z) - s * 0.2, z, s, r() * 6.3])
    if (s > 0.45) kollision.kreis(x, z, s * 0.85, hoehe(x, z) - 1, hoehe(x, z) + s * 0.6)
  }
  streuung.add(new THREE.DodecahedronGeometry(1, 1).scale(1, 0.72, 0.9), new THREE.MeshStandardMaterial({ color: 0x77736a, roughness: 1, flatShading: true }), steine, { kachel: 50, sicht: 110, schatten: true })

  // Die Quelle: ein kleiner Teich zwischen Steinen
  const qy = hoehe(34, -30)
  const teich = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24).rotateX(-O), new THREE.MeshStandardMaterial({ color: 0x2a3a3c, roughness: 0.08, metalness: 0.3 }))
  teich.position.set(34, qy + 0.05, -30)
  szene.add(teich)
  kollision.kreis(34, -30, 1.9, qy - 1, qy + 0.6)

  return {
    szene,
    hoehe,
    kollision,
    verstecke,
    scheiben,
    feuer,
    radius: RADIUS,
    /** Unter dem Dach der Hütte: Höhe der Decke. */
    decke: (x, z, y) => (Math.abs(x) < B / 2 && Math.abs(z) < T / 2 && y < boden0 + H + 1 ? boden0 + H + 0.1 : Infinity),
    /** stufe(id): erreichte Stufe eines Ausbaus. */
    zeigeAusbau(stufe) {
      for (const t of teile) {
        const n = stufe(t.id)
        const an = n >= t.ab && n <= t.bis
        t.gruppe.visible = an
        for (const k of t.sperren) k.aus = !an
      }
    },
    update(t, pos, bildhoehe) {
      streuung.update(pos)
      feuer.update(t, pos, bildhoehe)
      kuppel.position.set(pos.x, 0, pos.z)
      kuppel.rotation.y = t * 0.002
      const s = 68 / 2048
      const x = Math.round(pos.x / s / 16) * s * 16
      const z = Math.round(pos.z / s / 16) * s * 16
      sonne.target.position.set(x, pos.y, z)
      sonne.position.set(x - 38, pos.y + 44, z - 30)
    },
    ende() {
      umgebung.dispose()
    },
  }
}
