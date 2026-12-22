import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Feuer } from '../spiel/feuer.js'
import { Landschaft } from '../spiel/landschaft.js'
import { Moorbauten } from '../spiel/moorbauten.js'
import { kahlerBaum } from '../spiel/natur.js'
import { see } from '../spiel/wasser.js'
import { scheinTextur, steinTextur, zufall } from '../three/helfer.js'
import { berge } from './flussdorf.js'
import { BACH, FELS, ORTE, PENDEL, PUNKTE, RAEUME, SOHLE, SPIEGEL, STACHELN, TORE, WEGE } from './kapitel6.js'

const { lerp, smoothstep, clamp, damp } = THREE.MathUtils
const O = Math.PI / 2
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const MOND = [30, 60, 80]
const PENDEL_LANG = 4.6
const PENDEL_WEIT = 0.85

const WASSER = RAEUME.filter((r) => r.art === 'wasser')
const drinnen = ([x0, z0, x1, z1], x, z) => x > x0 && x < x1 && z > z0 && z < z1

function abstandZurLinie(x, z, punkte) {
  let best = Infinity
  for (let i = 1; i < punkte.length; i++) {
    const [ax, az] = punkte[i - 1]
    const [dx, dz] = [punkte[i][0] - ax, punkte[i][1] - az]
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1)
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t))
  }
  return best
}

/** Gelände: unter dem Fels eben (Kanäle tiefer), davor die Schlucht mit Bach, ringsum Berg. */
function grund(x, z) {
  if (z < FELS.z1) {
    if (x > FELS.x0 && x < FELS.x1 && z > FELS.z0) return WASSER.some((w) => drinnen(w.r, x, z)) ? SOHLE : 0
    return FELS.oben
  }
  let h = 0.5 + 0.3 * Math.sin(x * 0.09 + 1) * Math.cos(z * 0.07) + 0.15 * Math.sin(x * 0.23 - z * 0.17)
  h += smoothstep(Math.hypot(x, z), 112, 150) * 26 + smoothstep(Math.abs(x), 70, 110) * 6
  return lerp(SOHLE + 0.1, h, smoothstep(abstandZurLinie(x, z, BACH), 2.4, 4))
}

// ---------- Raster des Grundrisses, 1 m je Feld ----------
const FELSFELD = 0
const BODEN = 1
const NASS = 2
const AUSSEN = 3
const B = FELS.x1 - FELS.x0
const T = FELS.z1 - FELS.z0
const felder = new Uint8Array(B * T)
for (const art of ['trocken', 'wasser']) {
  for (const raum of RAEUME) {
    if ((raum.art === 'wasser') !== (art === 'wasser')) continue
    const [x0, z0, x1, z1] = raum.r
    for (let j = z0 - FELS.z0; j < z1 - FELS.z0; j++) for (let i = x0 - FELS.x0; i < x1 - FELS.x0; i++) felder[j * B + i] = art === 'wasser' ? NASS : BODEN
  }
}
const feld = (i, j) => (j >= T ? AUSSEN : i < 0 || i >= B || j < 0 ? FELSFELD : felder[j * B + i])
const feldBei = (x, z) => feld(Math.floor(x - FELS.x0), Math.floor(z - FELS.z0))

/**
 * Läufe gleicher Kanten: zwischen einem Feld der Art von und einem Nachbarn der Art nach (Funktion).
 * Gibt [{ achse, fest, a, b, richtung, nach }] zurück; richtung zeigt vom Feld zum Nachbarn.
 */
function kantenLaeufe(istVon, istNach) {
  const laeufe = []
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const langX = dz !== 0
    const [aussen, innen] = langX ? [T, B] : [B, T]
    for (let u = 0; u < aussen; u++) {
      let lauf = null
      for (let v = 0; v <= innen; v++) {
        const [i, j] = langX ? [v, u] : [u, v]
        const n = v < innen && istVon(feld(i, j)) ? feld(i + dx, j + dz) : -1
        const passt = n >= 0 && istNach(n)
        if (lauf && (!passt || n !== lauf.nach)) {
          laeufe.push(lauf)
          lauf = null
        }
        if (passt && !lauf) {
          const fest = langX ? FELS.z0 + j + (dz > 0 ? 1 : 0) : FELS.x0 + i + (dx > 0 ? 1 : 0)
          lauf = { achse: langX ? 'x' : 'z', fest, a: (langX ? FELS.x0 : FELS.z0) + v, b: 0, richtung: langX ? dz : dx, nach: n }
        }
        if (lauf) lauf.b = (langX ? FELS.x0 : FELS.z0) + v + 1
      }
    }
  }
  return laeufe
}

