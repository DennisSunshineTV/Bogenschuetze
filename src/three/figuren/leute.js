import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { ARM, BEIN, Mensch, OBEN, V, glied, kugel, mesh } from './mensch.js'
import { POSEN, bewegungsPose } from './posen.js'
import { Armbrust, Bogen, axt, klinge, speer } from './waffen.js'

const stoff = (color, roughness = 0.95) => new THREE.MeshStandardMaterial({ color, roughness, side: THREE.DoubleSide })
const metall = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.7, side: THREE.DoubleSide })
const auf = (y) => V(0, y, 0)

// Einmal angelegt und von allen Figuren geteilt.
const M = {
  haut: stoff(0xa07458, 0.8),
  schwarz: stoff(0x0b0b0b),
  leder: stoff(0x3d2a1c, 0.7),
  stahl: metall(0x7d8388),
  kette: metall(0x4d5358),
  rot: stoff(0x6e1a18),
  gold: metall(0xa8823c),
  hose: stoff(0x2b2926),
  stroh: stoff(0xa08a5a),
  haar: stoff(0x5c5650),
  bronze: metall(0x9a7440),
  pelz: stoff(0x4a3d30),
  lumpen: stoff(0x39402f),
  tuch: stoff(0x26221f),
  wams: stoff(0x4a3a2a),
  platte: new THREE.MeshStandardMaterial({ color: 0x8a9096, roughness: 0.32, metalness: 0.85, side: THREE.DoubleSide }),
  blau: stoff(0x1f3358),
  garde: new THREE.MeshStandardMaterial({ color: 0xa89468, roughness: 0.34, metalness: 0.85, side: THREE.DoubleSide }),
  nacht: new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.38, metalness: 0.8, side: THREE.DoubleSide }),
  glut: new THREE.MeshBasicMaterial({ color: 0x5fd0e0 }),
  brigantine: stoff(0x6b2226, 0.62),
  niete: metall(0xb9b2a4),
  gambeson: [0x6a5230, 0x4d4a2c, 0x5c3a24, 0x3f4a44].map((c) => stoff(c)),
  gugel: [0x3a2c2a, 0x33323a, 0x4a3426].map((c) => stoff(c)),
  baerte: [0x2a1c14, 0x4c2f1a, 0x6b6258, 0x17120f].map((c) => stoff(c)),
  glutrot: new THREE.MeshBasicMaterial({ color: 0xff8a2a }),
  dunkel: new THREE.MeshStandardMaterial({ color: 0x2c2f33, roughness: 0.35, metalness: 0.85, side: THREE.DoubleSide }),
}

const wahl = (liste) => liste[Math.floor(Math.random() * liste.length)]

/** Brauen und Bart, damit unter offenen Helmen nicht jeder gleich aussieht. voll: Vollbart. */
function gesicht(kopf, voll = Math.random() < 0.55) {
  const haar = wahl(M.baerte)
  for (const s of [-1, 1]) mesh(kopf, new THREE.BoxGeometry(0.014, 0.009, 0.042), haar).position.set(-0.094, 0.047, s * 0.036)
  if (Math.random() < 0.8) mesh(kopf, new THREE.BoxGeometry(0.022, 0.012, 0.062), haar).position.set(-0.092, -0.042, 0)
  if (!voll) return
  kugel(kopf, haar, V(-0.052, -0.085, 0), 0.058, 0.95, 0.95, 1.12)
  for (const s of [-1, 1]) kugel(kopf, haar, V(-0.03, -0.045, s * 0.068), 0.032, 1.1, 1.5, 0.6)
}

/** Kurzer Schulterkragen mit Kapuze oder Tuch, wie ihn Fußvolk über dem Gambeson trägt. */
function gugel(rumpf, mat) {
  const kragen = mesh(rumpf, new THREE.LatheGeometry([[0.285, 0.36], [0.27, 0.44], [0.2, 0.56], [0.11, 0.64], [0.095, 0.7]].map(([r, y]) => new THREE.Vector2(r, y)), 22), mat)
  kragen.scale.set(0.78, 1, 1.02)
}

function grundkoerper(mensch, { oberteil, aermel, hose, hand = M.haut, breite = 1, rock = 0.3 }) {
  const { becken, rumpf, kopf } = mensch
  const dreh = (ziel, mat, profil) => {
    const m = mesh(ziel, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 24), mat)
    m.scale.set(0.76, 1, breite)
    return m
  }
  dreh(rumpf, oberteil, [[0.178, -0.04], [0.172, 0.1], [0.185, 0.25], [0.208, 0.42], [0.2, 0.5], [0.16, 0.58], [0.07, 0.63]])
  dreh(becken, oberteil, [[0.18, 0.04], [0.21, -rock * 0.5], [0.265, -rock]])
  glied(rumpf, M.leder, auf(0), auf(0.05), 0.186, 0.182, true).scale.set(0.8, 1, 1)
  glied(rumpf, M.haut, auf(0.55), auf(0.74), 0.06, 0.055)
  kugel(kopf, M.haut, V(0, 0, 0), 0.1, 1, 1.2, 0.85)
  kugel(kopf, M.haut, V(-0.1, -0.015, 0), 0.02, 1, 1.5, 0.8)
  for (const s of [-1, 1]) kugel(kopf, M.schwarz, V(-0.087, 0.022, s * 0.036), 0.011, 0.6, 0.7, 1)
  for (const { ober, unter } of mensch.arme) {
    kugel(ober, aermel, auf(0), 0.08)
    glied(ober, aermel, auf(0), auf(ARM[0]), 0.072, 0.054)
    kugel(unter, aermel, auf(0), 0.056)
    glied(unter, aermel, auf(0), auf(ARM[1] * 0.9), 0.056, 0.042)
    kugel(unter, hand, auf(ARM[1]), 0.042)
  }
  for (const { ober, unter, fuss } of mensch.beine) {
    glied(ober, hose, auf(0), auf(BEIN[0]), 0.1, 0.072)
    kugel(unter, hose, auf(0), 0.074)
    glied(unter, hose, auf(0), auf(BEIN[1] * 0.4), 0.072, 0.07)
    glied(unter, M.leder, auf(BEIN[1] * 0.3), auf(BEIN[1]), 0.08, 0.056)
    mesh(fuss, new RoundedBoxGeometry(0.25, 0.085, 0.098, 3, 0.035), M.leder).position.set(-0.06, -0.045, 0)
  }
}

