import * as THREE from 'three'
import { Feuer } from '../spiel/feuer.js'
import { Landschaft } from '../spiel/landschaft.js'
import { Moorbauten } from '../spiel/moorbauten.js'
import { bueschel, kahlerBaum } from '../spiel/natur.js'
import { bodennebel, see } from '../spiel/wasser.js'
import { regen, scheinTextur } from '../three/helfer.js'
import { berge } from './flussdorf.js'
import { ECHSENWASSER, FURT, HAUSDREHUNG, ORTE, PFAHLHAEUSER, PUNKTE, RUNEN, SPIEGEL, TEMPEL, TUEMPEL, VERSTECK, WEGE } from './kapitel5.js'

const { lerp, smoothstep, clamp } = THREE.MathUtils
const O = Math.PI / 2
const MOND = new THREE.Vector3(-50, 60, -80)
const FRIEDHOF = { x: 55, z: -30 }

function abstandZurStrecke(x, z, [ax, az], [bx, bz]) {
  const [dx, dz] = [bx - ax, bz - az]
  const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1)
  return Math.hypot(x - ax - dx * t, z - az - dz * t)
}

/** Flaches, nasses Land knapp über dem Wasserspiegel, mit Lachen, Tümpeln und dem Echsenwasser. */
function grund(x, z) {
  let h = 0.42 + 0.22 * Math.sin(x * 0.07 + 0.4) * Math.cos(z * 0.06) + 0.12 * Math.sin(x * 0.19 + z * 0.13) + 0.06 * Math.sin(x * 0.5 - z * 0.41)
  const n = Math.sin(x * 0.045 + 1.7) * Math.cos(z * 0.05 - 0.4) + 0.6 * Math.sin(x * 0.11 - z * 0.09 + 2)
  h = lerp(h, -0.45, smoothstep(n, 0.8, 1.15))
  const band = Math.abs(z - (ECHSENWASSER.z + 4 * Math.sin(x * 0.04)))
  h = lerp(-0.95 + 0.1 * Math.sin(x * 0.3), h, smoothstep(band, ECHSENWASSER.halb, ECHSENWASSER.halb + 5))
  for (const [tx, tz, r, tiefe] of TUEMPEL) h = lerp(tiefe, h, smoothstep(Math.hypot(x - tx, z - tz), r * 0.55, r + 3))
  // Watpfad der Totenfurt: knietief zwischen den Trittsteinen
  for (let i = 1; i < FURT.length; i++) h = Math.max(h, lerp(-0.28, -2, smoothstep(abstandZurStrecke(x, z, FURT[i - 1], FURT[i]), 1.1, 2)))
  for (const [fx, fz] of FURT) h = lerp(0.42, h, smoothstep(Math.hypot(x - fx, z - fz), 1.2, 2.2))
  return h
}

