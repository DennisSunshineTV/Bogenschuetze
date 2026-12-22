import * as THREE from 'three'
import { scheinTextur } from '../helfer.js'
import { OBEN, V, glied, kugel, mesh, verschmelze } from './mensch.js'

const mat = (color, roughness = 0.8, mehr) => new THREE.MeshStandardMaterial({ color, roughness, ...mehr })
const leder = mat(0x4a3220, 0.7)
const geflecht = mat(0x7a4526, 0.65)
const sehneMat = mat(0xcfc6b0)
const garn = mat(0x2a2620, 0.9)
const stahl = mat(0xaab0b5, 0.35, { metalness: 0.85 })
const schaft = mat(0x7c5630, 0.7)
const haut = mat(0xa87a5e, 0.75)
const handschuh = mat(0x7a4a22, 0.85)
const kappe = mat(0x2c2320, 0.5)
const federn = Object.fromEntries(
  Object.entries({ holz: 0xe9e6dc, schwer: 0x6d655a, durch: 0xb9c6d2, brand: 0x8c3b22, gift: 0x5f8a45, seil: 0xc9b27c, stern: 0x8fa8e8, bolzen: 0x9a4a3a }).map(([k, c]) => [k, mat(c, 1, { side: THREE.DoubleSide })]),
)
const pech = mat(0x1d1713, 1)
const glut = new THREE.MeshBasicMaterial({ color: 0xff8a2c })
const gift = mat(0x6fb63e, 0.3, { emissive: 0x2c5a12 })
const hanf = mat(0xb59a63, 1)
const sterneneisen = mat(0x9db8ff, 0.25, { emissive: 0x4a6cff, emissiveIntensity: 1.4 })

let schein = null
/** Flackernde Flamme für Brandpfeile und Brände. */
export function flamme(groesse, farbe = 0xff8a3a) {
  schein ??= scheinTextur()
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, color: farbe, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
  f.scale.set(groesse, groesse * 1.35, 1)
  return f
}

/** Pfeil entlang +y: Nocke bei 0, Spitze bei 0,82. art: siehe PFEILE in charakter/bogen.js. */
export function pfeilModell(art = 'holz') {
  if (art === 'bolzen') return bolzenModell()
  const g = new THREE.Group()
  const dick = art === 'schwer' ? 0.0075 : 0.0055
  glied(g, schaft, V(0, 0, 0), V(0, 0.8, 0), dick, dick, false, 6)
  glied(g, garn, V(0, -0.004, 0), V(0, 0.014, 0), dick + 0.0015, dick + 0.0015, false, 6)
  // Federn: vorn schmal, hinten breit, mit Garn umwickelt
  const form = new THREE.Shape()
  form.moveTo(0, 0.03)
  form.quadraticCurveTo(0.024, 0.026, 0.024, 0.045)
  form.quadraticCurveTo(0.021, 0.1, 0, 0.145)
  const fahne = new THREE.ShapeGeometry(form, 5)
  for (let i = 0; i < 3; i++) mesh(g, fahne.clone(), federn[art]).rotation.y = (i * Math.PI * 2) / 3
  for (let i = 0; i < 6; i++) glied(g, garn, V(0, 0.034 + i * 0.022, 0), V(0, 0.037 + i * 0.022, 0), dick + 0.001, dick + 0.001, false, 6)
  const spitze = (r, h, m = stahl, flach = 0.35, y = 0.79) => {
    const k = mesh(g, new THREE.ConeGeometry(r, h, 4).translate(0, h / 2, 0), m)
    k.position.y = y
    k.scale.z = flach
    return k
  }
  glied(g, art === 'stern' ? sterneneisen : stahl, V(0, 0.765, 0), V(0, 0.8, 0), dick + 0.003, dick + 0.002, false, 6)
  if (art === 'schwer') {
    spitze(0.03, 0.1)
    const hinten = spitze(0.03, 0.03, stahl, 0.35, 0.79)
    hinten.rotation.x = Math.PI
  } else if (art === 'durch') spitze(0.0095, 0.13, stahl, 1, 0.78)
  else if (art === 'brand') {
    kugel(g, pech, V(0, 0.75, 0), 0.02, 1, 2.1, 1)
    for (let i = 0; i < 3; i++) glied(g, glut, V(0, 0.725 + i * 0.022, 0), V(0, 0.731 + i * 0.022, 0), 0.021, 0.021, false, 8)
    spitze(0.012, 0.05)
  } else if (art === 'gift') {
    spitze(0.017, 0.07, gift)
    kugel(g, gift, V(0, 0.755, 0), 0.013, 1, 1.3, 1)
  } else if (art === 'seil') {
    spitze(0.012, 0.06)
    for (let i = 0; i < 3; i++) {
      const haken = mesh(g, new THREE.TorusGeometry(0.026, 0.004, 5, 8, Math.PI * 0.8).translate(0.026, 0, 0), stahl)
      haken.position.y = 0.78
      haken.rotation.y = (i * Math.PI * 2) / 3
    }
    for (let i = 0; i < 6; i++) glied(g, hanf, V(0, 0.62 + i * 0.012, 0), V(0, 0.629 + i * 0.012, 0), 0.013, 0.013, false, 8)
  } else if (art === 'stern') {
    spitze(0.02, 0.075, sterneneisen, 0.6)
    const kragen = mesh(g, new THREE.OctahedronGeometry(0.02), sterneneisen)
    kragen.position.y = 0.76
  } else spitze(0.014, 0.06)
  verschmelze(g)
  if (art === 'brand') {
    const f = flamme(0.3)
    f.position.y = 0.76
    g.add(f)
  }
  if (art === 'stern') {
    const f = flamme(0.22, 0x7f9bff)
    f.position.y = 0.78
    g.add(f)
  }
  return g
}

