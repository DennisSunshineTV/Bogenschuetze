import * as THREE from 'three'
import { V, mesh, verschmelze } from '../three/figuren/mensch.js'
import { scheinTextur } from '../three/helfer.js'

const { damp } = THREE.MathUtils
const mat = (color, roughness = 0.9, metalness = 0, mehr) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...mehr })
let vorrat
/** Werkstoffe erst beim ersten Gebrauch anlegen und danach teilen. */
const M = () => (vorrat ??= {
  sack: mat(0x9a8258, 1), schnur: mat(0x4a3820), holz: mat(0x5f4429), dunkel: mat(0x33271c), eisen: mat(0x50565c, 0.5, 0.8), gold: mat(0xd8a43c, 0.35, 0.7, { emissive: 0x6a4208, emissiveIntensity: 0.5 }),
  stein: mat(0x7d7a72, 1, 0, { flatShading: true }), papier: mat(0xdccfa8, 0.95), rot: mat(0x7a1c18), blau: mat(0x2c4f86, 0.95, 0, { side: THREE.DoubleSide }), leder: mat(0x6b4529), blut: mat(0x4a0906, 0.5),
  schwarz: mat(0x0e0d10, 0.7), gruen: mat(0x2f7a45, 0.6), erz: mat(0x4a4f5c, 0.7, 0.3, { flatShading: true }), kristall: mat(0x9fc4ff, 0.2, 0.2, { emissive: 0x3f78d8, emissiveIntensity: 1.1, flatShading: true }), ton: mat(0x8a4a2c, 0.8), moos: mat(0x56663a, 1), rune: new THREE.MeshBasicMaterial({ color: 0x7fd0ff }), runeAus: mat(0x3a4048),
})

/** Bemalte Steinplatte. Liefert eine Funktion, die Teile auf die Malfläche setzt. */
function wand(t, m) {
  t(new THREE.BoxGeometry(1.7, 2.1, 0.2), m.stein, 0, 1.05, 0)
  t(new THREE.BoxGeometry(1.45, 1.4, 0.03), m.papier, 0, 1.2, 0.11)
  return (geo, mat, x, y, z = 0.13) => t(geo, mat, x, y, z)
}
/** Gemalte Figur, die auf der Grundlinie des Bildes steht. */
function mensch(g, x, h, farbe, z) {
  g(new THREE.CylinderGeometry(h * 0.09, h * 0.22, h, 8).scale(1, 1, 0.1), farbe, x, 0.6 + h / 2, z)
  g(new THREE.CylinderGeometry(h * 0.15, h * 0.15, 0.02, 12).rotateX(Math.PI / 2), farbe, x, 0.6 + h * 1.14, z)
}
function krone(g, m, x, y, z) {
  for (const s of [-1, 0, 1]) g(new THREE.ConeGeometry(0.03, 0.1, 4), m.gold, x + s * 0.05, y + 0.05, z)
}

