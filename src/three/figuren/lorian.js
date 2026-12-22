import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { lederTextur, zufall } from '../helfer.js'
import { ARM, BEIN, Mensch, OBEN, V, glied, kugel, mesh, verschmelze } from './mensch.js'
import { POSEN } from './posen.js'
import { Armbrust, Bogen, waffenModell } from './waffen.js'

const lerpZahl = (a, b, f) => a + (b - a) * f
const zwischen = (a, b, f) => a.clone().lerp(b, f)

/** Lorian Schattenfels mit seiner Startausrüstung. */
export function lorian(pose = 'stehen') {
  const mensch = new Mensch()
  const { figur, rumpf, kopf } = mensch
  const narben = lederTextur(17)
  const stoff = (color, roughness = 0.95) => new THREE.MeshStandardMaterial({ color, roughness, side: THREE.DoubleSide })
  const haut = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness, bumpMap: narben, map: narben, bumpScale: 1.5, side: THREE.DoubleSide })
  const M = {
    ruestung: haut(0x4b443e, 0.5),
    kante: haut(0x2c2723, 0.55),
    leder: haut(0x6d4a30, 0.65),
    aermel: stoff(0x6a6656),
    kapuze: stoff(0x414a40),
    hose: stoff(0x33332f),
    rock: stoff(0x59483a),
    rockGrau: stoff(0x3d423f),
    stiefel: haut(0x3f3831, 0.6),
    knochen: new THREE.MeshStandardMaterial({ color: 0x85765c, roughness: 0.7 }),
    schwarz: stoff(0x060606),
    hand: stoff(0x9a6e54, 0.8),
    pfeil: stoff(0x8a6a45),
    feder: stoff(0x8d8675),
    stahl: new THREE.MeshStandardMaterial({ color: 0xaab0b5, roughness: 0.35, metalness: 0.85 }),
    pergament: stoff(0xc7ab78),
    platte: new THREE.MeshStandardMaterial({ color: 0x4a4d52, roughness: 0.42, metalness: 0.8, bumpMap: narben, bumpScale: 1.2, side: THREE.DoubleSide }),
    umhang: new THREE.MeshStandardMaterial({ color: 0x1f2320, roughness: 0.95, side: THREE.FrontSide }),
    futter: new THREE.MeshStandardMaterial({ color: 0x6e2216, roughness: 0.95, side: THREE.BackSide }),
  }


  // ---------- Oberkörper mit Lederrüstung ----------
  const drehkoerper = (mat, profil) => {
    const m = mesh(rumpf, new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 36), mat)
    m.scale.set(0.74, 1, 1)
    return m
  }
  drehkoerper(M.ruestung, [[0.165, 0.2], [0.185, 0.28], [0.212, 0.4], [0.214, 0.48], [0.185, 0.56], [0.12, 0.615], [0.06, 0.64]])
  for (let i = 0; i < 4; i++) {
    // überlappende Bauchschienen
    const y = 0.045 + i * 0.05
    drehkoerper(i % 2 ? M.kante : M.ruestung, [[0.172, y + 0.07], [0.187 - i * 0.002, y], [0.178, y - 0.004]])
  }
  for (const s of [-1, 1]) {
    // Nietenreihe am unteren Rand des Brustpanzers
    for (let i = 0; i < 5; i++) {
      const w = (0.26 + i * 0.2) * s
      kugel(rumpf, M.stahl, V(-Math.cos(w) * 0.153, 0.325, Math.sin(w) * 0.202), 0.0065)
    }
  }
  const ring = (mat, y, schraege, dicke, rx, rz) => {
    const punkte = Array.from({ length: 24 }, (_, i) => {
      const w = (i / 24) * Math.PI * 2
      return V(-Math.cos(w) * rx, y + Math.sin(w) * schraege, Math.sin(w) * rz)
    })
    return mesh(rumpf, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte, true), 60, dicke, 6, true), mat)
  }
  ring(M.leder, 0.42, -0.15, 0.013, 0.178, 0.225)
  ring(M.kante, 0.4, 0.15, 0.012, 0.176, 0.223)
  for (const [y, z, w] of [[0.44, 0.06, 0.6], [0.36, -0.06, -0.6]]) {
    const schnalle = mesh(rumpf, new THREE.TorusGeometry(0.02, 0.004, 6, 4).rotateZ(Math.PI / 4).rotateY(Math.PI / 2), M.stahl)
    schnalle.position.set(-0.183, y, z)
    schnalle.rotation.x = w
  }
  const guertel = mesh(rumpf, new THREE.CylinderGeometry(0.188, 0.192, 0.055, 36, 1, true), M.leder)
  guertel.scale.x = 0.78
  guertel.position.y = 0.03
  mesh(rumpf, new THREE.TorusGeometry(0.026, 0.006, 8, 4).rotateZ(Math.PI / 4).rotateY(Math.PI / 2), M.stahl).position.set(-0.153, 0.03, 0)
  const tasche = mesh(rumpf, new RoundedBoxGeometry(0.06, 0.1, 0.1, 3, 0.015), M.leder)
  tasche.position.set(-0.08, 0, 0.19)
  tasche.rotation.y = 0.9
  kugel(mensch.becken, M.hose, V(), 0.17, 0.82, 0.75, 1)

  // ---------- Jagddolch an der rechten Hüfte ----------
  // Der Griff ist eine eigene Gruppe, weil er beim Ziehen verschwindet.
  const dolch = new THREE.Group()
  dolch.position.set(0.0, 0.03, -0.215)
  dolch.rotation.set(0.12, 0, -0.35)
  rumpf.add(dolch)
  glied(dolch, M.kante, V(0, -0.24, 0), V(0, 0, 0), 0.008, 0.024).scale.z = 0.5
  glied(dolch, M.stahl, V(0, -0.01, 0), V(0, 0.012, 0), 0.026).scale.z = 0.6
  const griff = new THREE.Group()
  mesh(griff, new THREE.BoxGeometry(0.085, 0.014, 0.022), M.stahl).position.y = 0.02
  glied(griff, M.leder, V(0, 0.02, 0), V(0, 0.12, 0), 0.013, 0.015)
  kugel(griff, M.stahl, V(0, 0.128, 0), 0.018)

  // ---------- Rucksack mit Karte ----------
  const sack = mesh(rumpf, new RoundedBoxGeometry(0.15, 0.29, 0.24, 4, 0.045), M.leder)
  sack.position.set(0.215, 0.26, 0.055)
  const klappe = mesh(rumpf, new RoundedBoxGeometry(0.165, 0.12, 0.25, 4, 0.04), M.kante)
  klappe.position.set(0.22, 0.36, 0.055)
  for (const dz of [-0.06, 0.06]) {
    mesh(rumpf, new THREE.BoxGeometry(0.01, 0.17, 0.02), M.leder).position.set(0.303, 0.31, 0.055 + dz)
    mesh(rumpf, new THREE.BoxGeometry(0.014, 0.025, 0.028), M.stahl).position.set(0.306, 0.27, 0.055 + dz)
  }
  glied(rumpf, M.pergament, V(0.225, 0.45, -0.1), V(0.225, 0.45, 0.21), 0.03)
  glied(rumpf, M.schwarz, V(0.225, 0.45, -0.102), V(0.225, 0.45, 0.212), 0.012)
  for (const z of [0, 0.11]) glied(rumpf, M.leder, V(0.225, 0.45, z - 0.008), V(0.225, 0.45, z + 0.008), 0.033)

  // ---------- Köcher mit 20 Pfeilen über der rechten Schulter ----------
  const kUnten = V(0.21, 0.08, -0.13)
  const kOben = V(0.21, 0.58, -0.2)
  const richtung = kOben.clone().sub(kUnten).normalize()
  glied(rumpf, M.leder, kUnten, kOben, 0.05, 0.068, true)
  kugel(rumpf, M.leder, kUnten, 0.05, 1, 0.5, 1)
  for (const f of [0.1, 0.55, 0.97]) {
    const m = zwischen(kUnten, kOben, f)
    const r = 0.054 + f * 0.018
    glied(rumpf, M.kante, m.clone().addScaledVector(richtung, -0.014), m.clone().addScaledVector(richtung, 0.014), r)
  }
  // ---------- Kopf: Kapuze und Knochenmaske ----------
  glied(rumpf, M.kapuze, V(0, 0.56, 0), V(-0.01, 0.76, 0), 0.08, 0.07)
  kugel(kopf, M.schwarz, V(0.01, 0, 0), 0.105, 1, 1.15, 0.9)

  const maske = new THREE.SphereGeometry(0.105, 48, 40)
  const mp = maske.attributes.position
  for (let i = 0; i < mp.count; i++) {
    let x = mp.getX(i)
    let y = mp.getY(i) * 1.28
    let z = mp.getZ(i) * 0.86
    const unten = THREE.MathUtils.smoothstep(-y, 0, 0.13)
    z *= 1 - unten * 0.45 // spitz zulaufendes Kinn
    if (x < 0) {
      x -= Math.exp(-((z / 0.014) ** 2)) * 0.02 * THREE.MathUtils.smoothstep(0.05 - Math.abs(y + 0.005), 0, 0.04) // Nasengrat
      const auge = Math.exp(-(((Math.abs(z) - 0.038) / 0.02) ** 2) - ((y - 0.028) / 0.016) ** 2)
      x += auge * 0.018
    } else {
      x *= 0.15
    }
    mp.setXYZ(i, x, y, z)
  }
  maske.computeVertexNormals()
  mesh(kopf, maske, M.knochen).position.set(-0.022, -0.01, 0)
  for (const s of [-1, 1]) {
    const auge = kugel(kopf, M.schwarz, V(-0.104, 0.017, s * 0.037), 0.02, 0.6, 0.42, 1)
    auge.rotation.x = s * -0.35
    for (let i = 0; i < 3; i++) {
      const schlitz = mesh(kopf, new THREE.BoxGeometry(0.02, 0.05 - i * 0.008, 0.0035), M.schwarz)
      schlitz.position.set(-0.107 + i * 0.008, -0.068 + i * 0.006, s * (0.01 + i * 0.011))
      schlitz.rotation.z = 0.45
    }
  }

  // Kapuze aus einem Stück, hinten oben weich zu einem Zipfel gezogen
  const kapuze = new THREE.SphereGeometry(0.165, 44, 32, 0, Math.PI * 2, 0, Math.PI * 0.73).scale(1.05, 1, 0.9).rotateZ(-1.2)
  const kp = kapuze.attributes.position
  const punkt = V()
  const hinten = V(0.7, 0.72, 0).normalize()
  for (let i = 0; i < kp.count; i++) {
    punkt.fromBufferAttribute(kp, i)
    const zug = Math.max(0, punkt.clone().normalize().dot(hinten)) ** 4
    punkt.addScaledVector(hinten, zug * 0.045)
    if (punkt.y > 0 && punkt.x < 0) punkt.y += 0.018 * (1 - Math.min(1, Math.abs(punkt.z) / 0.08))
    punkt.y *= 1.03
    kp.setXYZ(i, punkt.x, punkt.y, punkt.z)
  }
  kapuze.computeVertexNormals()
  mesh(kopf, kapuze, M.kapuze).position.set(0.005, 0.015, 0)
  for (const [y, r, d] of [[0.655, 0.088, 0.034], [0.625, 0.115, 0.036], [0.595, 0.14, 0.03]]) {
    // Stofffalten um Hals und Schultern
    const falte = mesh(rumpf, new THREE.TorusGeometry(r, d, 12, 40).rotateX(Math.PI / 2), M.kapuze)
    falte.position.set(-0.005, y, 0)
    falte.rotation.z = 0.12
    falte.scale.set(0.86, 0.9, 1.12)
  }


  // ---------- Arme: lokal von der Schulter bzw. vom Ellbogen entlang +y ----------
  const auf = (y) => V(0, y, 0)
  for (const [seite, { ober, unter }] of mensch.arme.entries()) {
    if (seite === 0) {
      // Die linke Schulter trägt genieteten Stahl.
      kugel(ober, M.platte, auf(0.005), 0.112, 1, 0.92, 1)
      for (let i = 0; i < 3; i++) {
        const y = 0.05 + i * 0.05
        glied(ober, M.platte, auf(y + 0.062), auf(y), 0.113 - i * 0.006, 0.098 - i * 0.006, true)
        glied(ober, M.stahl, auf(y + 0.058), auf(y + 0.064), 0.114 - i * 0.006, 0.114 - i * 0.006, true)
      }
    }
    kugel(ober, M.aermel, auf(0), 0.078)
    glied(ober, M.aermel, auf(0), auf(ARM[0]), 0.072, 0.054)
    kugel(ober, M.ruestung, auf(0), 0.096, 1, 0.95, 1)
    for (let i = 0; i < 3; i++) {
      // Schulterplatten, schuppenartig übereinander
      const y = ARM[0] * (0.08 + i * 0.19)
      glied(ober, i % 2 ? M.kante : M.ruestung, auf(y + 0.075), auf(y), 0.101 - i * 0.007, 0.083 - i * 0.006, true)
    }
    kugel(unter, M.aermel, auf(0), 0.056)
    glied(unter, M.aermel, auf(0), auf(ARM[1]), 0.055, 0.036)
    const u = auf(ARM[1] * 0.2)
    const v = auf(ARM[1] * 0.86)
    glied(unter, M.ruestung, u, v, 0.061, 0.044, true)
    for (const f of [0.05, 0.35, 0.65, 0.95]) {
      const r = 0.064 - f * 0.017
      glied(unter, M.leder, zwischen(u, v, f - 0.03), zwischen(u, v, f + 0.03), r, r - 0.001)
    }
    kugel(unter, M.hand, auf(ARM[1]), 0.042, 1, 0.9, 1)
  }

  // ---------- Beine ----------
  for (const { ober, unter, fuss } of mensch.beine) {
    glied(ober, M.hose, auf(0), auf(BEIN[0]), 0.105, 0.075)
    kugel(unter, M.hose, auf(0), 0.077)
    glied(unter, M.stiefel, auf(BEIN[1] * 0.2), auf(BEIN[1]), 0.084, 0.06)
    for (const f of [0.28, 0.55, 0.82]) {
      const y = BEIN[1] * f
      glied(unter, M.leder, auf(y - 0.012), auf(y + 0.012), 0.09 - f * 0.024)
    }
    mesh(fuss, new RoundedBoxGeometry(0.25, 0.085, 0.098, 4, 0.04), M.stiefel).position.set(-0.06, -0.045, 0)
    kugel(fuss, M.stiefel, auf(0), 0.062)
  }
  mensch.verschmelzen()
  verschmelze(griff)
  dolch.updateMatrix()
  griff.applyMatrix4(dolch.matrix)
  rumpf.add(griff)

  // ---------- Pfeile im Köcher: als Instanzen, damit ihre Zahl änderbar ist ----------
  const schaefte = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0038, 0.0038, 1, 6).translate(0, -0.5, 0), M.pfeil, 20)
  const federn = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.02, 0.085).translate(0.012, -0.06, 0), M.feder, 60)
  for (const m of [schaefte, federn]) {
    m.castShadow = true
    m.frustumCulled = false
    rumpf.add(m)
  }
  for (let i = 0; i < 20; i++) {
    const w = i * 2.4
    const r = 0.054 * Math.sqrt((i + 0.5) / 20)
    const versatz = V(Math.cos(w) * r, 0, Math.sin(w) * r)
    const dir = richtung.clone().addScaledVector(versatz, 1.6).normalize()
    const laenge = 0.22 + ((i * 7) % 5) * 0.012
    const ende = kOben.clone().add(versatz).addScaledVector(richtung, -0.06).addScaledVector(dir, laenge)
    const drehung = new THREE.Quaternion().setFromUnitVectors(OBEN, dir)
    schaefte.setMatrixAt(i, new THREE.Matrix4().compose(ende, drehung, V(1, laenge, 1)))
    for (let k = 0; k < 3; k++) {
      const q = drehung.clone().multiply(new THREE.Quaternion().setFromAxisAngle(OBEN, (k * Math.PI * 2) / 3))
      federn.setMatrixAt(i * 3 + k, new THREE.Matrix4().compose(ende, q, V(1, 1, 1)))
    }
  }

  // ---------- Zerrissener Waffenrock ----------
  const r = zufall(5)
  const bahnen = []
  for (let lage = 0; lage < 2; lage++) {
    for (let i = 0; i < 12; i++) {
      const winkel = (i / 12) * Math.PI * 2 + lage * 0.26 // 0 = vorn
      const geo = new THREE.PlaneGeometry(1, 1, 4, 6)
      const m = mesh(mensch.koerper, geo, lage ? M.rockGrau : M.rock)
      m.frustumCulled = false
      bahnen.push({
        m, geo, winkel,
        vorn: Math.abs(Math.atan2(Math.sin(winkel), Math.cos(winkel))),
        fransen: Array.from({ length: 5 }, () => 0.72 + r() * 0.36),
        laenge: (lage ? 0.3 : 0.4) * (0.85 + r() * 0.3),
        weite: 0.015 * lage,
        phase: r() * 6,
      })
    }
  }
  // ---------- Halber Umhang über der linken Schulter, außen dunkel, innen rot ----------
  const [SP, ZE] = [8, 9]
  const tuchGeo = new THREE.PlaneGeometry(1, 1, SP, ZE)
  for (const m of [M.umhang, M.futter]) {
    const tuch = mesh(mensch.koerper, tuchGeo, m)
    tuch.frustumCulled = false
  }
  const risse = Array.from({ length: SP + 1 }, (_, i) => (i % 2 ? 0.78 : 0.95) + r() * 0.16)
  const saum = V()
  const wehen = (t) => {
    const p = tuchGeo.attributes.position
    const { laufwind = 0 } = mensch.pose
    for (let i = 0; i < p.count; i++) {
      const a = (i % (SP + 1)) / SP
      const v = (Math.floor(i / (SP + 1)) / ZE) * (Math.floor(i / (SP + 1)) === ZE ? risse[i % (SP + 1)] : 1)
      // Oben folgt er der Schulter von vorn über den Arm bis zum Nacken.
      const w = lerpZahl(-0.35, 2.55, a)
      saum.set(-Math.cos(w) * 0.115 + 0.045, 0.6 - 0.035 * Math.abs(Math.sin(w * 1.3)), 0.12 + Math.sin(w) * 0.125).applyMatrix4(rumpf.matrix)
      const weit = v * (0.13 + 0.1 * laufwind)
      const wind = v * v * (0.045 * Math.sin(t * 1.7 + a * 5 + v * 3) + 0.02 * Math.sin(t * 3.7 + a * 9)) * (1 + laufwind)
      const falte = Math.sin(a * 17) * 0.018 * Math.min(1, v * 3)
      saum.x += -Math.cos(w) * (weit * 0.5 + falte) + v * (0.12 + 0.42 * laufwind) + wind
      saum.z += Math.sin(w) * (weit + falte) + 0.05 * Math.min(1, v * 4) + wind * 0.4
      saum.y -= v * 0.98 * (1 - 0.18 * laufwind)
      p.setXYZ(i, saum.x, Math.max(0.05, saum.y), saum.z)
    }
    p.needsUpdate = true
    tuchGeo.computeVertexNormals()
  }

  const haengen = (t) => {
    wehen(t)
    const { huefte, rockVorn = 0 } = mensch.pose
    for (const { m, geo, winkel, vorn, fransen, laenge, weite, phase } of bahnen) {
      m.visible = vorn >= rockVorn
      if (!m.visible) continue
      // Der Stoff weicht dem Knie auf seiner Seite aus.
      const knie = mensch.knie[Math.sin(winkel) >= 0 ? 0 : 1]
      const druck = Math.max(0, Math.cos(winkel) * (huefte.x - knie.x) - 0.12) * 0.75
      const p = geo.attributes.position
      for (let i = 0; i < p.count; i++) {
        const spalte = i % 5
        const v = (Math.floor(i / 5) / 6) * fransen[spalte]
        const w = winkel + (spalte / 4 - 0.5) * 0.66 * (1 - v * 0.3)
        const wind = v * v * (0.022 * Math.sin(t * 1.9 + phase + v * 3) + 0.012 * Math.sin(t * 3.3 + phase * 2))
        const radius = 0.185 + weite + v * (0.085 + druck) + wind + Math.sin(spalte * 2.1) * 0.008
        p.setXYZ(i, huefte.x - Math.cos(w) * radius * 0.82, huefte.y + 0.03 - v * laenge * (1 - druck * 0.6), huefte.z + Math.sin(w) * radius * 1.04)
      }
      p.needsUpdate = true
      geo.computeVertexNormals()
    }
  }

  // ---------- Bogen in der linken, Klinge in der rechten Hand ----------
  const bogen = new Bogen({ haende: true })
  const armbrust = new Armbrust()
  const zweitdolch = waffenModell('dolch')
  mensch.koerper.add(bogen.gruppe, armbrust.gruppe, zweitdolch)
  let mitArmbrust = false
  const klingen = new Map()
  let hand = null // { id, bauart, modell }

  /** Bogen oder Armbrust: Daten aus AUSRUESTUNG. */
  const nimm = (daten) => {
    mitArmbrust = daten.bauart === 'armbrust'
    if (!mitArmbrust) bogen.nimm(daten)
  }
  /** Nahkampfwaffe wechseln. Nicht gezogen hängt sie an der linken Hüfte. */
  const zieh = (id, daten) => {
    if (hand) hand.modell.visible = false
    if (!klingen.has(id)) {
      const modell = waffenModell(daten.bauart, daten)
      mensch.koerper.add(modell)
      klingen.set(id, { id, bauart: daten.bauart, modell })
    }
    hand = klingen.get(id)
  }
  zieh('jagddolch', { bauart: 'dolch' })
  // An der Hüfte zeigt die Klinge nach hinten unten, der Bogen liegt flach auf dem Rucksack.
  const huefteOrt = V(-0.03, 0.05, 0.225)
  const huefteRichtung = V(0.5, -0.85, 0.12).normalize()
  const ruecken = { ort: V(0.345, 0.3, 0.03), achse: V(0.05, 0.9, 0.43), hinten: V(0.05, -0.43, 0.9) }
  const hin = (v) => v.clone().applyQuaternion(rumpf.quaternion)

  const setzePose = (p, { waffe = null, schlaegt = false, deckung = 0, pfeil = true, sehne = true } = {}) => {
    mensch.setzePose(p)
    const [links, rechts] = mensch.haende
    const fern = mitArmbrust ? armbrust : bogen
    bogen.gruppe.visible = !mitArmbrust
    armbrust.gruppe.visible = mitArmbrust
    const gespannt = p.bogen.gespannt && (sehne || mitArmbrust) ? rechts : null
    if (waffe) fern.setze(ruecken.ort.clone().applyMatrix4(rumpf.matrix), hin(ruecken.achse), hin(ruecken.hinten), null, pfeil)
    else fern.setze(links, p.bogen.achse, V(1, 0, 0), gespannt, pfeil)
    if (!pfeil) bogen.pfeil.visible = false
    bogen.faust.visible = !waffe

    const { modell, bauart, id } = hand
    griff.visible = !(waffe && id === 'jagddolch')
    modell.visible = Boolean(waffe) || id !== 'jagddolch'
    const beide = bauart === 'lang'
    if (waffe) {
      modell.position.copy(rechts)
      const ruhe = V(-0.62, 0.75, 0.22)
      const zeigt = schlaegt ? rechts.clone().sub(mensch.schultern[1]).add(V(-0.25, 0.3, 0)) : ruhe.lerp(V(-0.12, 0.62, 0.78), deckung)
      modell.quaternion.setFromUnitVectors(OBEN, zeigt.normalize())
    } else {
      modell.position.copy(huefteOrt).applyMatrix4(rumpf.matrix)
      modell.quaternion.setFromUnitVectors(OBEN, hin(huefteRichtung))
    }
    // Wer einhändig ficht, pariert links mit dem Jagddolch.
    zweitdolch.visible = Boolean(waffe) && !beide && id !== 'jagddolch'
    if (zweitdolch.visible) {
      griff.visible = false
      zweitdolch.position.copy(links)
      zweitdolch.quaternion.setFromUnitVectors(OBEN, V(-0.7, 0.62, -0.2).lerp(V(-0.15, 0.6, -0.78), deckung).normalize())
    }
  }
  const update = (t) => {
    haengen(t)
    rumpf.scale.x = 1 + Math.sin(t * 1.5) * 0.008 // ruhiges Atmen
  }
  const setzePfeile = (n) => {
    schaefte.count = Math.min(20, n)
    federn.count = schaefte.count * 3
  }
  setzePose(POSEN[pose])
  update(0)
  return { figur, mensch, bogen, nimm, zieh, setzePose, setzePfeile, update }
}