/** Armbrustbolzen: kurz und dick. Spitze wie beim Pfeil bei 0,82, damit er in Wänden gleich tief steckt. */
function bolzenModell() {
  const g = new THREE.Group()
  glied(g, schaft, V(0, 0.42, 0), V(0, 0.78, 0), 0.008, 0.008, false, 6)
  for (let i = 0; i < 2; i++) mesh(g, new THREE.PlaneGeometry(0.05, 0.1).translate(0, 0.49, 0), federn.bolzen).rotation.y = (i * Math.PI) / 2
  mesh(g, new THREE.ConeGeometry(0.014, 0.08, 4).translate(0, 0.81, 0), stahl)
  verschmelze(g)
  return g
}

// Halber Bogen vom Griff zur Spitze: [Richtung Schütze, Höhe]. Die Sehne greift am vorletzten Punkt an.
const FORMEN = {
  jagd: { linie: [[0, 0], [0, 0.1], [0.055, 0.32], [0.14, 0.52], [0.16, 0.6], [0.125, 0.67]], dick: 0.0165, flach: 1.15 },
  lang: { linie: [[0, 0], [0.004, 0.14], [0.055, 0.46], [0.135, 0.76], [0.165, 0.86], [0.165, 0.9]], dick: 0.0185, flach: 1 },
  krieg: { linie: [[0, 0], [0, 0.15], [0.06, 0.45], [0.15, 0.7], [0.17, 0.79], [0.12, 0.9]], dick: 0.0225, flach: 1.1, baender: [0.2, 0.32, 0.44, 0.56] },
  komposit: { linie: [[0, 0], [-0.025, 0.1], [0.015, 0.27], [0.12, 0.43], [0.165, 0.53], [0.08, 0.67]], dick: 0.0175, flach: 1.5, baender: [0.17, 0.4] },
  meister: { linie: [[0, 0], [-0.008, 0.13], [0.045, 0.4], [0.14, 0.63], [0.17, 0.73], [0.105, 0.85]], dick: 0.019, flach: 1.3, baender: [0.15, 0.17, 0.5, 0.52], zier: true },
}
const TIEFE = 0.17
/** Verschiebt einen Punkt des Bogens dorthin, wo er bei voller Spannung liegt. */
const biege = (p, hoch) => {
  const f = (p.y / hoch) ** 2
  p.x += 0.14 * f
  p.y *= 1 - 0.09 * f
  return p
}

/** Bogen mit biegenden Wurfarmen, beweglicher Sehne und aufgelegtem Pfeil. haende: Finger an Griff und Sehne. */
export class Bogen {
  #modelle = new Map()
  #pfeile = new Map()