/** Königlicher Soldat, treu: Kämpfer des Widerstands in Blau mit Eisenhut. art: "schwert" | "bogen" | "hauptmann" | "wache" (Speer und Rundschild) */
export function soldat(art, treu = false) {
  const farbe = treu ? M.blau : M.rot
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  grundkoerper(mensch, { oberteil: M.kette, aermel: M.kette, hose: M.hose, hand: M.leder, breite: 1.06, rock: 0.34 })
  // Wappenrock in Malrecs Rot
  for (const x of [-1, 1]) {
    const brust = mesh(rumpf, new THREE.PlaneGeometry(0.26, 0.52, 6, 4), farbe)
    const p = brust.geometry.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, -((p.getX(i) / 0.2) ** 2) * 0.05 - Math.max(0, p.getY(i) - 0.12) * 0.3)
    brust.geometry.computeVertexNormals()
    brust.rotation.y = (x * Math.PI) / 2
    brust.position.set(x * 0.172, 0.3, 0)
    const schurz = mesh(becken, new THREE.PlaneGeometry(0.24, 0.46), farbe)
    schurz.rotation.set(0, (x * Math.PI) / 2, x * 0.14, 'ZYX')
    schurz.position.set(x * 0.195, -0.2, 0)
  }
  const wappen = mesh(rumpf, new THREE.OctahedronGeometry(0.055), M.gold)
  wappen.scale.set(0.2, 1.4, 0.8)
  wappen.position.set(-0.178, 0.36, 0)
  // Helm mit Nasenschutz
  const helm = mesh(kopf, new THREE.SphereGeometry(0.122, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), M.stahl)
  helm.scale.set(1.02, 1.25, 0.94)
  helm.position.y = 0.03
  glied(kopf, M.stahl, V(0, 0.02, 0), V(0, 0.05, 0), 0.128, 0.126, true)
  mesh(kopf, new THREE.BoxGeometry(0.014, 0.095, 0.022), M.stahl).position.set(-0.121, 0.0, 0)
  glied(kopf, M.kette, V(0.02, -0.17, 0), V(0.015, 0.03, 0), 0.14, 0.112, true)
  gesicht(kopf)
  if (treu || (art === 'schwert' && Math.random() < 0.4)) glied(kopf, M.stahl, V(0, 0.035, 0), V(0, 0.06, 0), 0.185, 0.13, true)
  if (!treu && (art === 'hauptmann' || art === 'wache')) {
    const busch = mesh(kopf, new THREE.TorusGeometry(0.15, 0.03, 8, 20, Math.PI * 0.9), M.rot)
    busch.position.set(0.01, 0.06, 0)
    busch.rotation.z = -0.15
    const umhang = mesh(rumpf, new THREE.CylinderGeometry(0.2, 0.36, 1.05, 18, 1, true, 0.35, Math.PI - 0.7), M.rot)
    umhang.position.set(0.02, 0.02, 0)
  }
  for (const { ober } of mensch.arme) {
    kugel(ober, M.stahl, auf(0), art === 'hauptmann' ? 0.115 : 0.1, 1, 0.8, 1)
    if (art === 'hauptmann') glied(ober, M.gold, auf(0.05), auf(0.07), 0.1, 0.098, true)
  }
  if (art === 'bogen') glied(rumpf, M.leder, V(0.2, 0.1, -0.1), V(0.22, 0.6, -0.18), 0.05, 0.065)
  mensch.verschmelzen()

  return kaempfer(mensch, art === 'bogen' ? 'bogen' : art === 'wache' ? 'speer' : 'schwert')
}

/** Gepanzerter Ritter in voller Platte mit Topfhelm. boss: der Burghauptmann, dunkler, größer, mit Schild. */
export function ritter(boss = false, garde = false) {
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  const platte = boss ? M.dunkel : garde ? M.garde : M.platte
  grundkoerper(mensch, { oberteil: platte, aermel: platte, hose: M.kette, hand: platte, breite: 1.12, rock: 0.3 })
  // Brustpanzer, Schulterstücke, Beinschienen
  kugel(rumpf, platte, V(-0.03, 0.32, 0), 0.2, 0.9, 1.25, 1.15)
  for (const { ober } of mensch.arme) {
    kugel(ober, platte, auf(0.01), 0.13, 1.1, 0.75, 1.15)
    glied(ober, platte, auf(-0.02), auf(0.06), 0.14, 0.12, true)
  }
  for (const { unter, ober } of mensch.beine) {
    glied(unter, platte, auf(0.02), auf(BEIN[1] * 0.85), 0.085, 0.07)
    kugel(unter, platte, auf(0), 0.088, 1.2, 1, 1)
    glied(ober, platte, auf(0.04), auf(BEIN[0] * 0.85), 0.11, 0.085)
  }
  // Wappenrock: rot beim Ritter, schwarz mit Gold beim Hauptmann
  const rock = boss ? M.schwarz : garde ? M.blau : M.rot
  for (const x of [-1, 1]) {
    const schurz = mesh(becken, new THREE.PlaneGeometry(0.26, 0.5), rock)
    schurz.rotation.set(0, (x * Math.PI) / 2, x * 0.1, 'ZYX')
    schurz.position.set(x * 0.21, -0.22, 0)
  }
  const wappen = mesh(rumpf, new THREE.OctahedronGeometry(0.07), M.gold)
  wappen.scale.set(0.2, 1.3, 0.9)
  wappen.position.set(-0.235, 0.34, 0)
  // Topfhelm mit Sehschlitz
  glied(kopf, platte, V(0, -0.12, 0), V(0, 0.13, 0), 0.138, 0.128, true)
  kugel(kopf, platte, V(0, 0.13, 0), 0.128, 1, 0.45, 1)
  mesh(kopf, new THREE.BoxGeometry(0.02, 0.018, 0.2), M.schwarz).position.set(-0.136, 0.03, 0)
  mesh(kopf, new THREE.BoxGeometry(0.02, 0.15, 0.02), boss ? M.gold : platte).position.set(-0.14, -0.04, 0)
  if (garde) {
    const busch = mesh(kopf, new THREE.TorusGeometry(0.16, 0.03, 8, 20, Math.PI * 0.85), M.blau)
    busch.position.set(0.01, 0.11, 0)
    mesh(rumpf, new THREE.CylinderGeometry(0.21, 0.38, 1.15, 18, 1, true, 0.35, Math.PI - 0.7), M.blau).position.set(0.03, -0.02, 0)
  }
  if (boss) {
    // Helmzier und Umhang
    const kamm = mesh(kopf, new THREE.TorusGeometry(0.17, 0.04, 8, 20, Math.PI * 0.85), M.rot)
    kamm.position.set(0.01, 0.12, 0)
    kamm.rotation.z = -0.1
    const umhang = mesh(rumpf, new THREE.CylinderGeometry(0.22, 0.42, 1.3, 18, 1, true, 0.35, Math.PI - 0.7), M.rot)
    umhang.position.set(0.04, -0.08, 0)
    for (const { ober } of mensch.arme) glied(ober, M.gold, auf(0.05), auf(0.075), 0.142, 0.14, true)
    // Visier wie ein Schädel, Dornen an Schultern und Unterarmen
    for (const s of [-1, 1]) mesh(kopf, new THREE.BoxGeometry(0.02, 0.03, 0.05), M.glutrot).position.set(-0.137, 0.034, s * 0.042)
    for (let i = -2; i <= 2; i++) mesh(kopf, new THREE.BoxGeometry(0.02, 0.085, 0.01), M.schwarz).position.set(-0.14, -0.075, i * 0.024)
    mensch.arme.forEach(({ ober, unter }, i) => {
      const s = i ? -1 : 1
      for (let q = 0; q < 3; q++) dorn(ober, V(-0.07 + q * 0.07, 0.05, s * 0.08), V(-0.13 + q * 0.12, 0.22, s * 0.25), 0.026)
      for (let q = 0; q < 2; q++) dorn(unter, V(0.04, 0.04 + q * 0.09, 0), V(0.15, -0.02 + q * 0.09, 0), 0.02)
    })
  }
  mensch.verschmelzen()
  const k = kaempfer(mensch, boss ? 'schild' : garde ? 'speer' : 'schwert', boss ? 0.95 : 0.85)
  if (boss) mensch.figur.scale.setScalar(1.12)
  return k
}

