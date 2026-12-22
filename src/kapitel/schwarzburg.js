import * as THREE from 'three'
import { Feuer } from '../spiel/feuer.js'
import { Kriegsbauten, einschlaege, heer } from '../spiel/kriegsbauten.js'
import { Landschaft } from '../spiel/landschaft.js'
import { Palastbauten } from '../spiel/palastbauten.js'
import { Etagen } from '../spiel/stadtbauten.js'
import { nebel, scheinTextur, spitzbogen, steinTextur } from '../three/helfer.js'
import { berge } from './flussdorf.js'
import { GRABEN, LEITERN, MAUER, RAEUME, STAMM, TIEF, TUEREN, UNTEN, ZELLEN, imBurghof } from './festungsplan.js'
import { ORTE, PUNKTE, WEGE } from './kapitel10.js'
import { waende } from './palastplan.js'

const { lerp, smoothstep } = THREE.MathUtils
const O = Math.PI / 2
const N = Math.PI
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const DECKE = TIEF + 3.4
const PODEST = 1.5

/** Hochebene mit Graben im Süden der Festung. Neben den Mauern fällt der Fels ab. */
function grund(x, z) {
  if (imBurghof(x, z)) return -0.4
  const graben = smoothstep(z, GRABEN.z0 - 0.4, GRABEN.z0 + 0.6) * (1 - smoothstep(z, GRABEN.z1 - 0.8, GRABEN.z1 + 0.2))
  const lager = z > GRABEN.z1 ? smoothstep(z, 95, 104) * (0.5 * Math.sin(x * 0.08 + 1) * Math.cos(z * 0.09) + 0.25 * Math.sin(x * 0.19)) * smoothstep(Math.abs(x), 4, 16) : 0
  const abgrund = z < 84 ? smoothstep(Math.max(Math.abs(x) - 66, -100 - z), 0, 34) * 34 : 0
  return lager - graben * 2.6 - abgrund
}