  constructor({ haende = false } = {}) {
    this.gruppe = new THREE.Group()
    this.sehnen = [0, 1].map(() => mesh(this.gruppe, new THREE.CylinderGeometry(0.0022, 0.0022, 1, 5), sehneMat))
    if (haende) this.#haende()
    this.nimm({ bauart: 'lang', holz: 0x4d3321, beschlag: 0x2c2723, griff: 0x4a3220 })
    this.lege('holz')
  }

  /** Anderer Bogen: bauart und Farben aus AUSRUESTUNG. */
  nimm(daten) {
    if (this.daten === daten) return
    this.daten = daten
    if (this.form) this.form.visible = false
    if (!this.#modelle.has(daten)) this.#modelle.set(daten, this.#baue(daten))
    this.form = this.#modelle.get(daten)
    this.form.visible = true
    const { linie } = FORMEN[daten.bauart]
    const [x, y] = linie.at(-2)
    this.spitzen = [V(x, y, 0), V(x, -y, 0)]
  }

  /** Anderer Pfeil auf der Sehne. */
  lege(art) {
    if (this.pfeilart === art) return
    this.pfeilart = art
    if (this.pfeil) this.pfeil.visible = false
    if (!this.#pfeile.has(art)) {
      const p = pfeilModell(art)
      this.gruppe.add(p)
      this.#pfeile.set(art, p)
    }
    this.pfeil = this.#pfeile.get(art)
  }

  #baue({ bauart, holz, beschlag, griff }) {
    const form = new THREE.Group()
    this.gruppe.add(form)
    const { linie, dick, flach, baender = [], zier } = FORMEN[bauart]
    const M = {
      holz: mat(holz, 0.45),
      beschlag: mat(beschlag, zier || bauart === 'krieg' ? 0.35 : 0.7, { metalness: zier || bauart === 'krieg' ? 0.8 : 0 }),
      griff: mat(griff, 0.95),
    }
    const arm = new THREE.Group()
    for (const s of [1, -1]) {
      const kurve = new THREE.CatmullRomCurve3(linie.map(([x, y]) => V(x, y * s, 0)))
      const dicke = (f) => dick * (1 - 0.58 * f)
      for (let i = 0; i < 18; i++) glied(arm, M.holz, kurve.getPoint(i / 18), kurve.getPoint((i + 1) / 18), dicke(i / 18), dicke((i + 1) / 18), false, 8)
      const ende = linie.length - 1
      glied(arm, M.beschlag, kurve.getPoint((ende - 1.15) / ende), kurve.getPoint((ende - 0.8) / ende), dicke(0.8) + 0.0025, dicke(0.85) + 0.0025, false, 8)
      kugel(arm, M.beschlag, kurve.getPoint(1), dicke(1) + 0.003)
      for (const y of baender) {
        // Stelle der Kurve auf dieser Höhe
        const f = Array.from({ length: 41 }, (_, i) => i / 40).reduce((a, b) => (Math.abs(Math.abs(kurve.getPoint(b).y) - y) < Math.abs(Math.abs(kurve.getPoint(a).y) - y) ? b : a))
        glied(arm, M.beschlag, kurve.getPoint(Math.max(0, f - 0.012)), kurve.getPoint(f + 0.012), dicke(f) + 0.0028, dicke(f) + 0.0028, false, 10)
      }
    }
    arm.scale.z = flach
    const huelle = new THREE.Group()
    huelle.add(arm)
    verschmelze(huelle)
    const hoch = linie.at(-2)[1]
    form.userData.arme = [...huelle.children]
    for (const m of huelle.children) {
      const ziel = m.geometry.attributes.position.clone()
      const p = V()
      for (let i = 0; i < ziel.count; i++) ziel.setXYZ(i, ...biege(p.fromBufferAttribute(ziel, i), hoch))
      m.geometry.morphAttributes.position = [ziel]
      m.updateMorphTargets()
    }
    // Griff: farbiges Leder, mit Garn genäht, darüber ein geflochtener Lederring
    glied(form, M.griff, V(0, -0.075, 0), V(0, 0.05, 0), dick + 0.0065, dick + 0.006, false, 12)
    for (let i = 0; i < 6; i++) glied(form, garn, V(dick + 0.005, -0.06 + i * 0.018, -0.004), V(dick + 0.006, -0.051 + i * 0.018, 0.004), 0.0014)
    for (const n of [0, 1, 2]) {
      const zopf = mesh(form, new THREE.TorusGeometry(dick + 0.007, 0.0042, 6, 18).rotateX(Math.PI / 2), n === 1 ? leder : geflecht)
      zopf.position.y = 0.05 + n * 0.0065
      zopf.rotation.z = (n - 1) * 0.22
    }
    verschmelze(form)
    form.add(...form.userData.arme)
    return form
  }