/** Malrecs General: dunkle Platte, Wolfspelz auf den Schultern, Flügelhelm, langer Schild. */
export function general() {
  const k = ritter(true)
  const { rumpf, kopf } = k.mensch
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) kugel(rumpf, M.pelz, V(-0.13 + i * 0.045, 0.56 + 0.03 * (i % 2), s * (0.13 + 0.1 * Math.sin(i * 0.45))), 0.09, 1, 0.8, 1.1)
    for (let i = 0; i < 3; i++) {
      const feder = mesh(kopf, new THREE.ConeGeometry(0.035, 0.34 - i * 0.06, 5), M.gold)
      feder.position.set(0.02 + i * 0.05, 0.2 - i * 0.03, s * (0.16 + i * 0.01))
      feder.rotation.set(s * 0.35, 0, -0.25 - i * 0.25)
    }
  }
  k.mensch.figur.scale.setScalar(1.18)
  return k
}

/** Leibwache des Königs: vergoldete Platte, blauer Umhang, Speer und Schild. */
export const leibwache = () => ritter(false, true)

/** Spitzer Dorn zwischen zwei Punkten. */
function dorn(ziel, von, nach, dicke, mat = M.nacht) {
  const weg = nach.clone().sub(von)
  const m = mesh(ziel, new THREE.ConeGeometry(dicke, weg.length(), 6), mat)
  m.position.copy(von).addScaledVector(weg, 0.5)
  m.quaternion.setFromUnitVectors(OBEN, weg.normalize())
}

/** Malrecs Elite: schwarze Platte mit Rot, geschlossener Helm. bogen: Schütze mit Kapuze. */
export function elite(bogen = false) {
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  grundkoerper(mensch, { oberteil: bogen ? M.schwarz : M.nacht, aermel: M.kette, hose: M.schwarz, hand: M.leder, breite: 1.08, rock: 0.34 })
  kugel(rumpf, M.nacht, V(-0.03, 0.34, 0), 0.19, 0.9, 1.2, 1.12)
  for (const x of [-1, 1]) {
    const schurz = mesh(becken, new THREE.PlaneGeometry(0.24, 0.52), M.rot)
    schurz.rotation.set(0, (x * Math.PI) / 2, x * 0.12, 'ZYX')
    schurz.position.set(x * 0.21, -0.23, 0)
  }
  for (const { ober, unter } of mensch.arme) {
    kugel(ober, M.nacht, auf(0.01), 0.125, 1.1, 0.75, 1.1)
    glied(ober, M.rot, auf(0.05), auf(0.07), 0.118, 0.116, true)
    glied(unter, M.nacht, auf(0), auf(ARM[1] * 0.85), 0.066, 0.052)
  }
  for (const { unter } of mensch.beine) glied(unter, M.nacht, auf(0.02), auf(BEIN[1] * 0.9), 0.084, 0.068)
  if (bogen) {
    const kapuze = mesh(kopf, new THREE.SphereGeometry(0.132, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.7).rotateZ(-0.95), M.schwarz)
    kapuze.scale.set(1, 1.14, 0.98)
    glied(kopf, M.rot, V(0.005, -0.15, 0), V(-0.012, -0.02, 0), 0.118, 0.1, true)
    glied(rumpf, M.leder, V(0.2, 0.1, -0.1), V(0.22, 0.6, -0.18), 0.05, 0.065)
  } else {
    glied(kopf, M.nacht, V(0, -0.13, 0), V(0, 0.09, 0), 0.124, 0.13, true)
    kugel(kopf, M.nacht, V(0, 0.09, 0), 0.129, 1, 0.75, 1)
    // Glühender Sehschlitz, Helmspitze, Dornen an Schultern und Armen
    for (const s of [-1, 1]) {
      const schlitz = mesh(kopf, new THREE.BoxGeometry(0.02, 0.012, 0.07), M.glutrot)
      schlitz.position.set(-0.124, 0.028, s * 0.042)
      schlitz.rotation.x = s * 0.3
    }
    dorn(kopf, V(0, 0.16, 0), V(0.05, 0.42, 0), 0.036)
    mensch.arme.forEach(({ ober, unter }, i) => {
      const s = i ? -1 : 1
      for (let q = 0; q < 3; q++) dorn(ober, V(-0.06 + q * 0.06, 0.05, s * 0.07), V(-0.1 + q * 0.11, 0.2 + 0.05 * (q % 2), s * 0.2), 0.022)
      for (let q = 0; q < 3; q++) dorn(unter, V(0.035, 0.03 + q * 0.07, 0), V(0.13, -0.03 + q * 0.07, 0), 0.017)
    })
    for (let q = 0; q < 3; q++) glied(rumpf, M.gold, auf(0.14 + q * 0.12), auf(0.15 + q * 0.12), 0.2, 0.2, true).scale.set(0.92, 1, 1.1)
  }
  if (bogen) for (const s of [-1, 1]) kugel(kopf, M.glutrot, V(-0.1, 0.022, s * 0.036), 0.011)
  mesh(rumpf, new THREE.CylinderGeometry(0.2, 0.36, 1.1, 18, 1, true, 0.35, Math.PI - 0.7), M.rot).position.set(0.03, 0, 0)
  mensch.verschmelzen()
  return kaempfer(mensch, bogen ? 'bogen' : 'schwert', 0.85)
}

/** Der Eiserne Vogt: ein Berg aus Eisen mit einer Axt. */
export function vogt() {
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  grundkoerper(mensch, { oberteil: M.dunkel, aermel: M.dunkel, hose: M.kette, hand: M.dunkel, breite: 1.34, rock: 0.36 })
  kugel(rumpf, M.dunkel, V(-0.05, 0.28, 0), 0.24, 1, 1.15, 1.2)
  for (let i = 0; i < 4; i++) glied(rumpf, M.gold, auf(0.08 + i * 0.13), auf(0.1 + i * 0.13), 0.245, 0.245, true).scale.set(0.95, 1, 1.18)
  mesh(becken, new THREE.BoxGeometry(0.04, 0.5, 0.4), M.schwarz).position.set(-0.23, -0.25, 0)
  for (const { ober, unter } of mensch.arme) {
    kugel(ober, M.dunkel, auf(0.03), 0.18, 1.1, 0.8, 1.1)
    for (let k = 0; k < 3; k++) dorn(ober, V(-0.08 + k * 0.08, 0.12, 0), V(-0.12 + k * 0.12, 0.3, 0), 0.03, M.gold)
    glied(unter, M.dunkel, auf(0.02), auf(ARM[1] * 0.9), 0.092, 0.07)
  }
  for (const { unter, ober } of mensch.beine) {
    glied(unter, M.dunkel, auf(0.02), auf(BEIN[1] * 0.9), 0.105, 0.085)
    glied(ober, M.dunkel, auf(0.04), auf(BEIN[0] * 0.9), 0.13, 0.1)
  }
  glied(kopf, M.dunkel, V(0, -0.15, 0), V(0, 0.12, 0), 0.15, 0.14, true)
  kugel(kopf, M.dunkel, V(0, 0.12, 0), 0.14, 1, 0.5, 1)
  for (let i = -3; i <= 3; i++) mesh(kopf, new THREE.BoxGeometry(0.02, 0.15, 0.012), M.schwarz).position.set(-0.146, -0.02, i * 0.03)
  for (const s of [-1, 1]) dorn(kopf, V(0, 0.1, s * 0.12), V(-0.08, 0.3, s * 0.34), 0.045, M.gold)
  mensch.verschmelzen()
  mensch.figur.scale.setScalar(1.3)
  return kaempfer(mensch, 'axt')
}