/** Baut die Karte von Kapitel 10: Belagerungslager, Festung Nachtfels und die Gewölbe darunter. */
export function schwarzburg(renderer) {
  const land = new Landschaft(renderer, {
    orte: ORTE,
    wege: WEGE,
    punkte: PUNKTE,
    radius: 150,
    startwert: 1010,
    gelaende: { grund, rand: 0, aufloesung: 320, farben: { gras: 0x2c3a2c, moos: 0x25331f, erde: 0x4a4238, fels: 0x32373d } },
    himmel: [0x090d15, 0x41536a, 113],
    nebel: [0x1c2836, 0.0072],
    hemisphaere: [0x8ea8cc, 0x3c3836, 2.4],
    sonne: { farbe: 0xa4bde6, staerke: 2.5, richtung: [-34, 62, 46] },
  })
  const { szene, kollision, boden } = land
  const etagen = new Etagen((x, z) => (imBurghof(x, z) ? 0 : boden.gelaende(x, z)), TIEF)
  berge(szene, [[350, 130, 0x151d28, 0x33435a, 0.7], [270, 84, 0x111820, 0x263342, 2.9]])
  const bau = new Palastbauten(kollision, boden, etagen)
  const feld = new Kriegsbauten(kollision, boden)
  const { M, r } = bau
  M.burg.color.set(0x5c6068)
  M.fassade.color.set(0x5f636c)
  M.quader.color.set(0x6d6c6c)
  M.sims.color.set(0x5b5c62)
  M.ziegel.color.set(0x2b323d)
  M.pflaster = new THREE.MeshStandardMaterial({ map: steinTextur(186, 9, 8, 6), color: 0x555a62, roughness: 0.32, metalness: 0.12 })
  M.pflaster.bumpMap = M.pflaster.map
  M.pflaster.bumpScale = 3
  M.heu = new THREE.MeshStandardMaterial({ color: 0x8c7444, roughness: 1, flatShading: true })
  M.gluehend = new THREE.MeshBasicMaterial({ color: 0xffb457 })
  const zu = () => bau.fertig(szene)
  const hier = (fn) => bau.auf(0, 0, 0, 0, fn)
  const an = (x, z, d, fn) => bau.teil(x, z, d, fn)

  // ---------- Wände, Böden und Decken ----------
  const WAND = { fassade: M.fassade, stein: M.burg, burg: M.burg, putz: M.putz2, holz: M.taefel, schwarz: M.schwarz }
  // Den Süden des Vorhofs schließt die große Mauer.
  const stuecke = waende([...RAEUME, ...TUEREN]).filter((s) => s.y1 > s.y0 && !(s.raum.id === 'vorhof' && s.seite === 's'))

  const innenwand = (s, raum) => {
    const hoch = raum.h
    const edel = raum.wand !== 'burg'
    bau.quader(raum.wand === 'schwarz' ? M.saeule : M.sims, s.l, 0.45, 0.1, 0, 0, 0.03, 2)
    bau.quader(edel ? M.bronzen : M.sims, s.l, 0.3, 0.22, 0, hoch - 0.34, 0.08, 2)
    if (!edel || s.l < 4 || raum.id === 'thron') return
    const n = Math.max(1, Math.floor(s.l / 5))
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.5) / n - 0.5) * s.l
      if (i % 2 === 0) an(q, 0, 0, () => bau.wandleuchter(i % 4 === 0 ? 10 : 0))
      else an(q, 0, 0, () => bau.behang(1.5, hoch * 0.46, hoch * 0.3, true))
    }
  }
  const hofwand = (s) => {
    // Zinnen auf den Hofmauern, an der hohen Wand des Palas Lisenen und Fenster
    if (s.y1 < 9.5) return bau.zinnen(V(-s.l / 2, 0, -0.25), V(s.l / 2, 0, -0.25), s.y1)
    const n = Math.max(1, Math.floor(s.l / 5))
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.5) / n - 0.5) * s.l
      if (s.y0 < 1) bau.bogenfenster(q, 2.2, 0.03, 0, 1.3, 5.4, r() < 0.5)
      bau.quader(M.sims, 0.5, 10, 0.6, ((i + 1) / n - 0.5) * s.l, 0, 0.2, 2)
      bau.add(M.ziegel, new THREE.ConeGeometry(0.42, 2, 4).rotateY(N / 4), ((i + 1) / n - 0.5) * s.l, 11, 0.2)
    }
    bau.quader(M.sims, s.l, 0.5, 0.6, 0, 9.6, 0.15, 2)
  }
  const huelle = (raum) => {
    const [x0, z0, x1, z1] = raum.r
    const [b, t, mx, mz] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2]
    hier(() => {
      for (const s of stuecke.filter((q) => q.raum === raum)) {
        bau.quader(WAND[raum.wand], s.b, s.y1 - s.y0, s.t, s.x, s.y0, s.z, 3)
        bau.sperre(s.x, s.z, s.b, s.t, s.y1, s.y0 < 1 ? -1 : s.y0)
        an(s.x + s.nx * 0.25, s.z + s.nz * 0.25, Math.atan2(s.nx, s.nz), () => {
          if (raum.offen) hofwand(s)
          else if (!raum.tuer && s.y0 === 0 && raum.id !== 'geheim') innenwand(s, raum)
        })
      }
      if (raum.boden) bau.quader(M[raum.boden], b, 0.3, t, mx, -0.3, mz, raum.boden === 'dielen' ? 3 : 4)
      if (raum.offen || raum.gitter) return
      bau.quader(raum.wand === 'schwarz' ? M.saeule : M.taefel, b + 0.4, 0.3, t + 0.4, mx, raum.h, mz, 2)
      bau.raeume.push({ x: mx, z: mz, cos: 1, sin: 0, hx: b / 2 + 0.01, hz: t / 2 + 0.01, hoch: raum.h })
      if (raum.h < 5 || raum.tuer) return
      const langZ = t > b
      for (let q = 2; q < (langZ ? t : b); q += 4) bau.quader(raum.h > 8 ? M.bronzen : M.balken, langZ ? b : 0.3, 0.28, langZ ? 0.3 : t, langZ ? mx : x0 + q, raum.h - 0.28, langZ ? z0 + q : mz, 2)
    })
  }

  // ---------- Einrichtung ----------
  const saeulen = (liste, h, dicke, mat) => liste.forEach(([x, z]) => bau.marmorsaeule(x, z, h, dicke, mat))
  const vorraete = (liste) => liste.forEach(([x, z, d = 0]) => {
    bau.kiste(x, z, 0.8, d)
    bau.fass(x + 0.95, z)
  })
  const fackeln = (liste, licht = 13) => liste.forEach(([x, z]) => bau.wandfackel(x, 2.4, z, licht))
  const EINRICHTUNG = {
    vorhof() {
      an(7.6, 53.4, 0.5, () => {
        // Der Heuwagen aus dem Vorhof
        bau.karren()
        bau.add(M.heu, new THREE.IcosahedronGeometry(1, 2).scale(1.2, 0.75, 0.75), 0, 0.95, 0)
        for (let i = 0; i < 420; i++) {
          const [w, h] = [r() * 6.3, r() * 1.4]
          const p = V(Math.cos(w) * Math.cos(h) * 1.2, 0.95 + Math.sin(h) * 0.76, Math.sin(w) * Math.cos(h) * 0.76)
          bau.stab(M.heu, p, p.clone().add(V(r() - 0.5, r() * 0.5 - 0.2, r() - 0.5).multiplyScalar(0.7)), 0.022)
        }
      })
      for (const [x, z, d] of [[-24, 76, 0.2], [-29, 62, 1.2], [31, 74, 0], [12.4, 47.4, 0.4]]) vorraete([[x, z, d]])
      for (const [x, z] of [[-20, 62], [20, 62], [-10, 77.4], [12.6, 74]]) an(x, z, 0, () => bau.feuerschale(1.2, 18))
      an(-31.6, 54, O, () => bau.waffenstaender())
      an(-31.6, 58, O, () => bau.waffenstaender())
      an(-26, 48.4, 0, () => bau.kaefig(2.2))
      an(-12, 57, 0, () => bau.marktbrunnen(2.2))
      an(24, 57, 0.4, () => bau.planwagen())
      for (const s of [-1, 1]) {
        // Torpfeiler mit Laternen und Feuer wie auf dem Weg zur Burg
        an(s * 3.9, 43.4, 0, () => {
          bau.quader(M.quader, 1.7, 5.6, 1.9, 0, -0.2, 0, 1.6)
          bau.quader(M.sims, 2.1, 0.4, 2.3, 0, 5.4, 0, 1.6)
          bau.add(M.eisen, new THREE.CylinderGeometry(0.55, 0.28, 0.42, 12, 1, true), 0, 6, 0)
          bau.brand(0, 6.05, 0, 0.42, 1.2, { licht: 24, lz: 1.4 })
          bau.laterne(0, 2.6, 1.35, 12)
          bau.sperre(0, 0, 1.7, 1.9, 6)
        })
      }
    },
    kaserne() {
      for (const x of [38.4, 41, 43.6, 48.4, 51, 53.6]) an(x, 57.4, 0, () => bau.pritsche())
      bau.tisch(46, 63.6, 2.4)
      for (const x of [40, 47]) an(x, 76.6, N, () => bau.waffenstaender())
      fackeln([[36.3, 74], [55.7, 62], [45, 77.7]])
      vorraete([[53, 76]])
    },
    waffenlager() {
      for (const x of [-54, -51.4, -48.8, -46.2, -43.6]) an(x, 57.2, 0, () => bau.ruestung())
      for (const x of [-52, -46, -40]) an(x, 76.8, N, () => bau.waffenstaender())
      for (const z of [61, 71.6]) an(-46, z, 0, () => bau.waffenstaender())
      fackeln([[-36.3, 60], [-55.7, 70], [-47, 77.7]])
    },
    lagerhaus() {
      vorraete([[38, 45.4], [41.6, 45.2, 0.3], [45.4, 45.4], [38.6, 53], [42.6, 53, 0.2]])
      for (const x of [47.4, 49.4]) an(x, 45.4, 0, () => bau.weinfass(0.7))
      fackeln([[51.7, 47], [44, 53.7]])
    },
    innenhof() {
      for (const [x, z] of [[-17, 34], [17, 34], [-17, 20], [17, 20]]) an(x, z, 0, () => bau.feuerschale(1.4, 22))
      for (const s of [-1, 1]) {
        an(s * 9, 14.6, 0, () => bau.statue(0.9, 1.6))
        for (const z of [18, 34]) an(s * 25.6, z, -s * O, () => bau.behang(2, 5.4, 3, true))
        an(s * 23.6, 31, -s * O, () => bau.bank())
      }
      vorraete([[-24.6, 40], [-23.6, 38.4, 0.4]])
      an(-19.6, 40, N, () => bau.waffenstaender())
    },
    schmiede() {
      bau.quader(M.quader, 2.6, 0.9, 1.6, -40, 0, 19.2, 1.6)
      bau.quader(M.kohle, 1.9, 0.08, 1, -40, 0.88, 19.3)
      bau.quader(M.quader, 1.6, 3, 1, -40, 2, 18.9, 1.6)
      bau.brand(-40, 0.95, 19.4, 0.36, 0.8, { rauch: false, licht: 30, lz: 0.8 })
      bau.sperre(-40, 19.2, 2.6, 1.6, 2)
      an(-37.6, 22.4, 0.3, () => {
        bau.add(M.balken, new THREE.CylinderGeometry(0.3, 0.34, 0.55, 10), 0, 0.27, 0)
        bau.quader(M.eisen, 0.62, 0.3, 0.24, 0, 0.55, 0)
        bau.sperreRund(0, 0, 0.36, 0.9)
      })
      for (const x of [-34, -31]) an(x, 34.8, N, () => bau.waffenstaender())
      an(-42, 34.6, N, () => bau.ruestung())
      vorraete([[-44.6, 32], [-30.6, 19.4]])
      fackeln([[-45.7, 28], [-36, 35.7]], 12)
    },
    wachhalle() {
      an(38, 30.6, 0, () => bau.tafeltisch(7, { licht: 14 }))
      for (const x of [31, 34, 40, 43]) an(x, 19.4, 0, () => bau.pritsche())
      an(45.6, 24, -O, () => bau.prunkkamin(22))
      an(33, 34.9, N, () => bau.waffenstaender())
      fackeln([[28.3, 33]], 11)
    },
    vorhalle() {
      saeulen([[-8, -4.6], [8, -4.6], [-8, 6], [8, 6]], 10, 0.6)
      bau.quader(M.samt, 4, 0.02, 18, 0, 0, 1)
      bau.kronleuchter(0, 5.6, 1, 10, 24, 1.6)
      for (const x of [-12.8, 12.8]) for (const z of [-6.4, 8.4]) an(x, z, x < 0 ? O : -O, () => bau.ruestung())
      for (const x of [-4, 4]) bau.standleuchter(x, -7, 12)
      for (const x of [-6, 6]) an(x, 9.4, N, () => bau.behang(1.8, 5.4, 2.6, true))
    },
    kammer() {
      bau.tisch(-20.4, 4.2, 2.2)
      bau.kerze(-21, 0.86, 4.3)
      an(-20.4, 6, N, () => bau.prunkstuhl())
      an(-32, 5.4, 0, () => bau.pritsche())
      bau.tisch(-29.4, -6.4, 1.8)
      for (const x of [-32, -21.6, -18.8]) an(x, -9.2, 0, () => bau.regal())
      an(-33.65, -2, O, () => bau.prunkkamin(22))
      bau.quader(M.samt, 7, 0.02, 6, -25, 0, 0)
      bau.kronleuchter(-25, 4.6, 0, 7, 16, 0.9)
      an(-17.2, -6.4, -O, () => bau.ruestung())
    },
    geheim() {
      bau.wandfackel(-31.7, 1.9, -15, 10)
      bau.wandfackel(-18.3, 1.9, -16, 10)
      bau.tisch(-27.6, -20.9, 1.4)
      // Sieben Helme der Grenzwacht auf einem Bord
      bau.quader(M.balken, 6, 0.12, 0.5, -25, 1.1, -21.6)
      for (let i = 0; i < 7; i++) bau.add(M.eisen, new THREE.SphereGeometry(0.17, 10, 6, 0, N * 2, 0, O), -27.6 + i * 0.86, 1.22, -21.6)
      vorraete([[-30.8, -13]])
    },
    schatz() {
      for (const [x, z, s] of [[19, -7, 1.4], [28, -7.4, 1.2], [18.6, 5.6, 1.2], [31, 5.4, 1.5], [29, -1, 1]]) an(x, z, 0, () => bau.goldhaufen(s))
      for (const [x, z] of [[22, 6.8], [32.8, 1], [22.6, -9]]) bau.kiste(x, z)
      an(26, 7, N, () => bau.ruestung())
      an(17, -3, O, () => bau.statue(0.4, 0.8))
      fackeln([[33.7, -3], [16.3, 4.6], [26, -9.7]], 14)
    },
    rittersaal() {
      saeulen([-16, -24, -32].flatMap((z) => [[-9, z], [9, z]]), 12, 0.7)
      bau.quader(M.samt, 5, 0.02, 30, 0, 0, -25)
      for (const z of [-18, -31]) bau.kronleuchter(0, 6.4, z, 12, 24, 1.6)
      for (const s of [-1, 1]) {
        for (const z of [-20, -28, -36]) an(s * 12.6, z, -s * O, () => bau.ruestung())
        for (const z of [-16, -30]) an(s * 13.5, z, -s * O, () => bau.behang(2.2, 6, 3.6, true))
        bau.standleuchter(s * 4.4, -39, 14)
        an(s * 11.4, -12, 0, () => bau.statue(0.6, 1.2))
      }
    },
    ruestkammer() {
      for (const x of [19, 22, 28, 31]) an(x, -15.2, N, () => bau.ruestung())
      for (const x of [19, 23, 27]) an(x, -32.8, 0, () => bau.waffenstaender())
      for (const z of [-19, -29]) an(21.4, z, O, () => bau.waffenstaender())
      bau.kronleuchter(25, 4.4, -24, 7, 20, 1)
      an(32.9, -22, -O, () => bau.schrank(2))
      fackeln([[33.7, -27]], 12)
    },
    thron() {
      const h = 18
      saeulen([-49, -57, -65, -73].flatMap((z) => [[-11, z], [11, z]]), h, 1)
      an(0, -62, 0, () => bau.bodenringe(6.4))
      bau.quader(M.samt, 4.4, 0.015, 17, 0, 0, -50.6)
      // Podest mit Stufen
      for (let i = 0; i < 6; i++) bau.quader(M.schwarzspiegel, 24, 0.25, 10 + (5 - i) * 0.6, 0, i * 0.25, -87 + (5 - i) * 0.3, 4)
      for (let i = 0; i < 6; i++) bau.quader(M.bronzen, 24, 0.03, 0.05, 0, i * 0.25 + 0.23, -82 + (5 - i) * 0.6)
      an(0, -87, 0, () => bau.flaeche(24, 10, PODEST))
      an(0, -80.5, 0, () => bau.flaeche(24, 3, (_, z) => PODEST * (0.5 - z / 3)))
      bau.auf(0, -88.4, PODEST, 0, () => bau.thron())
      an(0, -91.5, 0, () => bau.rundfenster(12.6, 4))
      for (const s of [-1, 1]) {
        bau.quader(M.saeule, 5.6, 1.6, 12.6, s * 15, 0, -85.6)
        bau.sperre(s * 15, -85.6, 5.6, 12.6, 1.6)
        // Hohe Fenster, gegen die der Regen schlägt
        for (const z of [-53, -61, -69, -77]) an(s * 17.45, z, -s * O, () => {
          bau.add(M.mond, spitzbogen(3, 11), 0, 4, 0.03)
          bau.stab(M.saeule, V(0, 4, 0.08), V(0, 14.6, 0.08), 0.14)
          for (const q of [-1.55, 1.55]) bau.stab(M.saeule, V(q, 3.8, 0.08), V(q, 12, 0.08), 0.2)
          for (const y of [6, 8, 10, 12]) bau.stab(M.saeule, V(-1.5, y, 0.08), V(1.5, y, 0.08), 0.08)
        })
        for (const z of [-46, -57, -65, -73]) an(s * 17.4, z, -s * O, () => bau.behang(2, 8, 5, true))
        for (const [x, z, licht] of [[14.6, -50, 14], [14.6, -61, 18], [14.6, -73, 18], [8, -90, 0]]) bau.auf(s * x, z, z < -82 ? PODEST : 0, 0, () => bau.standleuchter(0, 0, licht, 1.9, 8))
        for (const z of [-53, -69]) bau.kronleuchter(s * 6, 8.4, z, h, 16, 1.4)
        for (let i = 0; i < 26; i++) bau.kerze(s * (12.6 + r() * 4.6), 1.6, -80 - r() * 11, 0.15 + r() * 0.45)
        for (const z of [-49, -57, -65, -73]) for (let i = 0; i < 9; i++) bau.kerze(s * (9.2 + r() * 0.7), 0, z - 1.2 + r() * 2.4, 0.12 + r() * 0.35)
      }
    },
  }
  for (const raum of RAEUME) {
    huelle(raum)
    hier(() => EINRICHTUNG[raum.id]())
    zu()
  }
  for (const t of TUEREN) huelle(t)

  // ---------- Verschlossene Türen ----------
  const tueren = {}
  const haenge = (name, blatt, x, z, d, b, h, tempo = 0.05) => {
    blatt.gruppe.position.set(x, 0, z)
    blatt.gruppe.rotation.y = d
    szene.add(blatt.gruppe)
    tueren[name] = { ...blatt, f: 0, ziel: 0, tempo, sperren: [kollision.kasten(x, z, b, 0.4, d, -1, h)] }
  }
  const VOR = { portal: [0, 0.7], schatz: [-0.7, 0], regal: [0, 0.95], throntor: [0, 0.7], gittertor: [0, 0] }
  for (const t of TUEREN.filter((q) => q.schloss)) {
    const [x0, z0, x1, z1] = t.r
    const laengs = t.schloss === 'schatz'
    const b = laengs ? z1 - z0 : x1 - x0
    haenge(t.schloss, bau.tuerblatt(b, t.h, t.art), (x0 + x1) / 2 + VOR[t.schloss][0], (z0 + z1) / 2 + VOR[t.schloss][1], laengs ? O : 0, b, t.h)
  }

  // ---------- Große Mauer mit Haupttor und Zugbrücke ----------
  const H = MAUER.hoch
  const mz = (MAUER.innen + MAUER.z1) / 2
  const dick = MAUER.z1 - MAUER.innen
  hier(() => {
    for (const s of [-1, 1]) {
      const b = MAUER.x - 3
      bau.quader(M.burg, b, H + 5, dick, s * (3 + b / 2), -5, mz, 4)
      bau.sperre(s * (3 + b / 2), mz, b, dick, H)
      // Vorspringende Tortürme lassen den Wehrgang frei.
      an(s * 6.6, 86, 0, () => bau.mauerturm(5.6, 15))
      an(s * 36, 86, 0, () => bau.mauerturm(5.4, 13))
      an(s * 4.2, 88.92, 0, () => {
        bau.brand(0, 3.4, 0.3, 0.2, 0.9, { rauch: false, licht: 22 })
        bau.quader(M.eisen, 0.5, 0.2, 0.5, 0, 3.2, 0.25)
      })
      an(s * 7.4, 88.86, 0, () => bau.behang(2, 6, 4.4, true))
    }
    bau.quader(M.burg, 6, H - 5.6, dick, 0, 5.6, mz, 4)
    bau.sperre(0, mz, 6, dick, H, 5.6)
    bau.quader(M.platten, 6, 0.3, dick, 0, -0.3, mz)
    bau.raeume.push({ x: 0, z: mz, cos: 1, sin: 0, hx: 3, hz: dick / 2, hoch: 5.6 })
    an(0, mz, 0, () => bau.flaeche(MAUER.x * 2, dick, H))
    bau.zinnen(V(-MAUER.x, 0, MAUER.z1 - 0.25), V(MAUER.x, 0, MAUER.z1 - 0.25), H)
    bau.quader(M.quader, MAUER.x * 2, 0.4, 0.5, 0, H, MAUER.z1 - 0.25, 2)
    bau.sperre(0, MAUER.z1 - 0.25, MAUER.x * 2, 0.5, H + 1, H)
    // Innere Brüstung mit Lücken an den Leitern
    const leiterX = LEITERN.filter((l) => l.y1 === H && !l.ranken).map((l) => l.unten[0])
    const grenzen = [-MAUER.x, ...leiterX.flatMap((x) => [x - 0.9, x + 0.9]), MAUER.x]
    for (let i = 0; i < grenzen.length; i += 2) {
      const [a, b] = [grenzen[i], grenzen[i + 1]]
      bau.quader(M.quader, b - a, 0.8, 0.35, (a + b) / 2, H, MAUER.innen + 0.18, 2)
      bau.sperre((a + b) / 2, MAUER.innen + 0.18, b - a, 0.35, H + 1.4, H)
    }
    for (const x of [-38, -8, 12, 34]) an(x, 82.6, 0, () => bau.auf(x, 82.5, H, 0, () => bau.feuerschale(0.9, 16)))
    // Winde der Zugbrücke
    bau.auf(8, 82.3, H, 0, () => {
      for (const s of [-1, 1]) bau.quader(M.balken, 0.2, 1.3, 0.3, s * 0.8, 0, 0)
      bau.add(M.holz, new THREE.CylinderGeometry(0.28, 0.28, 1.5, 12).rotateZ(O), 0, 0.95, 0)
      for (const q of [-0.4, 0, 0.4]) bau.add(M.eisen, new THREE.TorusGeometry(0.3, 0.05, 6, 14).rotateY(O), q, 0.95, 0)
      for (let i = 0; i < 4; i++) bau.stab(M.balken, V(0.95, 0.95, 0), V(0.95, 0.95 + Math.cos(i * O) * 0.7, Math.sin(i * O) * 0.7), 0.07)
      bau.sperre(0, 0, 1.8, 0.6, 1.4)
    })
    // Übrige Ringmauer mit Türmen
    for (const s of [-1, 1]) {
      bau.mauerStueck(s * MAUER.x, MAUER.z1, s * MAUER.x, MAUER.z0, { h: 9, unten: 30 })
      for (const z of [82, 38, -8, -52, -96]) an(s * MAUER.x, z, 0, () => bau.mauerturm(8, 15))
    }
    bau.mauerStueck(-MAUER.x, MAUER.z0, MAUER.x, MAUER.z0, { h: 9, unten: 30 })
  })
  haenge('bruecke', bau.tuerblatt(6, 5.6, 'tor'), 0, 82.4, 0, 6, 5.6)
  const bruecke = new THREE.Group()
  bruecke.position.set(0, 0.02, MAUER.z1)
  const LANG = GRABEN.z1 - MAUER.z1 + 0.9
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.2, LANG), M.holz)
    m.position.set((i - 4) * 0.66, 0, LANG / 2)
    bruecke.add(m)
  }
  for (const z of [0.6, LANG / 2, LANG - 0.5]) bruecke.add(new THREE.Mesh(new THREE.BoxGeometry(6, 0.1, 0.35).translate(0, 0.08, z), M.eisen))
  bruecke.traverse((o) => (o.castShadow = o.receiveShadow = true))
  szene.add(bruecke)
  const ketten = [-1, 1].map((s) => {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6).translate(0, 0.5, 0), M.eisen)
    k.userData.s = s
    szene.add(k)
    return k
  })
  const setzeBruecke = (f) => {
    bruecke.rotation.x = -1.5 * (1 - f)
    bruecke.updateMatrixWorld()
    for (const k of ketten) {
      const von = V(k.userData.s * 2.8, 7, MAUER.z1)
      const nach = V(k.userData.s * 2.8, 0.1, LANG * 0.8).applyMatrix4(bruecke.matrixWorld)
      k.position.copy(von)
      k.scale.y = von.distanceTo(nach)
      k.quaternion.setFromUnitVectors(V(0, 1, 0), nach.sub(von).normalize())
    }
  }
  bau.auf(0, (MAUER.z1 + GRABEN.z1) / 2 + 0.4, 0, 0, () => bau.flaeche(6, LANG + 0.4, 0.12))
  // Der Graben hält auf, ohne Pfeile zu fangen. Offen bleiben nur Baumstamm und Zugbrücke.
  const tiefe = GRABEN.z1 - GRABEN.z0
  const gz = (GRABEN.z0 + GRABEN.z1) / 2
  const graben = (a, b) => kollision.kasten((a + b) / 2, gz, b - a, tiefe, 0, -3, 1.4)
  graben(-150, STAMM.x - 0.8)
  graben(STAMM.x + 0.8, -3)
  graben(3, 150)
  const torSetze = tueren.bruecke.setze
  Object.assign(tueren.bruecke, { tempo: 0.025, setze: (f) => { torSetze(f); setzeBruecke(f) } })
  tueren.bruecke.sperren.push(graben(-3, 3))
  const wasser = new THREE.Mesh(new THREE.PlaneGeometry(300, tiefe + 1).rotateX(-O).translate(0, -1.1, gz), new THREE.MeshStandardMaterial({ color: 0x131d26, roughness: 0.12, metalness: 0.5 }))
  szene.add(wasser)
  hier(() => {
    for (const [a, b] of [[-140, STAMM.x - 1.2], [STAMM.x + 1.2, -3.4], [3.4, 140]]) bau.quader(M.quader, b - a, 0.9, 0.5, (a + b) / 2, -0.4, GRABEN.z1 + 0.3, 2)
    for (const s of [-1, 1]) an(s * 4, GRABEN.z1 + 0.8, 0, () => bau.feuerschale(1.2, 18))
    // Umgestürzter Baum
    bau.stab(M.balken, V(STAMM.x, -0.3, STAMM.z0), V(STAMM.x, -0.25, STAMM.z1 + 3), 1.15)
    for (const [z, x, y] of [[92, 1.6, 1.4], [89, -1.7, 1.2], [96.4, -1.8, 1.9], [97.4, 1.5, 1.6]]) bau.stab(M.balken, V(STAMM.x, 0.1, z), V(STAMM.x + x, y, z - 1), 0.16)
    an(STAMM.x, (STAMM.z0 + STAMM.z1) / 2, 0, () => bau.flaeche(1.7, STAMM.z1 - STAMM.z0 + 1, 0.3))
  })
  zu()

  // ---------- Der Palas: Kathedrale aus schwarzem Stein ----------
  const turm = (x, z, y, b, h, spitze, licht = 0.4) => bau.auf(x, z, y, 0, () => bau.gotikturm(b, h, spitze, licht, M.fassade))
  hier(() => {
    // Portal mit gestaffelten Bögen
    for (let i = 0; i < 4; i++) {
      const [w, z] = [3.2 + i * 0.36, 12.15 + i * 0.2]
      for (const s of [-1, 1]) {
        bau.quader(M.sims, 0.3, 5.4, 0.3, s * w, 0, z, 1.5)
        bau.stab(M.sims, V(s * w, 5.4, z), V(0, 8.2 + i * 0.5, z), 0.3)
      }
    }
    bau.add(M.gluehend, new THREE.CircleGeometry(0.55, 20), 0, 7.2, 12.1)
    for (const s of [-1, 1]) {
      an(s * 5.6, 12.6, 0, () => {
        bau.quader(M.eisen, 0.5, 0.2, 0.6, 0, 3.2, 0)
        bau.brand(0, 3.4, 0.1, 0.24, 0.95, { rauch: false, licht: 26, lz: 0.8 })
      })
      bau.sperre(s * 4, 12.5, 1.5, 1, 6)
    }
    // Das hohe erleuchtete Fenster über dem Tor
    const [fb, fh, fy, fz] = [5, 15, 13, 11.75]
    bau.add(M.gluehend, spitzbogen(fb, fh), 0, fy, fz)
    for (const s of [-1, 1]) {
      bau.stab(M.sims, V((s * fb) / 2, fy, fz + 0.1), V((s * fb) / 2, fy + fh - fb * 0.75, fz + 0.1), 0.35)
      bau.stab(M.sims, V((s * fb) / 2, fy + fh - fb * 0.75, fz + 0.1), V(0, fy + fh + 0.2, fz + 0.1), 0.35)
    }
    for (const x of [-1.25, 0, 1.25]) bau.stab(M.saeule, V(x, fy, fz + 0.08), V(x, fy + fh - 2.4 - Math.abs(x), fz + 0.08), 0.16)
    for (let y = fy + 2; y < fy + fh - 3; y += 2) bau.stab(M.saeule, V(-fb / 2, y, fz + 0.08), V(fb / 2, y, fz + 0.08), 0.1)
    bau.add(M.saeule, new THREE.TorusGeometry(1, 0.12, 6, 24), 0, fy + fh - 3.6, fz + 0.1)
  })
  // Konsolen unter den Eckpfeilern
  const konsole = (x, z, b) => hier(() => bau.add(M.sims, new THREE.ConeGeometry(b, b * 2.4, 4).rotateX(N).rotateY(N / 4), x, 11 - b * 1.2, z))
  for (const s of [-1, 1]) {
    konsole(s * 5.5, 11.5, 1.68)
    for (const [x, z, b] of [[9.4, 8.2, 5.4], [16, 8.8, 4.6], [24, 7.6, 7]]) for (const q of [-1, 1]) konsole(s * x + (q * b) / 2, z + b / 2, b * 0.154)
  }
  turm(0, 6, 11, 11, 36, 28)
  for (const s of [-1, 1]) {
    turm(s * 9.4, 8.2, 11, 5.4, 25, 18, 0.6)
    turm(s * 16, 8.8, 11, 4.6, 16, 13, 0.6)
    turm(s * 24, 7.6, 11, 7, 24, 20)
    turm(s * 34.6, -13, 9, 6, 15, 14)
    turm(s * 20.6, -42, 0, 6, 46, 24)
    turm(s * 20.6, -92, 0, 6.4, 44, 24)
    // Strebepfeiler des Thronsaals
    for (const z of [-51, -59, -67, -75, -83]) hier(() => {
      bau.quader(M.sims, 1.6, 13, 1.2, s * 24.4, -1, z, 2.5)
      bau.stab(M.sims, V(s * 24.4, 12, z), V(s * 18.6, 19, z), 0.7)
      bau.add(M.ziegel, new THREE.ConeGeometry(0.8, 3.6, 4), s * 24.4, 13.8, z)
    })
  }
  hier(() => {
    // Hochwand des Thronsaals mit Fenstern
    for (const [x, z, b, t, d] of [[-18.4, -67, 1, 51, -O], [18.4, -67, 1, 51, O], [0, -41.4, 37, 1, 0], [0, -92.6, 37, 1, N]]) {
      bau.quader(M.fassade, b, 26, t, x, x ? -1 : 12.6, z, 3)
      if (!x && z < -60) bau.quader(M.fassade, b, 14, t, x, -1, z, 3)
      const l = Math.max(b, t)
      const n = Math.floor(l / 8)
      for (let i = 0; i < n; i++) an(x + Math.sin(d) * 0.52, z + Math.cos(d) * 0.52, d, () => bau.bogenfenster(((i + 0.5) / n - 0.5) * l, 14, 0.03, 0, 2.2, 8, i % 2 === 0))
    }
    bau.quader(M.fassade, 53, 12, 1, 0, 8, 10.9, 3)
    bau.quader(M.fassade, 30, 6, 31, 0, 12.4, -25, 3)
  })
  const dach = (x, z, y, d, b, f, l) => bau.auf(x, z, y, d, () => bau.palastdach(b, f, l))
  dach(0, -67, 25, 0, 39, 18, 53)
  dach(0, -16, 18.4, 0, 31, 13, 50)
  for (const s of [-1, 1]) dach(s * 25, -1, 7.3, 0, 20, 8, 20)
  dach(25, -24, 7.3, O, 21, 7, 20)
  dach(-25, -17, 3.3, O, 11, 4, 16)
  dach(46, 67, 5.3, 0, 21, 6, 23)
  dach(-46, 67, 5.3, 0, 21, 6, 23)
  dach(44, 49, 4.3, O, 11, 4, 17)
  for (const s of [-1, 1]) dach(s * 37, 27, 5.3, 0, 19, 6, 19)
  zu()

  // ---------- Schächte, Ranken und Leitern ----------
  const leitern = LEITERN.map((l) => ({ ...l, unten: { x: l.unten[0], z: l.unten[1] }, oben: { x: l.oben[0], z: l.oben[1] } }))
  for (const l of LEITERN) {
    const d = Math.atan2(l.unten[0] - l.oben[0], l.unten[1] - l.oben[1])
    if (l.ranken) bau.auf(l.unten[0], MAUER.z1 + 0.02, 0, d, () => bau.ranken(H + 0.3, 1.8))
    else if (l.y0 === 0) bau.auf(l.unten[0], MAUER.innen - 0.1, 0, d, () => bau.leiter(H))
    else {
      const y = etagen.strasse(l.oben[0], l.oben[1])
      bau.auf(l.unten[0], l.unten[1], y, d, () => {
        bau.leiter(0, y - TIEF)
        bau.quader(M.stadtdunkel, 1.1, 0.03, 1.1, 0, 0.02, -0.4)
        for (const s of [-1, 1]) {
          bau.quader(M.quader, 1.5, 0.14, 0.2, 0, 0, -0.4 + s * 0.65)
          bau.quader(M.quader, 0.2, 0.14, 1.5, s * 0.65, 0, -0.4)
        }
        bau.quader(M.sims, 1.6, 0.12, 1.6, 0, DECKE - 0.1 - y, -0.2)
        bau.add(M.ladenlicht, new THREE.PlaneGeometry(0.9, 0.9).rotateX(O), 0, DECKE - 0.12 - y, -0.2)
      })
      leitern.find((q) => q.unten.x === l.unten[0] && q.unten.z === l.unten[1]).y1 = y
    }
  }

  // ---------- Unter der Festung ----------
  const stein = new THREE.MeshStandardMaterial({ map: steinTextur(174, 8, 4, 4), color: 0x77736c, roughness: 0.7, side: THREE.DoubleSide })
  stein.bumpMap = stein.map
  stein.bumpScale = 3
  const inAnderem = (raum, x, z) => UNTEN.some((k) => k !== raum && x > k.r[0] && x < k.r[2] && z > k.r[1] && z < k.r[3])
  bau.auf(0, 0, TIEF, 0, () => {
    for (const s of waende(UNTEN)) {
      bau.quader(stein, s.b, 3.4, s.t, s.x, 0, s.z, 3)
      bau.sperre(s.x, s.z, s.b, s.t, 3.4)
    }
    for (const raum of UNTEN) {
      const [x0, z0, x1, z1] = raum.r
      const [b, t, mx, mm] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2]
      bau.quader(M.platten, b, 0.2, t, mx, -0.2, mm, 3)
      bau.quader(stein, b, 0.2, t, mx, 3.4, mm, 3)
      for (const [x, z] of raum.saeulen ?? []) {
        bau.add(M.sims, new THREE.CylinderGeometry(0.42, 0.5, 3.4, 10), x, 1.7, z)
        for (const [y, h] of [[0, 0.25], [3.05, 0.35]]) bau.quader(M.sims, 1.2, h, 1.2, x, y, z, 1.5)
        bau.sperreRund(x, z, 0.58, 3.4)
        bau.wandfackel(x, 2, z + 0.56, 13)
      }
      if (!raum.gang) continue
      const langZ = t > b
      let seite = 1
      for (let q = 3; q < Math.max(b, t) - 1; q += 6) {
        const [x, z] = langZ ? [mx, z0 + q] : [x0 + q, mm]
        if (inAnderem(raum, x, z)) continue
        bau.add(M.sims, new THREE.TorusGeometry(1.85, 0.16, 5, 12, N).rotateY(langZ ? 0 : O), x, 1.45, z)
        for (const p of [-1, 1]) bau.quader(M.sims, 0.34, 1.45, 0.34, langZ ? x + p * 1.85 : x, 0, langZ ? z : z + p * 1.85, 1.5)
        if (q % 12 !== 3) continue
        bau.wandfackel(langZ ? x + seite * 1.62 : x, 1.9, langZ ? z : z + seite * 1.62, 11)
        seite = -seite
      }
    }
    // Zellen: feste Gitter links und rechts, in der Mitte eine Tür
    for (const [a, b] of ZELLEN) {
      const m = (a + b) / 2
      for (const [von, bis] of [[a, m - 0.75], [m + 0.75, b]]) {
        for (let x = von + 0.12; x < bis; x += 0.26) bau.stab(M.eisen, V(x, 0, 48), V(x, 3.4, 48), 0.05)
        for (const y of [0.3, 1.7, 3]) bau.stab(M.eisen, V(von, y, 48), V(bis, y, 48), 0.08)
        bau.sperre((von + bis) / 2, 48, bis - von, 0.3, 3.4)
      }
      bau.add(M.stroh, new THREE.CylinderGeometry(1, 1.1, 0.1, 10), m + 1.2, 0.03, 43.6)
      bau.wandfackel(m + 2.2, 2.1, 48.5, 13)
    }
    an(-18.6, 70.8, 0, () => bau.kaefig(1.8))
    vorraete([[17.6, 71], [-12.6, 71, 0.2]])
    bau.tisch(4, 70.4, 2)
    // Wachstube
    bau.tisch(28, 57.2, 2.2)
    for (const x of [24, 31.6]) an(x, 55, 0, () => bau.pritsche())
    an(33, 62, -O, () => bau.waffenstaender())
    bau.wandfackel(33.7, 2.1, 59, 15)
    // Gruft der Grenzwacht: sechs Gräber und ein siebtes, leeres
    for (const [x, z] of [[-9.6, 9], [-9.6, 19], [9.6, 8.6], [9.6, 20.6], [-3.4, 21], [3.4, 21]]) an(x, z, 0, () => bau.sarkophag())
    for (const x of [-2.4, 2.4]) bau.standleuchter(x, 7.2, 14, 1.5, 6)
  })
  zu()
  ;['c_kraehe', 'c_edric', 'c_vormann', 'c_tam'].forEach((name, i) => {
    const m = (ZELLEN[i][0] + ZELLEN[i][1]) / 2
    const gruppe = new THREE.Group()
    const fluegel = new THREE.Group()
    fluegel.position.x = -0.75
    for (let x = 0.08; x < 1.5; x += 0.24) fluegel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 3.2, 6).translate(x, 1.6, 0), M.eisen))
    for (const y of [0.3, 1.7, 3]) fluegel.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.06).translate(0.75, y, 0), M.eisen))
    gruppe.add(fluegel)
    gruppe.position.set(m, TIEF, 48)
    szene.add(gruppe)
    tueren[name] = { setze: (f) => (fluegel.rotation.y = f * 1.7), f: 0, ziel: 0, tempo: 0.05, sperren: [kollision.kasten(m, 48, 1.5, 0.3, 0, TIEF - 1, DECKE)] }
  })

  // ---------- Verfallene Kapelle und Belagerungslager ----------
  hier(() => {
    for (const [x, z, b, h, t] of [[-46.4, 114, 0.7, 3.4, 11], [-37.6, 112, 0.7, 2.2, 7], [-42, 108.6, 9, 1.2, 0.7], [-44.4, 119.8, 5.4, 4.6, 0.7], [-38.4, 119.8, 2.2, 2.6, 0.7]]) {
      const y = etagen.strasse(x, z)
      bau.quader(M.burg, b, h + 1, t, x, y - 1, z, 3)
      bau.sperre(x, z, b, t, y + h)
    }
  })
  bau.auf(-44.4, 119.4, etagen.strasse(-44.4, 119.4), 0, () => bau.bogenfenster(0, 1.4, -0.1, N, 1.4, 2.6, false))
  for (const [x, z, d] of [[-50, 110, 0.1], [-51.4, 113, -0.15], [-50.4, 116, 0.08], [-34.6, 116.4, 0], [-33.8, 119.6, 0.2], [-34, 113, -0.1], [-52.8, 119, 0.2]]) {
    bau.auf(x, z, etagen.strasse(x, z), d, () => {
      bau.quader(M.quader, 0.7, 1.1, 0.18, 0, -0.1, 0, 1)
      bau.add(M.quader, new THREE.CylinderGeometry(0.35, 0.35, 0.18, 14, 1, false, 0, N).rotateX(O).rotateZ(O).rotateY(O), 0, 1, 0)
      bau.sperre(0, 0, 0.8, 0.3, 1.2)
    })
  }
  bau.auf(-40.4, 115, etagen.strasse(-40.4, 115), 0, () => bau.strassenlaterne(16))
  zu()
  for (const [x, z, d] of [[-9, 125, 0.4], [10, 126.4, -0.5], [-20, 117, 1.4], [23, 122, -1.2], [-26, 127, 0.8], [30, 114, -1.5], [18, 130, 0]]) feld.an(x, z, d, () => feld.zelt())
  for (const [x, z] of [[1.6, 121.6], [-14.6, 118.6], [21, 109]]) feld.an(x, z, 0, () => feld.lagerfeuer())
  for (const [x, z] of [[-5, 107], [5, 107], [-27, 104], [28, 104]]) feld.an(x, z, 0, () => feld.feldzeichen(5.4))
  for (const x of [-64, 38]) feld.an(x, 107, 0, () => feld.tribock())
  for (const [x, z] of [[-10, 101], [11, 101]]) feld.an(x, z, 0, () => feld.balliste())
  feld.an(17.4, 113.6, 0, () => {
    feld.add(feld.M.balken, new THREE.CylinderGeometry(0.3, 0.34, 0.55, 10), -2.5, 0.27, -1.6)
    feld.quader(feld.M.eisen, 0.62, 0.3, 0.24, -2.5, 0.55, -1.6)
    feld.sperreRund(-2.5, -1.6, 0.36, 0.9)
    feld.lagerfeuer()
  })
  feld.an(24.4, 117, 0.3, () => feld.planwagen())
  feld.fertig(szene)
  const armee = heer(szene, kollision, (x, z) => etagen.strasse(x, z), {
    lager: [{ x: -17, z: 100.6, quer: 8, tief: 3 }, { x: 18.6, z: 100.6, quer: 8, tief: 3 }, { x: 47, z: 108, quer: 6, tief: 4 }, { x: 33, z: 130, quer: 5, tief: 3, reiter: true }],
    sturm: [{ x: -11, z: 97.6, quer: 9, tief: 2 }, { x: 11.6, z: 97.6, quer: 9, tief: 2 }, { x: 33, z: 130, quer: 5, tief: 3, reiter: true }],
  })
  armee.zeige('lager')

  // ---------- Bewuchs ----------
  land.nadelbaeume(230, (x, z) => (z > 97 && Math.abs(x) > 26 && !(x < -28 && x > -56)) || Math.abs(x) > 86 || z < -118)
  land.gras(16000, 0x1f2c1f, 0x506848, (x, z) => z < 95 || Math.abs(x) > 90)
  land.steine(60, 0x4a5058, (x, z) => z < 96 && Math.hypot(x, z) < 100)
  for (const [x, z] of [[-30, 104], [-49, 100], [-41, 101], [-36, 111]]) land.verstecke.push({ x, z, r: 2 })
  land.farn([[-30, 104, 2.2], [-49, 100, 2.2], [-41, 101, 2], [-36, 111, 1.8]], 0, 0x1b2a1c, 0x4c6a45)
  // Im Vorhof deckt Gerümpel.
  for (const [x, z] of [[-24, 74], [-27.4, 62], [29, 74], [12, 49.4], [27.4, 57]]) land.verstecke.push({ x, z, r: 1.7 })

  // ---------- Licht, Nebel, Gefahr ----------
  const schein = scheinTextur()
  const punkte = new THREE.BufferGeometry()
  punkte.setAttribute('position', new THREE.Float32BufferAttribute(bau.laternen.flat(), 3))
  const glanz = new THREE.Points(punkte, new THREE.PointsMaterial({ map: schein, color: 0xff9a40, size: 1.8, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
  glanz.frustumCulled = false
  szene.add(glanz)
  const fensterschein = new THREE.PointLight(0xffa858, 260, 46, 1.4)
  fensterschein.position.set(0, 17, 17)
  const thronlicht = new THREE.PointLight(0x86c4e0, 130, 42, 1.4)
  thronlicht.position.set(0, 12, -84)
  szene.add(fensterschein, thronlicht)
  const schwaden = [
    nebel(szene, { anzahl: 18, farbe: 0x6f8296, deckkraft: 0.1, groesse: 20, bereich: [[-70, 0, 84], [70, 4, 100]], startwert: 4 }),
    nebel(szene, { anzahl: 18, farbe: 0x4d5d72, deckkraft: 0.2, groesse: 60, bereich: [[-120, 52, -120], [120, 90, -30]], startwert: 9 }),
  ]
  const feuer = new Feuer(szene, [...bau.feuer, ...feld.feuer], 8)
  feuer.etagen = true
  for (const l of feuer.lichter) l.color.set(0xff8a3a)
  // Malrecs Zorn: ab halbem Leben brechen brennende Trümmer aus dem Gewölbe.
  let zorn = false
  const truemmer = einschlaege(szene, (x, z) => etagen.hoehe(x, z, 2), (p) => (zorn && p.z < -44 && p.z > -80 && Math.abs(p.x) < 16 ? 3.2 : 0), { hoch: 15, schraeg: 0, schaden: 18 })

  const kerzen = [0, 1].map(() => {
    const l = new THREE.PointLight(0xffa85c, 0, 42, 1.25)
    szene.add(l)
    return l
  })
  const innen = RAEUME.filter((q) => !q.offen)
  let raumJetzt = null
  const kerzenschein = (pos, drin) => {
    const raum = drin ? (innen.find(({ r: [x0, z0, x1, z1] }) => pos.x > x0 && pos.x < x1 && pos.z > z0 && pos.z < z1) ?? raumJetzt) : null
    if (raum !== raumJetzt && kerzen[0].intensity < 0.5) {
      raumJetzt = raum
      if (raum) {
        const [x0, z0, x1, z1] = raum.r
        const [b, t] = [x1 - x0, z1 - z0]
        const saal = raum.id === 'thron'
        kerzen.forEach((l, i) => {
          const s = i ? 1 : -1
          if (saal) l.position.set(s * 12.4, 6, -62)
          else l.position.set((x0 + x1) / 2 + (b > t ? (s * b) / 4 : 0), raum.h * 0.62, (z0 + z1) / 2 + (b > t ? 0 : (s * t) / 4))
          l.userData.ziel = saal ? 120 : 8 + Math.sqrt(b * t) * 1.7
        })
      }
    }
    for (const l of kerzen) l.intensity = lerp(l.intensity, raum === raumJetzt && raum ? l.userData.ziel : 0, 0.12)
  }

  const FARBEN = { draussen: new THREE.Color(0x1c2836), drinnen: new THREE.Color(0x181412), thron: new THREE.Color(0x121a20), unten: new THREE.Color(0x12110f) }
  const DICHTE = { draussen: 0.0072, drinnen: 0.009, thron: 0.0095, unten: 0.022 }
  const sonne = land.licht.intensity
  return {
    szene,
    hoehe: etagen.hoehe,
    kollision,
    feuer,
    verstecke: land.verstecke,
    scheiben: [],
    leitern,
    decke: (x, z, y = 0) => (y < -1.5 ? DECKE : bau.deckeBei(x, z, y)),
    radius: 146,
    rauschen: (x, z) => Math.max(0, 1 - Math.abs(z - gz) / 14) * 0.35,
    schalte(name, sofort) {
      if (name === 'malrec:halb') zorn = true
      if (name === 'malrec:tot') zorn = false
      if (name === 'bruecke') armee.zeige('sturm')
      const t = tueren[name]
      if (!t) return
      t.sperren.forEach((s) => (s.aus = true))
      t.ziel = 1
      if (sofort) t.f = 1
    },
    gefahr: (pos, t) => truemmer.gefahr(pos, t),
    update(t, pos, bildhoehe) {
      const unten = pos.y < -1.5
      const drin = !unten && bau.deckeBei(pos.x, pos.z, pos.y) < Infinity
      const wo = unten ? 'unten' : !drin ? 'draussen' : pos.z < -42 ? 'thron' : 'drinnen'
      land.update(t, pos, 0)
      kerzenschein(pos, drin)
      land.licht.intensity = unten ? 0 : drin ? sonne * 0.35 : sonne
      szene.fog.color.lerp(FARBEN[wo], 0.08)
      szene.fog.density = lerp(szene.fog.density, DICHTE[wo], 0.08)
      fensterschein.intensity = unten ? 0 : 240 + 24 * Math.sin(t * 5) * Math.sin(t * 1.7)
      feuer.update(t, pos, bildhoehe)
      armee.update(t)
      schwaden.forEach((fn) => fn(t))
      for (const q of Object.values(tueren)) {
        q.f += (q.ziel - q.f) * q.tempo
        q.setze(q.f)
      }
    },
    ende() {
      land.umgebung.dispose()
    },
  }
}