  /** Links: Faust am Griff, der Zeigefinger liegt am Pfeil. Rechts: Schießhandschuh mit drei Fingern an der Sehne. */
  #haende() {
    const faust = new THREE.Group()
    for (let i = 0; i < 3; i++) {
      const f = mesh(faust, new THREE.TorusGeometry(0.031, 0.0105, 8, 12, Math.PI * 1.25).rotateX(Math.PI / 2), haut)
      f.position.y = 0.012 - i * 0.021
      f.rotation.y = 1.9
    }
    glied(faust, haut, V(0.02, 0.03, 0.028), V(-0.055, 0.04, 0.034), 0.0105, 0.008)
    kugel(faust, haut, V(-0.055, 0.04, 0.034), 0.008)
    glied(faust, haut, V(0.025, 0.02, -0.02), V(-0.022, 0.022, -0.03), 0.012, 0.0095)
    kugel(faust, haut, V(-0.022, 0.022, -0.03), 0.0095)
    kugel(faust, haut, V(0.034, -0.012, 0.004), 0.034, 0.9, 1.15, 0.85)
    verschmelze(faust)
    this.gruppe.add(faust)
    this.faust = faust

    this.zughand = new THREE.Group()
    for (const [i, y] of [0.017, -0.014, -0.033].entries()) {
      // Zwei Fingerglieder über die Sehne gebogen, Kuppe in Leder
      glied(this.zughand, haut, V(0.05, y, -0.012), V(0.012, y, -0.022), 0.0105, 0.01)
      glied(this.zughand, handschuh, V(0.03, y, -0.018), V(-0.004, y, -0.014), 0.0118, 0.0112)
      glied(this.zughand, kappe, V(-0.004, y, -0.014), V(0, y, 0.012), 0.0112, 0.0095)
      kugel(this.zughand, kappe, V(0, y, 0.012), 0.0095)
      if (i < 2) glied(this.zughand, handschuh, V(0.05, y, -0.008), V(0.085, -0.01, -0.004), 0.012, 0.014)
    }
    kugel(this.zughand, handschuh, V(0.075, -0.012, -0.004), 0.034, 1.25, 1, 0.65)
    glied(this.zughand, leder, V(0.105, -0.012, -0.002), V(0.128, -0.012, 0), 0.032, 0.034, false, 14)
    glied(this.zughand, haut, V(0.07, 0.01, 0.018), V(0.022, 0.004, 0.026), 0.011, 0.0085)
    verschmelze(this.zughand)
    this.gruppe.add(this.zughand)
  }

  /** hinten: Richtung vom Griff zur Sehne. zug: Position der Zughand oder null. */
  setze(griff, achse, hinten, zug) {
    const y = achse.clone().normalize()
    const x = (zug ? zug.clone().sub(griff) : hinten.clone()).normalize()
    x.addScaledVector(y, -x.dot(y)).normalize()
    this.gruppe.position.copy(griff)
    this.gruppe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)))
    this.gruppe.updateMatrix()
    const nocke = zug ? zug.clone().applyMatrix4(this.gruppe.matrix.clone().invert()) : V(TIEFE, 0, 0)
    // Je weiter gezogen, desto stärker biegen sich die Wurfarme nach hinten.
    const biegung = zug ? THREE.MathUtils.clamp((nocke.x - TIEFE) / 0.45, 0, 1) : 0
    for (const m of this.form.userData.arme) m.morphTargetInfluences[0] = biegung
    this.sehnen.forEach((s, i) => {
      const ruhe = this.spitzen[i]
      const spitze = ruhe.clone().lerp(biege(ruhe.clone(), ruhe.y), biegung)
      s.position.lerpVectors(spitze, nocke, 0.5)
      s.scale.y = spitze.distanceTo(nocke)
      s.quaternion.setFromUnitVectors(OBEN, nocke.clone().sub(spitze).normalize())
    })
    this.pfeil.visible = Boolean(zug)
    if (this.zughand) this.zughand.visible = Boolean(zug)
    if (zug) {
      // Der Pfeil liegt über der Faust links am Bogen an.
      const auflage = V(0, 0.034, 0.024)
      this.pfeil.position.copy(nocke)
      this.pfeil.quaternion.setFromUnitVectors(OBEN, auflage.sub(nocke).normalize())
      if (this.zughand) this.zughand.position.copy(nocke)
    }
  }
}