/** Malrecs Schatten: ein Mann ohne Gesicht, nur zwei kalte Punkte unter der Kapuze. */
export function schatten() {
  const mensch = new Mensch()
  const { rumpf, kopf } = mensch
  grundkoerper(mensch, { oberteil: M.schwarz, aermel: M.schwarz, hose: M.schwarz, hand: M.schwarz, rock: 0.8 })
  const kapuze = mesh(kopf, new THREE.SphereGeometry(0.142, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.74).rotateZ(-0.9), M.schwarz)
  kapuze.scale.set(1.05, 1.2, 1)
  kugel(kopf, M.schwarz, V(-0.02, 0, 0), 0.115, 1, 1.15, 0.9)
  for (const s of [-1, 1]) kugel(kopf, M.glut, V(-0.132, 0.025, s * 0.038), 0.013)
  glied(kopf, M.schwarz, V(0.005, -0.2, 0), V(-0.012, -0.01, 0), 0.16, 0.11, true)
  mesh(rumpf, new THREE.CylinderGeometry(0.2, 0.5, 1.4, 20, 1, true, 0.2, Math.PI - 0.4), M.schwarz).position.set(0.03, -0.14, 0)
  for (const { unter } of mensch.arme) glied(unter, M.nacht, auf(0.02), auf(ARM[1] * 0.85), 0.062, 0.048)
  mensch.verschmelzen()
  mensch.figur.scale.setScalar(1.06)
  return kaempfer(mensch, 'schwert', 1)
}

/** Lord Malrec: schwarze Platte, dunkelroter Umhang, unbedecktes blasses Gesicht unter schwarzem Haar. */
export function malrec() {
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  const blut = stoff(0x4a0d10)
  const haar = stoff(0x0d0c0e, 0.7)
  grundkoerper(mensch, { oberteil: M.nacht, aermel: M.nacht, hose: M.schwarz, hand: M.nacht, breite: 1.14, rock: 0.36 })
  kugel(kopf, stoff(0xb59a88, 0.75), V(-0.004, 0, 0), 0.102, 1, 1.2, 0.86)
  for (const s of [-1, 1]) {
    kugel(kopf, M.schwarz, V(-0.093, 0.022, s * 0.037), 0.013, 0.6, 0.7, 1)
    mesh(kopf, new THREE.BoxGeometry(0.012, 0.008, 0.045), haar).position.set(-0.098, 0.046, s * 0.038)
  }
  // Zurückgestrichenes langes Haar, kurzer Bart
  const schopf = mesh(kopf, new THREE.SphereGeometry(0.12, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55).rotateZ(-0.75), haar)
  schopf.position.set(0.016, 0.024, 0)
  glied(kopf, haar, V(0.06, -0.2, 0), V(0.05, 0.04, 0), 0.085, 0.1, true)
  kugel(kopf, haar, V(-0.062, -0.1, 0), 0.052, 0.9, 0.9, 1)
  // Hoher Kragen, Brustpanzer mit dem Zeichen der Grenzwacht
  glied(rumpf, M.nacht, V(0.01, 0.56, 0), V(0.03, 0.74, 0), 0.11, 0.17, true)
  kugel(rumpf, M.nacht, V(-0.03, 0.34, 0), 0.2, 0.92, 1.25, 1.2)
  const zeichen = mesh(rumpf, new THREE.OctahedronGeometry(0.075), M.gold)
  zeichen.scale.set(0.2, 1.5, 0.8)
  zeichen.position.set(-0.225, 0.38, 0)
  glied(becken, M.gold, auf(0.02), auf(0.06), 0.2, 0.2, true).scale.set(0.82, 1, 1.12)
  for (const x of [-1, 1]) {
    const schurz = mesh(becken, new THREE.PlaneGeometry(0.32, 0.74), blut)
    schurz.rotation.set(0, (x * Math.PI) / 2, x * 0.1, 'ZYX')
    schurz.position.set(x * 0.22, -0.34, 0)
  }
  mensch.arme.forEach(({ ober, unter }, i) => {
    const s = i ? -1 : 1
    for (let k = 0; k < 3; k++) kugel(ober, k === 1 ? M.gold : M.nacht, auf(0.05 - k * 0.055), 0.158 - k * 0.012, 1.1, 0.42, 1.15)
    for (let k = 0; k < 3; k++) dorn(ober, V(-0.07 + k * 0.07, 0.06, s * 0.07), V(-0.12 + k * 0.12, 0.2, s * 0.24), 0.03)
    glied(unter, M.nacht, auf(0), auf(ARM[1] * 0.9), 0.077, 0.058)
  })
  for (const { unter, ober } of mensch.beine) {
    glied(unter, M.nacht, auf(0.02), auf(BEIN[1] * 0.9), 0.09, 0.072)
    glied(ober, M.nacht, auf(0.04), auf(BEIN[0] * 0.9), 0.114, 0.088)
  }
  mesh(rumpf, new THREE.CylinderGeometry(0.24, 0.66, 1.52, 22, 1, true, 0.2, Math.PI - 0.4), blut).position.set(0.03, -0.18, 0)
  mensch.verschmelzen()
  mensch.figur.scale.setScalar(1.16)
  const k = kaempfer(mensch, 'schwert', 1.2)
  return { ...k, setzeStand: () => k.bewege({ t: 0 }) }
}

/** Der Verräter in Malrecs schwarzer Rüstung: Stachelkrone, Schulterdornen, langer Umhang. */
export function verraeter() {
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  grundkoerper(mensch, { oberteil: M.nacht, aermel: M.nacht, hose: M.schwarz, hand: M.nacht, breite: 1.14, rock: 0.34 })
  // Brustpanzer mit goldenen Schuppen bis zum Saum
  kugel(rumpf, M.nacht, V(-0.03, 0.34, 0), 0.2, 0.92, 1.25, 1.2)
  for (let i = 0; i < 7; i++) {
    const m = mesh(i < 4 ? rumpf : becken, new THREE.OctahedronGeometry(0.075), i % 2 ? M.nacht : M.gold)
    m.scale.set(0.25, 1.1, 1.2 - i * 0.07)
    m.position.set(i < 4 ? -0.225 : -0.245, i < 4 ? 0.46 - i * 0.13 : -0.02 - (i - 4) * 0.14, 0)
  }
  for (const x of [-1, 1]) {
    const schurz = mesh(becken, new THREE.PlaneGeometry(0.3, 0.72), M.schwarz)
    schurz.rotation.set(0, (x * Math.PI) / 2, x * 0.1, 'ZYX')
    schurz.position.set(x * 0.22, -0.32, 0)
  }
  mensch.arme.forEach(({ ober, unter }, i) => {
    const s = i ? -1 : 1 // links liegt bei +z
    for (let k = 0; k < 3; k++) kugel(ober, k % 2 ? M.gold : M.nacht, auf(0.05 - k * 0.055), 0.155 - k * 0.012, 1.1, 0.42, 1.15)
    for (let k = 0; k < 4; k++) dorn(ober, V(-0.09 + k * 0.06, 0.06, s * 0.06), V(-0.16 + k * 0.1, 0.24 - k * 0.02, s * (0.2 + k * 0.02)), 0.028)
    kugel(ober, M.glut, V(-0.1, 0.07, s * 0.05), 0.022)
    glied(unter, M.nacht, auf(0), auf(ARM[1] * 0.9), 0.075, 0.056)
    dorn(unter, V(0.03, -0.04, 0), V(0.15, 0.06, 0), 0.026)
  })
  for (const { unter, ober } of mensch.beine) {
    glied(unter, M.nacht, auf(0.02), auf(BEIN[1] * 0.9), 0.088, 0.07)
    glied(ober, M.nacht, auf(0.04), auf(BEIN[0] * 0.9), 0.112, 0.086)
    dorn(unter, V(-0.06, 0.02, 0), V(-0.15, 0.13, 0), 0.03)
  }
  // Geschlossener Helm mit glühenden Augen und Stachelkrone
  glied(kopf, M.nacht, V(0, -0.13, 0), V(0, 0.1, 0), 0.122, 0.13, true)
  kugel(kopf, M.nacht, V(0, 0.1, 0), 0.128, 1, 0.6, 1)
  for (const s of [-1, 1]) mesh(kopf, new THREE.BoxGeometry(0.02, 0.014, 0.05), M.glut).position.set(-0.126, 0.025, s * 0.045)
  glied(kopf, M.gold, V(0, 0.06, 0), V(0, 0.1, 0), 0.138, 0.142, true)
  for (let i = 0; i < 9; i++) {
    const w = (i / 9) * Math.PI * 2 + Math.PI
    const h = i % 2 ? 0.2 : 0.3
    dorn(kopf, V(Math.cos(w) * 0.13, 0.08, Math.sin(w) * 0.13), V(Math.cos(w) * 0.17, 0.1 + h, Math.sin(w) * 0.17), 0.03)
  }
  // Schwerer Umhang bis zum Boden
  mesh(rumpf, new THREE.CylinderGeometry(0.24, 0.62, 1.5, 22, 1, true, 0.2, Math.PI - 0.4), M.schwarz).position.set(0.03, -0.18, 0)
  mensch.verschmelzen()
  mensch.figur.scale.setScalar(1.17)
  const k = kaempfer(mensch, 'schwert', 1.15)
  return { ...k, setzeStand: () => k.bewege({ t: 0 }) }
}