/** Ebene Rechtecke als eine Geometrie mit Weltkoordinaten als Textur. */
function rechtecke(liste, y, kachel, unten = false) {
  const pos = []
  const uv = []
  for (const [x0, z0, x1, z1] of liste) {
    const ecken = unten ? [[x0, z0], [x1, z1], [x1, z0], [x0, z0], [x0, z1], [x1, z1]] : [[x0, z0], [x1, z0], [x1, z1], [x0, z0], [x1, z1], [x0, z1]]
    for (const [x, z] of ecken) {
      pos.push(x, y, z)
      uv.push(x / kachel, z / kachel)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  return geo
}

/** Baut die Karte von Kapitel 6: die Schwarze Schlucht und Malrecs Kerker im Fels. */
export function kerker(renderer) {
  const land = new Landschaft(renderer, {
    orte: ORTE,
    wege: WEGE,
    punkte: PUNKTE,
    radius: 150,
    startwert: 6006,
    sicht: 0.8,
    gelaende: { grund, rand: 0, aufloesung: 360, farben: { gras: 0x2f3527, moos: 0x262c22, erde: 0x3d362d, fels: 0x4a4a4d } },
    himmel: [0x04060b, 0x1d2a3c, 61],
    nebel: [0x0f1720, 0.012],
    hemisphaere: [0x6a7f9c, 0x1a1a1e, 1.25],
    sonne: { farbe: 0x9fb4d8, staerke: 1.25, richtung: MOND },
  })
  const { szene, hoehe, kollision, boden } = land
  berge(szene, [[350, 110, 0x141a22, 0x34404e, 0.4], [270, 80, 0x11161d, 0x2b3542, 2.1]])
  const wasser = see(szene, { y: SPIEGEL, tief: 0x070c0e, hell: 0x3a4c55 })
  const nebelAussen = new THREE.Color(0x0f1720)
  const nebelInnen = new THREE.Color(0x1b2836)

  const bau = new Moorbauten(kollision, boden)
  const { M, r } = bau
  const mat = (color, tex, rauh = 0.92) => new THREE.MeshStandardMaterial({ color, map: tex, bumpMap: tex, bumpScale: 3, roughness: rauh, side: THREE.DoubleSide })
  const wiederholt = (tex) => {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    return tex
  }
  M.kerker = mat(0x6e6a63, steinTextur(31, 6, 3, 4))
  M.gewoelbe = mat(0x4a4744, wiederholt(steinTextur(32, 8, 4, 4)))
  M.flur = mat(0x5b5751, wiederholt(steinTextur(33, 5, 5, 6)), 0.75)
  M.felswand = new THREE.MeshStandardMaterial({ color: 0x4b4a4c, roughness: 1, flatShading: true, side: THREE.DoubleSide })
  M.knochen = new THREE.MeshStandardMaterial({ color: 0xc9bfa8, roughness: 0.8 })
  M.stachel = new THREE.MeshStandardMaterial({ color: 0x55595e, roughness: 0.45, metalness: 0.8 })
  M.falle = mat(0x46423c, steinTextur(34, 2, 3, 6))
  const welt = (fn) => bau.auf(0, 0, 0, 0, fn)

  // ---------- Wände, Boden, Decke ----------
  const wandMasse = (k, dicke) => {
    const lang = k.b - k.a
    const mitte = (k.a + k.b) / 2
    const quer = k.fest - (k.richtung * dicke) / 2
    return k.achse === 'x' ? { x: mitte, z: quer, b: lang, t: dicke } : { x: quer, z: mitte, b: dicke, t: lang }
  }
  welt(() => {
    // Felsfelder neben Luft: Mauer zur Luft hin, die Wand der Schlucht ist roher Fels.
    for (const k of kantenLaeufe((f) => f === FELSFELD, (n) => n !== FELSFELD)) {
      const { x, z, b, t } = wandMasse(k, 0.5)
      const unten = k.nach === NASS ? SOHLE - 0.3 : -0.4
      bau.quader(k.nach === AUSSEN ? M.felswand : M.kerker, b, FELS.decke + 0.05 - unten, t, x, unten, z, 3)
      kollision.kasten(x, z, b, t, 0, -3, FELS.decke + 2)
    }
    // Kanten der Kanäle: gemauert bis zum Grund
    for (const k of kantenLaeufe((f) => f === BODEN, (n) => n === NASS)) {
      const { x, z, b, t } = wandMasse(k, 0.3)
      bau.quader(M.kerker, b, -SOHLE + 0.02, t, x, SOHLE, z, 2)
    }
  })
  const bodenFelder = []
  for (let j = 0; j < T; j++) {
    let a = -1
    for (let i = 0; i <= B; i++) {
      const ja = i < B && felder[j * B + i] === BODEN
      if (ja && a < 0) a = i
      if (!ja && a >= 0) {
        bodenFelder.push([FELS.x0 + a, FELS.z0 + j, FELS.x0 + i, FELS.z0 + j + 1])
        a = -1
      }
    }
  }
  const flaeche = (geo, material) => {
    const m = new THREE.Mesh(geo, material)
    m.receiveShadow = true
    szene.add(m)
    return m
  }
  flaeche(rechtecke(bodenFelder, 0.015, 2.6), M.flur)
  flaeche(rechtecke([[FELS.x0, FELS.z0, FELS.x1, FELS.z1]], FELS.decke, 3.2, true), M.gewoelbe)
  flaeche(rechtecke([[FELS.x0, FELS.z0, FELS.x1, FELS.z1]], FELS.oben, 40), M.felswand)
  // Felswand der Schlucht über den Gängen, grob behauen
  const wand = new THREE.PlaneGeometry(FELS.x1 - FELS.x0, FELS.oben - FELS.decke, 80, 10)
  const zz = zufall(61)
  const wp = wand.attributes.position
  for (let i = 0; i < wp.count; i++) {
    const [x, y] = [wp.getX(i), wp.getY(i)]
    const unten = y < -(FELS.oben - FELS.decke) / 2 + 0.1
    const rauh = 1.1 + Math.sin(x * 0.21 + y * 0.13) * 0.8 + Math.sin(x * 0.07 - y * 0.31) * 0.7 + zz() * 0.5
    wp.setZ(i, unten ? 0 : rauh * smoothstep(y, -(FELS.oben - FELS.decke) / 2, -(FELS.oben - FELS.decke) / 2 + 3))
  }
  wand.translate((FELS.x0 + FELS.x1) / 2, (FELS.oben + FELS.decke) / 2, FELS.z1)
  wand.computeVertexNormals()
  flaeche(wand, M.felswand).castShadow = true
  for (const s of [-1, 1]) kollision.kasten(s * 130, FELS.z1 - 0.3, 60, 1, 0, -5, 50)

  // ---------- Gewölbebögen, Säulen, Fackeln ----------
  const felsAn = (x, z) => feldBei(x, z) === FELSFELD
  welt(() => {
    for (const raum of RAEUME) {
      const [x0, z0, x1, z1] = raum.r
      const entlangZ = z1 - z0 >= x1 - x0
      if (raum.art === 'gang') {
        const breite = entlangZ ? x1 - x0 : z1 - z0
        const R = breite / 2 - 0.05
        const kaempfer = FELS.decke - R - 0.2
        let letzter = -Infinity
        const [von, bis] = entlangZ ? [z0, z1] : [x0, x1]
        for (let s = von + 1; s < bis - 0.5; s += 1) {
          const seiten = entlangZ ? [[x0 - 0.5, s], [x1 + 0.5, s]] : [[s, z0 - 0.5], [s, z1 + 0.5]]
          if (s - letzter < 5 || !seiten.every(([x, z]) => felsAn(x, z))) continue
          letzter = s
          const [cx, cz] = entlangZ ? [(x0 + x1) / 2, s] : [s, (z0 + z1) / 2]
          bau.add(M.quader, new THREE.TorusGeometry(R, 0.2, 5, 14, Math.PI).rotateY(entlangZ ? 0 : O), cx, kaempfer, cz)
          for (const q of [-1, 1]) {
            const [px, pz] = entlangZ ? [cx + q * (R - 0.15), cz] : [cx, cz + q * (R - 0.15)]
            bau.quader(M.quader, 0.45, kaempfer, 0.45, px, 0, pz, 2)
            bau.quader(M.quader, 0.6, 0.25, 0.6, px, kaempfer - 0.25, pz, 2)
          }
        }
        // Fackeln abwechselnd an beiden Wänden
        let seite = 1
        for (let s = von + 3; s < bis - 2; s += 7) {
          for (const q of [seite, -seite]) {
            const [fx, fz] = entlangZ ? [q > 0 ? x1 - 0.25 : x0 + 0.25, s] : [s, q > 0 ? z1 - 0.25 : z0 + 0.25]
            const [hx, hz] = entlangZ ? [fx + q * 0.6, fz] : [fx, fz + q * 0.6]
            if (!felsAn(hx, hz)) continue
            bau.wandfackel(fx, 2.3, fz, 10)
            seite = -seite
            break
          }
        }
      }
      if (raum.art === 'raum') {
        for (const [x, z] of raum.saeulen ?? []) {
          const unten = feldBei(x, z) === NASS ? SOHLE : 0
          bau.add(M.quader, new THREE.CylinderGeometry(0.42, 0.48, FELS.decke - unten, 10), x, (FELS.decke + unten) / 2, z)
          bau.quader(M.quader, 1.1, 0.35, 1.1, x, unten, z, 2)
          bau.quader(M.quader, 1.1, 0.4, 1.1, x, FELS.decke - 0.4, z, 2)
          kollision.kreis(x, z, 0.6, -3, FELS.decke)
        }
        // Fackeln an den Wänden, wo Fels dahinter ist
        const seitenListe = [
          [x0 + 0.25, z0, x0 + 0.25, z1, -1, 0],
          [x1 - 0.25, z0, x1 - 0.25, z1, 1, 0],
          [x0, z0 + 0.25, x1, z0 + 0.25, 0, -1],
          [x0, z1 - 0.25, x1, z1 - 0.25, 0, 1],
        ]
        for (const [ax, az, bx, bz, nx, nz] of seitenListe) {
          const laenge = Math.hypot(bx - ax, bz - az)
          const n = Math.max(1, Math.floor(laenge / 9))
          for (let i = 0; i < n; i++) {
            const f = (i + 0.5) / n
            const [x, z] = [lerp(ax, bx, f), lerp(az, bz, f)]
            if (!felsAn(x + nx * 0.6, z + nz * 0.6) || feldBei(x, z) === NASS) continue
            bau.wandfackel(x, 2.4, z, 11)
          }
        }
      }
      if (raum.art === 'stollen') {
        // Enger, von Gefangenen gegrabener Gang mit Stützbalken und niedriger Decke
        for (let x = x0 + 2; x < x1 - 1; x += 3.5) {
          for (const q of [z0 + 0.25, z1 - 0.25]) bau.stab(M.alt, V(x, 0, q), V(x, 2.6, q), 0.18)
          bau.stab(M.alt, V(x, 2.6, z0 + 0.1), V(x, 2.6, z1 - 0.1), 0.2)
        }
        for (let x = x0 + 1; x < x1; x += 1.3) bau.add(M.felswand, new THREE.DodecahedronGeometry(0.35 + r() * 0.3, 0), x, 0.15, r() < 0.5 ? z0 + 0.35 : z1 - 0.35, r() * 6)
        bau.quader(M.felswand, x1 - x0, FELS.decke - 2.7, z1 - z0, (x0 + x1) / 2, 2.7, (z0 + z1) / 2)
        for (const x of [x0 + 8, x0 + 26, x1 - 6]) bau.wandfackel(x, 1.9, z1 - 0.25, 7)
      }
    }
  })

  // ---------- Zellen mit Gittern und Türen ----------
  const tueren = {}
  const bewegt = []
  const eisenGeo = (teile) => mergeGeometries(teile.map(([b, h, t, x, y, z]) => new THREE.BoxGeometry(b, h, t).translate(x, y, z)))
  const tuerMesh = (geo, material, x, y, z) => {
    const m = new THREE.Mesh(geo, material)
    m.position.set(x, y, z)
    m.castShadow = true
    szene.add(m)
    return m
  }
  welt(() => {
    for (const zelle of RAEUME.filter((q) => q.art === 'zelle')) {
      const [x0, z0, x1, z1] = zelle.r
      const gx = zelle.gitter === 'o' ? x1 : x0
      const hinten = zelle.gitter === 'o' ? x0 : x1
      const vor = zelle.gitter === 'o' ? 1 : -1 // von der Rückwand zum Gitter
      const zm = (z0 + z1) / 2
      // Gitterstäbe links und rechts der Tür
      for (const [a, b] of [[z0, zm - 0.65], [zm + 0.65, z1]]) {
        for (let z = a + 0.1; z < b; z += 0.2) bau.stab(M.eisen, V(gx, -0.05, z), V(gx, 3.25, z), 0.045)
        for (const y of [0.15, 1.6, 3.1]) bau.quader(M.eisen, 0.07, 0.07, b - a, gx, y, (a + b) / 2)
        kollision.kasten(gx, (a + b) / 2, 0.22, b - a, 0, -1, 4)
      }
      bau.quader(M.kerker, 0.5, FELS.decke - 3.25, z1 - z0, gx, 3.25, zm, 3)
      // Tür an Angeln bei zm - 0.6, schwingt in den Gang
      const teile = []
      for (let z = 0.1; z < 1.2; z += 0.2) teile.push([0.045, 3, 0.045, 0, 1.5, z])
      for (const y of [0.15, 1.6, 2.95]) teile.push([0.07, 0.07, 1.2, 0, y, 0.6])
      teile.push([0.14, 0.22, 0.14, 0, 1.25, 1.1])
      const m = tuerMesh(eisenGeo(teile), M.eisen, gx, 0, zm - 0.6)
      const sperre = kollision.kasten(gx, zm, 0.22, 1.3, 0, -1, 4)
      const tuer = { mesh: m, sperre, auf: vor * 1.6, f: 0, ziel: 0 }
      tueren[`zelle_${zelle.id}`] = tuer
      bewegt.push(tuer)
      // Stroh, Eimer, Ketten an der Rückwand. In der Zelle mit dem Durchbruch liegt Schutt.
      bau.quader(M.stroh, 1.5, 0.07, 2.4, hinten + vor * 1, 0, zm + (r() - 0.5) * 0.6)
      bau.add(M.balken, new THREE.CylinderGeometry(0.17, 0.14, 0.32, 10, 1, true), hinten + vor * 0.45, 0.16, z1 - 0.5)
      if (zelle.id === 'aw4') {
        for (let k = 0; k < 7; k++) bau.add(M.kerker, new THREE.DodecahedronGeometry(0.2 + r() * 0.25, 0), hinten + vor * (0.4 + r() * 0.8), 0.1, zm + (r() - 0.5) * 3, r() * 6)
        continue
      }
      for (const q of [-0.7, 0.7]) {
        for (let k = 0; k < 6; k++) bau.add(M.eisen, new THREE.TorusGeometry(0.05, 0.012, 4, 8).rotateY(k % 2 ? O : 0), hinten + vor * 0.08, 1.9 - k * 0.09, zm + q)
        bau.add(M.eisen, new THREE.TorusGeometry(0.08, 0.02, 4, 10).rotateX(O), hinten + vor * 0.12, 1.4, zm + q)
      }
      if (r() < 0.35) {
        // Knochen eines Vergessenen
        const lx = hinten + vor * 1.1
        bau.add(M.knochen, new THREE.SphereGeometry(0.11, 8, 6), lx + vor * 0.3, 0.1, z0 + 0.7)
        for (let k = 0; k < 4; k++) bau.add(M.knochen, new THREE.CylinderGeometry(0.025, 0.025, 0.4).rotateZ(O).rotateY(r() * 3), lx + vor * (r() - 0.2), 0.04, z0 + 0.6 + r() * 1.4)
      }
    }
  })

  // ---------- Tore ----------
  for (const tor of TORE) {
    const { x, z, breite, art } = tor
    const unten = feldBei(x, z) === NASS || feldBei(x, z - 1) === NASS ? SOHLE : 0
    if (art === 'fallgitter') {
      const teile = []
      for (let s = -breite / 2 + 0.15; s < breite / 2; s += 0.3) teile.push([0.07, 4.3 - unten, 0.07, s, (4.3 + unten) / 2, 0])
      for (let y = unten + 0.3; y < 4.3; y += 0.65) teile.push([breite, 0.08, 0.09, 0, y, 0])
      for (let s = -breite / 2 + 0.15; s < breite / 2; s += 0.3) teile.push([0.05, 0.25, 0.05, s, unten - 0.1, 0])
      const m = tuerMesh(eisenGeo(teile), M.eisen, x, 0, z)
      welt(() => bau.quader(M.kerker, breite + 0.4, FELS.decke - 4.2, 0.7, x, 4.2, z, 3))
      const sperre = kollision.kasten(x, z, breite, 0.35, 0, -3, 4.6)
      const t = { mesh: m, sperre, heben: 3.7, f: 0, ziel: 0 }
      if (!tor.zu) tueren[tor.id] = t
      bewegt.push(t)
    } else if (art === 'bretter') {
      const g = new THREE.Group()
      const bretter = []
      for (let y = 0.2; y < 3.6; y += 0.42) bretter.push([breite - 0.1 + r() * 0.2, 0.32, 0.08, (r() - 0.5) * 0.15, y, 0])
      const holz = new THREE.Mesh(eisenGeo(bretter), M.morsch)
      const quer = new THREE.Mesh(eisenGeo([[0.2, 3.6, 0.1, -1, 1.8, 0.08], [0.2, 3.6, 0.1, 1, 1.8, 0.08]]), M.balken)
      g.add(holz, quer)
      g.position.set(x, 0, z)
      szene.add(g)
      welt(() => bau.quader(M.felswand, breite + 0.4, FELS.decke - 3.7, 0.8, x, 3.7, z - 0.1))
      const sperre = kollision.kasten(x, z, breite, 0.4, 0, -3, 4)
      const t = { mesh: g, sperre, kippen: 1.45, f: 0, ziel: 0 }
      tueren[tor.id] = t
      bewegt.push(t)
    } else {
      // Doppeltür aus eisenbeschlagenem Holz, öffnet nach Norden
      for (const s of [-1, 1]) {
        const blatt = [[breite / 2 - 0.05, 3, 0.14, (-s * breite) / 4, 1.5, 0]]
        const baender = [0.5, 1.5, 2.5].map((y) => [breite / 2 - 0.1, 0.1, 0.18, (-s * breite) / 4, y, 0])
        const g = new THREE.Group()
        g.add(new THREE.Mesh(eisenGeo(blatt), M.holz), new THREE.Mesh(eisenGeo(baender), M.eisen))
        g.position.set(x + (s * breite) / 2, 0, z)
        szene.add(g)
        const t = { mesh: g, drehen: -s * 1.5, f: 0, ziel: 0 }
        tueren[`${tor.id}${s}`] = t
        bewegt.push(t)
      }
      welt(() => bau.quader(M.kerker, breite + 0.4, FELS.decke - 3, 0.7, x, 3, z, 3))
      tueren[tor.id] = { sperre: kollision.kasten(x, z, breite, 0.35, 0, -3, 4), f: 0, ziel: 0, paar: [tueren[`${tor.id}-1`], tueren[`${tor.id}1`]] }
    }
  }

  // ---------- Fallen ----------
  const stacheln = STACHELN.map(([x, z]) => {
    welt(() => bau.quader(M.falle, 3.8, 0.04, 2.2, x, 0.01, z, 1))
    const kegel = []
    for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) kegel.push(new THREE.ConeGeometry(0.06, 0.62, 4).translate(x - 1.6 + i * 0.4, 0.31, z - 0.8 + k * 0.4))
    const m = new THREE.Mesh(mergeGeometries(kegel), M.stachel)
    m.position.y = -0.8
    m.castShadow = true
    szene.add(m)
    return { x, z, mesh: m, start: -9, getroffen: false }
  })
  const klingenForm = new THREE.Shape()
  klingenForm.moveTo(-0.75, 0.05)
  klingenForm.quadraticCurveTo(0, -0.75, 0.75, 0.05)
  klingenForm.quadraticCurveTo(0, -0.35, -0.75, 0.05)
  const pendel = PENDEL.map(([x, z, phase]) => {
    const g = new THREE.Group()
    const stange = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, PENDEL_LANG, 6).translate(0, -PENDEL_LANG / 2, 0), M.eisen)
    const klinge = new THREE.Mesh(new THREE.ExtrudeGeometry(klingenForm, { depth: 3.4, bevelEnabled: false }).translate(0, -PENDEL_LANG + 0.25, -1.7), M.stachel)
    stange.castShadow = klinge.castShadow = true
    g.add(stange, klinge)
    g.position.set(x, FELS.decke - 0.15, z)
    szene.add(g)
    welt(() => bau.add(M.eisen, new THREE.CylinderGeometry(0.16, 0.16, 4, 10).rotateX(O), x, FELS.decke - 0.15, z))
    return { x, z, phase, mesh: g, winkel: 0, naechster: 0 }
  })
  let pendelAn = true

  // ---------- Einrichtung ----------
  const kaefig = (x, z, d = 0, hoch = 0) => {
    const ring = (y) => bau.add(M.eisen, new THREE.TorusGeometry(0.55, 0.03, 4, 18).rotateX(O), x, hoch + y, z)
    for (let i = 0; i < 12; i++) {
      const w = (i / 12) * Math.PI * 2 + d
      bau.stab(M.eisen, V(x + Math.cos(w) * 0.55, hoch, z + Math.sin(w) * 0.55), V(x + Math.cos(w) * 0.55, hoch + 1.7, z + Math.sin(w) * 0.55), 0.035)
    }
    for (const y of [0.05, 0.9, 1.7]) ring(y)
    for (let i = 0; i < 3; i++) bau.add(M.eisen, new THREE.TorusGeometry(0.55, 0.03, 4, 12, Math.PI).rotateY((i / 3) * Math.PI + d), x, hoch + 1.7, z)
    bau.add(M.eisen, new THREE.TorusGeometry(0.08, 0.025, 4, 10), x, hoch + 2.3, z)
    if (hoch > 0) bau.stab(M.eisen, V(x, hoch + 2.35, z), V(x, FELS.decke, z), 0.04)
    else kollision.kreis(x, z, 0.6, -1, 2)
  }
  /** Grabnischen mit Schädeln. wandX: Wand bei x = flaeche (sonst bei z), von bis entlang der Wand, n: Richtung in den Raum. */
  const grabnischen = (wandX, flaeche, von, bis, n) => {
    const an = (quer, laengs) => (wandX ? [flaeche + n * quer, laengs] : [laengs, flaeche + n * quer])
    for (let s = von + 1.5; s < bis - 1; s += 2.4) {
      for (const y of [0.6, 1.7]) {
        const [x, z] = an(0.03, s)
        bau.quader(M.dunkel, wandX ? 0.05 : 1.7, 0.75, wandX ? 1.7 : 0.05, x, y, z)
        for (let k = 0; k < 3; k++) {
          const [kx, kz] = an(0.14, s + (k - 1) * 0.5)
          bau.add(M.knochen, new THREE.SphereGeometry(0.1, 7, 5), kx, y + 0.12, kz)
        }
        const [bx, bz] = an(0.2, s)
        bau.add(M.knochen, new THREE.CylinderGeometry(0.025, 0.025, 1.3).rotateZ(O).rotateY(wandX ? O : 0), bx, y + 0.03, bz)
      }
    }
  }
  const sarkophag = (x, z, d = 0) =>
    bau.auf(x, z, 0, d, () => {
      bau.quader(M.quader, 1.1, 0.8, 2.3, 0, 0, 0, 1.5)
      bau.quader(M.statue, 1.25, 0.18, 2.45, 0, 0.8, 0, 1.5)
      bau.add(M.statue, new THREE.SphereGeometry(0.18, 8, 6).scale(1, 0.6, 1), 0, 1.05, -0.8)
      bau.sperre(0, 0, 1.2, 2.4, 1)
    })

  welt(() => {
    // Torwachstube
    bau.tisch(-6, 44, 1.8)
    bau.tisch(7.4, 47, 1.4)
    for (const [x, z, d] of [[-9.5, 39, O], [-9.5, 42.5, O]]) bau.teil(x, z, d, () => bau.pritsche())
    bau.teil(9.6, 40, -O, () => bau.waffenstaender())
    bau.fass(9.8, 37.4)
    bau.fass(9, 37.2, true)
    bau.kiste(-9.6, 48.6, 0.8, 0.3)
    bau.kiste(-8.8, 48.8, 0.6, 0.6)
    bau.teil(6.6, 39, 0, () => bau.feuerschale(1, 12))
    for (const [x, z] of [[-3, 49.2], [3, 49.2]]) bau.add(M.rot, new THREE.PlaneGeometry(1.1, 2.6), x, 3.3, z - 0.05)
    kaefig(-9.6, 36.9)
    land.verstecke.push({ x: -9.3, z: 48.2, r: 1.1 })
    // Großes Gewölbe: hängende und stehende Käfige, Feuerschalen
    kaefig(-12.5, -16.5)
    kaefig(12.6, -1.4, 0.3)
    kaefig(-3.5, -9, 0.2, 1.4)
    kaefig(3.5, -9, 0.6, 1.8)
    for (const [x, z] of [[-12.6, -9], [12.6, -9]]) bau.teil(x, z, 0, () => bau.feuerschale(1.1, 14))
    bau.add(M.eisen, new THREE.CylinderGeometry(0.5, 0.75, 0.9, 12, 1, true), 0, 4.2, -12.5)
    bau.stab(M.eisen, V(0, 4.65, -12.5), V(0, FELS.decke, -12.5), 0.05)
    for (const [x, z] of [[-12.8, -12], [12.8, -6]]) {
      bau.kiste(x, z, 0.9, 0.2)
      bau.fass(x, z + 1.1)
      land.verstecke.push({ x, z: z + 0.6, r: 1 })
    }
    // Katakomben
    for (const [x, z, d] of [[-62.5, -21.5, 0], [-55.5, -21.5, 0], [-62.5, -12.5, 0], [-55.5, -3.5, 0], [-71.8, -12.5, O], [-46.4, -21.5, O]]) sarkophag(x, z, d)
    grabnischen(true, -74, -32, 4, 1)
    grabnischen(true, -44, -32, -12, -1)
    grabnischen(false, -34, -72, -46, 1)
    grabnischen(true, -62, 10, 72, 1)
    grabnischen(true, -58, 30, 72, -1)
    bau.teil(-59, -31, 0, () => bau.statue(0.55, 0.6))
    for (const [x, z] of [[-62.5, -17.5], [-55.5, -8], [-69.5, -16]]) land.verstecke.push({ x, z, r: 1.2 })
    for (const [x, z] of [[-66, -31.6], [-52, -31.6], [-71, 4.6]]) bau.teil(x, z, 0, () => bau.feuerschale(0.9, 11))
    // Hebel der Pendelfallen
    bau.quader(M.eisen, 0.25, 1, 0.08, -44.35, 0.8, -12.4)
    bau.stab(M.eisen, V(-44.5, 1.3, -12.4), V(-45, 1.9, -12.4), 0.06)
    bau.add(M.eisen, new THREE.CylinderGeometry(0.5, 0.5, 0.1, 12).rotateZ(O), -44.4, 2.6, -11.3)
    // Zisterne und Kanal: Brücke, Holzstege, Fässer
    bau.auf(50, -55, 0, 0, () => {
      bau.quader(M.holz, 7.2, 0.14, 2.2, 0, -0.1, 0, 1.5)
      for (const s of [-1, 1]) bau.quader(M.balken, 7.2, 0.1, 0.1, 0, 0.9, s * 1)
      bau.flaeche(7.2, 2.2, 0.04)
      bau.sperre(0, 1.05, 7.2, 0.1, 1, -0.2)
      bau.sperre(0, -1.05, 7.2, 0.1, 1, -0.2)
    })
    bau.auf(50, 10, 0, 0, () => {
      bau.quader(M.holz, 7.2, 0.14, 2.2, 0, -0.1, 0, 1.5)
      bau.flaeche(7.2, 2.2, 0.04)
    })
    for (const [x, z] of [[33, -46], [33.8, -46.4], [43.6, 44], [43.6, -36]]) bau.fass(x, z)
    bau.kiste(31.2, -63.8, 0.9, 0.2)
    land.verstecke.push({ x: 33.4, z: -47.2, r: 1 }, { x: 43.8, z: 45, r: 0.9 })
    // Wachstube Ost
    bau.tisch(33, -26, 1.6)
    bau.tisch(21.2, -26, 1.6)
    bau.teil(27, -27, 0, () => bau.ruestung())
    for (const z of [-24, -20.5]) bau.teil(34.6, z, O, () => bau.pritsche())
    bau.teil(19, -20, O, () => bau.waffenstaender())
    bau.kiste(19, -27.2, 0.8, 0.2)
    bau.add(M.rot, new THREE.PlaneGeometry(1.4, 2.8), 27, 3.3, -27.94)
    // Folterkammer
    bau.tisch(9.6, -75.4, 1.8)
    bau.auf(-9.5, -76, 0, O, () => {
      // Streckbank
      bau.quader(M.holz, 2.6, 0.12, 0.9, 0, 0.75, 0, 1.5)
      for (const q of [-1, 1]) for (const p of [-1, 1]) bau.quader(M.balken, 0.12, 0.75, 0.12, q * 1.2, 0, p * 0.38)
      for (const q of [-1, 1]) bau.add(M.balken, new THREE.CylinderGeometry(0.12, 0.12, 1, 8).rotateX(O), q * 1.35, 0.9, 0)
      bau.sperre(0, 0, 2.8, 1, 1)
    })
    for (const [x, z] of [[-13, -58], [13, -58], [-5, -78.6], [5, -78.6]]) bau.teil(x, z, 0, () => bau.feuerschale(1.1, 14))
    kaefig(-14.2, -66, 0.1)
    kaefig(14.2, -68, 0.4)
    kaefig(0, -64, 0.2, 2)
    kaefig(-4, -75, 0.5, 1.6)
    for (const x of [-15.7, 15.7]) {
      for (const z of [-71, -61]) {
        for (let k = 0; k < 9; k++) bau.add(M.eisen, new THREE.TorusGeometry(0.06, 0.014, 4, 8).rotateY(k % 2 ? O : 0), x, 3 - k * 0.1, z)
        bau.add(M.eisen, new THREE.TorusGeometry(0.09, 0.022, 4, 10).rotateX(O), x, 2.05, z)
      }
    }
    bau.teil(13.6, -78.6, 0, () => bau.waffenstaender())
    // Archiv: Regale voller Akten, Schreibtisch
    bau.tisch(-4, -90.2, 1.8)
    const regal = (x, z, d) =>
      bau.teil(x, z, d, () => {
        bau.quader(M.holz, 2.4, 2.6, 0.5, 0, 0, 0, 1.5)
        for (const y of [0.4, 1.1, 1.8]) {
          for (let i = 0; i < 8; i++) {
            const h = 0.32 + r() * 0.2
            bau.quader(r() < 0.3 ? M.rot : r() < 0.5 ? M.plane : M.balken, 0.12 + r() * 0.1, h, 0.3, -1 + i * 0.27, y, 0.22)
          }
        }
        bau.sperre(0, 0, 2.4, 0.5, 2.6)
      })
    for (const [x, z, d] of [[-6.5, -93.4, 0], [-3.5, -93.4, 0], [3.5, -93.4, 0], [-7.4, -86.5, O]]) regal(x, z, d)
    bau.add(M.licht, new THREE.CylinderGeometry(0.03, 0.03, 0.15, 6), -3.2, 0.95, -90.4)
    bau.brand(-3.2, 1.04, -90.4, 0.03, 0.12, { rauch: false, licht: 7 })
    bau.wandfackel(7.7, 2.4, -84, 9)
  })

  // ---------- Schlucht ----------
  welt(() => {
    // Haupttor: Pfeiler, Sturz, Feuerschalen und Banner
    for (const s of [-1, 1]) {
      bau.quader(M.burg, 1.4, 6.2, 1.4, s * 3.7, -0.4, FELS.z1 + 0.5, 2)
      kollision.kasten(s * 3.7, FELS.z1 + 0.5, 1.4, 1.4, 0, -2, 6)
      bau.teil(s * 6.5, 78, 0, () => bau.feuerschale(1.2, 16))
      bau.teil(s * 5.6, 75.2, Math.PI, () => bau.banner())
    }
    bau.quader(M.burg, 8.8, 1.4, 1.6, 0, 4.4, FELS.z1 + 0.5, 2)
    // Krypta der Mönche: niedriges Portal mit Kreuz
    for (const s of [-1, 1]) bau.quader(M.moosstein, 0.8, 4.2, 0.8, -60 + s * 2.4, -0.3, FELS.z1 + 0.3, 1.5)
    bau.quader(M.moosstein, 5.6, 0.8, 1, -60, 3.7, FELS.z1 + 0.3, 1.5)
    bau.quader(M.grab, 0.18, 1, 0.1, -60, 4.5, FELS.z1 + 0.85)
    bau.quader(M.grab, 0.6, 0.16, 0.1, -60, 4.8, FELS.z1 + 0.85)
    // Kanalmündung: Bogen über dem Wasser
    bau.quader(M.kerker, 6.8, FELS.decke - 2.6, 0.9, 50, 2.6, FELS.z1 - 0.3, 3)
    bau.add(M.quader, new THREE.TorusGeometry(3, 0.3, 5, 14, Math.PI), 50, 0, FELS.z1 + 0.2)
    // Friedhof der Mönche vor der Krypta
    for (let i = 0; i < 14; i++) {
      const [x, z] = [-69 + (i % 5) * 4.4 + (r() - 0.5), 84 + Math.floor(i / 5) * 5]
      if (Math.abs(x + 60) < 3) continue
      bau.teil(x, z, (r() - 0.5) * 0.3 + Math.PI, () => bau.grab(r() < 0.4 ? 1 : 0))
    }
    bau.mauer(-75, 100, -75, 86, 3.4)
    bau.mauer(-75, 100, -66, 100, 2.2)
    // Lager der Torwachen
    bau.teil(18, 96, 0.6, () => bau.grosszelt(3, false))
    bau.teil(10, 91, 0, () => bau.lagerfeuer())
    bau.teil(14, 99, 0.3, () => {
      bau.kiste(0, 0)
      bau.fass(1, 0.3)
    })
    bau.teil(7, 94, -0.4, () => bau.waffenstaender())
    // Lagerfeuer der Krähe
    bau.teil(-6, 131, 0, () => bau.lagerfeuer())
  })
  for (const [x, z] of [[-4, 84], [5, 82], [44, 79]]) bau.fackel(x, z, 12)

  bau.fertig(szene)

  // ---------- Bewuchs und Felsen der Schlucht ----------
  const { streuung } = land
  const kahl = []
  const brocken = []
  for (let n = 0, v = 0; v < 4000 && n < 70; v++) {
    const [x, z] = [(r() - 0.5) * 280, FELS.z1 + 3 + r() * 80]
    if (Math.hypot(x, z) > 146 || abstandZurLinie(x, z, BACH) < 5 || abstandZurLinie(x, z, WEGE[0]) < 5 || !land.frei(x, z, { weg: 3, punkt: 4, ufer: 0, platz: 2 })) continue
    const y = boden.gelaende(x, z)
    kahl.push([x, y - 0.2, z, 0.8 + r() * 0.7, r() * 6.3])
    kollision.kreis(x, z, 0.35, y - 1, y + 6)
    n++
  }
  streuung.add(kahlerBaum(66), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), kahl, { kachel: 60, sicht: 140, schatten: true })
  for (let x = FELS.x0; x < FELS.x1; x += 2.2 + r() * 2) {
    if ([0, -60, 50].some((m) => Math.abs(x - m) < 6.5)) continue
    const s = 0.8 + r() * 1.6
    brocken.push([x, 0.2, FELS.z1 + 0.4 + r(), s, r() * 6.3])
    kollision.kreis(x, FELS.z1 + 0.6, s * 0.8, -1, s)
  }
  for (let i = 0; i < 90; i++) {
    const [x, z] = [(r() - 0.5) * 260, FELS.z1 + 6 + r() * 70]
    if (Math.hypot(x, z) > 140 || abstandZurLinie(x, z, WEGE[0]) < 3 || land.punktNahe(x, z, 3) || land.imOrt(x, z, -6)) continue
    const s = 0.3 + r() ** 3 * 1.8
    brocken.push([x, boden.gelaende(x, z) - s * 0.2, z, s, r() * 6.3])
    if (s > 0.6) kollision.kreis(x, z, s * 0.8, -1, s)
  }
  streuung.add(new THREE.DodecahedronGeometry(1, 1).scale(1, 0.75, 0.9), new THREE.MeshStandardMaterial({ color: 0x4c4b4d, roughness: 1, flatShading: true }), brocken, { kachel: 50, sicht: 120, schatten: true })
  land.nadelbaeume(260, (x, z, y) => z > FELS.z1 + 4 && y > 3)
  land.gras(16000, 0x232a1e, 0x59603e, (x, z) => z < FELS.z1 + 1.5 || abstandZurLinie(x, z, BACH) < 3.4)

  // ---------- Staub im Fackellicht ----------
  const STAUB = 500
  const staubPos = new Float32Array(STAUB * 3)
  const staubR = zufall(9)
  const staubStart = Array.from({ length: STAUB }, () => [staubR() * 30, staubR() * FELS.decke, staubR() * 30, staubR() * 6])
  const staubGeo = new THREE.BufferGeometry()
  staubGeo.setAttribute('position', new THREE.BufferAttribute(staubPos, 3))
  const staub = new THREE.Points(staubGeo, new THREE.PointsMaterial({ map: scheinTextur(), color: 0xcfdcff, size: 0.07, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }))
  staub.frustumCulled = false
  szene.add(staub)

  const feuer = new Feuer(szene, bau.feuer, 7)
  const sonne = land.licht.intensity
  const mod = (a, n) => ((a % n) + n) % n
  const imKerker = (x, z) => x > FELS.x0 && x < FELS.x1 && z > FELS.z0 && z < FELS.z1 - 0.2
  const stollen = RAEUME.filter((q) => q.art === 'stollen')
  const weltObjekt = {
    szene,
    hoehe,
    kollision,
    feuer,
    verstecke: land.verstecke,
    scheiben: [],
    leitern: bau.leitern,
    decke: (x, z) => (imKerker(x, z) ? (stollen.some((q) => drinnen(q.r, x, z)) ? 2.7 : FELS.decke) : Infinity),
    wasserTiefe: (x, z) => Math.max(0, SPIEGEL - hoehe(x, z)),
    radius: land.radius,
    rauschen(x, z) {
      return x > 40 && x < 58 ? 0.55 : abstandZurLinie(x, z, BACH) < 12 ? 0.5 : 0.15
    },
    /** Zellentüren, Tore, Bretter, Pendelfallen. sofort: beim Laden eines Spielstands. */
    schalte(name, sofort) {
      if (name === 'pendel') {
        pendelAn = false
        return
      }
      const t = tueren[name]
      if (!t) return
      for (const u of [t, ...(t.paar ?? [])]) {
        u.ziel = 1
        if (sofort) u.f = 1
        if (u.sperre) u.sperre.aus = true
      }
    },
    /** Trifft eine Falle Lorian gerade? */
    gefahr(pos, t) {
      for (const s of stacheln) {
        const drauf = Math.abs(pos.x - s.x) < 1.9 && Math.abs(pos.z - s.z) < 1.1 && pos.y < 0.4
        const f = t - s.start
        if (drauf && f > 2.8) {
          s.start = t
          s.getroffen = false
          return { ton: 'kette' }
        }
        if (drauf && f > 0.42 && f < 1.6 && !s.getroffen) {
          s.getroffen = true
          return { schaden: 30, von: V(s.x, 0, pos.z + 1), text: 'Eine Stachelfalle!' }
        }
      }
      for (const p of pendel) {
        const bx = p.x + PENDEL_LANG * Math.sin(p.winkel)
        const by = FELS.decke - 0.15 - PENDEL_LANG * Math.cos(p.winkel)
        if (pendelAn && t > p.naechster && Math.abs(pos.x - bx) < 0.5 && Math.abs(pos.z - p.z) < 2 && by < pos.y + 1.6) {
          p.naechster = t + 1
          return { schaden: 35, von: V(bx - Math.sign(Math.cos(t * 1.7 + p.phase)), 0, pos.z), text: 'Von einer Pendelklinge getroffen!' }
        }
      }
      return null
    },
    update(t, pos, bildhoehe) {
      const drin = imKerker(pos.x, pos.z)
      land.update(t, pos, drin ? 1 : 0)
      const d = land.dunkel
      land.himmelslicht.intensity *= 1 - 0.45 * d
      land.licht.intensity = sonne * (1 - d)
      // Unter Tage scheint kein Mond: der Schattenwurf des Mondlichts entfällt.
      land.licht.castShadow = d < 0.95
      szene.fog.color.copy(nebelAussen).lerp(nebelInnen, d)
      szene.fog.density = lerp(0.012, 0.022, d)
      feuer.update(t, pos, bildhoehe)
      wasser(t)
      const dt = Math.min(0.05, t - (weltObjekt.zuletzt ?? t))
      weltObjekt.zuletzt = t
      // Türen und Tore bewegen sich an ihr Ziel
      for (const u of bewegt) {
        if (u.f < u.ziel) u.f = Math.min(1, u.f + dt / 1.4)
        const e = u.f * u.f * (3 - 2 * u.f)
        if (u.heben) u.mesh.position.y = e * u.heben
        else if (u.kippen) u.mesh.rotation.x = e * u.kippen
        else if (u.drehen) u.mesh.rotation.y = e * u.drehen
        else u.mesh.rotation.y = e * u.auf
      }
      // Stachelplatten
      for (const s of stacheln) {
        const f = t - s.start
        s.mesh.position.y = f < 0.42 ? -0.8 : f < 0.52 ? lerp(-0.8, 0, (f - 0.42) / 0.1) : f < 1.6 ? 0 : f < 2.2 ? lerp(0, -0.8, (f - 1.6) / 0.6) : -0.8
      }
      for (const p of pendel) {
        p.winkel = pendelAn ? PENDEL_WEIT * Math.sin(t * 1.7 + p.phase) : damp(p.winkel, PENDEL_WEIT, 2, dt)
        p.mesh.rotation.z = p.winkel
      }
      // Staub um Lorian herum, nur unter Tage
      staub.visible = d > 0.2
      if (staub.visible) {
        staubStart.forEach(([x, y, z, ph], i) => {
          staubPos[i * 3] = pos.x + mod(x + Math.sin(t * 0.1 + ph) * 2 - pos.x, 30) - 15
          staubPos[i * 3 + 1] = mod(y + t * 0.05 + Math.sin(t * 0.3 + ph) * 0.3, FELS.decke)
          staubPos[i * 3 + 2] = pos.z + mod(z + Math.cos(t * 0.08 + ph) * 2 - pos.z, 30) - 15
        })
        staubGeo.attributes.position.needsUpdate = true
      }
    },
    ende() {
      land.umgebung.dispose()
    },
  }
  return weltObjekt
}
