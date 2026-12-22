import * as THREE from 'three'
import { Feuer } from '../spiel/feuer.js'
import { Landschaft } from '../spiel/landschaft.js'
import { Palastbauten } from '../spiel/palastbauten.js'
import { Etagen } from '../spiel/stadtbauten.js'
import { nebel, scheinTextur, steinTextur, wolkenTextur, zufall } from '../three/helfer.js'
import { berge } from './flussdorf.js'
import { ORTE, PUNKTE, WEGE } from './kapitel8.js'
import { LEITERN, PALAST, RAEUME, TIEF, TUEREN, UNTEN, imPalast, waende } from './palastplan.js'

const { lerp, smoothstep } = THREE.MathUtils
const O = Math.PI / 2
const N = Math.PI
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const DECKE = TIEF + 3.4
const PODEST = 1.5 // Höhe des Throns über dem Saal

/** Hochebene über dem Wasserfall: eben um den Palast, am Rand fällt der Fels steil ab. */
function grund(x, z) {
  if (imPalast(x, z)) return -0.4
  const rund = Math.hypot(x, z)
  const draussen = smoothstep(Math.max(Math.abs(x) - 62, Math.abs(z) - 98), 0, 10) * smoothstep(Math.abs(x), 4, 14)
  return draussen * (0.7 * Math.sin(x * 0.09 + 1) * Math.cos(z * 0.08) + 0.3 * Math.sin(x * 0.21)) - smoothstep(rund, 143, 152) * 60
}

