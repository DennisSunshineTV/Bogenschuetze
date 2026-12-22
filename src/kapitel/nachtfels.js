import * as THREE from 'three'
import { Feuer } from '../spiel/feuer.js'
import { Kriegsbauten, einschlaege, heer, pferdeform, wurfgeschosse } from '../spiel/kriegsbauten.js'
import { Landschaft } from '../spiel/landschaft.js'
import { bueschel, busch } from '../spiel/natur.js'
import { nebel, scheinTextur } from '../three/helfer.js'
import { berge } from './flussdorf.js'
import { BERGSTRASSE, FELDER, FESTUNG, HAEUSER, KATAPULTE, ORTE, PUNKTE, VORRAETE, WEGE, ZIELSCHEIBEN } from './kapitel9.js'

const { clamp, lerp, smoothstep } = THREE.MathUtils
const O = Math.PI / 2
const N = Math.PI
const SONNE = new THREE.Vector3(-46, 34, 26)
const GRAB = { x: -108, z: -84 }

/** Nächste Stelle der Bergstraße: Abstand und Höhe der Fahrbahn. */
function strasse(x, z) {
  let best = { d: Infinity, y: 0 }
  for (let i = 1; i < BERGSTRASSE.length; i++) {
    const [ax, az, ay] = BERGSTRASSE[i - 1]
    const [bx, bz, by] = BERGSTRASSE[i]
    const [dx, dz] = [bx - ax, bz - az]
    const f = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1)
    const d = Math.hypot(x - ax - dx * f, z - az - dz * f)
    if (d < best.d) best = { d, y: lerp(ay, by, f) }
  }
  return best
}

/** Sanftes Tal, in der Mitte des Nordens der Festungsberg mit der eingeschnittenen Straße. */
function grund(x, z) {
  const tal = Math.sin(x * 0.041 + 1.3) * Math.cos(z * 0.036) * 1.7 + Math.sin(x * 0.1 + z * 0.06) * 0.4 + smoothstep(Math.abs(x), 60, 130) * 2.6
  const d = Math.hypot(x - FESTUNG.x, z - FESTUNG.z)
  const hang = 1 - smoothstep(d, 38, 84)
  const kuppen = Math.sin(x * 0.21) * Math.cos(z * 0.19) * 1.5 * smoothstep(d, 40, 50) * hang
  let h = lerp(tal, FESTUNG.y, hang) + kuppen
  if (z < -26) {
    const s = strasse(x, z)
    h = lerp(s.y, h, smoothstep(s.d, 3.2, 9))
  }
  return h
}