/** Leichte Armbrust im selben Rahmen wie der Bogen: x zeigt zum Schützen, y nach oben. Griff der linken Hand im Ursprung. */
export class Armbrust {
  constructor() {
    this.gruppe = new THREE.Group()
    const g = new THREE.Group()
    this.gruppe.add(g)
    const nuss = mat(0x4a3020, 0.55)
    const eisen = mat(0x6c7278, 0.4, { metalness: 0.85 })
    // Säule, Kolben und Schiene
    glied(g, nuss, V(-0.2, 0.015, 0), V(0.3, 0.015, 0), 0.026, 0.024, false, 8)
    const kolben = mesh(g, new THREE.BoxGeometry(0.2, 0.085, 0.036), nuss)
    kolben.position.set(0.38, -0.012, 0)
    kolben.rotation.z = -0.14
    mesh(g, new THREE.BoxGeometry(0.34, 0.008, 0.02), eisen).position.set(-0.03, 0.043, 0)
    for (const x of [-0.17, 0.04, 0.22]) glied(g, eisen, V(x - 0.008, 0.015, 0), V(x + 0.008, 0.015, 0), 0.029, 0.029, false, 10)
    // Steigbügel und Abzug
    const buegel = mesh(g, new THREE.TorusGeometry(0.042, 0.007, 6, 16).rotateX(Math.PI / 2), eisen)
    buegel.position.set(-0.24, 0.012, 0)
    glied(g, eisen, V(0.16, -0.005, 0), V(0.25, -0.05, 0), 0.006, 0.005, false, 6)
    glied(g, eisen, V(0.12, 0.05, 0), V(0.15, 0.05, 0), 0.014, 0.014, false, 8)
    // Stahlbogen quer
    for (const s of [1, -1]) {
      const k = new THREE.QuadraticBezierCurve3(V(-0.19, 0.03, 0), V(-0.19, 0.03, s * 0.18), V(-0.1, 0.03, s * 0.31))
      for (let i = 0; i < 8; i++) glied(g, eisen, k.getPoint(i / 8), k.getPoint((i + 1) / 8), 0.014 - i * 0.0009, 0.0131 - i * 0.0009, false, 6)
      kugel(g, eisen, V(-0.1, 0.03, s * 0.31), 0.0085)
    }
    for (let i = 0; i < 4; i++) glied(g, geflecht, V(-0.02 + i * 0.013, 0.012, 0), V(-0.01 + i * 0.013, 0.012, 0), 0.029, 0.029, false, 10)
    verschmelze(g)
    this.sehnen = [1, -1].map(() => mesh(this.gruppe, new THREE.CylinderGeometry(0.003, 0.003, 1, 5), sehneMat))
    this.bolzen = bolzenModell()
    this.bolzen.position.set(0.56, 0.055, 0)
    this.bolzen.rotation.z = Math.PI / 2
    this.gruppe.add(this.bolzen)
  }

  /** wie Bogen.setze, dazu geladen: Sehne hinten und Bolzen aufgelegt. */
  setze(griff, achse, hinten, hand, geladen) {
    const x = (hand ? hand.clone().sub(griff) : hinten.clone()).normalize()
    const y = achse.clone().addScaledVector(x, -achse.dot(x)).normalize()
    this.gruppe.position.copy(griff)
    this.gruppe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)))
    const mitte = V(geladen ? 0.12 : -0.09, 0.05, 0)
    this.sehnen.forEach((s, i) => {
      const ende = V(-0.1, 0.03, i ? -0.31 : 0.31)
      s.position.lerpVectors(ende, mitte, 0.5)
      s.scale.y = ende.distanceTo(mitte)
      s.quaternion.setFromUnitVectors(OBEN, mitte.clone().sub(ende).normalize())
    })
    this.bolzen.visible = geladen
  }
}