/** Baut die Karte von Kapitel 8: Palast, Gärten und die Gänge darunter. */
export function palast(renderer) {
  const land = new Landschaft(renderer, {
    orte: ORTE,
    wege: [WEGE[0]],
    punkte: PUNKTE,
    radius: 150,
    startwert: 8008,
    sicht: 1,
    gelaende: { grund, rand: 0, aufloesung: 320, farben: { gras: 0x34482c, moos: 0x2a3d26, erde: 0x5a5042, fels: 0x3a4046 } },
    himmel: [0x070d18, 0x33475f, 81],
    nebel: [0x1a2836, 0.0062],
    hemisphaere: [0x7f9cc4, 0x3a322a, 1.5],
    sonne: { farbe: 0xa9c4ec, staerke: 1.7, richtung: [44, 66, 38] },
  })
  const { szene, kollision, boden } = land
  const etagen = new Etagen((x, z) => (imPalast(x, z) ? 0 : boden.gelaende(x, z)), TIEF)
  berge(szene, [[350, 90, 0x1a2634, 0x2f4054, 0.9], [270, 44, 0x141e2a, 0x24323f, 2.6]])
  const bau = new Palastbauten(kollision, boden, etagen)
  const { M } = bau
  const zu = () => bau.fertig(szene)
  const hier = (fn) => bau.auf(0, 0, 0, 0, fn)

  // ---------- Wände, Böden und Decken ----------
  const WAND = { fassade: M.fassade, marmor: M.marmor, stein: M.burg, putz: M.putz2, holz: M.taefel, schwarz: M.schwarz }
  // Das Gartentor führt ins Freie, deshalb bekommt es nach außen keine Wand.
  const stuecke = waende([...RAEUME, ...TUEREN]).filter((s) => s.z < 97)
  const r = zufall(808)

  const fassadenfenster = (s) => {
    const n = Math.floor(s.l / 4.4)
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.5) / n - 0.5) * s.l
      bau.bogenfenster(q, 6.2, 0.03, 0, 1.5, 4, r() < 0.5)
      if (s.y0 < 1) bau.bogenfenster(q, 1.5, 0.03, 0, 1.4, 3, r() < 0.6)
      bau.quader(M.sims, 0.4, 11.4, 0.35, ((i + 1) / n - 0.5) * s.l - 0.01, 0, 0.1, 2)
    }
    bau.quader(M.sims, s.l, 0.3, 0.3, 0, 5.4, 0.1, 2)
    bau.quader(M.sims, s.l, 0.45, 0.5, 0, 11.5, 0.15, 2)
  }
  /** Leisten, Fenster, Bilder und Leuchter an einer Innenwand. */
  const innenwand = (s, raum) => {
    const hoch = raum.h
    bau.quader(raum.wand === 'schwarz' ? M.saeule : M.sims, s.l, 0.45, 0.1, 0, 0, 0.03, 2)
    bau.quader(raum.wand === 'schwarz' ? M.bronzen : M.sims, s.l, 0.3, 0.22, 0, hoch - 0.34, 0.08, 2)
    if (raum.wand === 'stein' || s.l < 4) return
    if (hoch > 5.5) bau.quader(M.glanzgold, s.l, 0.07, 0.1, 0, hoch * 0.62, 0.04)
    if (raum.id === 'thron' || (s.seite === 'n' && ['vorhalle', 'kanzler', 'kapelle'].includes(raum.id))) return
    const n = Math.max(1, Math.floor(s.l / 5))
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.5) / n - 0.5) * s.l
      if (raum.fenster === s.seite) bau.teil(q, 0, 0, () => bau.mondfenster(1.5, hoch * 0.5, 1.7))
      else if (i % 2 === 0) bau.teil(q, 0, 0, () => bau.wandleuchter(i % 4 === 0 ? 9 : 0))
      else if (raum.id !== 'bibliothek') bau.teil(q, 0, 0, () => (raum.wand === 'marmor' ? bau.behang(1.5, hoch * 0.46, hoch * 0.3) : bau.gemaelde(1.5, 1.7, 1.6)))
    }
  }
  const huelle = (raum) => {
    const [x0, z0, x1, z1] = raum.r
    const [b, t, mx, mz] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2]
    hier(() => {
      for (const s of stuecke.filter((q) => q.raum === raum)) {
        bau.quader(WAND[raum.wand], s.b, s.y1 - s.y0, s.t, s.x, s.y0, s.z, 3)
        if (s.y0 < 1) bau.sperre(s.x, s.z, s.b, s.t, s.y1)
        else bau.sperre(s.x, s.z, s.b, s.t, s.y1, s.y0)
        const innen = 0.25 // halbe Wandstärke
        bau.teil(s.x + s.nx * innen, s.z + s.nz * innen, Math.atan2(s.nx, s.nz), () => {
          if (raum.offen && s.y1 > 10) fassadenfenster(s)
          else if (raum.offen) bau.quader(M.sims, s.l, 0.25, 1.2, 0, 4.9, -0.25, 2)
          else if (!raum.tuer && s.y0 === 0 && !raum.id.startsWith('geheim')) innenwand(s, raum)
        })
      }
      if (raum.boden) bau.quader(M[raum.boden], b, 0.3, t, mx, -0.3, mz, raum.boden === 'dielen' ? 3 : 4)
      if (raum.offen) return
      bau.quader(raum.id === 'thron' ? M.saeule : M.taefel, b + 0.4, 0.3, t + 0.4, mx, raum.h, mz, 2)
      bau.raeume.push({ x: mx, z: mz, cos: 1, sin: 0, hx: b / 2 + 0.01, hz: t / 2 + 0.01, hoch: raum.h })
      if (raum.h >= 5 && !raum.tuer) {
        // Deckenbalken quer zur längeren Seite
        const langZ = t > b
        for (let q = 2; q < (langZ ? t : b); q += 4) bau.quader(raum.h > 8 ? M.bronzen : M.balken, langZ ? b : 0.3, 0.28, langZ ? 0.3 : t, langZ ? mx : x0 + q, raum.h - 0.28, langZ ? z0 + q : mz, 2)
      }
    })
  }

  // ---------- Einrichtung je Raum, in Weltkoordinaten ----------
  const an = (x, z, d, fn) => bau.teil(x, z, d, fn)
  const saeulen = (liste, h, dicke, mat) => liste.forEach(([x, z]) => bau.marmorsaeule(x, z, h, dicke, mat))
  const regale = (liste) => liste.forEach(([x, z, d]) => an(x, z, d, () => bau.regal()))
  const EINRICHTUNG = {
    halle() {
      saeulen([[-8, 23], [8, 23], [-8, 31], [8, 31]], 9, 0.5, M.saeulehell)
      bau.quader(M.koenigsblau, 3, 0.02, 14, 0, 0, 27)
      bau.kronleuchter(0, 5.6, 27, 9, 24, 1.5)
      for (const x of [-10.6, 10.6]) an(x, 22, 0, () => bau.ruestung())
      for (const x of [-5, 5]) bau.standleuchter(x, 32.6, 10)
    },
    galerie() {
      const reihe = [-14, -7, 7, 14]
      saeulen(reihe.flatMap((z) => [[-4.7, z], [4.7, z]]), 9, 0.4, M.saeulehell)
      bau.quader(M.koenigsblau, 2.4, 0.02, 36, 0, 0, 0)
      for (const z of [-10, 0, 10]) bau.kronleuchter(0, 5.6, z, 9, 18, 1)
    },
    vorhalle() {
      saeulen([[-8.6, -22.6], [8.6, -22.6], [-8.6, -29.6], [8.6, -29.6]], 9, 0.5)
      bau.quader(M.samt, 4, 0.02, 12, 0, 0, -26)
      bau.kronleuchter(-5, 5.4, -26, 9, 16, 1)
      bau.kronleuchter(5, 5.4, -26, 9, 16, 1)
      for (const x of [-4.8, 4.8]) bau.standleuchter(x, -31, 12)
      for (const x of [-6.4, 6.4]) an(x, -31.5, 0, () => bau.behang(1.7, 5, 2.4, true))
    },
    kueche() {
      an(-25, 20.35, 0, () => bau.prunkkamin(24))
      bau.tisch(-22, 28, 2.4)
      bau.tisch(-26.5, 31.6, 2.2)
      for (const [x, z] of [[-35, 21.2], [-35, 30], [-18.6, 33], [-15.2, 21.2]]) {
        bau.fass(x, z)
        bau.kiste(x + 0.95, z + 0.1, 0.6, 0.3)
      }
      an(-29.4, 20.8, 0, () => bau.regal())
      bau.wandfackel(-35.7, 2.3, 24.6, 12)
      bau.wandfackel(-14.3, 2.3, 31.6, 12)
      for (let i = 0; i < 6; i++) bau.add(M.fisch, new THREE.CylinderGeometry(0.14, 0.2, 0.26, 10), -28.4 + i * 0.9, 2.5, 20.35)
    },
    diener() {
      for (const x of [-56, -52.6, -49.2, -45.8]) an(x, 21.2, 0, () => bau.pritsche())
      bau.tisch(-47, 31, 1.8)
      an(-42, 33.6, N, () => bau.schrank())
      bau.wandfackel(-38.4, 2.2, 31, 11)
    },
    waffen() {
      for (const x of [16.6, 19, 21.4, 28.6, 31, 33.4]) an(x, 21.2, 0, () => bau.ruestung())
      for (const x of [22, 27]) an(x, 32.8, N, () => bau.waffenstaender())
      bau.tisch(18, 32, 2)
      for (const [x, z] of [[14.3, 23], [35.7, 24], [14.3, 31]]) bau.wandfackel(x, 2.3, z, 12)
      an(30.6, 33.4, N, () => bau.schild())
    },
    wachstube() {
      bau.tisch(48, 27, 2.4)
      for (const x of [42, 45, 52, 55]) an(x, 21, 0, () => bau.pritsche())
      an(43, 32.8, N, () => bau.waffenstaender())
      bau.wandfackel(38.3, 2.3, 31, 11)
      bau.wandfackel(48.6, 2.3, 33.7, 12)
    },
    bibliothek() {
      for (const x of [-53.4, -46]) for (const z of [-9, -5, 7, 14]) for (const d of [0, N]) an(x, z + (d ? -0.27 : 0.27), d, () => bau.regal())
      regale([-54.4, -51.6, -45, -42.2, -39.4].map((x) => [x, -15.2, 0]))
      regale([-56, -53, -50, -44, -41, -38].map((x) => [x, 17.2, N]))
      for (const [x, z] of [[-49.6, 1], [-42, -12]]) bau.tisch(x, z, 2.2)
      for (const [x, z] of [[-50.4, 1], [-42.8, -12]]) bau.kerze(x, 0.86, z - 0.15)
      for (const z of [-10, 1, 12]) bau.kronleuchter(-49.6, 5, z, 9, 18, 0.9)
      bau.quader(M.samt, 4, 0.02, 5, -42, 0, 1)
      bau.kronleuchter(-41, 5, 6, 9, 14, 0.7)
    },
    bankett() {
      for (const z of [-9.4, 5]) an(48, z, 0, () => bau.tafeltisch(11, { licht: 14 }))
      an(57.65, 9, -O, () => bau.prunkkamin(24))
      for (const z of [-9, 5]) bau.kronleuchter(47, 5.6, z, 9, 20, 1.4)
      for (const z of [-14, 16]) bau.standleuchter(38, z, 10)
    },
    korrw() {
      bau.quader(M.samt, 18, 0.02, 1.6, -25, 0, -28)
      for (const x of [-30, -20]) bau.standleuchter(x, -26.8, 9, 1.5, 5)
    },
    flurw() {
      bau.quader(M.samt, 1.6, 0.02, 52, -36, 0, -49)
      for (const z of [-49, -66]) bau.standleuchter(-34.8, z, 9, 1.5, 5)
    },
    korro() {
      bau.quader(M.koenigsblau, 18, 0.02, 1.6, 25, 0, -28)
      for (const x of [20, 30]) bau.standleuchter(x, -26.8, 9, 1.5, 5)
    },
    fluro() {
      bau.quader(M.koenigsblau, 1.6, 0.02, 52, 36, 0, -49)
      for (const z of [-47, -65]) bau.standleuchter(34.8, z, 9, 1.5, 5)
    },
    koenig() {
      an(-50, -40.6, N, () => bau.himmelbett())
      bau.quader(M.samt, 7, 0.02, 6, -49, 0, -34)
      an(-56.8, -26, O, () => bau.schrank(2))
      an(-40.35, -38.4, -O, () => bau.prunkkamin(22))
      bau.standleuchter(-53, -42.6, 10)
      bau.kronleuchter(-49, 4.2, -32, 6, 14, 0.7)
      an(-42.6, -24, 0, () => bau.statue(0.4, 0.8))
      bau.tisch(-46.6, -42.6, 1.6)
    },
    prinzessin() {
      an(-55, -61.4, 0, () => bau.himmelbett(M.koenigsblau))
      bau.quader(M.koenigsblau, 6, 0.02, 5, -49, 0, -54)
      bau.tisch(-50, -57, 1.8)
      an(-45, -47, N, () => bau.schrank(2.2))
      regale([[-42, -63.2, 0]])
      bau.standleuchter(-47.6, -62.6, 11)
      bau.kronleuchter(-49, 4.2, -53, 6, 13, 0.7)
    },
    turm() {
      an(-56, -80, O, () => bau.pritsche())
      for (const [x, z] of [[-42, -67.4], [-41.4, -80.6], [-56.6, -67.6]]) {
        bau.kiste(x, z)
        bau.fass(x + (x < -50 ? 1 : -1), z)
      }
      saeulen([[-49, -78], [-49, -69]], 7, 0.45)
      bau.wandfackel(-40.4, 2.4, -77, 13)
      bau.wandfackel(-52, 2.4, -66.4, 13)
      bau.wandfackel(-50, 2.4, -81.6, 12)
    },
    besprechung() {
      bau.tisch(-25, -43, 2.2)
      bau.kerze(-24.2, 0.86, -42.8)
      regale([[-29.6, -49.2, 0], [-20.6, -49.2, 0]])
      bau.kronleuchter(-25, 3.4, -43, 5, 16, 0.7)
      an(-18.6, -39, -O, () => bau.behang(1.4, 3, 1, true))
      // Lauschgitter zum Geheimgang
      bau.quader(M.trauer, 1.2, 0.6, 0.1, -25, 1.4, -36.5)
    },
    geheim1() {
      bau.wandfackel(-42, 1.9, -18.3, 9)
      bau.wandfackel(-56, 1.9, -18.3, 9)
      bau.fass(-57.4, -19.4)
    },
    geheim2() {
      bau.wandfackel(-20, 1.9, -32.3, 8)
      bau.quader(M.ladenlicht, 1.1, 0.5, 0.05, -25, 1.45, -33.98)
      for (let i = 0; i <= 6; i++) bau.quader(M.eisen, 0.05, 0.6, 0.08, -25.5 + i * 0.17, 1.4, -33.95)
      bau.kiste(-30.6, -33, 0.7, 0.2)
    },
    rat() {
      an(49, -33, 0, () => bau.tafeltisch(10, { licht: 14, decken: false }))
      for (const x of [45.6, 52.4]) for (const q of [-0.2, 0, 0.2]) bau.kerze(x + q, 0.86, -33.2)
      an(57, -33, -O, () => bau.prunkstuhl())
      bau.kronleuchter(49, 4, -33, 6, 18, 1.1)
      for (const [x, z] of [[41.4, -23.4], [56.6, -42.6]]) bau.standleuchter(x, z, 10)
      an(49, -22.55, N, () => bau.behang(2, 3.4, 1.6))
    },
    kanzler() {
      bau.tisch(49.1, -58.4, 2.8)
      an(49.1, -60.4, 0, () => bau.prunkstuhl())
      regale([[43, -63.2, 0], [46, -63.2, 0], [52.4, -63.2, 0], [55.4, -63.2, 0]])
      bau.quader(M.samt, 6, 0.02, 5, 49, 0, -56)
      bau.kronleuchter(49, 4.2, -54, 6, 16, 0.8)
      an(49, -63.45, 0, () => bau.behang(1.6, 3.6, 1.8, true))
      bau.standleuchter(56.6, -47.6, 10)
      an(41.2, -48, O, () => bau.ruestung())
    },
    kapelle() {
      saeulen([[44.4, -71], [53.6, -71], [44.4, -77], [53.6, -77]], 8, 0.42, M.saeulehell)
      bau.quader(M.quader, 3, 1.05, 1.1, 49, 0, -79.8, 2)
      bau.sperre(49, -79.8, 3, 1.1, 1.3)
      bau.quader(M.plane, 1.2, 0.02, 1.14, 49, 1.05, -79.8)
      for (const x of [-1.2, -0.9, 0.9, 1.2]) bau.kerze(49 + x, 1.05, -79.8)
      bau.stab(M.glanzgold, V(49, 1, -80), V(49, 2.8, -80), 0.1)
      bau.stab(M.glanzgold, V(48.5, 2.3, -80), V(49.5, 2.3, -80), 0.1)
      for (const z of [-68.6, -70.4, -72.2]) for (const x of [47, 51]) {
        bau.quader(M.holz, 2.4, 0.45, 0.5, x, 0, z, 1.5)
        bau.quader(M.holz, 2.4, 0.5, 0.08, x, 0.45, z + 0.24, 1.5)
        bau.sperre(x, z, 2.4, 0.55, 0.9)
      }
      an(49, -81.45, 0, () => bau.rundfenster(5.3, 1.7))
      for (const x of [46, 52]) bau.standleuchter(x, -79.6, 14)
    },
    schatz() {
      for (const [x, z, s] of [[21, -47.4, 1.3], [29, -47.6, 1.1], [20.4, -38.8, 1], [25, -38, 1.2]]) an(x, z, 0, () => bau.goldhaufen(s))
      for (const [x, z] of [[19.4, -43], [22.8, -49], [30.6, -38]]) bau.kiste(x, z)
      an(28.4, -37, N, () => bau.ruestung())
      bau.wandfackel(18.4, 2.2, -45, 13)
      bau.wandfackel(27, 2.2, -49.6, 13)
    },
    thron() {
      const h = 16
      saeulen([-40, -49, -58, -67].flatMap((z) => [[-10.5, z], [10.5, z]]), h, 0.95)
      saeulen([-74, -80].flatMap((z) => [[-14.6, z], [14.6, z]]), h, 0.7)
      an(0, -58, 0, () => bau.bodenringe(5.6))
      bau.quader(M.bronzen, 0.14, 0.012, 18, -4.4, 0, -44)
      bau.quader(M.bronzen, 0.14, 0.012, 18, 4.4, 0, -44)
      // Stufen und Podest
      for (let i = 0; i < 6; i++) bau.quader(M.schwarzspiegel, 20, 0.25, 9 + (5 - i) * 0.6, 0, i * 0.25, -75.5 + (5 - i) * 0.3, 4)
      for (let i = 0; i < 6; i++) bau.quader(M.bronzen, 20, 0.03, 0.05, 0, i * 0.25 + 0.23, -71 + (5 - i) * 0.6)
      an(0, -75.5, 0, () => bau.flaeche(20, 9, PODEST))
      an(0, -69.5, 0, () => bau.flaeche(20, 3, (_, z) => PODEST * (0.5 - z / 3)))
      for (const s of [-1, 1]) {
        bau.quader(M.saeule, 1.6, 1.1, 3.4, s * 9.2, 0, -69.4)
        bau.sperre(s * 9.2, -69.4, 1.6, 3.4, 1.4)
      }
      bau.auf(0, -77.4, PODEST, 0, () => bau.thron())
      an(0, -81.5, 0, () => bau.rundfenster(11.2, 3.7))
      // Schwarze Vorhänge hinter dem Thron, in der Mitte bleibt der Weg zum Fluchtgang frei.
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) bau.add(M.trauer, new THREE.CylinderGeometry(0.4, 0.55, 8.4, 8), s * (1.9 + i * 0.75), 4.2, -81.2)
      for (const s of [-1, 1]) {
        // Speere und Masken an der Rückwand
        for (let i = 0; i < 5; i++) bau.stab(M.saeule, V(s * (5 + i * 0.9), 5, -81.2), V(s * (5 + i * 0.9), 11.5 - Math.abs(i - 2) * 1.1, -81.2), 0.14)
        for (const z of [-44.5, -53.5, -62.5]) an(s * 15.45, z, -s * O, () => bau.behang(2.6, 6.5, 4.6, true))
        // Stühle der Ratsherren
        for (let i = 0; i < 6; i++) an(s * 8, -40.6 - i * 1.5, -s * O, () => bau.prunkstuhl())
        bau.sperre(s * 8, -44.4, 0.9, 8.6, 1.2)
        // Kerzen über Kerzen
        for (const [x, z, licht] of [[12.6, -44.5, 12], [12.6, -53.5, 16], [12.6, -62.5, 14], [8.4, -66.4, 16], [6, -80.4, 0], [9.6, -73, 14]]) {
          bau.auf(s * x, z, z < -71 && z > -80 ? PODEST : 0, 0, () => bau.standleuchter(0, 0, licht, 1.9, 8))
        }
        for (const z of [-44.5, -53.5, -62.5]) bau.kronleuchter(s * 12.8, 5.2, z, h, 10, 1)
        for (let i = 0; i < 16; i++) bau.kerze(s * (8.6 + r() * 1.2), 1.1, -70.9 + r() * 3, 0.15 + r() * 0.4)
        for (const z of [-49, -58, -67]) for (let i = 0; i < 12; i++) bau.kerze(s * (8.3 + r() * 0.7), 0, z - 1.3 + r() * 2.6, 0.12 + r() * 0.4)
        for (let i = 0; i < 14; i++) bau.kerze(s * (6 + r() * 2.6), PODEST, -72 - r() * 3, 0.15 + r() * 0.3)
      }
    },
    koenigsgang() {
      bau.wandfackel(3.6, 1.9, -86, 12)
      bau.kiste(-3.4, -87.3, 0.7, 0.1)
    },
    westhof() {
      an(-21, 6, 0, () => bau.marktbrunnen(2.6))
      for (const [x, z] of [[-29, 13], [-13, 13], [-29, -13], [-13, -13]]) an(x, z, 0, () => bau.rosenbeet(4, 3))
      for (const [x, z] of [[-26, 3], [-16, 3], [-26, -5], [-16, -5]]) an(x, z, 0, () => bau.strassenlaterne(14))
      an(-21, -12.6, 0, () => bau.bank())
      for (const x of [-32.6, -9.4]) an(x, 6, x < -20 ? O : -O, () => bau.bank())
    },
    osthof() {
      an(21, 0.6, 0, () => bau.statue(0.8, 1.6))
      for (const [x, z] of [[14, -5], [28, -5], [14, 7], [28, 7]]) an(x, z, 0, () => bau.feuerschale(1.1, 14))
      for (const x of [24, 28]) an(x, 16.4, N, () => bau.waffenstaender())
      for (const x of [16, 25]) an(x, -16.6, 0, () => bau.ruestung())
      an(31, -10, 0.4, () => bau.kiste(0, 0))
    },
  }

  for (const raum of RAEUME) {
    if (raum.id === 'garten') continue
    huelle(raum)
    hier(() => EINRICHTUNG[raum.id]?.())
    zu()
  }
  for (const t of TUEREN) huelle(t)
  zu()

  // ---------- Verschlossene Türen ----------
  const tueren = {}
  for (const t of TUEREN.filter((q) => q.schloss)) {
    const [x0, z0, x1, z1] = t.r
    // Alle Türen mit Schloss liegen entweder quer (entlang x) oder längs (entlang z) im Durchgang.
    const quer = !['turm', 'schatz'].includes(t.schloss)
    const b = quer ? x1 - x0 : z1 - z0
    const blatt = bau.tuerblatt(b, t.h, t.art)
    const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2]
    // Regal und Bilder schließen bündig mit der Wand des Raums ab, von dem aus man sie findet.
    const vor = { regal: [0, 1], gemaelde: [0, 0.95], koenigsbild: [0, -0.95], thronsaal: [0, 0.6], koenigsgang: [0, 0.7], turm: [0.7, 0], schatz: [0.7, 0] }[t.schloss] ?? [0, 0]
    blatt.gruppe.position.set(mx + vor[0], 0, mz + vor[1])
    blatt.gruppe.rotation.y = quer ? 0 : O
    szene.add(blatt.gruppe)
    tueren[t.schloss] = { ...blatt, f: 0, ziel: 0, sperre: kollision.kasten(mx + vor[0], mz + vor[1], b, 0.4, quer ? 0 : O, -1, t.h) }
  }

  // ---------- Außenmauern, Dächer und Türme ----------
  hier(() => {
    const { x0, x1, z0, z1, hoch } = PALAST
    const [b, t, mz] = [x1 - x0, z1 - z0, (z0 + z1) / 2]
    for (const [x, z, bb, tt, d, l] of [[x0, mz, 1, t, -O, t], [x1, mz, 1, t, O, t], [0, z0, b, 1, N, b]]) {
      bau.quader(M.fassade, bb, hoch + 1, tt, x, -1, z, 3)
      bau.sperre(x, z, bb, tt, hoch)
      bau.teil(x + Math.sin(d) * 0.5, z + Math.cos(d) * 0.5, d, () => fassadenfenster({ l, y0: 0 }))
    }
    // Schmale Stirnseiten neben der Gartenfront
    for (const s of [-1, 1]) bau.quader(M.fassade, 1.6, hoch, 1.6, s * 60.6, 0, 35.2, 3)
  })
  zu()
  const dach = (x, z, d, b, f, l, y = PALAST.hoch) => bau.auf(x, z, y, d, () => bau.palastdach(b, f, l))
  dach(0, 27, O, 18, 7, 124)
  dach(0, 0, 0, 15.6, 6, 37)
  dach(0, -25.6, 0, 34, 7, 16)
  for (const s of [-1, 1]) {
    dach(s * 48, 0, 0, 27.6, 9, 38)
    dach(s * 39.5, -55, 0, 45, 12, 75)
    for (const z of [32, 20]) bau.auf(s * 7.5, z === 32 ? 35.4 : 18.4, PALAST.hoch - 1, 0, () => bau.gotikturm(2.6, 9, 7, 0.6, M.fassade))
  }
  // Der Thronsaal ragt über die übrigen Dächer hinaus.
  hier(() => {
    for (const [x, z, b, t, d] of [[-17, -59, 1, 51, -O], [17, -59, 1, 51, O], [0, -33.5, 35, 1, 0], [0, -84, 35, 1, N]]) {
      bau.quader(M.fassade, b, 12, t, x, 9.5, z, 3)
      const l = Math.max(b, t)
      for (let i = 0; i < Math.floor(l / 6); i++) {
        const q = ((i + 0.5) / Math.floor(l / 6) - 0.5) * l
        bau.teil(x + Math.sin(d) * 0.5, z + Math.cos(d) * 0.5, d, () => bau.bogenfenster(q, 16.6, 0.03, 0, 1.6, 4, i % 2 === 0))
      }
    }
  })
  dach(0, -59, 0, 37, 17, 53, 21.5)
  for (const x of [-19, 19]) for (const z of [-34, -84]) bau.auf(x, z, 11, 0, () => bau.gotikturm(5, 26, 17, 0.5, M.fassade))
  for (const s of [-1, 1]) for (const z of [31, -90]) {
    bau.auf(s * 64, z, 0, 0, () => {
      bau.gotikturm(6.5, 27, 17, 0.4, M.fassade)
      bau.sperre(0, 0, 8.4, 8.4, 27)
    })
  }
  zu()

  // ---------- Gärten ----------
  huelle(RAEUME[0])
  for (const s of [-1, 1]) {
    // Torpfeiler und Mauerecken
    bau.auf(s * 4.2, 96.4, 0, 0, () => {
      bau.quader(M.quader, 1.6, 6.2, 1.8, 0, -0.3, 0, 2)
      bau.add(M.glanzgold, new THREE.SphereGeometry(0.5, 12, 10), 0, 6.4, 0)
      bau.sperre(0, 0, 1.6, 1.8, 6)
    })
    bau.auf(s * 60.5, 96.5, 0, 0, () => bau.quader(M.quader, 2, 6.4, 2, 0, -0.4, 0, 2))
    bau.auf(s * 6.4, 99.4, 0, 0, () => bau.feuerschale(1.2, 16))
    // Portal zur Eingangshalle
    bau.auf(s * 3.2, 37, 0, 0, () => bau.marmorsaeule(0, 0, 6.4, 0.45, M.saeulehell))
    bau.auf(s * 6.6, 37.6, 0, 0, () => bau.feuerschale(1.2, 16))
    bau.auf(s * 9.4, 36.7, 0, 0, () => bau.behang(1.8, 5.4, 1.6))
  }
  bau.auf(0, 37, 0, 0, () => {
    bau.quader(M.saeulehell, 8.4, 0.6, 2.4, 0, 6.4, 0, 2)
    bau.add(M.saeulehell, new THREE.CylinderGeometry(4.4, 4.4, 2.2, 3, 1).rotateX(O).rotateZ(N).scale(1, 0.42, 1), 0, 7.9, 0)
  })
  bau.auf(-61.02, 70, 0, -O, () => bau.ranken(5.1))
  bau.auf(-60.5, 70, 0, 0, () => bau.flaeche(1, 60, 5.15))
  zu()

  const kies = new THREE.MeshStandardMaterial({ map: wolkenTextur(0x9a9a9a, 0xffffff, 89), color: 0x82776a, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  kies.map.wrapS = kies.map.wrapT = THREE.RepeatWrapping
  const weg = (x0, z0, x1, z1) => {
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-O).translate((x0 + x1) / 2, 0.015, (z0 + z1) / 2)
    for (let i = 0; i < 4; i++) geo.attributes.uv.setXY(i, geo.attributes.position.getX(i) / 9, geo.attributes.position.getZ(i) / 9)
    const m = new THREE.Mesh(geo, kies)
    m.receiveShadow = true
    szene.add(m)
  }
  weg(-3.4, 36, 3.4, 142)
  weg(-59, 63.4, -3.4, 68.6)
  weg(3.4, 63.4, 59, 68.6)
  for (const s of [-1, 1]) {
    weg(s * 10.6 - 1.4, 37, s * 10.6 + 1.4, 63.4)
    weg(s * 10.6 - 1.4, 68.6, s * 10.6 + 1.4, 95)
    weg(s * 57 - 1.6, 37, s * 57 + 1.6, 95)
  }
  bau.auf(0, 66, 0, 0, () => bau.marktbrunnen(4))
  bau.heckenrahmen(-54, 42, -14, 59, 'no')
  bau.heckenrahmen(14, 42, 54, 59, 'ws')
  bau.heckenrahmen(-54, 73, -14, 91, 'no')
  bau.heckenrahmen(14, 73, 54, 91, 'nw')
  bau.auf(-32, 50.6, 0, 0, () => bau.pavillon(3))
  for (const [x, z, b, t] of [[-46, 50, 7, 3], [-20, 47, 5, 2.6], [22, 55, 5, 2.4], [32, 54.6, 8, 2.4], [46, 46, 7, 3], [-46, 84, 7, 3], [-46, 78, 7, 3], [-22, 86, 7, 2.6]]) bau.auf(x, z, 0, 0, () => bau.rosenbeet(b, t))
  bau.auf(-32, 86, 0, 0, () => bau.statue(0.7, 1.4))
  bau.auf(24, 47, 0, 0, () => bau.statue(0.6, 1.4))
  // Irrgarten im Südosten
  for (const [x, z, l, d] of [[24, 78, 12, 0], [34, 82, 9, O], [30, 87, 7, 0], [44, 77, 8, 0], [46, 85, 8, O], [21, 86.6, 6, O]]) bau.auf(x, z, 0, d, () => bau.hecke(l))
  zu()
  for (const [x, z] of [[-58.4, 72.4], [-58.4, 47], [58.4, 60], [-12.6, 52], [12.6, 52], [-12.6, 82], [12.6, 82], [-28, 61], [30, 70.6], [-44, 70.6], [-23, 39], [25, 39], [-44, 39], [44, 39]]) {
    bau.auf(x, z, 0, 0, () => bau.gebuesch(1.1))
    land.verstecke.push({ x, z, r: 1.5 })
  }
  for (const s of [-1, 1]) for (const z of [44, 55, 77, 88]) bau.auf(s * 6.4, z, 0, 0, () => bau.strassenlaterne(15))
  for (const x of [-46, -26, 26, 46]) bau.auf(x, 62.4, 0, 0, () => bau.strassenlaterne(14))
  for (const x of [-46, -26, 26, 46]) bau.auf(x, 37.4, 0, 0, () => bau.strassenlaterne(12))
  for (const [x, z, d] of [[-7, 71, 0.5], [7, 71, -0.5], [-7, 61, N - 0.5], [7, 61, N + 0.5], [38, 62, N], [-36, 69.6, 0]]) bau.auf(x, z, 0, d, () => bau.bank())
  // Kutschen der Gäste
  for (const [x, z, d] of [[13, 112, 0.3], [20, 105, -0.2], [-14, 108, 2.8]]) bau.auf(x, z, 0, d, () => bau.planwagen())
  zu()

  // ---------- Leitern und Schächte ----------
  const leitern = LEITERN.map((l) => ({ ...l, unten: { x: l.unten[0], z: l.unten[1] }, oben: { x: l.oben[0], z: l.oben[1] } }))
  for (const l of LEITERN.filter((q) => q.y0 < 0)) {
    const d = Math.atan2(l.unten[0] - l.oben[0], l.unten[1] - l.oben[1])
    bau.auf(l.unten[0], l.unten[1], 0, d, () => {
      bau.leiter(0, -TIEF)
      bau.quader(M.stadtdunkel, 1.1, 0.03, 1.1, 0, 0.012, -0.4)
      for (const s of [-1, 1]) {
        bau.quader(M.quader, 1.5, 0.1, 0.2, 0, 0, -0.4 + s * 0.65)
        bau.quader(M.quader, 0.2, 0.1, 1.5, s * 0.65, 0, -0.4)
      }
      bau.quader(M.sims, 1.6, 0.12, 1.6, 0, DECKE - 0.1, -0.2)
      bau.add(M.ladenlicht, new THREE.PlaneGeometry(0.9, 0.9).rotateX(O), 0, DECKE - 0.12, -0.2)
    })
  }

  // ---------- Unter dem Palast ----------
  const stein = new THREE.MeshStandardMaterial({ map: steinTextur(74, 8, 4, 4), color: 0x7a746a, roughness: 0.75, side: THREE.DoubleSide })
  stein.bumpMap = stein.map
  stein.bumpScale = 3
  const wasser = new THREE.MeshStandardMaterial({ color: 0x14262c, roughness: 0.06, metalness: 0.5 })
  const inAnderem = (raum, x, z) => UNTEN.some((k) => k !== raum && x > k.r[0] && x < k.r[2] && z > k.r[1] && z < k.r[3])
  bau.auf(0, 0, TIEF, 0, () => {
    for (const s of waende(UNTEN)) {
      bau.quader(stein, s.b, 3.4, s.t, s.x, 0, s.z, 3)
      bau.sperre(s.x, s.z, s.b, s.t, 3.4)
    }
    for (const raum of UNTEN) {
      const [x0, z0, x1, z1] = raum.r
      const [b, t, mx, mz] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2]
      bau.quader(M.platten, b, 0.2, t, mx, -0.2, mz, 3)
      bau.quader(stein, b, 0.2, t, mx, 3.4, mz, 3)
      for (const [x, z] of raum.saeulen ?? []) {
        bau.add(M.sims, new THREE.CylinderGeometry(0.4, 0.46, 3.4, 10), x, 1.7, z)
        for (const [y, h] of [[0, 0.25], [3.05, 0.35]]) bau.quader(M.sims, 1.1, h, 1.1, x, y, z, 1.5)
        bau.sperreRund(x, z, 0.55, 3.4)
        bau.wandfackel(x, 2, z + 0.52, 12)
      }
      if (!raum.gang) continue
      const langZ = t > b
      let seite = 1
      for (let q = 3; q < Math.max(b, t) - 1; q += 6) {
        const [x, z] = langZ ? [mx, z0 + q] : [x0 + q, mz]
        if (inAnderem(raum, x, z)) continue
        bau.add(M.sims, new THREE.TorusGeometry(1.85, 0.16, 5, 12, N).rotateY(langZ ? 0 : O), x, 1.45, z)
        for (const p of [-1, 1]) bau.quader(M.sims, 0.34, 1.45, 0.34, langZ ? x + p * 1.85 : x, 0, langZ ? z : z + p * 1.85, 1.5)
        if (q % 12 !== 3) continue
        bau.wandfackel(langZ ? x + seite * 1.62 : x, 1.9, langZ ? z : z + seite * 1.62, 11)
        seite = -seite
      }
    }
    // Weinkeller
    for (const x of [-33, -30.4, -27.8, -25.2, -22.6]) an(x, 21.4, 0, () => bau.weinfass())
    for (const z of [30.6, 28.2]) an(-15.4, z, -O, () => bau.weinfass())
    regale([[-26, 33.4, N], [-22, 33.4, N]])
    // Gruft
    for (const [x, z] of [[-11, -104], [-11, -110], [11, -103], [11, -111], [-3.6, -110.6], [3.6, -110.6]]) an(x, z, 0, () => bau.sarkophag())
    for (const x of [-3, 3]) bau.standleuchter(x, -113, 10, 1.5, 5)
    // Bootsgrotte: Wasser im Osten, Anleger mit Booten
    const see = new THREE.Mesh(new THREE.PlaneGeometry(8, 24).rotateX(-O).translate(48, TIEF + 0.05, -58), wasser)
    szene.add(see)
    bau.sperre(48.4, -58, 7.2, 24, 0.9)
    bau.quader(M.bretter, 4, 0.14, 7, 42.6, 0, -58, 1.5)
    for (const z of [-61, -55]) for (const x of [40.8, 44.4]) bau.quader(M.balken, 0.18, 1, 0.18, x, 0, z)
    for (const z of [-61.2, -54.8]) bau.standleuchter(43.6, z, 16, 1.6, 5)
    for (const z of [-60, -53]) an(47, z, O + 0.1, () => bau.boot())
    bau.quader(M.stadtdunkel, 0.1, 2.6, 7, 51.7, 0, -58)
    for (const [x, z] of [[38, -69.6], [38, -46.4], [45, -46.4], [45, -69.6]]) bau.wandfackel(x, 1.9, z, 14)
    for (const [x, z] of [[24, -48], [24, -67.6], [33, -47.4]]) {
      bau.kiste(x, z)
      bau.fass(x + 1, z + 0.1)
    }
    bau.tisch(33, -57, 2)
  })
  zu()

  // ---------- Bewuchs ----------
  const draussen = (x, z) => Math.abs(x) > 74 || z > 101 || z < -102
  land.nadelbaeume(300, (x, z) => draussen(x, z) && Math.abs(x) > 12 && Math.hypot(x, z) < 141)
  land.gras(26000, 0x24331f, 0x5f7748, (x, z) => Math.abs(x) < 61.5 && z < 96 && z > -92.5 && !(z > 37 && Math.abs(x) > 15.5 && Math.abs(x) < 53 && Math.abs(z - 66) > 8.5))
  land.steine(70, 0x565c62, (x, z) => !draussen(x, z))

  // ---------- Lichtscheine, Nebel, Stadtlichter ----------
  const schein = scheinTextur()
  const punktwolke = (orte, farbe, groesse, deckkraft) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(orte.flat(), 3))
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: schein, color: farbe, size: groesse, transparent: true, opacity: deckkraft, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
    p.frustumCulled = false
    szene.add(p)
  }
  punktwolke(bau.laternen, 0xff9a40, 2, 0.5)
  // Valenfurt tief unter dem Rand der Hochebene
  punktwolke(Array.from({ length: 700 }, () => [(r() - 0.5) * 300, -52 - r() * 8, 175 + r() * 130]), 0xffa24a, 3.4, 0.6)
  const thronlicht = new THREE.PointLight(0x7fd8dc, 90, 34, 1.5)
  thronlicht.position.set(0, 11, -76)
  szene.add(thronlicht)
  const dunst = nebel(szene, { anzahl: 12, farbe: 0x9ab8b4, deckkraft: 0.07, groesse: 7, bereich: [[-9, 0.4, -80], [9, 2.4, -66]], startwert: 6 })
  const tal = nebel(szene, { anzahl: 22, farbe: 0x5d7088, deckkraft: 0.2, groesse: 60, bereich: [[-170, -34, 150], [170, -14, 230]], startwert: 9 })
  const feuer = new Feuer(szene, bau.feuer, 8)
  feuer.etagen = true
  for (const l of feuer.lichter) l.color.set(0xff9440)

  // Zwei Lichter für den Raum, in dem man gerade steht: der gesammelte Schein aller Kerzen
  const kerzen = [0, 1].map(() => {
    const l = new THREE.PointLight(0xffa85c, 0, 40, 1.25)
    szene.add(l)
    return l
  })
  const innen = RAEUME.filter((q) => !q.offen)
  let raumJetzt = null
  const kerzenschein = (pos, drin) => {
    const raum = drin ? (innen.find(({ r: [x0, z0, x1, z1] }) => pos.x > x0 && pos.x < x1 && pos.z > z0 && pos.z < z1) ?? raumJetzt) : null
    // Beim Wechsel erst abblenden, dann im neuen Raum aufblenden
    if (raum !== raumJetzt && kerzen[0].intensity < 0.5) {
      raumJetzt = raum
      if (raum) {
        const [x0, z0, x1, z1] = raum.r
        const [b, t] = [x1 - x0, z1 - z0]
        const saal = raum.id === 'thron'
        kerzen.forEach((l, i) => {
          const s = i ? 1 : -1
          if (saal) l.position.set(s * 12.6, 5, -57)
          else l.position.set((x0 + x1) / 2 + (b > t ? (s * b) / 4 : 0), raum.h * 0.62, (z0 + z1) / 2 + (b > t ? 0 : (s * t) / 4))
          l.userData.ziel = saal ? 95 : 7 + Math.sqrt(b * t) * 1.5
        })
      }
    }
    for (const l of kerzen) l.intensity = lerp(l.intensity, raum === raumJetzt && raum ? l.userData.ziel : 0, 0.12)
  }

  const FARBEN = { draussen: new THREE.Color(0x1a2836), drinnen: new THREE.Color(0x1a1512), thron: new THREE.Color(0x10201f), unten: new THREE.Color(0x12110f) }
  const DICHTE = { draussen: 0.0062, drinnen: 0.009, thron: 0.011, unten: 0.024 }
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
    rauschen: (x, z) => (Math.hypot(x, z - 66) < 16 ? 0.3 : 0),
    schalte(name, sofort) {
      const t = tueren[name]
      if (!t) return
      t.sperre.aus = true
      t.ziel = 1
      if (sofort) t.f = 1
    },
    update(t, pos, bildhoehe) {
      const unten = pos.y < -1.5
      const drin = !unten && bau.deckeBei(pos.x, pos.z, pos.y) < Infinity
      const wo = unten ? 'unten' : !drin ? 'draussen' : pos.z < -34 && Math.abs(pos.x) < 16 ? 'thron' : 'drinnen'
      land.update(t, pos, 0)
      kerzenschein(pos, drin)
      land.licht.intensity = unten ? 0 : drin ? sonne * 0.35 : sonne
      szene.fog.color.lerp(FARBEN[wo], 0.08)
      szene.fog.density = lerp(szene.fog.density, DICHTE[wo], 0.08)
      feuer.update(t, pos, bildhoehe)
      dunst(t)
      tal(t)
      for (const q of Object.values(tueren)) {
        q.f += (q.ziel - q.f) * 0.05
        q.setze(q.f)
      }
    },
    ende() {
      land.umgebung.dispose()
    },
  }
}