/** Baut die Karte von Kapitel 9: das Tal unter der Festung Nachtfels. */
export function nachtfels(renderer) {
  const felder = FELDER.map(([x, z, b, t, d]) => ({ x, z, b, t, cos: Math.cos(d), sin: Math.sin(d), d, r: Math.hypot(b, t) / 2 }))
  const imFeld = (x, z) => felder.some((f) => {
    const [dx, dz] = [x - f.x, z - f.z]
    return Math.abs(dx * f.cos - dz * f.sin) < f.b / 2 && Math.abs(dx * f.sin + dz * f.cos) < f.t / 2
  })
  const land = new Landschaft(renderer, {
    orte: [...ORTE, ...felder.map(({ x, z, r }) => ({ x, z, r, flach: false }))],
    wege: WEGE,
    punkte: PUNKTE,
    radius: 160,
    startwert: 9009,
    sicht: 1.5,
    gelaende: { grund, rand: 30, aufloesung: 240, farben: { gras: 0x5f6530, moos: 0x434f26, erde: 0x6e5a42, fels: 0x625d50 } },
    himmel: [0x8d9797, 0xf8dfae, 91],
    nebel: [0xc8b690, 0.0047],
    hemisphaere: [0xc9d3da, 0x6a5d42, 1.8],
    sonne: { farbe: 0xffc684, staerke: 4.6, richtung: SONNE.toArray() },
  })
  const { szene, hoehe, kollision, boden, r } = land
  // Bewaldete Bergflanken rund um das Tal
  berge(szene, [[420, 150, 0xa9ab9b, 0x6d7f78, 1.1], [330, 104, 0x93987f, 0x3e5040, 2.7]])
  const schein = new THREE.Sprite(new THREE.SpriteMaterial({ map: scheinTextur(), color: 0xffd9a0, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  schein.name = 'sonnenschein'
  schein.scale.setScalar(280)
  szene.add(schein)

  const bau = new Kriegsbauten(kollision, boden)
  const { M } = bau
  const zu = () => bau.fertig(szene)

  // ---------- Lager des Widerstands ----------
  bau.an(-15.4, 114, O, () => bau.grosszelt(4.8))
  bau.an(18, 115, -O, () => bau.schmiede())
  for (const [x, z, d, s] of [[-24, 122, 2.2, 3.6], [22, 128, -2.4, 3.8], [-22, 103, 1.2, 3.2], [12, 134, N, 3.4]]) bau.an(x, z, d, () => bau.grosszelt(s, false))
  for (const [x, z, d] of [[-30, 114, 1.4], [-29, 107, 1.8], [-14, 130, 2.8], [-19, 133, 2.6], [27, 121, -1.4], [21, 105, -1.1], [25, 109, -1.3], [6, 137, 3], [-8, 136, 0.3]]) bau.an(x, z, d, () => bau.zelt())
  bau.an(-13, 104, 0, () => bau.lagerfeuer())
  bau.an(7, 122, 0, () => bau.lagerfeuer())
  // Hier wartet Serik unter der weißen Flagge.
  bau.an(41.4, 41.6, 0.6, () => bau.weisseFahne())
  bau.an(7, 122, 0, () => {
    // Kessel über dem Feuer
    for (const s of [-1, 1]) bau.stab(M.balken, new THREE.Vector3(s * 0.9, 0, 0), new THREE.Vector3(0, 1.7, 0), 0.07)
    bau.add(M.eisen, new THREE.SphereGeometry(0.42, 12, 8, 0, 6.3, 1.2, 1.9), 0, 0.95, 0)
  })
  for (const [x, z, d] of [[-9.6, 106, 0.2], [10.8, 109.6, -O], [28, 106.4, O]]) bau.an(x, z, d, () => bau.waffenstaender())
  for (const [x, z, d] of [[-34, 119, 0.4], [30, 130, 2]]) bau.an(x, z, d, () => bau.planwagen())
  for (const [x, z, d] of [[-7.6, 131, 1.2], [15, 124.6, 0.4], [-32, 101, 2.2]]) bau.an(x, z, d, () => bau.karren())
  for (const [x, z] of [[11.6, 126], [-19.6, 118.8], [22, 121.4], [-5, 105.6], [28, 124.6]]) {
    bau.an(x, z, x, () => {
      bau.kiste(0, 0)
      bau.fass(1, 0.2)
      bau.kiste(0.1, 0.95, 0.6, 0.5)
    })
  }
  for (const [x, z] of [[-4.6, 97], [4.6, 97], [-10.6, 109], [11.4, 103.6], [-26, 97.4], [27, 98], [3.6, 132], [-3.6, 132]]) bau.an(x, z, 0.1, () => bau.feldzeichen(4.6 + (x % 2)))
  for (const [x, z] of [[-3.8, 118], [3.8, 111], [-3.8, 126], [10.8, 118.4]]) bau.fackel(x, z, 10)
  bau.an(-54, 92, 0.12, () => bau.tribock())
  bau.an(30, 78, -0.1, () => bau.tribock())
  bau.an(-24, 76, 0.1, () => bau.tribock())
  bau.an(8.4, 76, 0, () => bau.rammbock())
  zu()

  // ---------- Bogenschießplatz ----------
  bau.zaun([[32, 102], [32, 107]], 0)
  bau.zaun([[32, 120], [32, 126]], 0)
  const scheiben = ZIELSCHEIBEN.map((s) => {
    const y = hoehe(s.x, s.z)
    for (const q of [-1, 1]) bau.stab(M.balken, new THREE.Vector3(s.x + 0.1, y - 0.2, s.z + q * 0.45), new THREE.Vector3(s.x + 0.25, y + s.y + 0.6, s.z + q * 0.3), 0.1)
    const gruppe = new THREE.Group()
    ;[[0.6, 0x9a7f48], [0.45, 0xc9bb98], [0.3, 0x7a1c18], [0.13, 0xd9c27a]].forEach(([rr, farbe], i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, 0.16 + i * 0.012, 26).rotateZ(O), new THREE.MeshStandardMaterial({ color: farbe, roughness: 1 }))
      m.castShadow = true
      gruppe.add(m)
    })
    gruppe.position.set(s.x, y + s.y, s.z)
    szene.add(gruppe)
    return { gruppe, pos: gruppe.position, r: 0.6 }
  })

  // ---------- Dörfer ----------
  for (const h of HAEUSER) bau.an(h.x, h.z, h.d, () => bau.dorfhaus({ og: 0, ...h }))
  bau.an(-99, 48.6, 0.3, () => bau.brunnen())
  bau.an(100, 82, 0.3, () => bau.brunnen())
  for (const [x, z, d] of [[-106.4, 54, O], [-90, 60.6, 2.8], [92.6, 86, O]]) bau.an(x, z, d, () => bau.bank())
  for (const [x, z, s] of [[-84, 60, 1], [-81, 57, 0.8], [104, 98, 0.9], [-88, 34, 0.9]]) bau.an(x, z, 0, () => bau.heuhaufen(s))
  for (const [x, z] of [[-104.6, 63], [-88.8, 45], [-105, 41.4], [91.4, 95.4], [103, 78]]) bau.an(x, z, x, () => {
    bau.fass(0, 0)
    bau.kiste(0.9, 0.2, 0.7, 0.3)
  })
  bau.an(-88, 51.6, 0.4, () => bau.karren())
  bau.zaun([[-122, 60], [-120, 72], [-104, 76], [-88, 75]], 0.1)
  bau.zaun([[84, 100], [92, 106], [108, 103]], 0.1)
  // Barrikaden der Bauern
  bau.an(-84, 50, O, () => bau.spitzpfaehle(5))
  bau.an(-107, 34, N + 0.4, () => bau.spitzpfaehle(5))
  zu()

  // ---------- Jagdhütte, Köhler ----------
  bau.an(114.6, 19, -O, () => bau.huette(7, 6, 0.05))
  bau.an(108, 16, 0, () => bau.lagerfeuer())
  for (const [x, z] of [[103, 26], [105, 28]]) bau.an(x, z, 0.6, () => {
    // Gestell mit Fellen
    for (const s of [-1, 1]) bau.stab(M.balken, new THREE.Vector3(s * 0.8, 0, 0), new THREE.Vector3(s * 0.8, 1.8, 0), 0.08)
    bau.stab(M.balken, new THREE.Vector3(-0.9, 1.7, 0), new THREE.Vector3(0.9, 1.7, 0), 0.06)
    bau.add(M.seil, new THREE.PlaneGeometry(1.2, 1.3), 0, 0.98, 0.02)
  })
  bau.an(66, 52, -2.3, () => bau.huette(6, 5, 0.1))
  bau.an(64, 42.6, 0, () => {
    // Rauchender Kohlenmeiler
    bau.add(M.erde, new THREE.SphereGeometry(2.4, 14, 8, 0, 6.3, 0, O).scale(1, 0.85, 1), 0, -0.1, 0)
    for (let i = 0; i < 9; i++) bau.stab(M.kohle, new THREE.Vector3(Math.cos(i * 0.7) * 2.5, 0, Math.sin(i * 0.7) * 2.5), new THREE.Vector3(Math.cos(i * 0.7) * 0.8, 1.9, Math.sin(i * 0.7) * 0.8), 0.13)
    bau.brand(0, 1.9, 0, 0.3, 0.5, { rauch: true, licht: 10 })
    bau.sperreRund(0, 0, 2.5, 2)
  })
  bau.an(57, 46, 0.4, () => {
    bau.fass(0, 0)
    bau.fass(0.9, 0.1)
    bau.fass(0.4, 0.9)
  })

  // ---------- Verlassene Höfe ----------
  bau.an(-103, -34, 1.1, () => bau.haus({ b: 11, t: 7, h: 3, first: 3.8, brand: 0, schaden: 0.4, scheune: false }))
  bau.an(-90, -40, -0.3, () => bau.haus({ b: 10, t: 7, h: 3.4, first: 4, brand: 0, schaden: 0.55, scheune: true }))
  bau.an(-88, -26, 0, () => bau.brandruine(7, 6))
  bau.an(-97, -27.6, 0, () => bau.lagerfeuer())
  bau.zaun([[-112, -22], [-114, -36], [-104, -46]], 0.4)
  bau.an(-64, 108, -1.3, () => bau.haus({ b: 10, t: 7, h: 3, first: 3.8, brand: 0, schaden: 0.35, scheune: false }))
  bau.an(-76, 114, 2.6, () => bau.haus({ b: 11, t: 7.4, h: 3.6, first: 4.2, brand: 0, schaden: 0.3, scheune: true }))
  bau.an(-80.6, 104, O, () => {
    // Geschnittenes Eschenholz
    for (let y = 0; y < 4; y++) for (let i = 0; i < 6 - y; i++) bau.add(M.bretter, new THREE.CylinderGeometry(0.17, 0.17, 3.4, 8).rotateZ(O), 0, 0.17 + y * 0.3, (i - (5 - y) / 2) * 0.35)
    bau.sperre(0, 0, 3.4, 2.1, 1.3)
  })
  bau.an(-66, 98.6, 0.7, () => bau.karren())
  bau.zaun([[-88, 98], [-88, 114], [-82, 122]], 0.35)
  for (const [x, z, s] of [[-84, 108, 1], [-86, -34, 1]]) bau.an(x, z, 0, () => bau.heuhaufen(s))
  for (const f of felder) bau.an(f.x + 1, f.z - 1, f.d + 2.4, () => bau.vogelscheuche())
  zu()

  // ---------- Eisentransport ----------
  bau.an(60.4, -4, 0.5, () => bau.planwagen())
  bau.an(54, 1.4, 2.2, () => bau.planwagen())
  bau.an(62.8, -0.4, 0.3, () => {
    for (let i = 0; i < 9; i++) bau.quader(M.eisen, 0.9, 0.14, 0.2, (i % 3) * 0.02, Math.floor(i / 3) * 0.15, (i % 3) * 0.26 - 0.26)
  })

  // ---------- Malrecs Versorgungslager ----------
  const [vx, vz] = [96, -50]
  bau.an(vx, vz, 0, () => bau.palisade(17.4, (w) => Math.abs(w + 0.92) < 0.17 || Math.abs(w - 2.1) < 0.07))
  bau.an(107, -50, -O, () => bau.grosszelt(3.4))
  for (const [x, z, d] of [[87, -46, 1], [104, -62, -2.4], [108, -57, -1.8]]) bau.an(x, z, d, () => bau.zelt())
  bau.an(95, -48.6, 0, () => bau.lagerfeuer())
  bau.an(90, -40, 0.4, () => bau.waffenstaender())
  bau.an(85.6, -57.6, -0.9, () => bau.wachturm(5, { holz: true, b: 3.4 }))
  for (const [x, z] of [[80, -41.6], [85.4, -34.4], [103, -50.6]]) bau.an(x, z, 0.8, () => bau.banner())
  for (const [x, z] of [[81.6, -39.8], [84.4, -36], [99, -54]]) bau.fackel(x, z, 12)
  zu()

  // ---------- Schanze am Fuß des Berges ----------
  for (const [x, z, l] of [[-42, -26, 16], [-22, -26, 16], [-10, -24, 7], [10, -24, 7], [22, -26, 16], [42, -26, 16]]) bau.an(x, z, 0, () => bau.schanzwall(l))
  for (const [x, z, l] of [[-13, -13, 8], [13, -13, 8], [-31, -14, 10], [31, -14, 10], [-48, -15, 9], [48, -15, 9], [-22, -4, 7], [23, -3, 7]]) bau.an(x, z, x * 0.004, () => bau.spitzpfaehle(l))
  for (const x of [-16, 26]) bau.an(x, -30.4, N, () => bau.balliste())
  for (const x of [-6, 6, -34, 34]) bau.an(x, -28.4, 0, () => bau.banner())
  for (const x of [-7, 7]) bau.fackel(x, -21.6, 14)
  for (const [x, z] of [[-46, -33], [24, -34], [-20, -33.6]]) bau.an(x, z, 0.3, () => {
    bau.kiste(0, 0)
    bau.fass(1, 0.1)
  })
  zu()

  // ---------- Vorräte und Katapulte, die brennen können ----------
  const brennbar = {}
  const zuendbar = (name, x, z, d, heil) => {
    const [ganz, asche] = [new THREE.Group(), new THREE.Group()]
    const vorher = bau.feuer
    bau.feuer = []
    bau.an(x, z, d, () => {
      heil()
      for (const [bx, bz, br] of [[0, 0, 1], [-1, 0.5, 0.7], [1, -0.4, 0.8]]) bau.brand(bx, 0.6, bz, br, 2.6)
    })
    bau.fertig(ganz)
    bau.an(x, z, d, () => bau.verkohlt())
    bau.fertig(asche)
    const flammen = new THREE.Group()
    const feuer = new Feuer(flammen, bau.feuer, 0)
    bau.feuer = vorher
    flammen.visible = asche.visible = false
    szene.add(ganz, asche, flammen)
    brennbar[name] = { ganz, asche, flammen, feuer, an: false }
  }
  const HEIL = { korn: () => bau.getreidestapel(), pech: () => bau.pechfaesser(), waffen: () => bau.waffenwagen(), futter: () => bau.futterschuppen() }
  for (const v of VORRAETE) zuendbar(v.name, v.x, v.z, { korn: 0.2, pech: 1.2, waffen: 0.7, futter: 0.3 }[v.name], HEIL[v.name])
  KATAPULTE.forEach((k, i) => zuendbar(`kat${i}`, k.x, k.z, N, () => bau.tribock(i === 1 ? 1 : 0)))

  // ---------- Festung Nachtfels ----------
  M.burg.color.set(0x6b6257)
  M.schiefer.color.set(0x4a4038)
  const y = FESTUNG.y
  const ecken = [[8, -88], [24, -94], [33, -110], [30, -130], [16, -146], [-16, -146], [-30, -130], [-33, -110], [-24, -94], [-8, -88]]
  for (let i = 1; i < ecken.length; i++) bau.wehrmauer(...ecken[i - 1], ...ecken[i], y, 9)
  ecken.slice(1, -1).forEach(([x, z], i) => bau.auf(x, z, y, Math.atan2(x, z + 118), () => bau.wehrturm(6, 12 + (i % 3) * 2)))
  bau.auf(0, -88, y, 0, () => {
    bau.torhaus()
    bau.teil(0, -0.4, 0, () => bau.festungstor())
  })
  // Die drei schwarzen Türme
  for (const [x, z, b, h] of [[-13, -116, 9, 24], [2, -124, 11, 33], [16, -114, 8.6, 21]]) bau.auf(x, z, y, 0.2, () => bau.wehrturm(b, h))
  for (const [x, z, b, t] of [[-10, -104, 10, 6], [12, -132, 12, 7]]) bau.auf(x, z, y, 0.1, () => bau.haus({ b, t, h: 5, first: 4, brand: 0, schaden: 0, scheune: false }))
  for (const s of [-1, 1]) bau.auf(s * 10.6, -83.4, y - 0.2, 0, () => bau.banner())
  zu()
  M.burg.needsUpdate = true

  // ---------- Hügelgrab und Grenzwacht ----------
  bau.an(GRAB.x, GRAB.z, 0.1, () => bau.hoehle(7, 4.8, false))
  bau.an(GRAB.x - 2.6, GRAB.z - 2, 0, () => bau.brand(0, 0.5, 0, 0.12, 0.5, { rauch: false, licht: 18 }))
  bau.an(GRAB.x + 2.8, GRAB.z - 1.6, 0, () => bau.brand(0, 0.5, 0, 0.12, 0.5, { rauch: false, licht: 18 }))
  for (let i = 0; i < 11; i++) {
    const w = 0.55 + (i / 10) * (Math.PI * 2 - 1.1)
    bau.an(GRAB.x + Math.sin(w) * 12.4, GRAB.z + Math.cos(w) * 12.4, 0, () => bau.menhir(2 + r() * 1.6))
  }
  bau.an(122, -18, 0, () => bau.wachturm(7))
  bau.mauer(114, -26, 116, -12, 1.8)
  zu()

  // ---------- Heer ----------
  const reihen = (z, feind, mehr = []) => [
    ...[-34, -15, 15, 34].map((x) => ({ x, z, quer: 12, tief: 7, feind })),
    ...mehr,
  ]
  const armee = heer(szene, kollision, hoehe, {
    lager: reihen(89, false).filter((b) => b.x !== 34).concat([{ x: 38, z: 90, quer: 10, tief: 7 }, { x: -12, z: 70, quer: 5, tief: 2, reiter: true }]),
    feld: reihen(50, false, [{ x: -13, z: 60, quer: 6, tief: 2, reiter: true }, { x: 13, z: 60, quer: 6, tief: 2, reiter: true }]),
    feinde: [-40, -20, 24, 44].map((x) => ({ x, z: -46, quer: 11, tief: 4, feind: true })),
    sturm: [-46, -27, 27, 46].map((x) => ({ x, z: -8, quer: 11, tief: 6 })).concat([{ x: 13, z: 4, quer: 6, tief: 2, reiter: true }, { x: -13, z: 4, quer: 6, tief: 2, reiter: true }]),
  })
  armee.zeige('lager')
  const pferde = []
  for (const [x, z] of [[-31, 126], [-28.6, 127], [-26.2, 128], [-34, 124.6], [34, 134], [36, 133], [-20, 66], [103, 71]]) {
    pferde.push([x, hoehe(x, z), z, 1, r() * 0.8])
    kollision.kreis(x, z, 0.7, hoehe(x, z) - 1, hoehe(x, z) + 1.8)
  }
  land.streuung.add(pferdeform(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), pferde, { kachel: 40, sicht: 120, schatten: true })

  // ---------- Bewuchs ----------
  const { streuung, pflanzen } = land
  const offen = (x, z) => Math.abs(x) < 66 - smoothstep(z, 60, 110) * 22 && z > -40 && z < 100
  const amBerg = (x, z) => Math.hypot(x - FESTUNG.x, z - FESTUNG.z)
  const vorDerFestung = (x, z) => amBerg(x, z) < 41 || (z < -26 && strasse(x, z).d < 7) || (Math.abs(x) < 24 && z < -60 && z > -84)
  land.eichen([[-22, 138, 1.1], [20, 146, 1], [-58, 60, 0.9], [36, 66, 0.8], [-60, -18, 0.9], [62, 22, 0.8], [-80, 72, 0.9], [84, 78, 0.8], [-13, 152, 1.2]], 26)
  land.nadelbaeume(1500, (x, z) => !offen(x, z) && !vorDerFestung(x, z) && !(Math.abs(x) < 9 && z > 100))
  land.farn(
    [
      [116, -44, 2.4], [113, -60, 2.4], [82, -62, 2.2], [104, -70, 2.4], [80, -30, 2], [88, -26, 2.2], // rund um das Versorgungslager
      [-56, -28, 2.4], [-52, -40, 2.4], [56, -30, 2.4], [52, -42, 2.2], [-38, -40, 2], [28, -41, 2], [-10, -52, 2], // hinter der Schanze
      [46, -12, 2.2], [70, -2, 2.2], [-90, 28, 2.2], [-116, 28, 2.2],
    ],
    70, 0x27311a, 0x7f8a3e,
  )
  const innen = [[0, 114, 21], [98, 50, 0], [vx, vz, 14], [GRAB.x, GRAB.z, 7]]
  land.gras(52000, 0x39431d, 0xa39c4c, (x, z) => imFeld(x, z) || amBerg(x, z) < 40 || innen.some(([ix, iz, ir]) => Math.hypot(x - ix, z - iz) < ir))
  land.steine(380, 0x7c776a, (x, z) => amBerg(x, z) < 42 || (z < -26 && strasse(x, z).d < 5))
  // Büsche am Berghang, gelb und grün wie im Frühherbst
  const buesche = [[], []]
  for (let i = 0; i < 1500; i++) {
    const w = r() * 6.3
    const d = 41 + r() * 42
    const [x, z] = [FESTUNG.x + Math.cos(w) * d, FESTUNG.z + Math.sin(w) * d]
    if (strasse(x, z).d < 5 || z > -42 || Math.hypot(x, z) > 158 || kollision.trifft(x, hoehe(x, z) + 0.5, z, 0.4) || (Math.abs(x) < 7 && z > -86)) continue
    buesche[i % 2].push([x, hoehe(x, z) - 0.2, z, 0.7 + r() * 1.3, r() * 6.3])
  }
  buesche.forEach((liste, i) => streuung.add(busch(i + 71, i ? [0x4a4f22, 0xa98a34] : [0x33421f, 0x7f8a3c]), pflanzen, liste, { kachel: 40, sicht: 240 }))
  // Korn
  const korn = []
  for (const f of felder) {
    for (let a = -f.b / 2; a < f.b / 2; a += 0.44) for (let c = -f.t / 2; c < f.t / 2; c += 0.44) {
      const [lx, lz] = [a + r() * 0.25, c + r() * 0.25]
      const [x, z] = [f.x + lx * f.cos + lz * f.sin, f.z - lx * f.sin + lz * f.cos]
      if (kollision.trifft(x, hoehe(x, z) + 0.4, z, 0.2) || boden.wegAbstand(x, z) < 1.6) continue
      korn.push([x, hoehe(x, z) - 0.04, z, 0.85 + r() * 0.35, r() * 6.3])
    }
    for (const lx of [-f.b / 4, 0, f.b / 4]) for (const lz of [-f.t / 4, f.t / 4]) land.verstecke.push({ x: f.x + lx * f.cos + lz * f.sin, z: f.z - lx * f.sin + lz * f.cos, r: f.t / 4 })
  }
  streuung.add(bueschel(12, { anzahl: 9, hoehe: 1.2, breite: 0.02, streuung: 0.24, neigung: 0.28, unten: 0x7a6a34, oben: 0xd8b35c }), pflanzen, korn, { kachel: 16, sicht: 85 })

  // ---------- Dunst, Feuer, Geschosse ----------
  const dunst = [
    nebel(szene, { anzahl: 26, farbe: 0xd9d2ba, deckkraft: 0.13, groesse: 34, bereich: [[-80, 3, -50], [80, 11, -20]], startwert: 8 }),
    nebel(szene, { anzahl: 20, farbe: 0xc9cbc0, deckkraft: 0.16, groesse: 46, bereich: [[-150, 14, -130], [150, 44, -70]], startwert: 12 }),
    nebel(szene, { anzahl: 18, farbe: 0xe6d6b0, deckkraft: 0.07, groesse: 22, bereich: [[-70, 2, 30], [70, 7, 90]], startwert: 14 }),
  ]
  const feuer = new Feuer(szene, bau.feuer, 6)
  for (const f of bau.feuer) if (f.licht && f.r > 0.35 && f.y < 24) kollision.kreis(f.x, f.z, f.r * 0.8, f.y - 0.2, f.y + 0.8)
  let phase = 'lager' // lager | schlacht | sturm
  let sabotiert = 0
  const kracht = einschlaege(szene, hoehe, ({ x, z }) => {
    if (sabotiert === 3 && phase === 'schlacht') return 0
    if (phase === 'schlacht') return z < 40 && Math.abs(x) < 60 ? 4.5 + sabotiert * 3 : 0
    return phase === 'sturm' && z < -34 && z > -76 && Math.abs(x) < 50 ? 1.6 + sabotiert * 1.3 : 0
  })
  const wurf = wurfgeschosse(szene, [
    [[-54, 6, 90], [-22, 33, -98], 0], [[-24, 6, 74], [6, 40, -120], 3.1], [[30, 6, 76], [27, 34, -104], 5.8], [[10, 6, 60], [-14, 44, -114], 7.4],
  ])
  const richtung = SONNE.clone().normalize()
  return {
    szene,
    hoehe,
    kollision,
    feuer,
    verstecke: land.verstecke,
    scheiben,
    leitern: bau.leitern,
    steil: true,
    decke: bau.zimmerdecke,
    radius: 160,
    rauschen: () => 0,
    gefahr: (pos, t) => kracht.gefahr(pos, t),
    schalte(name, sofort) {
      if (name === 'schlacht') {
        phase = 'schlacht'
        armee.zeige('feld', 'feinde')
      } else if (name === 'sturm') {
        phase = 'sturm'
        armee.zeige('sturm')
      }
      const b = brennbar[name]
      if (!b) return
      if (name.startsWith('kat')) sabotiert++
      b.an = true
      b.flammen.visible = true
      b.seit = sofort ? -99 : null
    },
    update(t, pos, bildhoehe) {
      const drin = bau.zimmerdecke(pos.x, pos.z) < Infinity || Math.hypot(pos.x - GRAB.x, pos.z - GRAB.z) < 6.6
      land.update(t, pos, drin ? 0.8 : 0)
      feuer.update(t, pos, bildhoehe)
      dunst.forEach((d) => d(t))
      armee.update(t)
      wurf(t, phase !== 'lager')
      for (const b of Object.values(brennbar)) {
        if (!b.an) continue
        b.seit ??= t
        b.feuer.update(t, pos, bildhoehe)
        if (t - b.seit > 7) {
          b.ganz.visible = false
          b.asche.visible = true
        }
      }
      schein.position.copy(pos).addScaledVector(richtung, 260)
    },
    ende() {
      land.umgebung.dispose()
    },
  }
}