const BAU = {
  sack(t, m) {
    for (const [x, z, s] of [[0, 0, 1], [0.36, 0.1, 0.8]]) {
      t(new THREE.SphereGeometry(0.27 * s, 12, 9).scale(1, 0.95, 0.85), m.sack, x, 0.23 * s, z)
      t(new THREE.CylinderGeometry(0.09 * s, 0.05 * s, 0.14 * s, 8), m.sack, x, 0.5 * s, z)
      t(new THREE.TorusGeometry(0.06 * s, 0.014, 5, 10).rotateX(Math.PI / 2), m.schnur, x, 0.45 * s, z)
    }
  },
  ballen(t, m) {
    t(new THREE.CylinderGeometry(0.2, 0.2, 0.95, 14).rotateZ(Math.PI / 2), m.blau, 0, 0.2, 0)
    t(new THREE.CylinderGeometry(0.17, 0.17, 0.9, 14).rotateZ(Math.PI / 2), m.rot, 0.05, 0.18, 0.36)
    for (const x of [-0.25, 0.25]) t(new THREE.TorusGeometry(0.205, 0.015, 5, 16).rotateY(Math.PI / 2), m.schnur, x, 0.2, 0)
  },
  kiste(t, m) {
    t(new THREE.BoxGeometry(0.7, 0.45, 0.5), m.holz, 0, 0.23, 0)
    for (const x of [-0.24, 0.24]) t(new THREE.BoxGeometry(0.07, 0.47, 0.53), m.dunkel, x, 0.235, 0)
  },
  erz(t, m) {
    for (let i = 0; i < 5; i++) t(new THREE.DodecahedronGeometry(0.17 + (i % 3) * 0.05), m.erz, Math.cos(i * 1.4) * 0.24, 0.13, Math.sin(i * 1.4) * 0.24, i)
    for (let i = 0; i < 5; i++) t(new THREE.OctahedronGeometry(0.08).scale(0.7, 1.7, 0.7), m.kristall, Math.cos(i * 1.9) * 0.17, 0.3, Math.sin(i * 1.9) * 0.17, i)
  },
  zahnrad(t, m) {
    t(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 20), m.holz, 0, 0.08, 0)
    t(new THREE.CylinderGeometry(0.08, 0.08, 0.13, 10), m.eisen, 0, 0.09, 0)
    for (let i = 0; i < 12; i++) t(new THREE.BoxGeometry(0.12, 0.08, 0.07), m.dunkel, Math.cos(i * 0.524) * 0.36, 0.08, Math.sin(i * 0.524) * 0.36, -i * 0.524)
  },
  welle(t, m) {
    t(new THREE.CylinderGeometry(0.09, 0.09, 1.5, 10).rotateZ(Math.PI / 2), m.holz, 0, 0.1, 0)
    for (const x of [-0.7, 0.7]) t(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 10).rotateZ(Math.PI / 2), m.eisen, x, 0.1, 0)
  },
  werkzeug(t, m) {
    t(new THREE.CylinderGeometry(0.025, 0.03, 0.9, 7).rotateZ(Math.PI / 2), m.holz, 0, 0.05, 0, 0.4)
    t(new THREE.BoxGeometry(0.09, 0.05, 0.26), m.eisen, -0.38, 0.06, 0.16, 0.4)
  },
  leder(t, m) {
    for (let i = 0; i < 4; i++) t(new THREE.BoxGeometry(0.75 - i * 0.04, 0.05, 0.5), m.leder, 0, 0.03 + i * 0.055, 0, i * 0.12)
  },
  amulett(t, m) {
    t(new THREE.TorusGeometry(0.1, 0.009, 6, 20).rotateX(Math.PI / 2), m.gold, 0, 0.03, 0)
    t(new THREE.OctahedronGeometry(0.06).scale(1, 0.5, 1.2), m.kristall, 0, 0.05, 0.13)
  },
  krone(t, m) {
    t(new THREE.CylinderGeometry(0.13, 0.12, 0.07, 18, 1, true), m.gold, 0, 0.06, 0).material.side = THREE.DoubleSide
    for (let i = 0; i < 7; i++) t(new THREE.OctahedronGeometry(0.03).scale(1, 2, 1), i % 2 ? m.kristall : m.gold, Math.cos(i * 0.9) * 0.13, 0.13, Math.sin(i * 0.9) * 0.13)
  },
  tafel(t, m) {
    t(new THREE.BoxGeometry(0.75, 1.35, 0.24), m.stein, 0, 0.62, 0)
    t(new THREE.CylinderGeometry(0.375, 0.375, 0.24, 18, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), m.stein, 0, 1.29, 0)
    for (let i = 0; i < 5; i++) t(new THREE.BoxGeometry(0.46 - (i % 2) * 0.1, 0.035, 0.02), m.runeAus, 0, 1.2 - i * 0.14, 0.125)
  },
  brett(t, m) {
    for (const x of [-0.5, 0.5]) t(new THREE.BoxGeometry(0.09, 1.9, 0.09), m.dunkel, x, 0.95, 0)
    t(new THREE.BoxGeometry(1.15, 0.8, 0.05), m.holz, 0, 1.35, 0.02)
    for (const [x, y, w] of [[-0.3, 1.4, 0.06], [0.05, 1.32, -0.05], [0.34, 1.42, 0.1]]) t(new THREE.BoxGeometry(0.24, 0.32, 0.01), m.papier, x, y, 0.055).rotation.z = w
  },
  flasche(t, m) {
    t(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 12).rotateZ(1.3), m.ton, 0, 0.09, 0)
    t(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 8).rotateZ(1.3), m.papier, -0.16, 0.13, 0)
  },
  buch(t, m) {
    t(new THREE.BoxGeometry(0.26, 0.06, 0.34), m.rot, 0, 0.04, 0, 0.3)
    t(new THREE.BoxGeometry(0.24, 0.045, 0.32), m.papier, 0.012, 0.04, 0, 0.3)
  },
  spur(t, m) {
    // Fußspuren mit etwas Blut
    for (let i = 0; i < 4; i++) t(new THREE.CircleGeometry(0.1, 10).scale(0.55, 1.25, 1).rotateX(-Math.PI / 2), m.dunkel, (i % 2 ? 0.13 : -0.13), 0.025, 0.6 - i * 0.4)
    t(new THREE.CircleGeometry(0.09, 9).rotateX(-Math.PI / 2), m.blut, 0.24, 0.027, 0.1)
  },
  feder(t, m) {
    for (let i = 0; i < 3; i++) t(new THREE.SphereGeometry(0.04, 8, 6).scale(1, 0.12, 4), i ? m.dunkel : m.papier, i * 0.08, 0.03, i * 0.04, 0.5 + i)
  },
  // Verkohlte Balken über Steinen; nach dem Wegräumen verschwindet alles
  schutt(t, m) {
    for (let i = 0; i < 9; i++) t(new THREE.DodecahedronGeometry(0.2 + (i % 4) * 0.08), m.stein, Math.cos(i * 2.4) * (0.2 + i * 0.07), 0.16 + (i < 4 ? 0.28 : 0), Math.sin(i * 2.4) * (0.2 + i * 0.07), i)
    const balken = [
      [2.8, 0.35, 0.55, 0, 0.3], [2.6, -0.4, 0.45, 0.4, 1.9], [2.4, 0.2, 0.8, -0.3, 0.9],
      [3, -0.25, 0.35, 0.6, 2.6], [2.2, 0.45, 0.6, -0.5, 1.4], [2.5, -0.15, 1.05, 0.1, 0.1],
    ]
    for (const [lang, neig, y, z, dreh] of balken) t(new THREE.BoxGeometry(lang, 0.2, 0.22).rotateZ(neig), m.dunkel, 0, y, z, dreh)
  },
  siegel(t, m) {
    t(new THREE.CylinderGeometry(0.34, 0.42, 0.5, 6), m.stein, 0, 0.25, 0)
    t(new THREE.TorusGeometry(0.2, 0.02, 6, 20).rotateX(Math.PI / 2), m.rune, 0, 0.52, 0)
    t(new THREE.OctahedronGeometry(0.08).scale(1, 0.4, 1), m.rune, 0, 0.54, 0)
  },
  banner(t, m) {
    t(new THREE.CylinderGeometry(0.035, 0.04, 2.6, 8), m.holz, 0, 1.3, 0)
    t(new THREE.PlaneGeometry(0.8, 1.4, 4, 6), m.blau, 0.42, 1.8, 0)
    t(new THREE.OctahedronGeometry(0.16).scale(0.8, 1.4, 0.2), m.gold, 0.42, 1.9, 0.02)
  },
  rabe(t, m) {
    // Baumstumpf mit eingeritztem Raben
    t(new THREE.CylinderGeometry(0.3, 0.42, 1.7, 9), m.dunkel, 0, 0.85, 0)
    t(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 9), m.holz, 0, 1.71, 0)
    t(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 18).rotateX(Math.PI / 2), m.papier, 0, 1.25, 0.31)
    t(new THREE.SphereGeometry(0.07, 8, 6).scale(0.8, 1.6, 0.4), m.schwarz, 0, 1.23, 0.345)
    t(new THREE.SphereGeometry(0.04, 8, 6), m.schwarz, 0.03, 1.36, 0.345)
    t(new THREE.ConeGeometry(0.02, 0.07, 5).rotateZ(-Math.PI / 2), m.schwarz, 0.09, 1.36, 0.345)
    for (const s of [-1, 1]) t(new THREE.ConeGeometry(0.05, 0.2, 4).rotateZ(s * 2.2), m.schwarz, s * 0.09, 1.24, 0.34)
  },
  // Avar mit Bogen vor den sieben Wächtern an der Grenze
  wandbild1(t, m) {
    const g = wand(t, m)
    mensch(g, -0.42, 0.42, m.blau)
    g(new THREE.TorusGeometry(0.2, 0.014, 5, 16, Math.PI).rotateZ(-Math.PI / 2), m.holz, -0.24, 0.98)
    for (let i = 0; i < 7; i++) mensch(g, -0.06 + i * 0.11, 0.2, m.dunkel)
    g(new THREE.BoxGeometry(0.86, 0.07, 0.02), m.stein, 0.27, 1.12)
    g(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 20).rotateX(Math.PI / 2), m.gold, 0.4, 1.62)
  },
  // Ilva verteilt Brot, die Krone liegt auf dem Tisch
  wandbild2(t, m) {
    const g = wand(t, m)
    mensch(g, -0.4, 0.46, m.rot)
    g(new THREE.BoxGeometry(0.5, 0.05, 0.02), m.holz, 0.06, 0.9)
    krone(g, m, 0.06, 0.95)
    for (let i = 0; i < 3; i++) {
      mensch(g, 0.3 + i * 0.16, 0.24, i % 2 ? m.blau : m.leder)
      g(new THREE.SphereGeometry(0.05, 10, 6).scale(1.5, 0.8, 0.3), m.gold, 0.3 + i * 0.16, 1.3)
    }
  },
  // Osric mit zwei Söhnen, das Gesicht des älteren ist ausgekratzt
  wandbild3(t, m) {
    const g = wand(t, m)
    mensch(g, 0, 0.56, m.rot)
    krone(g, m, 0, 1.42)
    mensch(g, -0.42, 0.42, m.blau)
    mensch(g, -0.24, 0.18, m.gold)
    mensch(g, 0.42, 0.42, m.leder)
    for (const w of [-0.8, 0.1, 0.8]) g(new THREE.BoxGeometry(0.26, 0.024, 0.02).rotateZ(w), m.schwarz, -0.42, 1.19, 0.15)
  },
  // Aldric auf dem Thron, hinter ihm der grüne Ring, am Rand sieben Wächter im Schnee
  wandbild4(t, m) {
    const g = wand(t, m)
    g(new THREE.BoxGeometry(0.34, 0.9, 0.02), m.holz, -0.3, 1.05)
    mensch(g, -0.3, 0.42, m.rot, 0.145)
    krone(g, m, -0.3, 1.27, 0.15)
    mensch(g, -0.58, 0.5, m.schwarz)
    g(new THREE.TorusGeometry(0.05, 0.014, 6, 16), m.gruen, -0.46, 1)
    for (let i = 0; i < 7; i++) mensch(g, 0.05 + i * 0.1, 0.13, m.eisen)
    g(new THREE.BoxGeometry(0.76, 0.05, 0.02), m.stein, 0.34, 0.57)
  },
  zepter(t, m) {
    t(new THREE.CylinderGeometry(0.018, 0.022, 0.75, 8).rotateZ(Math.PI / 2), m.gold, 0, 0.05, 0)
    t(new THREE.OctahedronGeometry(0.07), m.kristall, 0.42, 0.06, 0)
  },
  apfel(t, m) {
    t(new THREE.SphereGeometry(0.12, 14, 10), m.gold, 0, 0.12, 0)
    t(new THREE.BoxGeometry(0.02, 0.13, 0.02), m.gold, 0, 0.29, 0)
    t(new THREE.BoxGeometry(0.09, 0.02, 0.02), m.gold, 0, 0.3, 0)
  },
  hebel(t, m) {
    t(new THREE.BoxGeometry(0.4, 0.9, 0.3), m.stein, 0, 0.45, 0)
    t(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8).rotateX(0.5), m.eisen, 0, 1.1, 0.1)
    t(new THREE.SphereGeometry(0.06, 8, 6), m.rot, 0, 1.36, 0.24)
  },
  kette(t, m) {
    for (let i = 0; i < 5; i++) t(new THREE.TorusGeometry(0.06, 0.014, 5, 12).scale(1, 1.4, 1), m.eisen, 0, 0.35 + i * 0.13, 0, i % 2 ? Math.PI / 2 : 0)
  },
  glocke(t, m) {
    for (const x of [-0.7, 0.7]) t(new THREE.BoxGeometry(0.13, 2.7, 0.13), m.dunkel, x, 1.35, 0)
    t(new THREE.BoxGeometry(1.8, 0.14, 0.16), m.dunkel, 0, 2.65, 0)
    t(new THREE.CylinderGeometry(0.13, 0.34, 0.5, 16, 1, true), m.eisen, 0, 2.25, 0).material.side = THREE.DoubleSide
    t(new THREE.CylinderGeometry(0.012, 0.012, 1, 5), m.schnur, 0.02, 1.6, 0)
  },
  handschuh(t, m) {
    t(new THREE.CylinderGeometry(0.025, 0.03, 2.1, 8), m.holz, 0, 1, 0)
    t(new THREE.ConeGeometry(0.05, 0.24, 8), m.eisen, 0, 2.15, 0)
    t(new THREE.BoxGeometry(0.12, 0.24, 0.08), m.leder, 0, 1.6, 0.06)
    t(new THREE.CylinderGeometry(0.08, 0.06, 0.1, 10), m.eisen, 0, 1.76, 0.06)
  },
}
export const FUNDARTEN = Object.keys(BAU)
// Das bleibt nach dem Benutzen stehen und schadet niemandem im Weg.
export const FEST = ['tafel', 'brett', 'glocke', 'handschuh', 'siegel', 'rabe', 'wandbild1', 'wandbild2', 'wandbild3', 'wandbild4', 'hebel']