/**
 * Nahkampfwaffe für Lorian, gehalten im Ursprung, Klinge entlang +y. art: siehe KLINGEN in charakter/klingen.js.
 * Dunkler, gebrauchter Stahl mit blanken Schneiden, geschwungene Parierstange, Lederwicklung.
 */
export function waffenModell(art, { stahl: farbe = 0x6a7076, beschlag = 0x4e4a46, griff = 0x3d2417 } = {}) {
  const g = new THREE.Group()
  const M = {
    blatt: mat(farbe, 0.42, { metalness: 0.85 }),
    schneide: mat(0xc4cbd0, 0.25, { metalness: 0.95 }),
    beschlag: mat(beschlag, 0.45, { metalness: 0.8 }),
    griff: mat(griff, 0.85),
    stein: mat(0x7a1a12, 0.2, { emissive: 0x3a0804 }),
  }
  const wickle = (von, bis, r) => {
    glied(g, M.griff, V(0, von, 0), V(0, bis, 0), r, r, false, 10)
    for (let y = von + 0.012; y < bis - 0.006; y += 0.019) glied(g, leder, V(-0.001, y, 0), V(0.001, y + 0.006, 0), r + 0.0016, r + 0.0016, false, 10)
  }
  if (art === 'axt') {
    glied(g, schaft, V(0, -0.2, 0), V(0, 0.5, 0), 0.0155, 0.0135, false, 8)
    wickle(-0.16, 0.06, 0.0175)
    kugel(g, M.beschlag, V(0, -0.21, 0), 0.02)
    const form = new THREE.Shape()
    form.moveTo(-0.02, 0.045)
    form.quadraticCurveTo(0.07, 0.05, 0.155, 0.1)
    form.quadraticCurveTo(0.185, -0.02, 0.13, -0.15)
    form.quadraticCurveTo(0.08, -0.06, -0.02, -0.04)
    const blatt = mesh(g, new THREE.ExtrudeGeometry(form, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.006, bevelSegments: 1 }).translate(0, 0.44, -0.006), M.blatt)
    blatt.castShadow = true
    const kante = new THREE.QuadraticBezierCurve3(V(0.157, 0.54, 0), V(0.19, 0.42, 0), V(0.132, 0.29, 0))
    mesh(g, new THREE.TubeGeometry(kante, 10, 0.0065, 5).scale(1, 1, 0.8), M.schneide)
    mesh(g, new THREE.BoxGeometry(0.05, 0.06, 0.034), M.beschlag).position.set(-0.02, 0.44, 0)
    mesh(g, new THREE.ConeGeometry(0.016, 0.07, 4).rotateZ(Math.PI / 2), M.beschlag).position.set(-0.075, 0.44, 0)
    verschmelze(g)
    return g
  }
  // lang: Klinge, breit: halbe Breite, heft: Länge des Griffs, stange: halbe Parierstange
  const { lang, breit, heft, stange } = {
    dolch: { lang: 0.27, breit: 0.017, heft: 0.1, stange: 0.055 },
    kurz: { lang: 0.5, breit: 0.026, heft: 0.11, stange: 0.07 },
    einhand: { lang: 0.76, breit: 0.025, heft: 0.12, stange: 0.105 },
    lang: { lang: 1.02, breit: 0.028, heft: 0.27, stange: 0.135 },
  }[art]
  const bauch = art === 'kurz' ? 1.22 : 1
  const umriss = (f) => {
    const s = new THREE.Shape()
    s.moveTo(-breit * f, 0)
    s.quadraticCurveTo(-breit * f * bauch, lang * 0.55, -breit * f * 0.82, lang * 0.82)
    s.lineTo(0, lang * (0.93 + 0.07 * f))
    s.lineTo(breit * f * 0.82, lang * 0.82)
    s.quadraticCurveTo(breit * f * bauch, lang * 0.55, breit * f, 0)
    return s
  }
  mesh(g, new THREE.ExtrudeGeometry(umriss(1), { depth: 0.003, bevelEnabled: false }).translate(0, 0.055, -0.0015), M.schneide)
  mesh(g, new THREE.ExtrudeGeometry(umriss(0.68), { depth: 0.0085, bevelEnabled: false }).translate(0, 0.055, -0.00425), M.blatt)
  mesh(g, new THREE.BoxGeometry(breit * 0.4, lang * 0.6, 0.0105), M.beschlag).position.y = 0.055 + lang * 0.3
  // Parierstange, zur Klinge hin gebogen, mit spitzen Enden
  for (const s of [1, -1]) {
    const k = new THREE.QuadraticBezierCurve3(V(0, 0.042, 0), V(s * stange * 0.6, 0.04, 0), V(s * stange, 0.068, 0))
    for (let i = 0; i < 5; i++) glied(g, M.beschlag, k.getPoint(i / 5), k.getPoint((i + 1) / 5), 0.0105 - i * 0.0011, 0.0094 - i * 0.0011, false, 7)
    const dorn = mesh(g, new THREE.OctahedronGeometry(0.0125).scale(1, 1.4, 1), M.beschlag)
    dorn.position.set(s * stange, 0.07, 0)
  }
  kugel(g, M.beschlag, V(0, 0.045, 0), 0.017, 1.1, 0.9, 0.9)
  wickle(0.045 - heft, 0.036, art === 'lang' ? 0.0145 : 0.0135)
  kugel(g, M.beschlag, V(0, 0.03 - heft, 0), 0.021, 1, 1, 0.8)
  for (const z of [1, -1]) kugel(g, M.stein, V(0, 0.03 - heft, z * 0.0135), 0.008, 1, 1, 0.6)
  verschmelze(g)
  return g
}

