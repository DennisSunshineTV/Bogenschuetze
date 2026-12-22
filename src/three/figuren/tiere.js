import * as THREE from 'three'
import { V, glied, kugel, verschmelze } from './mensch.js'

const matt = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1 })
const M = {
  hirsch: matt(0x6d4325),
  bauch: matt(0x8c6a48),
  horn: matt(0x4a3c2c),
  wolf: matt(0x4a4744),
  wolfHell: matt(0x77716a),
  eber: matt(0x33281f),
  eberHell: matt(0x57463a),
  hauer: matt(0xcbbf9f),
  baer: matt(0x3a281b),
  baerHell: matt(0x6a4d35),
  schaf: matt(0xd9d0bd),
  schafKopf: matt(0x2d2722),
  schwarz: matt(0x0c0b0a),
  auge: new THREE.MeshBasicMaterial({ color: 0xd8a83a }),
  echse: matt(0x343c2a),
  echseBauch: matt(0x6b6846),
  moorbestie: matt(0x22281e),
  gluehen: new THREE.MeshBasicMaterial({ color: 0xc8e05a }),
}

// h: Rückenhöhe. beine: vorn, hinten. spur: halber Abstand der Beine. dick: oben, unten.
const MASSE = {
  hirsch: { h: 1.02, beine: [-0.38, 0.45], spur: 0.13, dick: [0.1, 0.035], kopf: [-0.5, 0.12], schritt: 0.09, senken: 1.75 },
  wolf: { h: 0.62, beine: [-0.3, 0.32], spur: 0.1, dick: [0.07, 0.035], kopf: [-0.42, 0.08], schritt: 0.13, senken: 0.6 },
  eber: { h: 0.58, beine: [-0.32, 0.36], spur: 0.12, dick: [0.09, 0.045], kopf: [-0.48, 0.02], schritt: 0.11, senken: 0.45 },
  schaf: { h: 0.66, beine: [-0.28, 0.3], spur: 0.11, dick: [0.05, 0.03], kopf: [-0.42, 0.06], schritt: 0.1, senken: 0.8, fell: 'schafKopf' },
  baer: { h: 0.92, beine: [-0.5, 0.5], spur: 0.24, dick: [0.19, 0.13], kopf: [-0.78, 0.1], schritt: 0.08, senken: 0.7 },
  echse: { h: 0.36, beine: [-0.42, 0.38], spur: 0.27, dick: [0.075, 0.055], kopf: [-0.78, 0.02], schritt: 0.17, senken: -0.25 },
}
MASSE.moorbestie = MASSE.echse