/** Ein Gegenstand der Quests zum Aufheben oder Lesen. */
export function fundstueck(art) {
  const g = new THREE.Group()
  const teil = (geo, material, x = 0, y = 0, z = 0, drehung = 0) => {
    const m = mesh(g, geo, material)
    m.position.set(x, y, z)
    m.rotation.y = drehung
    return m
  }
  BAU[art](teil, M())
  verschmelze(g)
  return g
}

/** Schwebendes Zeichen über Auftraggebern: ! für eine neue Quest, ? wenn jemand auf Lorian wartet. */
export function zeichen(text) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')
  x.font = 'bold 104px "EB Garamond", Georgia, serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.lineWidth = 12
  x.strokeStyle = '#20140a'
  x.strokeText(text, 64, 68)
  x.fillStyle = '#ffc46a'
  x.fillText(text, 64, 68)
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }))
  s.scale.setScalar(0.55)
  s.renderOrder = 4
  return s
}

/** Irrlicht: schwebt und lockt. */
export function irrlicht() {
  const g = new THREE.Group()
  const hof = new THREE.Sprite(new THREE.SpriteMaterial({ map: scheinTextur(), color: 0x7fe8c0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
  hof.scale.setScalar(2.2)
  const kern = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe8fff4, fog: false }))
  g.add(hof, kern)
  g.userData.irrlicht = true
  return g
}