/** Dolch oder Schwert, Griff im Ursprung, Klinge entlang +y. */
export function klinge(laenge) {
  const g = new THREE.Group()
  const breit = laenge > 0.4 ? 0.024 : 0.017
  const blatt = mesh(g, new THREE.CylinderGeometry(breit * 0.75, breit, laenge, 4), stahl)
  blatt.position.y = 0.06 + laenge / 2
  blatt.scale.z = 0.25
  const spitze = mesh(g, new THREE.ConeGeometry(breit * 0.75, breit * 3, 4), stahl)
  spitze.position.y = 0.06 + laenge + breit * 1.5
  spitze.scale.z = 0.25
  mesh(g, new THREE.BoxGeometry(laenge > 0.4 ? 0.17 : 0.085, 0.016, 0.024), stahl).position.y = 0.055
  glied(g, leder, V(0, -0.07, 0), V(0, 0.05, 0), 0.014)
  kugel(g, stahl, V(0, -0.08, 0), 0.02)
  verschmelze(g)
  return g
}

/** Große Henkersaxt, gehalten im Ursprung, Blatt oben entlang +y. */
export function axt() {
  const g = new THREE.Group()
  glied(g, schaft, V(0, -0.35, 0), V(0, 0.95, 0), 0.025, 0.022, false, 8)
  const form = new THREE.Shape()
  form.moveTo(0, 0.12)
  form.quadraticCurveTo(0.2, 0.2, 0.34, 0.3)
  form.quadraticCurveTo(0.27, 0, 0.34, -0.3)
  form.quadraticCurveTo(0.2, -0.16, 0, -0.1)
  form.lineTo(0, 0.12)
  const blatt = mesh(g, new THREE.ExtrudeGeometry(form, { depth: 0.02, bevelEnabled: false }).translate(0.01, 0.8, -0.01), stahl)
  blatt.castShadow = true
  kugel(g, stahl, V(0, 0.82, 0), 0.04, 1, 1.4, 1)
  verschmelze(g)
  return g
}

/** Speer, gehalten im Ursprung, Spitze entlang +y. */
export function speer() {
  const g = new THREE.Group()
  glied(g, schaft, V(0, -0.95, 0), V(0, 1.1, 0), 0.016, 0.014, false, 8)
  const spitze = mesh(g, new THREE.ConeGeometry(0.035, 0.26, 4), stahl)
  spitze.position.y = 1.22
  spitze.scale.z = 0.4
  verschmelze(g)
  return g
}