/** Vierbeiner mit beweglichen Beinen und Kopf. Blickt entlang -x. art: "hirsch" | "wolf" | "eber" | "baer" */
export function tier(art) {
  const figur = new THREE.Group()
  const koerper = new THREE.Group()
  figur.add(koerper)
  const rumpf = new THREE.Group()
  const kopf = new THREE.Group()
  koerper.add(rumpf, kopf)
  const mass = MASSE[art]
  const fell = M[art]
  const { h } = mass

  if (art === 'echse' || art === 'moorbestie') {
    // Flacher, langer Leib, Zackenkamm, schwerer Schwanz, breites Maul mit glühenden Augen
    for (let i = 0; i < 5; i++) kugel(rumpf, fell, V(-0.5 + i * 0.25, h + 0.02, 0), 0.24 - Math.abs(i - 1.5) * 0.025, 1.3, 0.62, 1.05)
    kugel(rumpf, M.echseBauch, V(0, h - 0.1, 0), 0.22, 3.2, 0.4, 0.95)
    for (let i = 0; i < 9; i++) glied(rumpf, M.schwarz, V(-0.55 + i * 0.17, h + 0.12, 0), V(-0.53 + i * 0.17, h + 0.25 - Math.abs(i - 4) * 0.015, 0), 0.035, 0.004, false, 4)
    let p = V(0.55, h, 0)
    for (let i = 0; i < 6; i++) {
      const q = V(p.x + 0.3, Math.max(0.05, p.y - 0.06), Math.sin(i * 0.9) * 0.06)
      glied(rumpf, fell, p, q, 0.15 * (1 - i / 6) + 0.02, 0.15 * (1 - (i + 1) / 6) + 0.015)
      p = q
    }
    kopf.position.set(-0.72, h + 0.02, 0)
    glied(kopf, fell, V(0.12, 0, 0), V(-0.18, 0.02, 0), 0.16, 0.14)
    kugel(kopf, fell, V(-0.2, 0.03, 0), 0.14, 1.6, 0.55, 1.05)
    glied(kopf, fell, V(-0.3, 0.02, 0), V(-0.56, -0.01, 0), 0.1, 0.06).scale.set(1, 0.6, 1.35)
    glied(kopf, M.echseBauch, V(-0.25, -0.06, 0), V(-0.52, -0.06, 0), 0.08, 0.05).scale.set(1, 0.45, 1.3)
    for (const s of [-1, 1]) kugel(kopf, M.gluehen, V(-0.22, 0.1, s * 0.09), 0.026)
  } else if (art === 'schaf') {
    for (let i = 0; i < 9; i++) kugel(rumpf, fell, V(-0.3 + (i % 3) * 0.27, h + 0.05 + Math.floor(i / 3) * 0.05, ((i % 2) - 0.5) * 0.14), 0.22, 1.1, 0.95, 1)
    kopf.position.set(-0.42, h + 0.06, 0)
    kugel(kopf, fell, V(0.02, 0.1, 0), 0.13)
    glied(kopf, M.schafKopf, V(-0.04, 0.1, 0), V(-0.24, 0.02, 0), 0.08, 0.055)
    for (const s of [-1, 1]) glied(kopf, M.schafKopf, V(-0.05, 0.1, s * 0.07), V(-0.02, 0.07, s * 0.17), 0.03, 0.012)
  } else if (art === 'eber') {
    kugel(rumpf, fell, V(-0.24, h + 0.06, 0), 0.31, 1.15, 1.08, 0.82)
    kugel(rumpf, fell, V(0.24, h, 0), 0.27, 1.5, 0.98, 0.84)
    for (let i = 0; i < 9; i++) glied(rumpf, M.schwarz, V(-0.5 + i * 0.1, h + 0.24 - i * 0.008, 0), V(-0.46 + i * 0.1, h + 0.43 - i * 0.016, 0), 0.04, 0.004, false, 5)
    glied(rumpf, fell, V(0.6, h + 0.05, 0), V(0.7, h - 0.2, 0), 0.02, 0.012)
    kopf.position.set(-0.48, h + 0.02, 0)
    kugel(kopf, fell, V(-0.04, 0.02, 0), 0.21, 1.1, 1, 0.85)
    glied(kopf, M.eberHell, V(-0.12, 0, 0), V(-0.46, -0.1, 0), 0.14, 0.07)
    kugel(kopf, M.schwarz, V(-0.47, -0.1, 0), 0.068, 0.4, 1, 1)
    for (const s of [-1, 1]) {
      glied(kopf, fell, V(0, 0.15, s * 0.1), V(0.02, 0.31, s * 0.14), 0.06, 0.008)
      kugel(kopf, M.schwarz, V(-0.2, 0.08, s * 0.1), 0.016)
      glied(kopf, M.hauer, V(-0.36, -0.12, s * 0.06), V(-0.41, 0.03, s * 0.11), 0.018, 0.004, false, 6)
    }
  } else if (art === 'baer') {
    kugel(rumpf, fell, V(-0.36, h + 0.14, 0), 0.46, 1.1, 1.02, 0.9)
    kugel(rumpf, fell, V(0.3, h + 0.06, 0), 0.47, 1.35, 1, 0.94)
    kugel(rumpf, fell, V(0.92, h + 0.1, 0), 0.08)
    kopf.position.set(-0.78, h + 0.1, 0)
    glied(kopf, fell, V(0.22, 0.05, 0), V(-0.1, 0.16, 0), 0.34, 0.24)
    kugel(kopf, fell, V(-0.2, 0.18, 0), 0.24, 1.05, 0.95, 0.95)
    glied(kopf, M.baerHell, V(-0.32, 0.12, 0), V(-0.55, 0.07, 0), 0.13, 0.085)
    kugel(kopf, M.schwarz, V(-0.57, 0.1, 0), 0.045)
    for (const s of [-1, 1]) {
      kugel(kopf, fell, V(-0.12, 0.38, s * 0.16), 0.075, 0.5, 1, 1)
      kugel(kopf, M.schwarz, V(-0.39, 0.24, s * 0.1), 0.02)
    }
  } else if (art === 'wolf') {
    kugel(rumpf, fell, V(-0.25, h, 0), 0.2, 1.25, 1.1, 0.82)
    kugel(rumpf, fell, V(0.18, h - 0.01, 0), 0.17, 1.6, 0.95, 0.8)
    kugel(rumpf, M.wolfHell, V(-0.3, h - 0.1, 0), 0.14, 1.2, 0.9, 0.8)
    glied(rumpf, fell, V(0.4, h + 0.04, 0), V(0.75, h - 0.2, 0), 0.055, 0.03)
    kopf.position.set(-0.42, h + 0.08, 0)
    glied(kopf, fell, V(0.08, -0.06, 0), V(-0.12, 0.1, 0), 0.14, 0.1)
    kugel(kopf, fell, V(-0.16, 0.13, 0), 0.105, 1.1, 0.95, 0.95)
    glied(kopf, M.wolfHell, V(-0.2, 0.11, 0), V(-0.38, 0.07, 0), 0.06, 0.035)
    kugel(kopf, M.schwarz, V(-0.39, 0.08, 0), 0.02)
    for (const s of [-1, 1]) {
      glied(kopf, fell, V(-0.12, 0.19, s * 0.055), V(-0.1, 0.31, s * 0.07), 0.035, 0.004)
      kugel(kopf, M.auge, V(-0.245, 0.155, s * 0.05), 0.012)
    }
  } else {
    kugel(rumpf, fell, V(-0.3, h + 0.03, 0), 0.27, 1.15, 1, 0.82)
    kugel(rumpf, fell, V(0.25, h + 0.02, 0), 0.26, 1.5, 0.95, 0.85)
    kugel(rumpf, M.bauch, V(0, h - 0.09, 0), 0.2, 2, 0.8, 0.8)
    kugel(rumpf, M.bauch, V(0.62, h + 0.08, 0), 0.06, 1, 1.5, 0.8)
    kopf.position.set(-0.5, h + 0.12, 0)
    glied(kopf, fell, V(0.06, -0.06, 0), V(-0.26, 0.52, 0), 0.17, 0.085)
    glied(kopf, fell, V(-0.22, 0.56, 0), V(-0.54, 0.45, 0), 0.095, 0.05)
    kugel(kopf, M.schwarz, V(-0.55, 0.45, 0), 0.035)
    for (const s of [-1, 1]) {
      kugel(kopf, M.schwarz, V(-0.33, 0.57, s * 0.068), 0.016)
      glied(kopf, fell, V(-0.2, 0.62, s * 0.06), V(-0.15, 0.68, s * 0.2), 0.035, 0.01)
      const stange = [V(-0.24, 0.63, s * 0.04), V(-0.1, 0.95, s * 0.26), V(-0.22, 1.28, s * 0.34)]
      glied(kopf, M.horn, stange[0], stange[1], 0.022, 0.017, false, 7)
      glied(kopf, M.horn, stange[1], stange[2], 0.017, 0.006, false, 7)
      glied(kopf, M.horn, V(-0.16, 0.8, s * 0.17), V(-0.4, 0.98, s * 0.22), 0.015, 0.005, false, 7)
      glied(kopf, M.horn, stange[1], V(0.04, 1.2, s * 0.3), 0.015, 0.005, false, 7)
    }
  }
  const beine = []
  for (const x of mass.beine) {
    for (const s of [-1, 1]) {
      const bein = new THREE.Group()
      bein.position.set(x, h - 0.03, s * mass.spur)
      const l = h - 0.03
      const knick = x > 0 ? 0.06 : -0.01
      const beinFell = M[mass.fell] ?? fell
      glied(bein, beinFell, V(0, 0.04, 0), V(knick, -l * 0.5, 0), mass.dick[0], mass.dick[1])
      glied(bein, beinFell, V(knick, -l * 0.5, 0), V(0, -l + 0.03, 0), mass.dick[1], mass.dick[1] * 0.75)
      kugel(bein, M.schwarz, V(-0.015, -l + 0.03, 0), Math.max(0.04, mass.dick[1] * 1.05), 1.2, 0.6, 0.9)
      verschmelze(bein)
      koerper.add(bein)
      beine.push(bein)
    }
  }
  verschmelze(rumpf)
  verschmelze(kopf)
  if (art === 'moorbestie') figur.scale.setScalar(1.75)

  return {
    figur,
    koerper,
    bewege({ phase, tempo, grasen = 0, biss = 0 }) {
      const weit = Math.min(0.75, tempo * mass.schritt)
      const galopp = tempo > 4
      beine.forEach((b, i) => {
        const versatz = galopp ? (i < 2 ? 0 : Math.PI * 0.8) + (i % 2) * 0.4 : [0, Math.PI, Math.PI, 0][i]
        b.rotation.z = Math.sin(phase + versatz) * weit
      })
      rumpf.position.y = galopp ? Math.abs(Math.sin(phase)) * 0.09 : 0
      kopf.position.y = h + mass.kopf[1] + rumpf.position.y
      kopf.rotation.z = grasen * mass.senken - biss * 0.5
    },
  }
}