/** Zielscheibe. richtung: Normale der Scheibe in der Ebene. */
export function scheibe(r = 0.6) {
  const g = new THREE.Group()
  const ringe = [[1, 0x9a7f48], [0.75, 0xe4dcc4], [0.5, 0x9c2a20], [0.22, 0xe8c04a]]
  ringe.forEach(([f, farbe], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * f, r * f, 0.14 + i * 0.012, 26).rotateZ(Math.PI / 2), mat(farbe, 1))
    m.castShadow = true
    g.add(m)
  })
  return g
}

const GRAD = [0, 1, 2, 3].map((i) => (i * Math.PI) / 2)

/** Drehbare Steinfigur auf einem Sockel. Der Schnabel zeigt bei stellung 0 nach Norden, dann im Uhrzeigersinn weiter. */
export class Drehfigur {
  constructor(szene, pos) {
    const m = M()
    this.gruppe = new THREE.Group()
    const sockel = new THREE.Group()
    mesh(sockel, new THREE.CylinderGeometry(0.42, 0.52, 0.8, 8), m.stein).position.y = 0.4
    this.kopf = new THREE.Group()
    mesh(this.kopf, new THREE.CylinderGeometry(0.22, 0.32, 0.6, 7), m.stein).position.y = 0.3
    mesh(this.kopf, new THREE.SphereGeometry(0.24, 9, 7), m.stein).position.y = 0.72
    mesh(this.kopf, new THREE.ConeGeometry(0.12, 0.4, 6).rotateX(-Math.PI / 2), m.stein).position.set(0, 0.72, -0.34)
    for (const s of [-1, 1]) mesh(this.kopf, new THREE.SphereGeometry(0.035, 7, 5), m.rune).position.set(s * 0.1, 0.8, -0.19)
    this.kopf.position.y = 0.8
    this.gruppe.add(sockel, this.kopf)
    this.gruppe.position.copy(pos)
    szene.add(this.gruppe)
  }

