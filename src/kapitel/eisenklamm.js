import * as THREE from 'three'
import { Burgbauten } from '../spiel/burgbauten.js'
import { pflaster } from '../spiel/dorfbauten.js'
import { Feuer } from '../spiel/feuer.js'
import { Landschaft } from '../spiel/landschaft.js'
import { wasserfall } from '../spiel/wasser.js'
import { nebel, regen } from '../three/helfer.js'
import { berge } from './flussdorf.js'
import { BURG_Y, GANG, ORTE, PUNKTE, TUERME, WEGE } from './kapitel4.js'
import { grund } from './klamm.js'

const O = Math.PI / 2
const MOND = new THREE.Vector3(60, 70, -90)
const FAELLE = [{ x: -30, breite: 4.5 }, { x: 34, breite: 6.5 }]
const STOLLEN = { x: 31, z: 74 }
const HEU = [[-40.5, -70, 1.1], [-40.5, -64.5, 0.9], [38, -94, 1]]

/** Baut die Karte von Kapitel 4: Klammtal, Bergpfad, Mine, Schlucht und die Festung. */
export function eisenklamm(renderer) {
  const land = new Landschaft(renderer, {
    orte: ORTE,
    wege: WEGE,
    punkte: PUNKTE,
    radius: 158,
    startwert: 4004,
    sicht: 1,
    gelaende: {
      grund,
      gang: GANG,
      aufloesung: 300,
      rand: 0,
      farben: { gras: 0x4a5236, moos: 0x39402c, erde: 0x5a4c3e, fels: 0x56544f, schnee: 0xd4dae2 },
    },
    himmel: [0x141a24, 0x56657a, 77],
    nebel: [0x3c4552, 0.0085],
    hemisphaere: [0x8a9ab4, 0x2c2822, 1.55],
    sonne: { farbe: 0xa9bad4, staerke: 1.9, richtung: MOND.toArray() },
  })
  const { szene, hoehe, kollision, boden } = land
  berge(szene, [[350, 135, 0x2a3038, 0xe6ebf0, 0.4], [270, 100, 0x262b31, 0xb9c2cc, 2.1]])
  const regenGuss = regen(szene, { anzahl: 2200, farbe: 0xa8b8cc, deckkraft: 0.26 })
  const regenLinien = szene.children.at(-1)
  const dunst = nebel(szene, { anzahl: 30, farbe: 0xaab4c0, deckkraft: 0.16, groesse: 26, bereich: [[-70, -14, -30], [60, 6, -14]], startwert: 4 })
  const wolken = nebel(szene, { anzahl: 22, farbe: 0x8d97a4, deckkraft: 0.14, groesse: 50, bereich: [[-160, 45, -160], [160, 75, 40]], startwert: 9 })
  const faelle = FAELLE.map(({ x, breite }) => wasserfall(szene, { x, y: -17.6, z: -27.4, drehung: 0, breite, hoehe: 41.4 }))

  const bau = new Burgbauten(kollision, boden)
  const { M } = bau

  // ---------- Festung ----------
  bau.ringmauer(-46, 46, -120, -35, BURG_Y, { luecken: [{ seite: 's', von: -8, bis: 8 }, { seite: 'w', von: -89.6, bis: -81.4, nurOben: true }] })
  bau.auf(0, -36, BURG_Y, 0, () => bau.torhaus())
  for (const [x, z] of TUERME) bau.an(x, z, Math.atan2(-x, -78 - z), () => bau.wachturm(12, { b: 6 }))
  for (const s of [-1, 1]) bau.auf(s * 9.2, -31.4, 1.6, 0, () => bau.statue(1.15, 22.8))

  // Steinerner Damm über die Schlucht, mit Feuerschalen auf der Brüstung
  bau.auf(0, -18.5, BURG_Y, 0, () => {
    bau.quader(M.platten, 5.6, 0.3, 17.6, 0, -0.28, 0, 2)
    bau.quader(M.burg, 5.6, 2.6, 17.6, 0, -2.9, 0, 4)
    for (const z of [-4.5, 4]) bau.quader(M.burg, 5.6, 40, 2.6, 0, -42.5, z, 4)
    for (const s of [-1, 1]) {
      bau.quader(M.burg, 0.5, 1, 17.6, s * 2.55, 0, 0, 2)
      bau.sperre(s * 2.55, 0, 0.5, 17.6, 1)
    }
    bau.flaeche(5.2, 17.6, 0)
  })
  for (const z of [-11, -18.5, -26]) for (const s of [-1, 1]) bau.auf(s * 2.55, z, BURG_Y + 1, 0, () => bau.feuerschale(0.5, z === -26 ? 16 : 10))
  // Solange die Zugbrücke oben ist, endet der Damm an einer Kante und das Tor ist zu.
  const dammEnde = kollision.kasten(0, -27.4, 5.2, 0.4, 0, BURG_Y - 1, BURG_Y + 2)
  const torZu = kollision.kasten(0, -32.4, 5.6, 0.5, 0, BURG_Y - 1, BURG_Y + 8)
  const zug = { f: 0, ziel: 0 }
  boden.flaechen.push({ x: 0, z: -29.8, cos: 1, sin: 0, hx: 2.4, hz: 2.6, weite: 3.6, y: () => (zug.f > 0.98 ? BURG_Y : -Infinity) })
  const bruecke = new THREE.Group()
  bruecke.position.set(0, BURG_Y, -32.1)
  const brett = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.32, 4.9).translate(0, -0.16, 2.45), M.holz)
  brett.castShadow = brett.receiveShadow = true
  bruecke.add(brett)
  for (const z of [0.6, 2.4, 4.2]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(4.66, 0.36, 0.14).translate(0, -0.16, z), M.eisen)
    bruecke.add(band)
  }
  szene.add(bruecke)
  const ketten = [-1, 1].map((s) => {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), M.eisen)
    k.userData.s = s
    szene.add(k)
    return k
  })
  const stelleBruecke = () => {
    bruecke.rotation.x = -1.38 * (1 - zug.f)
    bruecke.updateMatrixWorld()
    for (const k of ketten) {
      const a = new THREE.Vector3(k.userData.s * 2.1, 0, 4.7).applyMatrix4(bruecke.matrixWorld)
      const b = new THREE.Vector3(k.userData.s * 2.1, BURG_Y + 6.6, -32.4)
      k.position.copy(a).lerp(b, 0.5)
      k.scale.y = a.distanceTo(b)
      k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize())
    }
  }
  stelleBruecke()

  // Kerker: Zellen, Wärtertisch, eine zugemauerte Öffnung im Westen
  bau.auf(-30, -88, BURG_Y, 0, () => {
    bau.halle({ b: 14, t: 12, h: 4.6, first: 3, oeffnungen: [{ seite: 's', mitte: 0, breite: 2, hoehe: 2.8 }, { seite: 'w', mitte: 2.5, breite: 1.8, hoehe: 2.4 }] })
    for (const [i, cx] of [-4.8, -1.4, 2].entries()) {
      for (let x = cx - 1.6; x <= cx + 1.61; x += 0.27) bau.stab(M.eisen, new THREE.Vector3(x, 0, -2), new THREE.Vector3(x, 2.7, -2), 0.05)
      bau.quader(M.eisen, 3.4, 0.08, 0.08, cx, 2.6, -2)
      bau.quader(M.eisen, 3.4, 0.06, 0.06, cx, 1.2, -2)
      bau.sperre(cx, -2, 3.4, 0.25, 2.8)
      bau.quader(M.stroh, 2.4, 0.06, 2, cx, 0, -4.2)
      if (i < 2) bau.quader(M.burg, 0.3, 4.6, 3.6, cx + 1.7, 0, -3.8, 3)
      if (i < 2) bau.sperre(cx + 1.7, -3.8, 0.3, 3.6, 4.6)
    }
    bau.quader(M.burg, 0.3, 4.6, 3.6, -6.5, 0, -3.8, 3)
    bau.quader(M.burg, 0.3, 4.6, 3.6, 3.7, 0, -3.8, 3)
    bau.sperre(3.7, -3.8, 0.3, 3.6, 4.6)
    bau.tisch(5, 2.5, 1.6)
    bau.fass(5.6, 4.8)
    for (const [x, z] of [[-6.2, -0.6], [6.2, 0], [0, 5.6], [3.6, -1.6]]) bau.wandfackel(x, 2.2, z, 10)
  })
  // Die Steinplatte zum Gang. Sie gleitet beim Öffnen in die Wand.
  const platte = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.4, 1.8), M.quader)
  platte.position.set(-36.65, BURG_Y + 1.2, -85.5)
  platte.castShadow = platte.receiveShadow = true
  szene.add(platte)
  const platteZu = kollision.kasten(-36.65, -85.5, 0.7, 1.8, 0, BURG_Y - 1, BURG_Y + 3)
  const schieben = { f: 0, ziel: 0 }
  // Ein versteckter Hof zwischen Ringmauer und Kerker, in dem der alte Gang endet
  bau.auf(0, 0, BURG_Y, 0, () => {
    const opt = { h: 7, dicke: 1.2, unten: 2, zinnen: false }
    bau.mauerStueck(-44.8, -91, -37, -91, opt)
    bau.mauerStueck(-44.8, -80, -37, -80, opt)
    bau.mauerStueck(-37, -80, -37, -82.2, opt)
  })
  for (const [x, z, d] of [[-40, -89.5, 0.3], [-43.4, -81.6, 1.2]]) bau.an(x, z, d, () => bau.kiste(0, 0, 0.7, 0.2))

  // Soldatenunterkünfte, Tür nach Osten
  bau.auf(-28, -56, BURG_Y, O, () => {
    bau.halle({ b: 12, t: 8, h: 4.4, oeffnungen: [{ seite: 's', mitte: 0, breite: 2, hoehe: 2.8 }] })
    for (const x of [-4.4, -1.6, 1.2]) bau.teil(x, -3, 0, () => bau.pritsche())
    bau.teil(-4.6, 1.4, O, () => bau.pritsche())
    bau.tisch(0.6, 0.8, 2.2)
    for (const s of [-1, 1]) bau.quader(M.balken, 2, 0.45, 0.32, 0.6, 0, 0.8 + s * 0.85)
    for (const [x, z] of [[-5.5, -0.5], [5.5, 1], [2.4, 3.2]]) bau.wandfackel(x, 2.2, z, 12)
  })
  // Waffenlager, Tür nach Westen
  bau.auf(28, -56, BURG_Y, -O, () => {
    bau.halle({ b: 12, t: 8, h: 4.4, oeffnungen: [{ seite: 's', mitte: 0, breite: 2, hoehe: 2.8 }] })
    for (const x of [-1.6, 1.6]) bau.teil(x, -3.1, 0, () => bau.waffenstaender())
    for (const x of [-4.8, 4.8]) bau.teil(x, 0.8, O, () => bau.waffenstaender())
    for (const x of [-3.2, 2.8]) bau.teil(x, 2.8, Math.PI, () => bau.ruestung())
    bau.kiste(-5, -2.8, 0.8)
    bau.kiste(-5.1, -1.8, 0.6, 0.4)
    bau.fass(5.2, -2.9)
    bau.fass(4.4, -3)
    for (const [x, z] of [[-5.5, 2.4], [5.5, -1], [0, -3.2], [5.5, 2.4]]) bau.wandfackel(x, 2.2, z, 13)
  })
  // Rittersaal im Bergfried mit Thron, langer Tafel und Bannern
  bau.auf(0, -104, BURG_Y, 0, () => {
    bau.halle({ b: 20, t: 14, h: 7, first: 4.5, oeffnungen: [{ seite: 's', mitte: 0, breite: 2.6, hoehe: 3.4 }] })
    for (const x of [-4.5, 4.5]) {
      for (const z of [-4, 0.5, 4.5]) {
        bau.add(M.quader, new THREE.CylinderGeometry(0.42, 0.5, 7, 10), x, 3.5, z)
        bau.sperreRund(x, z, 0.5, 7)
      }
    }
    bau.quader(M.holz, 1.6, 0.1, 5, 0, 0.78, -2.1)
    for (const z of [-4.3, 0.1]) for (const s of [-1, 1]) bau.quader(M.balken, 0.1, 0.78, 0.1, s * 0.65, 0, z)
    bau.sperre(0, -2.1, 1.6, 5, 0.9)
    for (const s of [-1, 1]) bau.quader(M.balken, 0.35, 0.48, 4.6, s * 1.15, 0, -2.1)
    bau.quader(M.quader, 2.4, 0.5, 2, 0, 0, -5.8)
    bau.quader(M.holz, 1.2, 0.6, 1, 0, 0.5, -5.9)
    bau.quader(M.holz, 1.2, 2.2, 0.2, 0, 1.1, -6.35)
    bau.quader(M.rot, 1, 0.1, 0.9, 0, 1.1, -5.85)
    bau.sperre(0, -5.8, 2.4, 2, 1)
    for (const x of [-3.6, 3.6, -7.6, 7.6]) {
      bau.quader(M.rot, 1.3, 3.6, 0.05, x, 2.4, -6.6)
      bau.quader(M.gold, 1.3, 0.16, 0.06, x, 5.7, -6.6)
      bau.add(M.gold, new THREE.OctahedronGeometry(0.26).scale(0.8, 1.4, 0.2), x, 4.4, -6.55)
    }
    for (const [x, z] of [[-7.6, 4], [7.6, 4], [-7.6, -3], [7.6, -3]]) bau.teil(x, z, 0, () => bau.feuerschale(0.7, 16))
    for (const [x, z] of [[-9.5, 0.5], [9.5, 0.5], [-2, -6.5], [2, -6.5]]) bau.wandfackel(x, 2.6, z, 12)
  })
  bau.auf(0, -115, BURG_Y, 0, () => bau.bergfried(10, 7, 32))

  // Hof: Heu, Kisten, Karren, Brunnen, Feuerschalen
  for (const [x, z, s] of HEU) {
    bau.an(x, z, 0, () => bau.heuhaufen(s))
    land.verstecke.push({ x, z, r: 1.9 * s })
  }
  for (const [x, z, d] of [[20, -43, 0.2], [37, -62, 1.1], [-20, -99, 0.5], [22, -100, 2], [-38, -46, 0.9]]) {
    bau.an(x, z, d, () => {
      bau.kiste(0, 0)
      bau.kiste(0.95, 0.15, 0.7, 0.3)
      bau.fass(-0.9, 0.5)
      bau.kiste(0.1, 0.05, 0.6, 0.6)
    })
  }
  bau.an(12, -46, 1.3, () => bau.karren())
  bau.an(10, -72, 0, () => bau.brunnen())
  for (const [x, z] of [[-7, -60], [7, -60], [-7, -90], [7, -90], [0, -46]]) bau.an(x, z, 0, () => bau.feuerschale(1.2, 15))
  for (const [x, z, d] of [[-6.5, -42.5, Math.PI], [6.5, -42.5, Math.PI], [-6, -94.5, Math.PI], [6, -94.5, Math.PI]]) bau.an(x, z, d, () => bau.banner())

  // ---------- Vorplatz ----------
  for (const s of [-1, 1]) {
    bau.an(s * 4.4, -8, 0, () => bau.statue(0.55, 1.4))
    bau.an(s * 8, -5, 0, () => bau.feuerschale(1.2, 15))
    bau.an(s * 11, -8.5, s * 0.3, () => bau.banner())
  }

  // ---------- Vorposten an der Straße ----------
  bau.an(12, 12, -O, () => bau.wachturm(5, { holz: true, b: 3.4 }))
  bau.an(-10, 25, 0.6, () => bau.grosszelt(3, false))
  bau.an(-2, 23, 0, () => bau.lagerfeuer())
  bau.an(-6, 6, 0.3, () => bau.banner())
  bau.an(9.5, 5, -0.3, () => bau.banner())
  bau.an(-8, 12, 0.5, () => {
    bau.kiste(0, 0)
    bau.fass(1, 0.4)
  })
  bau.an(-5, 7.5, 0, () => bau.waffenstaender())
  for (const [x, z] of [[-4, 9], [10, 7]]) bau.fackel(x, z, 12)

  // ---------- Verlassene Mine ----------
  const { punkte } = boden.gang.linie
  const mund = punkte.find((p) => p.s >= 5)
  const vor = punkte.find((p) => p.s >= 1)
  const richtung = Math.atan2(mund.x - vor.x, mund.z - vor.z)
  bau.an(mund.x, mund.z, richtung + Math.PI, () => {
    // Stollenmund: Türstock aus Balken über dem Gang
    const y = boden.gelaende(mund.x, mund.z) - bau.ort.y
    for (const s of [-1, 1]) bau.stab(M.alt, new THREE.Vector3(s * 2.3, y - 0.2, 0), new THREE.Vector3(s * 2.1, y + 3.4, 0), 0.3)
    bau.stab(M.alt, new THREE.Vector3(-2.8, y + 3.4, 0), new THREE.Vector3(2.8, y + 3.4, 0), 0.34)
    bau.brand(-1.7, y + 2.4, 0.3, 0.13, 0.6, { rauch: false, licht: 10 })
  })
  const turm = punkte.find((p) => p.s >= 2.5)
  bau.an(turm.x, turm.z, richtung, () => bau.foerderturm(8))
  bau.gleise([[vor.x, vor.z], [-92, -21], [-88, -15], [-86, -11]])
  bau.an(-89.5, -18.4, 0.5, () => bau.lore())
  bau.an(-84, -16, 1.4, () => bau.lore(true))
  bau.an(-97, -13, 0.4, () => bau.huette(6, 5, 0.45))
  bau.an(-82, -33, 2.2, () => bau.huette(6, 5, 0.6))
  bau.an(-84.6, -13.6, 0, () => {
    for (const s of [-1, 1]) bau.quader(M.alt, 0.14, 2, 0.14, s * 0.8, -0.3, 0)
    bau.quader(M.alt, 1.9, 1.1, 0.08, 0, 0.75, 0)
    bau.quader(M.plane, 1.1, 0.8, 0.02, 0, 0.9, 0.05)
    bau.sperre(0, 0, 1.9, 0.3, 2)
  })
  bau.an(-88, -25.4, 0, () => bau.tisch(0, 0, 1.8))
  bau.an(-92.5, -20.5, 0, () => bau.lagerfeuer(false))
  bau.an(-99, -30, 1, () => {
    bau.fass(0, 0, true)
    bau.kiste(1, 0.6, 0.8, 0.5)
  })

  // ---------- Alter Stollen im Osten des Tals ----------
  bau.an(STOLLEN.x, STOLLEN.z, -O, () => {
    bau.hoehle(7, 4.6, false)
    for (const z of [-1, 2.5]) {
      for (const s of [-1, 1]) bau.stab(M.alt, new THREE.Vector3(s * 2.4, 0, z), new THREE.Vector3(s * 2.2, 3.2, z), 0.24)
      bau.stab(M.alt, new THREE.Vector3(-2.6, 3.2, z), new THREE.Vector3(2.6, 3.2, z), 0.26)
    }
    bau.lore(true)
    bau.add(M.eisen, new THREE.CylinderGeometry(0.12, 0.14, 0.3, 8), 1.4, 0.15, -1.6)
    bau.brand(1.4, 0.35, -1.6, 0.08, 0.3, { rauch: false, licht: 9 })
  })

  bau.gang()
  bau.fertig(szene)
  pflaster(szene, boden, [{ punkte: WEGE[2], halb: 1.8 }, { punkte: WEGE[3], halb: 1.8 }, { punkte: WEGE[4], halb: 2 }, { punkte: WEGE[5], halb: 1.6 }], { x: 0, z: -64, r: 8 })

  // ---------- Bewuchs ----------
  const steil = (x, z) => Math.hypot(boden.gelaende(x + 1, z) - boden.gelaende(x - 1, z), boden.gelaende(x, z + 1) - boden.gelaende(x, z - 1)) / 2
  const inBurg = (x, z) => Math.abs(x) < 50 && z < -6 && z > -124
  land.nadelbaeume(900, (x, z, y) => y < 40 && y > -12 && steil(x, z) < 0.8 && !inBurg(x, z) && Math.hypot(x - STOLLEN.x, z - STOLLEN.z) > 9)
  land.farn(
    [
      [-12, 130, 2.4], [14, 116, 2.2], [-14, 100, 2.4], [16, 84, 2.2], [-12, 62, 2.4], [18, 44, 2.2], // Tal
      [-8, 30, 2.2], [16, 24, 2], [-14, 14, 2], // unterhalb des Vorpostens
      [-98, -24, 2.2], [-80, -26, 1.8], [-72, -66, 2.4], [-64, -80, 2.2], // Mine und Sattel
    ],
    40, 0x26301e, 0x6d7446,
  )
  const imGang = (x, z) => boden.gang.linie.nah(x, z).d < 4
  land.gras(36000, 0x2f3a22, 0x7d8150, (x, z) => inBurg(x, z) || imGang(x, z) || hoehe(x, z) > 36 || steil(x, z) > 0.9 || Math.hypot(x - STOLLEN.x, z - STOLLEN.z) < 8)
  land.steine(520, 0x6c6a64)

  const feuer = new Feuer(szene, bau.feuer, 7)
  const himmelHell = land.kuppel.material.color.clone()
  const kamera = { position: new THREE.Vector3() }
  let blitz = 0
  let naechsterBlitz = 6
  const welt = {
    szene,
    hoehe,
    kollision,
    feuer,
    steil: true,
    verstecke: land.verstecke,
    scheiben: [],
    leitern: bau.leitern,
    decke: (x, z) => Math.min(bau.decke(x, z), bau.zimmerdecke(x, z)),
    radius: land.radius,
    donner: 0,
    rauschen(x, z) {
      const fall = Math.max(...FAELLE.map((f) => 1 - Math.hypot(x - f.x, z + 27) / 45))
      return THREE.MathUtils.clamp(Math.max(fall, 0.25), 0, 1)
    },
    /** Zugbrücke herablassen, Steinplatte aufschieben. sofort: beim Laden eines Spielstands. */
    schalte(name, sofort) {
      const ziel = name === 'zugbruecke' ? zug : schieben
      ziel.ziel = 1
      if (sofort) ziel.f = 1
      if (name === 'zugbruecke') dammEnde.aus = torZu.aus = true
      else platteZu.aus = true
    },
    update(t, pos, bildhoehe) {
      const halle = bau.zimmerdecke(pos.x, pos.z) < Infinity
      const drin = halle || bau.decke(pos.x, pos.z) < Infinity || Math.hypot(pos.x - STOLLEN.x, pos.z - STOLLEN.z) < 7
      land.update(t, pos, halle ? 0.55 : drin ? 1 : 0)
      feuer.update(t, pos, bildhoehe)
      faelle.forEach((f) => f(t))
      dunst(t)
      wolken(t)
      kamera.position.set(pos.x, pos.y + 4, pos.z)
      regenLinien.visible = !drin
      if (!drin) regenGuss(t, kamera)
      // Zugbrücke und Platte bewegen sich langsam an ihr Ziel
      const dt = Math.min(0.05, t - (welt.zuletzt ?? t))
      welt.zuletzt = t
      if (zug.f < zug.ziel) {
        zug.f = Math.min(1, zug.f + dt / 4)
        stelleBruecke()
      } else if (zug.f === 1 && bruecke.rotation.x !== 0) stelleBruecke()
      if (schieben.f < schieben.ziel) schieben.f = Math.min(1, schieben.f + dt / 1.6)
      platte.position.z = -85.5 - schieben.f * 1.85
      // Gewitter: kurzes Aufleuchten, der Donner folgt
      if (t > naechsterBlitz) {
        blitz = 1
        naechsterBlitz = t + 9 + Math.random() * 16
        welt.donner = t + 0.5 + Math.random() * 2.2
      }
      blitz = Math.max(0, blitz - dt * 5)
      const zucken = blitz > 0.5 ? 1 : blitz * (0.6 + 0.4 * Math.sin(t * 90))
      land.himmelslicht.intensity += zucken * 5 * (drin ? 0.2 : 1)
      land.kuppel.material.color.copy(himmelHell).multiplyScalar(1 + zucken * 1.6)
    },
    ende() {
      land.umgebung.dispose()
    },
  }
  return welt
}
