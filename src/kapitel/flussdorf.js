import * as THREE from 'three'
import { Dorfbauten, pflaster } from '../spiel/dorfbauten.js'
import { Feuer } from '../spiel/feuer.js'
import { Landschaft } from '../spiel/landschaft.js'
import { bueschel, busch } from '../spiel/natur.js'
import { fluss } from '../spiel/wasser.js'
import { nebel, scheinTextur } from '../three/helfer.js'
import { FELDER, FLUSS, HAEUSER, HAUPTSTRASSE, ORTE, PUNKTE, SCHEUNEN, WEGE } from './kapitel3.js'

const O = Math.PI / 2
const MARKT = { x: -22, z: -2, r: 14 }
const SONNE = new THREE.Vector3(-40, 30, -46)
const HOEHLEN = [{ x: 108, z: 76, d: -2.95 }, { x: -102, z: -84, d: 0.93 }]
const TAVERNE = { x: -42, z: -2 }
const ABTEI = { x: 64, z: -108 }

/** Ferne Bergketten rund um das Tal. ketten: [Radius, Höhe, Farbe am Fuß, Farbe am Kamm, Versatz] */
export function berge(szene, ketten = [[350, 92, 0xd9cdb4, 0x9fa9a6, 0.4], [270, 62, 0xc2b793, 0x6f7a62, 2.1]]) {
  for (const [radius, hoch, unten, oben, w0] of ketten) {
    const n = 180
    const pos = []
    const farben = []
    const index = []
    const fuss = new THREE.Color(unten)
    const kamm = new THREE.Color(oben)
    for (let i = 0; i <= n; i++) {
      const w = (i / n) * Math.PI * 2
      const h = hoch * (0.55 + 0.25 * Math.sin(w * 3 + w0) + 0.14 * Math.sin(w * 7 + w0 * 3) + 0.05 * Math.sin(w * 18 + w0) + 0.02 * Math.sin(w * 47))
      for (const [y, c] of [[-10, fuss], [h * 0.35, fuss], [h, kamm]]) {
        pos.push(Math.cos(w) * radius, y, Math.sin(w) * radius)
        farben.push(c.r, c.g, c.b)
      }
      if (i) for (const k of [0, 1]) index.push(i * 3 - 3 + k, i * 3 + k, i * 3 - 2 + k, i * 3 + k, i * 3 + 1 + k, i * 3 - 2 + k)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(farben, 3))
    geo.setIndex(index)
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, depthWrite: false }))
    m.name = 'fern'
    m.renderOrder = -2
    szene.add(m)
  }
}