  setze(stellung, sofort) {
    this.soll = -GRAD[stellung]
    if (sofort) this.kopf.rotation.y = this.soll
  }

  bild(dt) {
    const d = Math.atan2(Math.sin(this.soll - this.kopf.rotation.y), Math.cos(this.soll - this.kopf.rotation.y))
    this.kopf.rotation.y += d * Math.min(1, dt * 6)
  }
}

/** Hebel mit kleinem Eisentor darüber, das seine Stellung zeigt. */
export class Torhebel {
  constructor(szene, pos, blick) {
    const m = M()
    this.gruppe = new THREE.Group()
    mesh(this.gruppe, new THREE.BoxGeometry(1.5, 2.6, 0.25), m.stein).position.set(0, 1.3, -0.12)
    mesh(this.gruppe, new THREE.BoxGeometry(0.95, 1.2, 0.05), m.runeAus).position.set(0, 1.75, 0.02)
    this.tor = new THREE.Group()
    for (let i = 0; i < 5; i++) mesh(this.tor, new THREE.CylinderGeometry(0.03, 0.03, 1.15, 6), m.eisen).position.set((i - 2) * 0.2, 0, 0)
    for (const y of [-0.3, 0.3]) mesh(this.tor, new THREE.BoxGeometry(0.95, 0.06, 0.05), m.eisen).position.y = y
    this.tor.position.set(0, 1.75, 0.09)
    this.griff = new THREE.Group()
    mesh(this.griff, new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8).translate(0, 0.25, 0), m.eisen)
    mesh(this.griff, new THREE.SphereGeometry(0.06, 8, 6), m.rot).position.y = 0.52
    this.griff.position.set(0, 0.7, 0.1)
    this.gruppe.add(this.tor, this.griff)
    this.gruppe.position.copy(pos)
    this.gruppe.rotation.y = blick
    szene.add(this.gruppe)
    this.zu = 1
  }

  setze(zu, sofort) {
    this.soll = zu
    if (sofort) this.zu = zu
  }

  bild(dt) {
    this.zu = damp(this.zu, this.soll, 6, dt)
    this.tor.position.y = 1.75 + (1 - this.zu) * 0.95
    this.tor.scale.y = 0.2 + 0.8 * this.zu
    this.griff.rotation.x = 0.8 - 1.6 * (1 - this.zu)
  }
}