/** Der Kerkermeister: breit, mit Henkerskapuze, Lederschürze und großer Axt. */
export function kerkermeister() {
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  grundkoerper(mensch, { oberteil: M.tuch, aermel: M.haut, hose: M.hose, hand: M.leder, breite: 1.3, rock: 0.3 })
  // Lederschürze vorn, Nieten am Gürtel
  mesh(rumpf, new THREE.BoxGeometry(0.03, 0.62, 0.34), M.leder).position.set(-0.17, 0.2, 0)
  mesh(becken, new THREE.BoxGeometry(0.03, 0.5, 0.36), M.leder).position.set(-0.2, -0.22, 0)
  for (let i = 0; i < 6; i++) kugel(rumpf, M.stahl, V(-0.19 * Math.cos((i - 2.5) * 0.4), 0.03, 0.19 * Math.sin((i - 2.5) * 0.4)), 0.016)
  // Henkerskapuze mit Augenschlitzen
  const kapuze = mesh(kopf, new THREE.SphereGeometry(0.135, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.82), M.schwarz)
  kapuze.scale.set(1, 1.15, 1)
  glied(kopf, M.schwarz, V(0, -0.2, 0), V(0, -0.02, 0), 0.17, 0.12, true)
  for (const s of [-1, 1]) mesh(kopf, new THREE.BoxGeometry(0.02, 0.02, 0.04), new THREE.MeshBasicMaterial({ color: 0xffb060 })).position.set(-0.13, 0.03, s * 0.04)
  // Schulterpanzer und Kettenbund
  for (const { ober } of mensch.arme) kugel(ober, M.dunkel, auf(0), 0.12, 1.1, 0.7, 1.1)
  for (let i = 0; i < 5; i++) kugel(becken, M.stahl, V(0.05 * i - 0.1, -0.05, 0.22), 0.025, 1, 1, 0.4)
  mensch.verschmelzen()
  mensch.figur.scale.setScalar(1.16)
  return kaempfer(mensch, 'axt')
}

/** Bandit. art: "bandit" | "banditbogen" */
export function bandit(art) {
  const mensch = new Mensch()
  const { rumpf, kopf } = mensch
  grundkoerper(mensch, { oberteil: M.wams, aermel: M.lumpen, hose: M.hose, rock: 0.22, breite: 1.04 })
  const kapuze = mesh(kopf, new THREE.SphereGeometry(0.128, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.68).rotateZ(-0.95), M.lumpen)
  kapuze.scale.set(1, 1.12, 0.95)
  kapuze.position.set(0.012, 0.012, 0)
  glied(kopf, M.tuch, V(0.005, -0.15, 0), V(-0.012, -0.015, 0), 0.115, 0.1, true)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) kugel(rumpf, M.pelz, V(-0.1 + i * 0.035, 0.56 + 0.02 * (i % 2), s * (0.1 + 0.07 * Math.sin(i * 0.5))), 0.065, 1, 0.8, 1.1)
  }
  glied(rumpf, M.leder, V(-0.17, 0.12, 0.16), V(-0.15, 0.5, -0.14), 0.02, 0.02)
  for (const { unter } of mensch.arme) glied(unter, M.leder, auf(0.04), auf(0.22), 0.06, 0.05, true)
  gesicht(kopf, true)
  if (art === 'banditbogen') glied(rumpf, M.leder, V(0.2, 0.1, -0.1), V(0.22, 0.6, -0.18), 0.05, 0.065)
  mensch.verschmelzen()
  return kaempfer(mensch, art === 'banditbogen' ? 'bogen' : 'schwert')
}

/** Söldner: genietete Brigantine, Ringkragen, Helm mit hochgeklapptem Visier. Kämpft mit langem Schwert oder Axt. */
export function soeldner() {
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  const farbe = wahl([M.brigantine, M.brigantine, stoff(0x2f3b33, 0.62)])
  const wams = wahl(M.gambeson)
  grundkoerper(mensch, { oberteil: farbe, aermel: wams, hose: M.hose, hand: M.stahl, breite: 1.14, rock: 0.42 })
  kugel(rumpf, farbe, V(-0.03, 0.3, 0), 0.195, 0.95, 1.3, 1.14)
  // Nieten in Reihen
  for (let y = 0; y < 5; y++) for (let i = -3; i <= 3; i++) {
    const w = i * 0.36
    const h = 0.12 + y * 0.09
    const r = 0.98 * Math.sqrt(Math.max(0, 1 - ((h - 0.3) / 0.27) ** 2))
    kugel(rumpf, M.niete, V(-0.03 - Math.cos(w) * 0.19 * Math.max(0.75, r), h, Math.sin(w) * 0.226 * Math.max(0.8, r)), 0.009)
  }
  for (let i = -3; i <= 3; i++) for (const y of [-0.12, -0.3]) kugel(becken, M.niete, V(-Math.cos(i * 0.4) * (0.17 - y * 0.12), y, Math.sin(i * 0.4) * (0.22 - y * 0.14)), 0.009)
  glied(becken, M.leder, auf(-0.01), auf(0.04), 0.205, 0.2, true).scale.set(0.8, 1, 1.12)
  // Ringkragen
  const kragen = mesh(rumpf, new THREE.LatheGeometry([[0.27, 0.4], [0.235, 0.5], [0.15, 0.6], [0.1, 0.68]].map(([r, y]) => new THREE.Vector2(r, y)), 22), M.kette)
  kragen.scale.set(0.8, 1, 1)
  // Beckenhaube, das Visier steht nach oben
  const helm = mesh(kopf, new THREE.SphereGeometry(0.128, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), M.stahl)
  helm.scale.set(1.02, 1.42, 0.98)
  helm.position.set(0.008, 0.028, 0)
  glied(kopf, M.kette, V(0.03, -0.17, 0), V(0.022, 0.03, 0), 0.14, 0.116, true)
  const visier = mesh(kopf, new THREE.ConeGeometry(0.115, 0.17, 14, 1, true, Math.PI * 0.95, Math.PI * 1.1), M.platte)
  visier.position.set(-0.075, 0.185, 0)
  visier.rotation.z = 0.75
  gesicht(kopf)
  for (const { ober, unter } of mensch.arme) {
    kugel(ober, M.platte, auf(0.01), 0.115, 1.1, 0.8, 1.1)
    glied(ober, M.platte, auf(0.01), auf(0.12), 0.105, 0.082, true)
    glied(unter, farbe, auf(0.03), auf(ARM[1] * 0.75), 0.064, 0.054)
    kugel(unter, M.platte, auf(0), 0.066, 1.1, 0.8, 1.1)
    glied(unter, M.platte, auf(ARM[1] * 0.72), auf(ARM[1] * 0.95), 0.062, 0.05, true)
  }
  for (const { unter } of mensch.beine) {
    kugel(unter, M.platte, auf(0), 0.082, 1.15, 1, 1)
    glied(unter, M.stahl, auf(0.04), auf(BEIN[1] * 0.85), 0.08, 0.066)
  }
  mensch.verschmelzen()
  mensch.figur.scale.setScalar(1.04)
  return kaempfer(mensch, Math.random() < 0.35 ? 'axt' : 'schwert', 0.95)
}