/** Baut die Karte von Kapitel 3. */
export function flussdorf(renderer) {
  const felder = FELDER.map(([x, z, b, t, d]) => ({ x, z, b, t, d, cos: Math.cos(d), sin: Math.sin(d), r: Math.hypot(b, t) / 2 }))
  const imFeld = (x, z) =>
    felder.some((f) => {
      const [dx, dz] = [x - f.x, z - f.z]
      return Math.abs(dx * f.cos - dz * f.sin) < f.b / 2 && Math.abs(dx * f.sin + dz * f.cos) < f.t / 2
    })
  const land = new Landschaft(renderer, {
    orte: [...ORTE, ...felder.map(({ x, z, r }) => ({ x, z, r, flach: false }))],
    wege: WEGE,
    punkte: PUNKTE,
    radius: 150,
    startwert: 1203,
    sicht: 1.6,
    gelaende: { fluss: FLUSS, wellen: 0.9, farben: { gras: 0x7d7a3c, moos: 0x58652f, erde: 0x8a7352 } },
    himmel: [0xb4bec2, 0xffeccb, 52],
    nebel: [0xd2c19c, 0.0066],
    hemisphaere: [0xdde3e6, 0x80704e, 2.1],
    sonne: { farbe: 0xffc27a, staerke: 5, richtung: SONNE.toArray() },
  })
  const { szene, hoehe, kollision, boden } = land
  berge(szene)
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: scheinTextur(), color: 0xffd08a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  schein.name = 'sonnenschein'
  schein.scale.setScalar(260)
  szene.add(schein)
  const dunst = nebel(szene, { anzahl: 34, farbe: 0xf3dfb8, deckkraft: 0.1, groesse: 20, bereich: [[-20, 3, -130], [60, 9, 60]], startwert: 8 })

  const bau = new Dorfbauten(kollision, boden)
  const { M } = bau
  const wasser = fluss(szene, boden, { tief: 0x24302c, hell: 0xe8cfa0 })

  // ---------- Häuser ----------
  for (const h of HAEUSER) bau.an(h.x, h.z, h.d, () => bau.dorfhaus(h))
  for (const h of SCHEUNEN) bau.an(h.x, h.z, h.d, () => bau.haus({ ...h, brand: 0, schaden: 0, scheune: true }))
  bau.an(TAVERNE.x, TAVERNE.z, O, () => bau.taverne())
  bau.an(-3, 6, -O, () => bau.schmiede())
  const rad = bau.muehle(9)
  szene.add(rad)

  // ---------- Marktplatz ----------
  bau.an(-12.6, -8, -O, () => bau.marktstand(M.rot, 'waffen'))
  bau.an(-12.6, -1, -O, () => bau.marktstand(M.blau, 'ruestung'))
  bau.an(-29.5, -9.6, 0.9, () => bau.marktstand(M.gruen, 'obst'))
  bau.an(-32, 10.5, 2.3, () => bau.marktstand(M.blau, 'fisch'))
  bau.an(-26, 0, 0.3, () => bau.brunnen())
  for (const [x, z, d] of [[-35.6, -7.4, O], [-27, -13.5, 0.4], [-24.5, 41, 1.4], [44, 14, -2.4]]) bau.an(x, z, d, () => bau.bank())
  const kram = [[-34.8, 7.4], [-9.6, 1.6], [-9.4, -14], [-13.6, -13], [-21, 53.6], [29.8, 16.4], [44.5, -1], [-8, 11.6], [12.6, 69.4], [8.6, 56]]
  kram.forEach(([x, z], i) =>
    bau.an(x, z, i * 1.3, () => {
      bau.fass(0, 0)
      if (i % 2) bau.kiste(0.9, 0.2, 0.7, 0.3)
      else bau.fass(0.75, 0.25)
      if (i % 3 === 0) bau.kiste(-0.2, 0.95, 0.6, 0.5)
    }),
  )
  bau.an(-13, 23, 0.8, () => bau.karren())

  // ---------- Brücken und Hafen ----------
  bau.holzbruecke(16, 21)
  bau.holzbruecke(18, -48, 17)
  bau.steg(20, 66, 11, 2.2)
  bau.steg(18.5, 58, 8)
  // Boote auf Höhe des Wasserspiegels statt am Grund
  for (const [x, z, d] of [[21, 62, 0.1], [22, 69.6, -0.15], [17.5, 54.6, 0.2]]) {
    const spiegel = boden.spiegel(boden.fluss.linie.nah(x, z).s)
    bau.an(x, z, d, () => {
      bau.basis.elements[13] = spiegel - 0.25
      bau.ort.y = spiegel - 0.25
      bau.boot()
    })
  }
  bau.an(11.5, 75, 1.1, () => bau.boot(true))
  bau.an(7, 59, 0.4, () => bau.netz())
  bau.an(8, 73, 1.5, () => bau.netz())

  // ---------- Königlicher Wachposten ----------
  bau.an(-82, -24, 0, () => bau.palisade(16, (w) => Math.abs(w - O) < 0.17 || Math.abs(w + 2.05) < 0.08))
  bau.an(-72, -34, 0.7, () => bau.wachturm(5, { holz: true, b: 3.4 }))
  bau.an(-78, -16, 2.6, () => bau.grosszelt(3, false))
  bau.an(-82, -26, 0, () => bau.lagerfeuer())
  bau.an(-76, -31, 0.4, () => bau.waffenstaender())
  bau.an(-79, -35.6, 0.2, () => {
    bau.kiste(-0.6, 0, 0.9)
    bau.kiste(0.6, 0.2, 0.7, 0.3)
  })
  bau.an(-92, -21.5, 0.3, () => {
    bau.fass(0, 0)
    bau.fass(0.2, 0.9)
  })
  for (const [x, z, d] of [[-64.6, -31, O], [-64.6, -17.6, O], [-84, -36.5, 0.6], [57, -91, 0], [69, -91, 0]]) bau.an(x, z, d, () => bau.banner())
  for (const [x, z] of [[-65.4, -29.8], [-65.4, -19], [-74, -18], [6, 16.4], [27, 24.4], [6.5, -43.4], [28.4, -52.4]]) bau.fackel(x, z, 9)

  // ---------- Höfe ----------
  bau.zaun([[-98, 66], [-100, 84], [-76, 87]], 0.1)
  bau.zaun([[-52, 62], [-52, 78], [-32, 79], [-31, 62]], 0.12)
  bau.zaun([[64, -22], [82, -20], [88, -30]], 0.05)
  for (const [x, z, s] of [[-72, 70, 1], [-69, 67.4, 0.7], [-73, 78, 1.1], [86, -38, 1], [72, -48, 0.8]]) bau.an(x, z, 0, () => bau.heuhaufen(s))
  for (const f of felder) bau.an(f.x + 1, f.z - 1, f.d + 2.4, () => bau.vogelscheuche())
  bau.an(-62, 64, 0, () => bau.lagerfeuer())
  bau.an(-78, 55, 0.6, () => bau.karren())

  // ---------- Abtei ----------
  bau.an(ABTEI.x, ABTEI.z, 0, () => bau.abtei())
  bau.an(80, -121, 0, () => bau.kreuzgang())
  for (const [x, z] of [[76.5, -112.5], [84, -112.5], [84, -104.5]]) bau.an(x, z, 0, () => bau.beet(3.4, 2.4))
  bau.an(80.4, -116.4, 0.2, () => bau.brunnen())
  for (let i = 0; i < 12; i++) {
    bau.an(44 + (i % 3) * 2.2, -112 + Math.floor(i / 3) * 3, 0.1 * Math.sin(i * 3), () => {
      bau.quader(M.grau, 0.6, 1 + 0.2 * Math.sin(i * 2), 0.16, 0, -0.1, 0, 2)
      bau.sperre(0, 0, 0.6, 0.2, 1)
    })
  }

  // ---------- Überfall, Höhlen, Kapelle ----------
  bau.an(107.5, 31.5, 0.5, () => bau.planwagen())
  bau.an(101, 35.5, 0.3, () => {
    bau.kiste(0, 0)
    bau.kiste(1.1, 0.6, 0.6, 0.9)
    bau.fass(-0.9, 0.9, true)
  })
  for (const h of HOEHLEN) bau.an(h.x, h.z, h.d, () => bau.hoehle(8, 5.2, h.x > 0))
  bau.an(-36, -106, 0.2, () => bau.schrein())
  bau.mauer(-45, -101, -44, -115, 3.2)
  bau.mauer(-43, -117, -30, -117, 3.6)
  bau.mauer(-28, -114, -27, -103, 2.4)

  bau.fertig(szene)
  pflaster(szene, boden, [{ punkte: HAUPTSTRASSE.slice(2, 9), halb: 2.5 }, { punkte: WEGE[1].slice(0, 3), halb: 1.9 }, { punkte: WEGE[1].slice(3, 6), halb: 1.9 }], MARKT)

  // ---------- Bewuchs ----------
  land.eichen([[-38, 62, 0.8], [-48, 6, 0.95], [-53, -14, 0.85], [12, -24, 0.7], [44, -20, 0.9], [66, 28, 0.8], [-34, 86, 1], [14, 98, 0.9], [-98, 44, 1], [98, -44, 0.95], [46, -92, 0.9]], 34)
  land.nadelbaeume(720)
  land.farn(
    [
      [-99, -32, 2.6], [-95.5, -36, 2.2], [-88, -14, 1.6], [-84, -33, 1.4], // Rückseite des Wachpostens
      [12, 30, 2.2], [10.5, 44, 2], [10, -30, 2.2], [26, -40, 2.4], [24, -8, 2.2], [26, 38, 2.2], [9, 2, 2], // Flussufer
      [46, -82, 2.4], [74, -84, 2.4], [88, -94, 2.4], [90, -108, 2.4], [88, -118, 2.2], // Abtei
      [94, 30, 2.4], [98, 40, 2.2], [112, 22, 2.4], [116, 64, 2.2],
    ],
    70, 0x2b3418, 0x8d8a3c,
  )
  const innen = [[TAVERNE.x, TAVERNE.z, 7.5], [-3, 6, 4.5], [MARKT.x, MARKT.z, 14], ...HOEHLEN.map((h) => [h.x, h.z, 8])]
  land.gras(52000, 0x3f4a1e, 0xb5a54e, (x, z) => imFeld(x, z) || innen.some(([ix, iz, ir]) => Math.hypot(x - ix, z - iz) < ir))
  land.steine(420, 0x8f8674)

  // Korn: hoch genug, um sich darin zu verstecken
  const { r, streuung, pflanzen } = land
  const korn = []
  for (const f of felder) {
    for (let a = -f.b / 2; a < f.b / 2; a += 0.42) {
      for (let c = -f.t / 2; c < f.t / 2; c += 0.42) {
        const [lx, lz] = [a + r() * 0.25, c + r() * 0.25]
        const x = f.x + lx * f.cos + lz * f.sin
        const z = f.z - lx * f.sin + lz * f.cos
        if (kollision.trifft(x, hoehe(x, z) + 0.4, z, 0.2) || boden.wegAbstand(x, z) < 1.6) continue
        korn.push([x, hoehe(x, z) - 0.04, z, 0.85 + r() * 0.35, r() * 6.3])
      }
    }
    const n = Math.max(1, Math.round(f.b / f.t))
    for (let i = 0; i < n * 2; i++) {
      const lx = ((i + 0.5) / (n * 2) - 0.5) * f.b
      for (const lz of [-f.t / 4, f.t / 4]) land.verstecke.push({ x: f.x + lx * f.cos + lz * f.sin, z: f.z - lx * f.sin + lz * f.cos, r: f.t / 4 })
    }
  }
  streuung.add(bueschel(12, { anzahl: 9, hoehe: 1.2, breite: 0.02, streuung: 0.24, neigung: 0.28, unten: 0x7a6a34, oben: 0xe0b95c }), pflanzen, korn, { kachel: 16, sicht: 85 })

  // Büsche an Hauswänden und am Ufer
  const buesche = [[], []]
  const setze = (x, z, s) => {
    if (kollision.trifft(x, hoehe(x, z) + 0.4, z, 0.1) || boden.wegAbstand(x, z) < 2.6 || land.punktNahe(x, z, 1.8) || boden.uferAbstand(x, z) < 0.3) return
    buesche[Math.floor(r() * 2)].push([x, hoehe(x, z) - 0.1, z, s, r() * 6.3])
  }
  for (const h of HAEUSER) {
    const [cos, sin] = [Math.cos(h.d), Math.sin(h.d)]
    for (let i = 0; i < 9; i++) {
      const hinten = i % 3 === 0
      const lx = hinten ? (r() - 0.5) * h.b : (i % 2 ? 1 : -1) * (h.b / 2 + 0.6 + r() * 0.5)
      const lz = hinten ? -h.t / 2 - 0.7 : (r() - 0.3) * h.t * 0.9
      setze(h.x + lx * cos + lz * sin, h.z - lx * sin + lz * cos, 0.5 + r() * 0.7)
    }
  }
  for (const p of boden.fluss.linie.punkte) for (const s of [-1, 1]) if (r() < 0.6) setze(p.x + s * (p.breite / 2 + 1.2 + r() * 2), p.z + r() * 2, 0.4 + r() * 0.6)
  buesche.forEach((liste, i) => streuung.add(busch(i + 61, i ? [0x4a5222, 0xb06a26] : [0x34451f, 0x8d9440]), pflanzen, liste, { kachel: 40, sicht: 90, schatten: true }))

  const feuer = new Feuer(szene, bau.feuer, 6)
  const richtung = SONNE.clone().normalize()
  return {
    szene,
    hoehe,
    kollision,
    feuer,
    verstecke: land.verstecke,
    scheiben: [],
    leitern: bau.leitern,
    decke: bau.zimmerdecke,
    wasserTiefe: boden.wasserTiefe,
    radius: land.radius,
    rauschen(x, z) {
      const amRad = 0.8 * (1 - Math.hypot(x - rad.position.x, z - rad.position.z) / 24)
      return THREE.MathUtils.clamp(Math.max(amRad, 0.35 * (1 - boden.uferAbstand(x, z) / 18)), 0, 1)
    },
    update(t, pos, bildhoehe) {
      const drin = bau.zimmerdecke(pos.x, pos.z) < Infinity || HOEHLEN.some((h) => Math.hypot(pos.x - h.x, pos.z - h.z) < 7.5)
      land.update(t, pos, drin ? 1 : 0)
      feuer.update(t, pos, bildhoehe)
      wasser(t)
      dunst(t)
      // Das Rad steht, bis jemand die Mühle repariert.
      if (this.muehleLaeuft) rad.rotation.x += Math.min(0.05, t - (this.radZeit ?? t)) * 0.45
      this.radZeit = t
      schein.position.copy(pos).addScaledVector(richtung, 250)
    },
    ende() {
      land.umgebung.dispose()
    },
  }
}