/** Baut die Karte von Kapitel 5. */
export function nebelmoor(renderer) {
  const land = new Landschaft(renderer, {
    orte: ORTE,
    wege: WEGE,
    punkte: PUNKTE,
    radius: 150,
    startwert: 5005,
    sicht: 0.8,
    gelaende: { grund, rand: 18, farben: { gras: 0x4f5638, moos: 0x343d2c, erde: 0x40382c } },
    himmel: [0x3d5552, 0xa9cbc4, 41],
    nebel: [0x7f9e98, 0.016],
    hemisphaere: [0xb6d6d0, 0x343a30, 1.8],
    sonne: { farbe: 0xc9e2dc, staerke: 1.5, richtung: MOND.toArray() },
  })
  const { szene, hoehe, kollision, boden } = land
  const nebelFarbe = szene.fog.color.clone()
  berge(szene, [[350, 60, 0x5e7a76, 0x7f9e98, 0.4], [270, 40, 0x4a6662, 0x6f8e88, 2.1]])
  const wasser = see(szene, { y: SPIEGEL, tief: 0x111a17, hell: 0x7f9a93 })
  const dunst = bodennebel(szene, { schichten: [[0.55, 0.5], [1.25, 0.32], [2.4, 0.16]], farbe: 0xb9d4ce })
  const regenGuss = regen(szene, { anzahl: 1800, farbe: 0xb8cccc, deckkraft: 0.24 })
  const regenLinien = szene.children.at(-1)
  const wasserTiefe = (x, z) => Math.max(0, SPIEGEL - hoehe(x, z))

  const bau = new Moorbauten(kollision, boden)
  const { M } = bau

  // ---------- Moorwinkel und Weidenhof ----------
  PFAHLHAEUSER.forEach(([x, z, verfall, licht], i) => {
    const klein = i === 6 || i === 10
    bau.an(x, z, HAUSDREHUNG[i], () => bau.pfahlhaus({ b: klein ? 4.2 : 5, t: klein ? 3.8 : 4.4, verfall, licht }))
  })
  for (const [x, z] of [[-48, 76], [-61, 79], [-52, 62], [-36, 78], [80, 98]]) bau.fackel(x, z, 10)
  bau.an(-50, 66.6, 0.3, () => bau.tisch(0, 0, 1.6))
  bau.an(-66, 70, 1.2, () => bau.karren())
  bau.an(-45, 66, 0, () => {
    bau.fass(0, 0)
    bau.fass(0.8, 0.3, true)
    bau.kiste(-0.9, 0.4, 0.7, 0.4)
  })
  bau.an(84, 91, 0.4, () => bau.huette(6, 5, 0.7))
  bau.zaun([[70, 108], [92, 110], [96, 96]], 0.15)

  // ---------- Bohlenwege ----------
  bau.bohlenweg(WEGE[0])
  bau.bohlenweg(WEGE[1].slice(0, 4))
  bau.bohlenweg(WEGE[1].slice(-2))
  for (const w of [WEGE[2], WEGE[3], WEGE[4], WEGE[5]]) bau.bohlenweg(w)
  bau.bohlenweg(WEGE[6], 1.2, 0.3)
  // Trittsteine der Totenfurt
  for (const [x, z] of FURT) bau.an(x, z, x, () => bau.add(M.moosstein, new THREE.DodecahedronGeometry(1.1, 0).scale(1.2, 0.3, 1), 0, -0.05, 0))
  bau.an(4, 29, -0.3, () => {
    bau.stab(M.morsch, new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0, 2.2, 0), 0.12)
    bau.quader(M.morsch, 1.2, 0.3, 0.06, 0.45, 1.7, 0)
  })
  bau.an(9, -21, 0.6, () => {
    bau.stab(M.morsch, new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0, 2.4, 0), 0.12)
    for (const [y, d] of [[2, 0.4], [1.6, 2.1], [1.2, -1.2]]) bau.add(M.morsch, new THREE.BoxGeometry(1.3, 0.26, 0.06).translate(0.6, 0, 0), 0, y, 0, d)
  })

  // ---------- Friedhof ----------
  bau.an(FRIEDHOF.x, FRIEDHOF.z, 0, () => {
    bau.eisenzaun(14, (w) => Math.abs(w + O) < 0.13)
    for (let i = 0; i < 40; i++) {
      const [x, z] = [-10 + (i % 8) * 2.6, -9 + Math.floor(i / 8) * 3.8]
      if ((x > 2 && z < -6) || (Math.abs(x + 6) < 1.5 && Math.abs(z - 6) < 2) || bau.r() < 0.18) continue
      bau.teil(x + (bau.r() - 0.5) * 0.4, z, (bau.r() - 0.5) * 0.2, () => bau.grab(bau.r() < 0.3 ? 1 : 0))
    }
  })
  bau.an(49, -24.6, 0, () => {
    bau.grab(0)
    bau.teil(0, -2.4, 0, () => bau.statue(0.45, 0.5))
  })
  bau.an(62, -44, 0, () => bau.gruft())
  bau.mauer(66, -22, 68, -14, 4.4)
  bau.mauer(68, -14, 60, -12, 3)

  // ---------- Ruinen der Moorwacht ----------
  bau.an(-70, -37, 0.4, () => bau.rundturm(5.5, 9))
  bau.mauer(-78, -26, -74, -44, 3.6)
  bau.mauer(-56, -44, -50, -34, 2.6)
  bau.an(-57, -30, 2.4, () => bau.grosszelt(3, false))
  bau.an(-63, -27, 0, () => bau.lagerfeuer())
  bau.an(-60, -36, 0.8, () => {
    bau.kiste(0, 0)
    bau.kiste(1, 0.3, 0.7, 0.4)
    bau.fass(-0.9, 0.2)
  })
  for (const [x, z, d] of [[-54, -26, -O], [-72, -24, 0.3]]) bau.an(x, z, d, () => bau.banner())

  // ---------- Versunkener Tempel und Runensteine ----------
  let tor
  bau.an(TEMPEL.x, TEMPEL.z, 0, () => {
    tor = bau.tempel()
  })
  szene.add(tor.platte)
  const runen = {}
  const schein = scheinTextur()
  for (const [i, r] of RUNEN.entries()) {
    bau.an(r.x, r.z, [-O, O, 0][i], () => {
      const licht = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, color: 0x7fffe0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
      licht.scale.setScalar(4.5)
      licht.visible = false
      runen[r.zeichen] = { glanz: bau.runenstein(r.zeichen), licht }
    })
    runen[r.zeichen].licht.position.set(r.x, hoehe(r.x, r.z) + 1.7, r.z)
    szene.add(runen[r.zeichen].licht)
  }
  // Die Krone, die keiner mehr trägt: ein gestürzter König neben dem dritten Stein
  bau.an(25, -108, 0.5, () => {
    bau.add(M.statue, new THREE.CylinderGeometry(0.6, 0.85, 2.6, 9).rotateZ(O), 0, 0.5, 0)
    bau.add(M.statue, new THREE.SphereGeometry(0.45, 10, 8), -1.7, 0.5, 0)
    bau.add(M.grab, new THREE.CylinderGeometry(0.42, 0.38, 0.3, 10, 1, true), -2.7, 0.15, 0.6)
    bau.quader(M.moosstein, 1.4, 0.5, 1.4, 1.8, -0.2, -0.9)
    bau.sperre(0, 0, 3, 1.4, 1)
  })

  // ---------- Versteck der Krähe ----------
  bau.an(VERSTECK.x, VERSTECK.z, O, () => {
    bau.pfahlhaus({ b: 4, t: 3.6, stelze: 0.9, verfall: 0.05, licht: true })
    bau.add(M.eisen, new THREE.CylinderGeometry(0.1, 0.12, 0.26, 8), 1.6, 2.1, 2.6)
    bau.brand(1.6, 2.2, 2.6, 0.06, 0.2, { rauch: false, licht: 8 })
  })

  // ---------- Kleinkram im Moor ----------
  for (const [x, z, d] of [[-20, 40, 0.4], [30, 2, 2], [70, 30, 1.1], [-90, 0, 0.7]]) bau.an(x, z, d, () => bau.boot(true))
  for (const [x, z, d, l] of [[-24, 52, 0.6, 7], [44, 40, 2.1, 9], [-84, -54, 1.4, 8], [90, -30, 0.2, 6], [-40, 120, 1, 7]]) {
    bau.an(x, z, d, () => {
      bau.stab(M.morsch, new THREE.Vector3(-l / 2, 0.15, 0), new THREE.Vector3(l / 2, 0.35, 0), 0.5)
      bau.sperre(0, 0, l, 0.8, 0.7)
    })
  }

  bau.fertig(szene)

  // ---------- Bewuchs ----------
  const { r, streuung, pflanzen } = land
  const nass = (x, z) => boden.gelaende(x, z) < 0.12
  const kahl = [[], [], []]
  for (let n = 0, versuche = 0; n < 300 && versuche < 5000; versuche++) {
    const w = r() * Math.PI * 2
    const d = Math.sqrt(r()) * 170
    const [x, z] = [Math.cos(w) * d, Math.sin(w) * d]
    const y = boden.gelaende(x, z)
    if (y < 0.15 || (d < 150 && !land.frei(x, z, { weg: 3, punkt: 4, ufer: 0, platz: 1.4 }))) continue
    if (Math.hypot(x - TEMPEL.x, z - TEMPEL.z) < 14 || Math.hypot(x - FRIEDHOF.x, z - FRIEDHOF.z) < 13) continue
    const s = 0.9 + r() * 0.9
    kahl[n % 3].push([x, y - 0.2, z, s, r() * 6.3])
    if (d < 150) kollision.kreis(x, z, 0.3 * s, y - 1, y + 6)
    n++
  }
  kahl.forEach((liste, i) => streuung.add(kahlerBaum(i + 50), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), liste, { kachel: 60, sicht: 140, schatten: true }))
  land.eichen([[-82, 84, 0.8], [6, -104, 0.85]], 0)
  land.nadelbaeume(220, (x, z, y) => Math.hypot(x, z) > 128 && y > 0.4)
  land.gras(30000, 0x3a4224, 0x8e8c5a, (x, z) => nass(x, z) || Math.hypot(x - TEMPEL.x, z - TEMPEL.z) < 11)
  land.steine(260, 0x666b60)

  // Schilf im flachen Wasser, dicht um das Versteck und den Schlangenstein
  const schilf = []
  const setzeSchilf = (x, z) => {
    const y = boden.gelaende(x, z)
    if (y > 0.2 || y < -0.7 || boden.wegAbstand(x, z) < 1.6 || land.punktNahe(x, z, 2.2) || kollision.trifft(x, y + 0.5, z, 0.2)) return
    if (FURT.some(([fx, fz]) => Math.hypot(x - fx, z - fz) < 2.6)) return
    schilf.push([x, y - 0.05, z, 0.8 + r() * 0.6, r() * 6.3])
  }
  for (let i = 0; i < 26000; i++) {
    const w = r() * Math.PI * 2
    const d = Math.sqrt(r()) * 148
    setzeSchilf(Math.cos(w) * d, Math.sin(w) * d)
  }
  const dicht = [[VERSTECK.x, VERSTECK.z, 16], [RUNEN[1].x, RUNEN[1].z, 7], [-14, -100, 10], [-36, -112, 10]]
  for (const [x, z, rad] of dicht) {
    for (let i = 0; i < rad * rad * 6; i++) {
      const w = r() * Math.PI * 2
      const d = Math.sqrt(r()) * rad
      setzeSchilf(x + Math.cos(w) * d, z + Math.sin(w) * d)
    }
    land.verstecke.push({ x: x + rad * 0.4, z: z + rad * 0.3, r: rad * 0.35 })
  }
  for (const [x, z] of [[-30, 26], [24, 26], [-6, 0], [12, 3], [-70, 22], [60, 24]]) land.verstecke.push({ x, z, r: 2.4 })
  streuung.add(bueschel(17, { anzahl: 12, hoehe: 1.9, breite: 0.028, streuung: 0.35, neigung: 0.25, unten: 0x3a4628, oben: 0xa59a62 }), pflanzen, schilf, { kachel: 30, sicht: 75 })
  // Seerosenblätter auf stillem Wasser
  const blaetter = []
  for (let i = 0; i < 1400; i++) {
    const w = r() * Math.PI * 2
    const d = Math.sqrt(r()) * 145
    const [x, z] = [Math.cos(w) * d, Math.sin(w) * d]
    const y = boden.gelaende(x, z)
    if (y < -0.25 && y > -1) blaetter.push([x, SPIEGEL + 0.02, z, 0.6 + r() * 0.7, r() * 6.3])
  }
  const blatt = new THREE.CircleGeometry(0.4, 9, 0.3, Math.PI * 2 - 0.3).rotateX(-O)
  streuung.add(blatt, new THREE.MeshStandardMaterial({ color: 0x3c5a34, roughness: 0.7 }), blaetter, { kachel: 30, sicht: 60 })

  // ---------- Irrlichter über dem Wasser ----------
  const irrlichter = [[-40, 16], [20, 20], [70, 12], [-28, -58], [40, -74], [110, 14], [-90, 38], [36, 66]].map(([x, z], i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, color: 0x9ff0ff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
    s.scale.setScalar(0.9)
    s.userData = { x, z, phase: i * 1.7 }
    szene.add(s)
    return s
  })

  const feuer = new Feuer(szene, bau.feuer, 6)
  const himmelFarbe = land.kuppel.material.color.clone()
  const kamera = { position: new THREE.Vector3() }
  const tuer = { f: 0, ziel: 0 }
  const tuerY = tor.platte.position.y
  let blitz = 0
  let naechsterBlitz = 30
  const welt = {
    szene,
    hoehe,
    kollision,
    feuer,
    verstecke: land.verstecke,
    scheiben: [],
    leitern: bau.leitern,
    decke: bau.zimmerdecke,
    wasserTiefe,
    radius: land.radius,
    donner: 0,
    wetter: { nebel: 0, regen: 0 },
    rauschen(x, z) {
      return clamp(0.25 + welt.wetter.regen * 0.5 + (wasserTiefe(x, z) > 0 ? 0.15 : 0), 0, 1)
    },
    /** Runen leuchten auf oder erlöschen; die Krone öffnet den Tempel. */
    schalte(name, sofort, aus) {
      const rune = runen[name]
      if (rune) {
        rune.glanz.color.set(aus ? 0x22302e : 0x7fffe0)
        rune.licht.visible = !aus
      }
      if (name === 'krone' && !aus) {
        tuer.ziel = 1
        tor.sperre.aus = true
        if (sofort) tuer.f = 1
      }
    },
    update(t, pos, bildhoehe) {
      const drin = bau.zimmerdecke(pos.x, pos.z) < Infinity
      land.update(t, pos, drin ? 0.5 : 0)
      feuer.update(t, pos, bildhoehe)
      const dt = Math.min(0.05, t - (welt.zuletzt ?? t))
      welt.zuletzt = t
      // Wetter: Nebel und Regenschauer kommen und gehen
      const nebel = 0.5 + 0.5 * Math.sin(t * 0.021)
      const schauer = clamp(Math.sin(t * 0.013 + 2) * 1.7 - 0.5, 0, 1)
      welt.wetter = { nebel, regen: schauer }
      szene.fog.density = 0.011 + 0.014 * nebel + 0.005 * schauer
      szene.fog.color.copy(nebelFarbe).multiplyScalar(1 - schauer * 0.25)
      land.himmelslicht.intensity *= 1 - schauer * 0.25
      wasser(t)
      dunst(t, 0.6 + 0.6 * nebel)
      kamera.position.set(pos.x, pos.y + 4, pos.z)
      regenLinien.visible = schauer > 0.03 && !drin
      regenLinien.material.opacity = 0.3 * schauer
      if (regenLinien.visible) regenGuss(t, kamera)
      // Ferne Blitze nur im Schauer
      if (schauer > 0.6 && t > naechsterBlitz) {
        blitz = 1
        naechsterBlitz = t + 14 + Math.random() * 18
        welt.donner = t + 1.5 + Math.random() * 2.5
      }
      blitz = Math.max(0, blitz - dt * 4)
      land.himmelslicht.intensity += blitz * 2.5 * (drin ? 0.2 : 1)
      land.kuppel.material.color.copy(himmelFarbe).multiplyScalar(1 - schauer * 0.3 + blitz)
      for (const s of irrlichter) {
        const { x, z, phase } = s.userData
        s.position.set(x + Math.sin(t * 0.23 + phase) * 4, 0.9 + Math.sin(t * 0.9 + phase) * 0.3, z + Math.cos(t * 0.17 + phase) * 4)
        s.material.opacity = 0.35 + 0.35 * Math.sin(t * 0.6 + phase) ** 2
      }
      // Die Tempeltür sinkt in den Boden
      if (tuer.f < tuer.ziel) tuer.f = Math.min(1, tuer.f + dt / 3)
      tor.platte.position.y = tuerY - tuer.f * 3.2
    },
    ende() {
      land.umgebung.dispose()
    },
  }
  return welt
}