/** Späher: Gambeson, Gugel und Kappe, dazu eine leichte Armbrust und das Horn am Gürtel. */
export function spaeher() {
  const mensch = new Mensch()
  const { rumpf, kopf, becken } = mensch
  const wams = wahl(M.gambeson)
  const kragen = wahl(M.gugel)
  grundkoerper(mensch, { oberteil: wams, aermel: wams, hose: M.hose, hand: M.leder, rock: 0.4 })
  for (let i = -2; i <= 2; i++) glied(rumpf, M.leder, V(-0.185, 0.02, i * 0.045), V(-0.178, 0.4, i * 0.05), 0.003)
  gugel(rumpf, kragen)
  // Gewickeltes Tuch um den Kopf
  const tuch = mesh(kopf, new THREE.SphereGeometry(0.122, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), kragen)
  tuch.position.set(0.012, 0.035, 0)
  tuch.scale.set(1.02, 0.95, 0.98)
  for (const r of [-0.12, 0.14]) {
    const w = mesh(kopf, new THREE.TorusGeometry(0.108, 0.026, 8, 22).rotateX(Math.PI / 2), kragen)
    w.position.set(0.008, 0.062, 0)
    w.rotation.x = r
  }
  gesicht(kopf)
  // Horn, Bolzentasche, Handschuhe
  for (let i = 0; i < 5; i++) glied(becken, M.stroh, V(-0.1 + i * 0.03, -0.06 - Math.sin(i * 0.8) * 0.05, 0.21), V(-0.07 + i * 0.03, -0.06 - Math.sin((i + 1) * 0.8) * 0.05, 0.21), 0.012 + i * 0.006, 0.018 + i * 0.006)
  mesh(becken, new THREE.BoxGeometry(0.12, 0.2, 0.07), M.leder).position.set(0.02, -0.1, -0.21)
  for (const { unter } of mensch.arme) glied(unter, M.leder, auf(0.08), auf(ARM[1] * 0.95), 0.066, 0.05, true)
  mensch.verschmelzen()
  return kaempfer(mensch, 'armbrust')
}

/** Malrecs Spion: dunkler Kapuzenmantel, langes Messer, unauffällig unter den Leuten. */
export function spion() {
  const mensch = new Mensch()
  const { rumpf, kopf } = mensch
  grundkoerper(mensch, { oberteil: M.tuch, aermel: M.tuch, hose: M.hose, hand: M.leder, rock: 0.75 })
  const kapuze = mesh(kopf, new THREE.SphereGeometry(0.13, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.7).rotateZ(-1), M.schwarz)
  kapuze.scale.set(1, 1.12, 0.98)
  kapuze.position.set(0.014, 0.012, 0)
  glied(kopf, M.schwarz, V(0.005, -0.15, 0), V(-0.012, -0.015, 0), 0.12, 0.1, true)
  kugel(rumpf, M.rot, V(-0.17, 0.44, 0.07), 0.02) // Malrecs Farbe, nur eine kleine Nadel
  mensch.verschmelzen()
  return kaempfer(mensch, 'schwert', 0.45)
}