/**
 * Geheime Kammer tief unter der Karte: ein Raum aus Stein, erreichbar durch einen Schacht.
 * { x, z, b, t, h, tief, einstieg: { x, z, y }, stil, saeulen, lichter, offen }. einstieg liegt senkrecht über dem Raum.
 * offen: Marke, nach der sich der Schacht öffnet. zweiter: weiterer Ausstieg.
 */
export class Kammer {
  constructor(bau, welt, d) {
    this.d = d
    const { M: S } = bau
    const oben = welt.hoehe(d.einstieg.x, d.einstieg.z, d.einstieg.y)
    this.boden = oben - (d.tief ?? 14)
    const { x, z, b, t, h = 4.2 } = d
    this.h = h
    const y = this.boden
    const wand = d.stil === 'fels' ? S.fels : S.stein
    const dick = 0.8
    // Boden, Decke, vier Wände
    bau.basis.identity()
    bau.quader(d.stil === 'fels' ? S.fels : S.stein, b + 2 * dick, 0.4, t + 2 * dick, x, y - 0.4, z, 3)
    bau.quader(wand, b + 2 * dick, 0.5, t + 2 * dick, x, y + h, z, 3)
    for (const s of [-1, 1]) {
      bau.quader(wand, b + 2 * dick, h, dick, x, y, z + s * (t / 2 + dick / 2), 3)
      bau.quader(wand, dick, h, t, x + s * (b / 2 + dick / 2), y, z, 3)
      welt.kollision.kasten(x, z + s * (t / 2 + dick / 2), b + 2 * dick, dick, 0, y - 1, y + h + 1)
      welt.kollision.kasten(x + s * (b / 2 + dick / 2), z, dick, t, 0, y - 1, y + h + 1)
    }
    if (d.stil === 'fels') {
      // Unregelmäßiger Fels vor den Wänden
      const n = Math.round((b + t) / 1.6)
      for (let i = 0; i < n * 2; i++) {
        const f = (i + 0.5) / (n * 2)
        const u = f * 2 * (b + t)
        const [px, pz] = u < b ? [u - b / 2, -t / 2] : u < b + t ? [b / 2, u - b - t / 2] : u < 2 * b + t ? [b * 1.5 + t - u, t / 2] : [-b / 2, 1.5 * t + 2 * b - u]
        const s = 0.55 + (Math.sin(i * 12.9) * 0.5 + 0.5) * 0.6
        bau.add(S.fels, new THREE.DodecahedronGeometry(s, 1).scale(1, 1.5, 1), x + px * 1.02, y + 0.3 + (i % 3) * 1.3, z + pz * 1.02, i)
      }
    }
    for (const [sx, sz] of d.saeulen ?? []) {
      if (d.stil === 'fels') {
        for (const s of [-1, 1]) bau.quader(S.balken, 0.26, h, 0.26, sx + s * 0.9, y, sz)
        bau.quader(S.balken, 2.3, 0.26, 0.3, sx, y + h - 0.45, sz)
        for (const s of [-1, 1]) welt.kollision.kreis(sx + s * 0.9, sz, 0.2, y - 1, y + h)
      } else {
        bau.add(S.stein, new THREE.CylinderGeometry(0.42, 0.48, h, 10), sx, y + h / 2, sz)
        bau.quader(S.stein, 1.2, 0.35, 1.2, sx, y + h - 0.35, sz)
        bau.quader(S.stein, 1.2, 0.3, 1.2, sx, y, sz)
        welt.kollision.kreis(sx, sz, 0.6, y - 1, y + h)
      }
    }
    for (const [lx, lz] of d.lichter ?? [[x - b / 4, z], [x + b / 4, z]]) {
      bau.quader(S.eisen, 0.5, 0.7, 0.5, lx, y, lz)
      welt.kollision.kreis(lx, lz, 0.36, y - 1, y + 1)
      bau.feuer.push({ x: lx, y: y + 0.75, z: lz, r: 0.26, h: 0.9, rauch: false, licht: 46, lx: 0, lz: 0 })
    }
    welt.leitern ??= []
    this.leitern = [d.einstieg, d.zweiter].filter(Boolean).map((e) => {
      const hoch = welt.hoehe(e.x, e.z, e.y)
      for (const s of [-1, 1]) bau.stab(S.balken, V(e.x + s * 0.28, y, e.z + 0.42), V(e.x + s * 0.28, y + h, e.z + 0.42), 0.08)
      for (let i = 1; i < 10; i++) bau.stab(S.balken, V(e.x - 0.28, y + (i * h) / 10, e.z + 0.42), V(e.x + 0.28, y + (i * h) / 10, e.z + 0.42), 0.05)
      // Schacht oben: Rahmen und Deckel
      for (const s of [-1, 1]) {
        bau.quader(S.stein, 1.5, 0.16, 0.2, e.x, hoch - 0.02, e.z + s * 0.68, 2)
        bau.quader(S.stein, 0.2, 0.16, 1.5, e.x + s * 0.68, hoch - 0.02, e.z, 2)
      }
      bau.quader(S.dunkel, 1.2, 0.04, 1.2, e.x, hoch, e.z)
      const deckel = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.1, 1.24).translate(0, 0, 0.62), S.bretter)
      deckel.position.set(e.x, hoch + 0.1, e.z - 0.62)
      deckel.castShadow = deckel.receiveShadow = true
      welt.szene.add(deckel)
      const l = {
        unten: { x: e.x, z: e.z }, oben: { x: e.x, z: e.z + 1.05 }, y0: y, y1: hoch, zu: Boolean(d.offen), kammer: true,
        hinab: d.hinab ?? 'In die Tiefe steigen', hinauf: 'Hinaufsteigen',
      }
      welt.leitern.push(l)
      return { l, deckel }
    })
  }

  oeffne() {
    for (const { l } of this.leitern) l.zu = false
  }

  bild(dt) {
    for (const { l, deckel } of this.leitern) deckel.rotation.x = damp(deckel.rotation.x, l.zu ? 0 : -1.9, 4, dt)
  }

  drin(x, z, y, rand = 0) {
    const { d, boden, h } = this
    return y !== undefined && y > boden - 2 && y < boden + h + 0.3 && Math.abs(x - d.x) < d.b / 2 + 1 + rand && Math.abs(z - d.z) < d.t / 2 + 1 + rand
  }
}
