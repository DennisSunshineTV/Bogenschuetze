import * as THREE from 'three'
import { Bauwerke } from '../spiel/bauwerke.js'
import { Feuer } from '../spiel/feuer.js'
import { Kollision } from '../spiel/kollision.js'
import { Boden, Streuung, bueschel, kahlerBaum, nadelbaum, nahDurchsichtig } from '../spiel/natur.js'
import { himmel, wolkenTextur, zufall } from '../three/helfer.js'
import { HAEUSER, ORTE, PUNKTE, WEGE, ZIELSCHEIBEN } from './kapitel1.js'

export const RADIUS = 150

/** Baut die Karte von Kapitel 1. */
export function schattenhain(renderer) {
  const szene = new THREE.Scene()
  szene.fog = new THREE.FogExp2(0x5d4a38, 0.0105)
  const kuppel = himmel(0x1b1c1e, 0xc07a35, 33)
  szene.add(kuppel)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const nurHimmel = new THREE.Scene()
  nurHimmel.add(kuppel.clone())
  const umgebung = pmrem.fromScene(nurHimmel, 0, 0.1, 900)
  pmrem.dispose()
  szene.environment = umgebung.texture
  szene.environmentIntensity = 0.45

  szene.add(new THREE.HemisphereLight(0xc3c6cf, 0x4a443a, 2.3))
  const sonne = new THREE.DirectionalLight(0xffbe7d, 3.2)
  sonne.castShadow = true
  sonne.shadow.mapSize.set(2048, 2048)
  Object.assign(sonne.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 130 })
  sonne.shadow.bias = -0.0008
  sonne.shadow.normalBias = 0.06
  szene.add(sonne, sonne.target)

  const boden = new Boden(ORTE, WEGE, RADIUS)
  const { hoehe } = boden
  const erde = wolkenTextur(0x8c8c8c, 0xffffff, 14)
  erde.anisotropy = 8
  szene.add(boden.mesh(erde))

  const kollision = new Kollision()
  const bau = new Bauwerke(kollision, hoehe)
  const { M } = bau

  // ---------- Schattenhain ----------
  for (const h of HAEUSER) bau.an(h.x, h.z, h.d, () => bau.haus(h))
  bau.an(-17, -8, Math.PI / 2, () => bau.brandruine(9, 7, false)) // Die Balken darin liegen als Quest-Schutt und verschwinden nach dem Wegräumen
  bau.an(8, -34, 0, () => bau.kirche())
  bau.an(6.5, 14.5, 0.4, () => bau.brunnen())
  bau.an(-6, 41, 1.1, () => bau.karren())
  bau.an(10, 24, -0.4, () => {
    bau.fass(0, 0)
    bau.fass(0.9, 0.3, true)
    bau.kiste(-0.9, -0.5, 0.8, 0.3)
  })
  bau.an(-9.5, 15, 0.2, () => {
    bau.kiste(0, 0)
    bau.kiste(0.2, 1, 0.6, 0.4)
    bau.fass(-0.9, 0.2)
  })
  bau.an(12.2, -12.6, -Math.PI / 2, () => bau.banner())
  bau.an(24, -3, 0.5, () => {
    bau.add(M.stroh, new THREE.SphereGeometry(1.5, 14, 9, 0, 6.3, 0, 1.6).scale(1, 1.1, 1))
    bau.sperreRund(0, 0, 1.4, 1.4)
  })
  bau.zaun([[-6, 64], [-5.5, 50], [-7, 43]])
  bau.zaun([[6, 64], [6, 52], [8, 43], [9, 41]])
  bau.zaun([[-6, 64], [-28, 60], [-34, 42], [-26, 34]], 0.2)
  bau.zaun([[6, 64], [24, 60], [34, 46], [25, 38]], 0.2)
  bau.zaun([[-26, 4], [-46, 6]], 0.25)
  // Verlorenes Werkzeug auf dem Weg
  for (const [x, z, d] of [[2.4, 56, 0.6], [3.2, 49, 1.9], [-2.6, 37, 2.6]]) {
    bau.an(x, z, d, () => {
      bau.stab(M.bretter, new THREE.Vector3(-0.8, 0.06, 0), new THREE.Vector3(0.8, 0.09, 0), 0.045)
      bau.quader(M.eisen, 0.32, 0.03, 0.24, 0.92, 0.05, 0)
    })
  }

  // ---------- Hütten, Lager, Ruine, Höhle ----------
  bau.an(-88, -8, Math.PI / 2, () => bau.huette(7, 6, 0.3))
  bau.an(-62, 78, 0, () => bau.huette(6, 6, 0.1))
  bau.an(92, -22, 0, () => bau.lagerfeuer())
  for (const [x, z, d] of [[99, -30, 0.5], [87, -31, -0.3], [102, -17, 1.4]]) bau.an(x, z, d, () => bau.zelt())
  bau.an(84, -18, 0, () => bau.kaefig())
  bau.an(95, -33, 0.1, () => bau.banner())
  bau.an(80, -13, -0.6, () => bau.banner())
  bau.an(94, -14, 0, () => {
    bau.kiste(0, 0)
    bau.kiste(1, 0.1, 0.7, 0.3)
    bau.fass(0.4, -1)
  })
  bau.zaun([[78, -36], [100, -40], [109, -30], [109, -12]], 0.1)
  bau.an(60, -94, 0, () => bau.lagerfeuer(false))
  bau.an(55, -97, 0.7, () => bau.zelt(1))
  bau.an(65.5, -97, -0.5, () => bau.zelt())
  bau.an(56, -89, 0, () => {
    bau.kiste(0, 0)
    bau.fass(1, 0.4, true)
  })
  bau.an(-52, -103, 0, () => {
    bau.rundturm(4.6, 9)
    bau.quader(M.stein, 1.3, 0.85, 0.8, 0, 0, -1.4, 2)
    bau.add(M.plane, new THREE.BoxGeometry(0.34, 0.02, 0.24), 0.1, 0.87, -1.35, 0.3)
    bau.sperre(0, -1.4, 1.3, 0.8, 0.9)
  })
  bau.mauer(-72, -84, -72, -108, 3)
  bau.mauer(-70, -110, -58, -112, 3.4)
  bau.mauer(-36, -112, -34, -90, 3)
  bau.mauer(-70, -82, -60, -80, 2.2)
  bau.mauer(-46, -80, -38, -82, 2.2)
  bau.mauer(-62, -98, -58, -90, 1.5)
  bau.an(-48, -91, 0, () => bau.lagerfeuer())
  bau.an(-57.5, -97.5, 0.8, () => bau.banner())
  bau.an(108, 64, -Math.PI / 2, () => bau.hoehle())

  // ---------- Übungsplatz ----------
  bau.zaun([[33, 66], [33, 70]], 0)
  bau.zaun([[33, 76], [33, 82]], 0)
  const scheiben = ZIELSCHEIBEN.map((s) => {
    const y = hoehe(s.x, s.z)
    for (const q of [-1, 1]) bau.stab(M.balken, new THREE.Vector3(s.x + 0.1, y - 0.2, s.z + q * 0.45), new THREE.Vector3(s.x + 0.25, y + s.y + 0.6, s.z + q * 0.3), 0.1)
    const gruppe = new THREE.Group()
    const ringe = [[0.6, 0x9a7f48], [0.45, 0xc9bb98], [0.3, 0x7a1c18], [0.13, 0xd9c27a]]
    ringe.forEach(([r, farbe], i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.16 + i * 0.012, 26).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: farbe, roughness: 1 }))
      m.castShadow = true
      gruppe.add(m)
    })
    gruppe.position.set(s.x, y + s.y, s.z)
    szene.add(gruppe)
    return { gruppe, pos: gruppe.position, r: 0.6 }
  })
  bau.an(36, 79, 0.3, () => {
    bau.fass(0, 0)
    bau.kiste(1, 0.2, 0.7, 0.2)
  })

  bau.fertig(szene)
  for (const f of bau.feuer) if (f.licht && f.r > 0.45) kollision.kreis(f.x, f.z, f.r * 0.8, f.y - 0.2, f.y + 0.8)

  // ---------- Wald ----------
  const r = zufall(404)
  const imOrt = (x, z, rand) => ORTE.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + rand)
  const punktNahe = (x, z, d) => PUNKTE.some((p) => Math.hypot(x - p.x, z - p.z) < d)
  const streuung = new Streuung(szene)
  const baeume = [[], [], []]
  let versuche = 0
  let anzahl = 0
  while (anzahl < 1750 && versuche++ < 12000) {
    const w = r() * Math.PI * 2
    const d = Math.sqrt(r()) * (RADIUS + 24)
    const x = Math.cos(w) * d
    const z = Math.sin(w) * d
    const aussen = d > RADIUS
    if (!aussen && (boden.wegAbstand(x, z) < 4 || imOrt(x, z, 0) || punktNahe(x, z, 3) || kollision.trifft(x, hoehe(x, z) + 1, z, 1.1))) continue
    const h = 11 + r() * 10
    baeume[anzahl % 3].push([x, hoehe(x, z) - 0.15, z, h, r() * 6.3])
    if (!aussen) kollision.kreis(x, z, 0.02 * h + 0.05, hoehe(x, z) - 1, hoehe(x, z) + h * 0.8)
    anzahl++
  }
  const baumMat = nahDurchsichtig(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide }), 5)
  baeume.forEach((liste, i) => streuung.add(nadelbaum(i + 1), baumMat, liste, { kachel: 50, sicht: 170, schatten: true }))

  // Kahle Bäume in und um das Dorf
  const kahl = [[], []]
  for (const [x, z] of [[-9, 50], [12, 48], [-27, -2], [25, 8], [-28, 38], [27, 30], [-12, -42], [22, -34], [-40, 8], [40, 6], [-8, -33], [30, 50], [-42, -22], [44, -14], [76, -28], [104, -38], [-46, -84], [-66, -90], [50, -90], [-78, -2], [-58, 68], [40, 62]]) {
    kahl[kahl[0].length > kahl[1].length ? 1 : 0].push([x, hoehe(x, z), z, 0.9 + r() * 0.7, r() * 6.3])
    kollision.kreis(x, z, 0.3, hoehe(x, z) - 1, hoehe(x, z) + 6)
  }
  kahl.forEach((liste, i) => streuung.add(kahlerBaum(i + 20), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), liste, { kachel: 60, sicht: 150, schatten: true }))

  // Farnfelder: wer darin schleicht, ist kaum zu sehen
  const farn = bueschel(5, { anzahl: 26, hoehe: 1.25, breite: 0.075, streuung: 0.4, neigung: 0.75, unten: 0x1f2a16, oben: 0x66743a })
  const verstecke = []
  const farne = []
  const pflanze = (x, z, weite) => {
    verstecke.push({ x, z, r: weite })
    const n = Math.round(weite * weite * 2.4)
    for (let i = 0; i < n; i++) {
      const w = i * 2.4
      const d = Math.sqrt((i + 0.5) / n) * weite
      const fx = x + Math.cos(w) * d
      const fz = z + Math.sin(w) * d
      if (!kollision.trifft(fx, hoehe(fx, fz) + 0.5, fz, 0.2)) farne.push([fx, hoehe(fx, fz) - 0.05, fz, 0.75 + r() * 0.5, r() * 6.3])
    }
  }
  for (const [x, z, w] of [[-11, 36, 2.4], [11, 41, 2.4], [-9, 25, 1.8], [10, 7, 2], [-9, -15, 2], [13, -18, 2], [0, -14, 1.8], [-24, 18, 2.6], [26, -15, 2.2], [76, -20, 2.8], [88, -36, 2.4], [98, -8, 2.6], [81, -27, 2], [-44, -78, 2.6], [-62, -76, 2.6], [-66, -94, 2.2], [-41, -93, 2.2], [66, -86, 2.2], [98, 55, 2.4]]) pflanze(x, z, w)
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 270
    const z = (r() - 0.5) * 270
    if (Math.hypot(x, z) < RADIUS - 8 && !imOrt(x, z, 1) && boden.wegAbstand(x, z) > 3.5 && !punktNahe(x, z, 4)) pflanze(x, z, 1.6 + r() * 1.6)
  }
  const pflanzenMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })
  streuung.add(farn, pflanzenMat, farne, { kachel: 40, sicht: 75, schatten: true })

  // Gras
  const gras = bueschel(6, { anzahl: 11, hoehe: 0.42, breite: 0.016, streuung: 0.3, neigung: 0.5, unten: 0x2c3018, oben: 0x8b8448 })
  const halme = []
  const innen = [[-88, -8, 4.4], [-62, 78, 4.2], [108, 64, 8.5]] // Hütten und Höhle
  const dorf = ORTE[0]
  for (let i = 0; i < 60000; i++) {
    const x = (r() - 0.5) * 290
    const z = (r() - 0.5) * 290
    if (Math.hypot(x, z) > RADIUS) continue
    const weg = boden.wegAbstand(x, z)
    if (weg < 1.5 + r() * 1.5) continue
    if (r() < 0.45 * (1 - THREE.MathUtils.smoothstep(Math.hypot(x - dorf.x, z - dorf.z), 15, 50))) continue
    if (kollision.trifft(x, hoehe(x, z) + 0.3, z, 0.1)) continue
    if (innen.some(([ix, iz, ir]) => Math.hypot(x - ix, z - iz) < ir)) continue
    halme.push([x, hoehe(x, z) - 0.02, z, 0.6 + r() * 0.9, r() * 6.3])
  }
  streuung.add(gras, pflanzenMat, halme, { kachel: 18, sicht: 42 })

  // Felsen
  const steine = []
  for (let i = 0; i < 380; i++) {
    const x = (r() - 0.5) * 290
    const z = (r() - 0.5) * 290
    if (boden.wegAbstand(x, z) < 2.4 || imOrt(x, z, -4) || punktNahe(x, z, 3)) continue
    const s = 0.15 + r() ** 4 * 2
    steine.push([x, hoehe(x, z) - s * 0.2, z, s, r() * 6.3])
    if (s > 0.45) kollision.kreis(x, z, s * 0.85, hoehe(x, z) - 1, hoehe(x, z) + s * 0.6)
  }
  streuung.add(new THREE.DodecahedronGeometry(1, 1).scale(1, 0.72, 0.9), new THREE.MeshStandardMaterial({ color: 0x77736a, roughness: 1, flatShading: true }), steine, { kachel: 50, sicht: 110, schatten: true })

  const feuer = new Feuer(szene, bau.feuer)

  return {
    szene,
    hoehe,
    kollision,
    verstecke,
    scheiben,
    feuer,
    radius: RADIUS,
    update(t, pos, bildhoehe) {
      streuung.update(pos)
      feuer.update(t, pos, bildhoehe)
      kuppel.position.set(pos.x, 0, pos.z)
      kuppel.rotation.y = t * 0.002
      // Schatten rastern, damit sie beim Laufen nicht flimmern
      const s = 68 / 2048
      const x = Math.round(pos.x / s / 16) * s * 16
      const z = Math.round(pos.z / s / 16) * s * 16
      sonne.target.position.set(x, pos.y, z)
      sonne.position.set(x - 38, pos.y + 44, z - 30)
    },
    ende() {
      umgebung.dispose()
    },
  }
}