/** Gibt einer Figur ihre Waffe und bewegt beides gemeinsam. */
function kaempfer(mensch, waffe, laenge = 0.72) {
  const armbrust = waffe === 'armbrust'
  const bogen = waffe === 'bogen' ? new Bogen() : armbrust ? new Armbrust() : null
  const schwert = bogen ? null : waffe === 'speer' ? speer() : waffe === 'axt' ? axt() : klinge(laenge)
  mensch.koerper.add(bogen ? bogen.gruppe : schwert)
  let schild = null
  if (waffe === 'speer') {
    schild = new THREE.Group()
    mesh(schild, new THREE.SphereGeometry(0.75, 28, 8, 0, Math.PI * 2, 0, 0.6).rotateZ(Math.PI / 2).translate(0.66, 0, 0), M.bronze)
    mesh(schild, new THREE.TorusGeometry(0.42, 0.022, 8, 28).rotateY(Math.PI / 2).translate(0.04, 0, 0), M.gold)
    kugel(schild, M.gold, V(-0.09, 0, 0), 0.08, 0.6, 1, 1)
    mensch.koerper.add(schild)
  }
  if (waffe === 'schild') {
    // Langer Dreiecksschild mit Wappen
    schild = new THREE.Group()
    const form = new THREE.Shape()
    form.moveTo(-0.28, 0.36)
    form.lineTo(0.28, 0.36)
    form.quadraticCurveTo(0.3, -0.15, 0, -0.5)
    form.quadraticCurveTo(-0.3, -0.15, -0.28, 0.36)
    mesh(schild, new THREE.ExtrudeGeometry(form, { depth: 0.04, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-0.06, 0, 0), M.dunkel)
    const feld = mesh(schild, new THREE.ShapeGeometry(form).scale(0.75, 0.75, 1).rotateY(-Math.PI / 2).translate(-0.065, 0.03, 0), M.rot)
    feld.renderOrder = 1
    kugel(schild, M.gold, V(-0.075, 0.08, 0), 0.06, 0.5, 1.3, 1)
    mensch.koerper.add(schild)
  }
  return {
    figur: mensch.figur,
    mensch,
    bewege(zustand) {
      const p = zustand.pose ?? bewegungsPose({ ...zustand, armbrust })
      // Schlafend liegt die Waffe neben der Hand.
      if (zustand.ruht) {
        mensch.setzePose(p)
        const wo = bogen ? bogen.gruppe : schwert
        wo.position.set(0.1, zustand.ruht === 'sitzt' ? 0.05 : 0.7, -0.5)
        wo.quaternion.setFromUnitVectors(OBEN, zustand.ruht === 'sitzt' ? V(-1, 0.02, 0.1) : V(0.02, 1, 0.05).normalize())
        schild?.position.set(0.05, zustand.ruht === 'sitzt' ? 0.3 : 0.8, 0.62)
        return
      }
      const schlaegt = (zustand.schlag ?? -1) >= 0
      if (!bogen && (waffe !== 'speer' || !schlaegt)) p.haende[1].add(V(-0.12, 0.12, 0)) // Waffe griffbereit
      const deckt = zustand.deckung > 0
      if (schild) p.haende[0].set(p.huefte.x - (deckt ? 0.46 : 0.36), p.huefte.y + (deckt ? 0.42 : 0.24), deckt ? 0.08 : 0.2)
      mensch.setzePose(p)
      const [links, rechts] = mensch.haende
      if (bogen) {
        bogen.setze(links, armbrust ? V(0, 1, 0) : p.bogen.achse, V(1, armbrust ? -0.25 : 0, 0), p.bogen.gespannt ? rechts : null, zustand.zielen > 0.5)
      } else {
        schwert.position.copy(rechts)
        schild?.position.copy(links).add(V(-0.06, 0, 0))
        const dir = waffe === 'speer' ? (schlaegt ? V(-1, -0.04, 0.12) : V(-0.06, 1, 0)) : schlaegt ? rechts.clone().sub(mensch.schultern[1]).add(V(-0.1, 0.35, 0)) : deckt && !schild ? V(-0.1, 0.5, 0.86) : V(-0.8, 0.45, 0)
        schwert.quaternion.setFromUnitVectors(OBEN, dir.normalize())
      }
    },
  }
}

// Oberteil, Ärmel
const KLEIDUNG = {
  baeuerin: [0x5b4a5e, 0x8c8371],
  junge: [0x6b5a35, 0x6b5a35],
  schmied: [0x3f464a, 0x7b7466],
  heilerin: [0x3f5a4c, 0x8a8468],
  mueller: [0x8a8270, 0x9c9480],
  alter: [0x4c4238, 0x6b6253],
  marktfrau: [0x7a3f2c, 0xb3a17d],
  muellerin: [0xa0977f, 0x8c8371],
  magd: [0x4d5a6b, 0xa69a7c],
  wirt: [0x6b4a2e, 0xb5aa8c],
  fischer: [0x3f5059, 0x5d6a63],
  knecht: [0x6a6440, 0x8a7a55],
  wirtin: [0x6b3a2e, 0xb5aa8c],
  kind: [0x7a5a3a, 0x7a5a3a],
  haendler: [0x2f4a3c, 0xa08048],
  waffenhaendler: [0x3c3430, 0x5a4a3c],
  ruestungshaendlerin: [0x5a3c4a, 0x7a6a5a],
  moench: [0x4a3f33, 0x4a3f33],
  kraehe: [0x1f2126, 0x2a2c31],
  gefangener: [0x4f4a42, 0x5e574c],
  buerger: [0x2c3444, 0x3a4152],
  buergerin: [0x4a2f3a, 0x6b5560],
  adliger: [0x3a1f3f, 0x7a5a2c],
  dame: [0x24474a, 0x8a7a4c],
  bettler: [0x403a30, 0x4a4338],
  schmuggler: [0x2a3028, 0x4a3524],
  koenig: [0x5a1f24, 0x9a7a3a],
  prinzessin: [0x2f4a78, 0xb8a878],
  diener: [0x1f3358, 0xa89a78],
  priester: [0x5a5448, 0x8a7a4c],
  bote: [0x1c1a1c, 0x3a1614],
  elara: [0x2c3b33, 0x46564a],
  brennar: [0x3b3430, 0x6b5a48],
  darian: [0x4a4636, 0x5a4c3a],
  serik: [0x2a2622, 0x6b2226],
}
const FRAUEN = ['elara', 'baeuerin', 'heilerin', 'marktfrau', 'muellerin', 'magd', 'ruestungshaendlerin', 'buergerin', 'dame', 'wirtin', 'prinzessin']
const LANG = { alter: 0.5, moench: 0.85, wirt: 0.4, haendler: 0.45, kraehe: 0.8, buerger: 0.6, adliger: 0.7, bettler: 0.5, koenig: 0.8, priester: 0.85, bote: 0.7, diener: 0.4 }

/** Werkzeuge für den Alltag. Jedes zeigt mit +y vom Griff weg, die Hand sitzt bei y = 0. */
function werkzeuge(art) {
  const g = {}
  const neu = (name, bau) => {
    const w = new THREE.Group()
    bau(w)
    w.visible = false
    w.traverse((o) => o.isMesh && (o.castShadow = true))
    g[name] = w
  }
  if (art === 'schmied' || art === 'brennar') {
    neu('hammer', (w) => {
      glied(w, M.leder, V(0, -0.05, 0), V(0, 0.36, 0), 0.016)
      mesh(w, new THREE.BoxGeometry(0.07, 0.08, 0.16), M.stahl).position.y = 0.36
    })
  }
  neu('hacke', (w) => {
    glied(w, stoff(0x6a5038), V(0, -0.35, 0), V(0, 0.95, 0), 0.018)
    mesh(w, new THREE.BoxGeometry(0.2, 0.05, 0.08), M.stahl).position.set(-0.08, 0.93, 0)
  })
  neu('besen', (w) => {
    glied(w, stoff(0x6a5038), V(0, -0.25, 0), V(0, 1.05, 0), 0.016)
    glied(w, M.stroh, V(0, 1.02, 0), V(0, 1.3, 0), 0.03, 0.09)
  })
  neu('angel', (w) => {
    glied(w, stoff(0x5a4430), V(0, -0.2, 0), V(0, 2.3, 0), 0.016, 0.006)
  })
  neu('napf', (w) => {
    mesh(w, new THREE.SphereGeometry(0.075, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), stoff(0x6b4a2e)).position.y = 0.06
    mesh(w, new THREE.CircleGeometry(0.068, 14).rotateX(-Math.PI / 2), stoff(0xa08a5a)).position.y = 0.045
  })
  neu('sack', (w) => {
    kugel(w, M.stroh, V(0, 0.05, 0), 0.2, 1.4, 0.8, 0.9)
  })
  neu('korb', (w) => {
    mesh(w, new THREE.CylinderGeometry(0.16, 0.12, 0.16, 12, 1, true), stoff(0x8a6a3c)).position.y = -0.14
    mesh(w, new THREE.CircleGeometry(0.15, 12).rotateX(-Math.PI / 2), stoff(0x7a3a24)).position.y = -0.08
    mesh(w, new THREE.TorusGeometry(0.15, 0.01, 4, 16, Math.PI), stoff(0x8a6a3c))
  })
  neu('krug', (w) => {
    mesh(w, new THREE.CylinderGeometry(0.045, 0.05, 0.14, 10), stoff(0x8a7a5a)).position.y = 0.04
  })
  return g
}

/** Dorfbewohner und Gefangene. art: siehe KLEIDUNG */
export function dorfbewohner(art) {
  const mensch = new Mensch()
  const { kopf, rumpf, becken } = mensch
  const farbe = KLEIDUNG[art]
  const frau = FRAUEN.includes(art)
  const breit = { schmied: 1.16, wirt: 1.16, brennar: 1.24, darian: 1.08, serik: 1.1 }[art] ?? 1
  grundkoerper(mensch, {
    oberteil: stoff(farbe[0]),
    aermel: stoff(farbe[1]),
    hose: M.hose,
    rock: art === 'elara' ? 0.8 : frau ? 0.62 : (LANG[art] ?? 0.25),
    breite: breit,
  })
  if (art === 'moench' || art === 'kraehe' || art === 'elara') {
    const kutte = mesh(kopf, new THREE.SphereGeometry(0.13, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.7).rotateZ(-1.05), stoff(farbe[0]))
    kutte.position.set(0.015, 0.01, 0)
    glied(rumpf, M.leder, V(0, 0.02, 0), V(0, 0.06, 0), 0.19, 0.19, true).scale.set(0.8, 1, 1)
  } else if (frau) {
    const tuch = mesh(kopf, new THREE.SphereGeometry(0.125, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.7).rotateZ(-1), M.stroh)
    tuch.position.set(0.012, 0.01, 0)
  } else {
    const haar = mesh(kopf, new THREE.SphereGeometry(0.115, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55).rotateZ(-0.6), art === 'junge' ? M.stroh : art === 'darian' ? M.baerte[3] : M.haar)
    haar.position.set(0.012, 0.025, 0)
  }
  if (art === 'elara') {
    // Langer Umhang, silbernes Haar unter der Kapuze, Kräutertasche und ein Anhänger aus grünem Stein
    mesh(rumpf, new THREE.CylinderGeometry(0.2, 0.46, 1.36, 20, 1, true, 0.25, Math.PI - 0.5), stoff(0x1f2a24)).position.set(0.04, -0.12, 0)
    for (const s of [-1, 1]) kugel(kopf, stoff(0xc8c4bc), V(-0.02, -0.08, s * 0.08), 0.05, 0.8, 1.8, 0.6)
    kugel(rumpf, new THREE.MeshStandardMaterial({ color: 0x3fa070, emissive: 0x1d5a3a, emissiveIntensity: 0.8, roughness: 0.3 }), V(-0.19, 0.42, 0), 0.026)
    const tasche = mesh(becken, new THREE.BoxGeometry(0.1, 0.16, 0.16), M.leder)
    tasche.position.set(0, -0.12, 0.22)
  }
  if (art === 'brennar') {
    // Grauer Vollbart, Glatze, Lederschürze und breite Unterarme
    kugel(kopf, M.baerte[2], V(-0.06, -0.1, 0), 0.085, 0.85, 1.3, 1)
    kugel(kopf, M.haut, V(0.012, 0.035, 0), 0.105, 1, 0.9, 1)
    mesh(rumpf, new THREE.BoxGeometry(0.03, 0.62, 0.3), M.leder).position.set(-0.17, 0.12, 0)
    for (const { unter } of mensch.arme) glied(unter, M.leder, auf(0.1), auf(ARM[1] * 0.8), 0.066, 0.058)
  }
  if (art === 'darian') {
    // Abgewetzter Gambeson, eine Narbe über dem Auge, ein altes Schwert an der Hüfte
    kugel(rumpf, M.gambeson[1], V(-0.02, 0.3, 0), 0.19, 0.95, 1.25, 1.1)
    mesh(kopf, new THREE.BoxGeometry(0.004, 0.08, 0.012), stoff(0x7a3a30)).position.set(-0.096, 0.03, 0.04)
    kugel(kopf, M.baerte[0], V(-0.07, -0.08, 0), 0.06, 0.6, 0.8, 1)
    const scheide = glied(becken, M.leder, V(0.02, -0.05, 0.24), V(0.18, -0.75, 0.26), 0.025)
    scheide.castShadow = true
  }
  if (art === 'serik') {
    // Kurzer schwarzer Bart, rote Schärpe, goldener Ring im Ohr
    kugel(kopf, M.baerte[3], V(-0.07, -0.08, 0), 0.07, 0.7, 1, 1)
    glied(rumpf, M.brigantine, V(0.1, 0.05, 0.19), V(-0.1, 0.5, -0.19), 0.06, 0.05)
    kugel(kopf, M.gold, V(0, -0.02, 0.1), 0.014)
  }
  if (art === 'koenig' || art === 'prinzessin') {
    const gross = art === 'koenig' ? 1 : 0.75
    glied(kopf, M.gold, V(0.01, 0.07, 0), V(0.01, 0.07 + 0.04 * gross, 0), 0.116, 0.12, true)
    for (let i = 0; i < 6; i++) kugel(kopf, M.gold, V(0.01 + Math.cos(i * 1.05) * 0.12, 0.07 + 0.065 * gross, Math.sin(i * 1.05) * 0.12), 0.018 * gross, 1, 2, 1)
  }
  if (art === 'koenig') kugel(kopf, M.haar, V(-0.06, -0.12, 0), 0.07, 0.8, 1.4, 1)
  if (art === 'alter' || art === 'fischer') kugel(kopf, M.haar, V(-0.06, -0.12, 0), 0.07, 0.8, art === 'alter' ? 1.7 : 1, 1)
  if (art === 'fischer') glied(kopf, stoff(0x5a5440), V(0.01, 0.06, 0), V(0.01, 0.13, 0), 0.13, 0.1)
  if (art === 'wirt' || art === 'marktfrau') mesh(rumpf, new THREE.BoxGeometry(0.02, 0.46, 0.3), stoff(0xd8cfb8)).position.set(-0.168, 0.0, 0)
  if (art === 'schmied') {
    kugel(kopf, M.haar, V(-0.055, -0.085, 0), 0.065, 0.8, 1.1, 1)
    mesh(rumpf, new THREE.BoxGeometry(0.02, 0.42, 0.26), M.leder).position.set(-0.165, 0.18, 0)
  }
  mensch.verschmelzen()
  if (art === 'junge' || art === 'kind') mensch.figur.scale.setScalar(0.74)
  if (art === 'brennar') mensch.figur.scale.setScalar(1.06)
  const teile = werkzeuge(art)
  for (const w of Object.values(teile)) mensch.koerper.add(w)
  let bett = null
  /** Setzt ein Werkzeug an die Hand: richtung zeigt vom Griff weg. */
  const halte = (name, hand, richtung) => {
    const w = teile[name]
    if (!w) return
    w.visible = true
    w.position.copy(hand)
    w.quaternion.setFromUnitVectors(OBEN, richtung.normalize())
  }
  return {
    figur: mensch.figur,
    mensch,
    setzeStand(gerettet, t = 0) {
      mensch.setzePose(gerettet ? bewegungsPose({ t }) : POSEN.hocken)
    },
    /**
     * zustand wie bei bewegungsPose, dazu: pose (feste Pose statt Bewegung), liegt (0 bis 1, mit Decke),
     * halten: Werkzeug in der rechten Hand (hammer, hacke, besen, angel, sack, korb, krug), napf: Napf in der linken.
     */
    bewege(zustand) {
      const p = zustand.pose ?? bewegungsPose(zustand)
      mensch.setzePose(p)
      const liegt = zustand.liegt ?? 0
      mensch.koerper.rotation.z = -1.52 * liegt
      mensch.koerper.position.set(-0.85 * liegt, 0.2 * liegt, 0)
      if (liegt > 0.5 && !bett) {
        bett = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 1.15, 14, 1, true, Math.PI, Math.PI).rotateZ(-Math.PI / 2), stoff(0x5a4a3a))
        bett.scale.set(1, 0.85, 1)
        bett.position.set(-0.28, 0.08, 0)
        mensch.figur.add(bett)
      }
      if (bett) bett.visible = liegt > 0.8
      for (const w of Object.values(teile)) w.visible = false
      const [links, rechts] = mensch.haende
      const schulter = mensch.schultern[1]
      const halten = zustand.halten ?? ((zustand.schlag ?? -1) >= 0 && teile.hammer ? 'hammer' : null)
      if (halten === 'hammer') halte('hammer', rechts, rechts.clone().sub(schulter).add(V(-0.1, 0.35, 0)))
      else if (halten === 'hacke') halte('hacke', rechts, rechts.clone().sub(schulter).add(V(-0.2, 0.5, 0)))
      else if (halten === 'besen') halte('besen', rechts, V(-0.5, -1, (links.z - rechts.z) * 2))
      else if (halten === 'angel') halte('angel', rechts, V(-1, 0.8 + Math.sin((zustand.t ?? 0) * 0.9) * 0.05, 0))
      else if (halten === 'sack') halte('sack', schulter.clone().add(V(0.02, 0.12, 0)), V(0, 1, 0))
      else if (halten === 'korb') halte('korb', links, V(0, 1, 0))
      else if (halten === 'krug') halte('krug', rechts, V(0, 1, 0))
      if (zustand.napf) halte('napf', links, V(0, 1, 0))
    },
  }
}
