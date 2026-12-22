import * as THREE from 'three'
import { Feuer } from '../spiel/feuer.js'
import { Landschaft } from '../spiel/landschaft.js'
import { Linie } from '../spiel/natur.js'
import { Waldbauten } from '../spiel/waldbauten.js'
import { fluss, wasserfall } from '../spiel/wasser.js'
import { FLUSS, GANG, ORTE, PUNKTE, SPUR, WEGE } from './kapitel2.js'

const FALL = { x: -101.6, z: -88.9, drehung: 0.72 } // Höhle hinter dem Wasserfall
const BAER = { x: 116, z: -56 }
const ZELT = { x: 12, z: -115 }
const LAGER = ORTE.find((o) => o.id === 'lager')
const V = (x, y, z) => new THREE.Vector3(x, y, z)

/** Baut die Karte von Kapitel 2. */
export function dunkelwald(renderer) {
  const land = new Landschaft(renderer, {
    orte: ORTE,
    wege: WEGE,
    punkte: PUNKTE,
    schneisen: SPUR.wege.map((w) => new Linie(w, 4)),
    radius: 150,
    startwert: 812,
    gelaende: {
      fluss: FLUSS,
      gang: GANG,
      wellen: 0.85,
      huegel: [{ x: -119, z: -107, r: 24, h: 9 }],
      farben: { gras: 0x3c4630, moos: 0x2a3524, erde: 0x54473a },
    },
    himmel: [0x0c131a, 0x456076, 21],
    nebel: [0x243642, 0.0145],
    hemisphaere: [0xa4bccd, 0x45463c, 2.7],
    sonne: { farbe: 0xb4cde4, staerke: 4, richtung: [-34, 62, -26] },
  })
  const { szene, hoehe, kollision, boden } = land
  const bau = new Waldbauten(kollision, boden)
  const { M } = bau

  // ---------- Fluss, Wasserfall, Brücken ----------
  bau.an(FALL.x, FALL.z, FALL.drehung, () => {
    bau.fallfelsen()
    // Jemand hat hier Kerzen aufgestellt.
    for (const [x, z] of [[-3.4, -2.6], [-3.1, -3.1], [3.6, -1.2]]) {
      bau.add(M.stroh, new THREE.CylinderGeometry(0.05, 0.06, 0.22, 8), x, 0.1, z)
      bau.brand(x, 0.22, z, 0.035, 0.2, { rauch: false, licht: 5 })
    }
  })
  const vorn = 9.2
  const wasser = [
    fluss(szene, boden),
    wasserfall(szene, { x: FALL.x + Math.sin(FALL.drehung) * vorn, y: 0.9, z: FALL.z + Math.cos(FALL.drehung) * vorn, drehung: FALL.drehung, breite: 5.4, hoehe: 9.4 }),
  ]
  bau.bruecke(-48, -14)
  bau.bruecke(76, 20)

  // ---------- Rastplatz ----------
  bau.an(-67, 57, 0, () => bau.lagerfeuer())
  bau.an(-72, 55, 0.9, () => bau.zelt(1))
  bau.an(-68, 64, -0.4, () => bau.zelt())
  bau.an(-61.5, 54, 0.4, () => {
    bau.kiste(0, 0, 0.7)
    bau.fass(1, 0.2, true)
  })
  bau.an(-73.5, 61, 1.2, () => bau.karren())

  // ---------- Wachtürme ----------
  bau.an(24, -34, -0.5, () => bau.wachturm(7.5))
  bau.mauer(16, -41, 28, -42, 2)
  bau.mauer(31, -40, 32, -32, 1.6)
  bau.an(28.5, -28, 0, () => bau.lagerfeuer())
  bau.an(-116, -34, 0.8, () => bau.wachturm(6.4))
  bau.mauer(-123, -40, -112, -42, 2.2)
  bau.mauer(-124, -38, -123, -28, 1.8)

  // ---------- Banditenposten ----------
  bau.an(80, -10, 0, () => bau.lagerfeuer())
  bau.an(73, -8, 1.3, () => bau.zelt())
  bau.an(77, -20, 0.1, () => bau.zelt())
  bau.an(84, -20, -0.3, () => bau.zelt())
  bau.an(90, -16, 0.5, () => bau.wachturm(4.6, { holz: true, b: 3.4 }))
  bau.an(84.5, -6.2, 0, () => bau.tisch(0, 0, 1.6))
  bau.an(91, 0, 0.3, () => {
    bau.kiste(0, 0)
    bau.kiste(-1, 0.2, 0.6, 0.4)
    bau.fass(0.1, 1)
  })
  bau.an(71, -14, 0.6, () => bau.waffenstaender())
  bau.zaun([[66, -2], [68, 4], [75.5, 6.5]], 0.15)
  bau.zaun([[82.5, 6.5], [90, 5], [95, -2], [95.5, -10]], 0.15)
  for (const [x, z] of [[75.6, 7.4], [82.4, 7.4], [74.5, -24]]) bau.fackel(x, z)

  // ---------- Gefangenenlager ----------
  const gangAbstand = (x, z) => boden.gang.linie.nah(x, z).d
  bau.an(LAGER.x, LAGER.z, 0, () => {
    // Lücken: Haupttor im Süden, fehlende Pfähle hinten, Schmugglergang im Westen
    bau.palisade(28, (w) => Math.abs(w) < 0.12 || Math.abs(w - 2.5) < 0.034 || gangAbstand(...bau.welt(Math.sin(w) * 28, Math.cos(w) * 28)) < 3.3)
    for (const s of [-1, 1]) for (const q of [0, 0.42]) bau.stab(M.balken, V(s * (3.7 + q), -0.4, 27.8), V(s * (3.7 + q), 5 - q * 2, 27.8), 0.4)
  })
  bau.an(20, -91, 0, () => bau.lagerfeuer())
  bau.an(ZELT.x, ZELT.z, 0, () => {
    bau.grosszelt(4.4)
    bau.tisch(0, -2.5, 2)
  })
  bau.an(5, -78, 0.9, () => bau.grosszelt(3, false))
  bau.an(27, -75, -0.4, () => bau.zelt())
  bau.an(4, -99, 1.5, () => bau.zelt())
  bau.an(27, -87, -1, () => bau.zelt())
  for (const p of PUNKTE) if (p.personZ !== undefined) bau.an(p.x, p.personZ, 0, () => bau.kaefig())
  bau.an(34, -78, 0.4, () => bau.wachturm(5, { holz: true, b: 3.4 }))
  bau.an(1, -107, 1.2, () => bau.wachturm(5, { holz: true, b: 3.4 }))
  bau.an(27, -97, 0.2, () => bau.gitterwagen())
  bau.an(31, -103, 1.1, () => bau.gitterwagen())
  bau.an(12, -86, 0.3, () => bau.waffenstaender())
  bau.an(13, -95, 0, () => {
    bau.kiste(0, 0)
    bau.kiste(0.9, 0.1, 0.6, 0.3)
    bau.fass(-0.9, 0.1)
    bau.fass(0.1, -0.9)
  })
  bau.an(10.5, -72.5, 0.2, () => {
    bau.kiste(0, 0, 1)
    bau.fass(1.2, 0)
  })
  bau.an(31.5, -116.5, 0.3, () => {
    bau.kiste(0, 0, 1)
    bau.kiste(0.2, 1.1, 0.7, 0.2)
  })
  for (const [x, z, d] of [[7.8, -75.4, 0.9], [25.6, -67, 0.1], [14.4, -67, -0.2]]) bau.an(x, z, d, () => bau.schild())
  for (const [x, z, d] of [[14, -65, 0], [26, -65, 0], [18, -110, 0.1], [7, -110, -0.1], [36, -93.5, 1.4]]) bau.an(x, z, d, () => bau.banner())
  for (const [x, z] of [[16, -67], [24, -67], [8.6, -110], [15.4, -110], [38, -94], [36, -103], [9, -82], [28.5, -115]]) bau.fackel(x, z)
  bau.gang()

  // ---------- Bärenhöhle und Schrein ----------
  bau.an(BAER.x, BAER.z, -Math.PI / 2, () => {
    bau.hoehle(8.5, 5.4, false)
    for (let i = 0; i < 9; i++) bau.stab(M.plane, V(i * 0.6 - 2.6, 0.04, (i % 3) - 2), V(i * 0.6 - 2.2 + (i % 2) * 0.4, 0.1, (i % 3) - 1.6), 0.06)
  })
  bau.an(92, 90, 0.7, () => bau.schrein())

  bau.fertig(szene)

  // ---------- Bewuchs ----------
  land.eichen(
    [[6, -62, 1.15], [36, -56, 1.3], [-14, -108, 1.2], [53, -100, 1.25], [9, 138, 1.1], [-10, 118, 1.25], [12, 114, 1], [-52, 46, 1.1], [-80, 66, 1.2], [60, -22, 1.2], [99, -2, 1.15], [-34, -14, 1.1], [8, -24, 1.1]],
    150,
  )
  land.nadelbaeume(820)
  land.farn(
    [
      // Zugänge zum Lager
      [-48, -67.5, 2.4], [-54, -74, 2.4], [-49, -78, 2], [40, -123, 2.6], [34, -121.5, 1.6], [33, -114, 1.6], [6, -68, 2.4], [34, -66, 2.6], [-12, -98, 2.6],
      // im Lager
      [8, -90.5, 2], [12, -104, 2.2], [20, -113, 2], [31, -92, 2], [37.5, -83.5, 1.8], [24, -80, 1.8], [44, -103, 1.6],
      // Banditenposten
      [70, -22, 2.4], [86, 1, 1.8], [68, 8, 2.6], [98, -14, 2.6], [78, -27, 2.2],
      [-58, 66, 2], [-40, 92, 2], [-56, -16, 2], [-36, -34, 2.2], [14, -30, 2],
    ],
    110, 0x18231a, 0x4c5f3c,
  )
  const innen = [[FALL.x, FALL.z, 8.8], [BAER.x, BAER.z, 8.5], [ZELT.x, ZELT.z, 4.4], [5, -78, 3]]
  const zertrampelt = (x, z) => Math.hypot(x - LAGER.x, z - LAGER.z) < 27 && Math.sin(x * 1.7) * Math.cos(z * 1.3) < 0.35
  land.gras(52000, 0x1b2417, 0x5f6f4a, (x, z) => zertrampelt(x, z) || gangAbstand(x, z) < 3.6 || innen.some(([ix, iz, ir]) => Math.hypot(x - ix, z - iz) < ir))
  land.steine(620, 0x5f666a)

  const feuer = new Feuer(szene, bau.feuer, 6)

  return {
    szene,
    hoehe,
    kollision,
    feuer,
    verstecke: land.verstecke,
    scheiben: [],
    leitern: bau.leitern,
    decke: bau.decke,
    wasserTiefe: boden.wasserTiefe,
    radius: land.radius,
    /** 0..1: wie laut das Wasser hier ist */
    rauschen(x, z) {
      const fall = 1 - Math.hypot(x + 95, z + 81) / 48
      return THREE.MathUtils.clamp(Math.max(fall, 0.35 * (1 - boden.uferAbstand(x, z) / 18)), 0, 1)
    },
    update(t, pos, bildhoehe) {
      const drin = [FALL, BAER].some((h) => Math.hypot(pos.x - h.x, pos.z - h.z) < 8) || bau.decke(pos.x, pos.z) < Infinity
      land.update(t, pos, drin ? 1 : 0)
      feuer.update(t, pos, bildhoehe)
      wasser.forEach((fn) => fn(t))
    },
    ende() {
      land.umgebung.dispose()
    },
  }
}
