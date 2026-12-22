import * as THREE from 'three'
import { Feuer } from '../spiel/feuer.js'
import { Landschaft } from '../spiel/landschaft.js'
import { Etagen, Stadtbauten } from '../spiel/stadtbauten.js'
import { wasserfall } from '../spiel/wasser.js'
import { nebel, scheinTextur, steinTextur, wolkenTextur, zufall } from '../three/helfer.js'
import { berge } from './flussdorf.js'
import { ORTE, PUNKTE, TAFELN, WEGE } from './kapitel7.js'
import { HAEUSER, KANAELE, KANAL, KANZLEI, KATHEDRALE, LEITERN, LUKE, PLANKEN, SCHAECHTE, STADT, inDerStadt } from './stadtplan.js'

const { lerp, smoothstep, clamp } = THREE.MathUtils
const O = Math.PI / 2
const N = Math.PI
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const MOND = [-46, 62, 34]
const FELS_Y = 50 // Höhe des Burgfelsens
const { boden: TIEF, decke: DECKE } = KANAL

/** Gelände außerhalb der Straßen: unter der Stadt abgesenkt, im Norden der Burgfelsen, im Süden sanfte Hügel. */
function grund(x, z) {
  if (Math.abs(x) < STADT.x && Math.abs(z) < STADT.z + 3) return -0.4
  const huegel = 1.2 * Math.sin(x * 0.05 + 1) * Math.cos(z * 0.06) + 0.5 * Math.sin(x * 0.13 - z * 0.09)
  const weg = smoothstep(Math.abs(x), 5, 18)
  let h = huegel * weg * smoothstep(Math.max(Math.abs(x) - STADT.x, Math.abs(z) - STADT.z - 3), 0, 14)
  h += smoothstep(Math.hypot(x, z), 138, 176) * 16 * weg
  // Fast senkrechte Wand hinter dem Königstor, oben ein Plateau für die Burg. In der Mitte fällt das Wasser herab.
  const rauh = 3.2 * Math.sin(x * 0.21 + 0.6) + 2 * Math.sin(x * 0.47) + 1.1 * Math.sin(x * 1.1)
  const kante = -110 - Math.max(0, Math.abs(x) - 62) * 0.35 + rauh * smoothstep(Math.abs(x), 3, 12)
  const steig = smoothstep(kante - z, 0, 9 + Math.abs(x) * 0.12)
  return lerp(h, FELS_Y - Math.max(0, Math.abs(x) - 50) * 0.3 + Math.sin(x * 0.3) * Math.cos(z * 0.25) * 1.4, steig)
}

const strasse = (boden) => (x, z) => (inDerStadt(x, z) ? 0 : boden.gelaende(x, z))

/** Läufe von Wandstücken rund um die Gänge der Kanalisation: [x, z, Breite, Tiefe]. */
function kanalWaende(dicke) {
  const [x0, z0, B, T] = [-100, -80, 200, 170]
  const frei = new Uint8Array(B * T)
  for (const { r } of KANAELE) for (let z = r[1]; z < r[3]; z++) for (let x = r[0]; x < r[2]; x++) frei[(z - z0) * B + x - x0] = 1
  const offen = (i, j) => i >= 0 && j >= 0 && i < B && j < T && frei[j * B + i] === 1
  const waende = []
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const langX = dz !== 0
    const [aussen, innen] = langX ? [T, B] : [B, T]
    for (let u = 0; u < aussen; u++) {
      let ab = -1
      for (let v = 0; v <= innen; v++) {
        const [i, j] = langX ? [v, u] : [u, v]
        const kante = v < innen && offen(i, j) && !offen(i + dx, j + dz)
        if (kante && ab < 0) ab = v
        if (kante || ab < 0) continue
        const mitte = (ab + v) / 2
        const fest = u + (dx + dz > 0 ? 1 : 0) + ((dx + dz) * dicke) / 2
        waende.push(langX ? [x0 + mitte, z0 + fest, v - ab + dicke * 2, dicke] : [x0 + fest, z0 + mitte, dicke, v - ab + dicke * 2])
        ab = -1
      }
    }
  }
  return waende
}

/** Baut die Karte von Kapitel 7: die Hauptstadt Valenfurt mit Dächern und Kanalisation. */
export function hauptstadt(renderer) {
  const land = new Landschaft(renderer, {
    orte: ORTE,
    wege: [WEGE[0]],
    punkte: PUNKTE.filter((p) => p.z > STADT.z),
    radius: 150,
    startwert: 7007,
    sicht: 1.2,
    gelaende: { grund, rand: 0, aufloesung: 360, farben: { gras: 0x39452c, moos: 0x2c3a26, erde: 0x4a4238, fels: 0x3c4247 } },
    himmel: [0x0c141f, 0x54697f, 71],
    nebel: [0x26384a, 0.0052],
    hemisphaere: [0x7d99bd, 0x342e2a, 1.75],
    sonne: { farbe: 0xa9c4e6, staerke: 1.5, richtung: MOND },
  })
  const { szene, kollision, boden } = land
  const aufStrasse = strasse(boden)
  const etagen = new Etagen(aufStrasse, TIEF)
  const { hoehe } = etagen
  berge(szene, [[350, 100, 0x223140, 0x3a4c60, 0.4], [270, 60, 0x1c2a36, 0x2f4052, 2.1]])

  const bau = new Stadtbauten(kollision, boden, etagen)
  const { M } = bau
  const flach = (geo, material) => {
    const m = new THREE.Mesh(geo, material)
    m.receiveShadow = true
    szene.add(m)
    return m
  }

  // ---------- Nasses Kopfsteinpflaster ----------
  const [pb, pt] = [STADT.x * 2, STADT.z * 2 + 8]
  const pflaster = new THREE.PlaneGeometry(pb, pt).rotateX(-O)
  const wiederhole = (tex, x, z) => {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(x, z)
    return tex
  }
  const stein = wiederhole(steinTextur(71, 16, 14, 9), pb / 3, pt / 3)
  const naesse = wiederhole(wolkenTextur(0x3c3c3c, 0xf0f0f0, 72), pb / 26, pt / 13)
  naesse.colorSpace = THREE.NoColorSpace
  flach(pflaster, new THREE.MeshStandardMaterial({ map: stein, bumpMap: stein, bumpScale: 4, color: 0x7d7f86, roughness: 0.85, roughnessMap: naesse, metalness: 0.12 }))
  // Festgetretener Lehm im Armenviertel und in den Höfen
  const lehm = new THREE.MeshStandardMaterial({ map: wiederhole(wolkenTextur(0x6b6b6b, 0xffffff, 73), 4, 4), color: 0x4f4335, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  for (const [x0, z0, x1, z1] of [[-88, 50, -53, 86], [-39, 57, -15, 78], [-88, 11, -60, 35], [15, 57, 40, 76], [60, 57, 88, 69], [-88, -84, -60, -51], [61, -28, 88, -7], [-40, 12, -31, 36], [28, -29, 39, -7], [-40, -28, -29, -7], [60, -84, 88, -52], [60, 17, 88, 35]]) {
    flach(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-O).translate((x0 + x1) / 2, 0.012, (z0 + z1) / 2), lehm)
  }

  // ---------- Häuser, nach Vierteln zusammengefasst, damit nur Sichtbares gezeichnet wird ----------
  const viertel = new Map()
  for (const h of HAEUSER) {
    const s = `${Math.floor((h.x + 100) / 40)},${Math.floor((h.z + 100) / 40)}`
    if (!viertel.has(s)) viertel.set(s, [])
    viertel.get(s).push(h)
  }
  for (const liste of viertel.values()) {
    for (const h of liste) bau.an(h.x, h.z, h.d, () => (h.stil === 'arm' ? bau.armenhaus(h) : bau.stadthaus(h)))
    bau.fertig(szene)
  }

  // ---------- Stadtmauer, Türme und Tore ----------
  const mauerH = STADT.wehrgang
  bau.auf(0, 0, 0, 0, () => {
    const { x: X, z: Z } = STADT
    const opt = { h: mauerH, dicke: 2.4, unten: 1, zinnen: false }
    const stuecke = [[-X, -Z, -8, -Z, 0, -1], [8, -Z, X, -Z, 0, -1], [-X, Z, -8, Z, 0, 1], [8, Z, X, Z, 0, 1], [-X, -Z, -X, Z, -1, 0], [X, -Z, X, Z, 1, 0]]
    for (const [x1, z1, x2, z2, nx, nz] of stuecke) {
      bau.mauerStueck(x1, z1, x2, z2, opt)
      bau.zinnen(V(x1 + nx * 0.95, 0, z1 + nz * 0.95), V(x2 + nx * 0.95, 0, z2 + nz * 0.95), mauerH)
      const l = Math.hypot(x2 - x1, z2 - z1)
      bau.teil((x1 + x2) / 2, (z1 + z2) / 2, 0, () => {
        bau.flaeche(nz ? l : 2.4, nz ? 2.4 : l, mauerH)
        bau.teil(nx * 1.05, nz * 1.05, 0, () => bau.sperre(0, 0, nz ? l : 0.3, nz ? 0.3 : l, mauerH + 1.1, mauerH - 0.2))
      })
    }
  })
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]]) bau.auf(x * STADT.x, z * STADT.z, 0, 0, () => bau.mauerturm(8, z ? 15 : 13))
  bau.auf(0, STADT.z, 0, 0, () => bau.torhaus())
  bau.auf(0, -STADT.z, 0, N, () => {
    bau.torhaus()
    // Das Königstor bleibt geschlossen.
    bau.quader(M.holz, 6, 6.6, 0.4, 0, 0, -2.4, 2)
    for (const y of [0.8, 2.6, 4.4]) bau.quader(M.eisen, 6, 0.2, 0.5, 0, y, -2.4)
    bau.sperre(0, -2.4, 6, 0.6, 7)
  })
  for (const s of [-1, 1]) {
    bau.auf(s * 7, -86.5, 0, 0, () => bau.feuerschale(1.3, 18))
    bau.auf(s * 5, -88.6, 0, 0, () => bau.banner())
    bau.auf(s * 5, 101, 0, 0, () => bau.feuerschale(1.2, 16))
    bau.auf(s * 9.6, 99, 0, 0, () => bau.banner())
  }
  bau.fertig(szene)

  // ---------- Königsstraße: Laternen und Lichterketten ----------
  for (const z of [80, 66, 50, 36, -26, -40, -54, -68, -80]) for (const s of [-1, 1]) bau.auf(s * 6, z + s * 1.5, 0, 0, () => bau.strassenlaterne(16))
  for (const z of [72, 59, 34, -31, -58, -73]) bau.auf(0, z, 0, 0, () => bau.lichterkette(14, 6.2))
  bau.fertig(szene)
  for (const [x, z] of [
    [-20, 43.4], [-46, 48.6], [-64, 48.6], [-84, 43.4], [20, 48.6], [46, 43.4], [64, 48.6], [84, 43.4], // Straße im Süden
    [-27, 9.4], [-46, 2.6], [-64, 9.4], [-84, 2.6], [30, 9.4], [46, 2.6], [64, 9.4], [84, 2.6], // Straße am Markt
    [-20, -37], [-46, -43], [-64, -37], [-84, -43], [16, -37], [44, -37], [64, -43], [84, -37], // Straße im Norden
    [-47.6, 24], [-52.4, 66], [-52.4, -16], [-47.6, -66], [47.6, 24], [52.4, 66], [52.4, -16], [47.6, -66], // Querstraßen
    [-70, 58], [-74, 72], [72, -18], [-74, -64],
  ]) bau.auf(x, z, 0, 0, () => bau.strassenlaterne(14))

  // ---------- Marktplatz ----------
  bau.auf(0, 5, 0, 0, () => bau.marktbrunnen())
  for (const [x, z, d, tuch, ware] of [
    [14.4, 12, -O, M.rot, 'waffen'], [14.4, 1, -O, M.blau, 'ruestung'], [-14.4, -3, O, M.gruen, 'obst'], [-14.4, 8, O, M.rot, 'fisch'],
    [-8, 24, N, M.blau, 'obst'], [11, 23, N, M.gruen, 'obst'], [-3, -11.5, 0, M.rot, 'fisch'], [9, -11.5, 0, M.blau, 'ruestung'],
  ]) {
    bau.auf(x, z, 0, d, () => {
      bau.marktstand(tuch, ware)
      bau.laterne(1.4, 1.95, 0.95, 8)
    })
  }
  for (const [x, z] of [[-18, 18], [18, 20], [-18, -9], [18, -9]]) bau.auf(x, z, 0, 0, () => bau.strassenlaterne(17))
  bau.auf(5, 8.6, 0, 2.2, () => bau.bank())
  bau.auf(-5, 8.4, 0, -2.2, () => bau.bank())
  const kram = [[-17.5, 11.5], [17.4, 8], [17.3, -3.6], [-17.4, -6.4], [6.2, 83], [-6.2, 63.4], [6.2, 40], [-6, -27], [6, -44], [-30, 43.6], [34, 48.4], [-60, 43.4], [70, 9], [-78, 3]]
  kram.forEach(([x, z], i) =>
    bau.auf(x, z, 0, i * 1.3, () => {
      bau.fass(0, 0)
      if (i % 2) bau.kiste(0.75, 0.2, 0.6, 0.3)
      if (i % 3 === 0) bau.fass(-0.7, 0.15)
    }),
  )
  bau.auf(-26, 19, 0, O, () => bau.taverne())
  bau.fertig(szene)

  // ---------- Handwerkerviertel ----------
  bau.auf(-78, 22, 0, O, () => bau.schmiede())
  bau.auf(-68, 29, 0, 0, () => bau.lagerfeuer())
  bau.auf(-64, 24, 0, 0.6, () => bau.waffenstaender())
  bau.auf(-86, 16, 0, 0.3, () => bau.karren())
  bau.auf(-65, 14, 0, 1.2, () => {
    bau.kiste(0, 0)
    bau.kiste(1, 0.2, 0.7, 0.4)
    bau.fass(-0.8, 0.4)
  })
  // ---------- Armenviertel, Höfe und Gärten ----------
  bau.auf(-68, 59, 0, 0, () => bau.lagerfeuer())
  bau.auf(-82, 74, 0, 0.8, () => bau.karren())
  bau.auf(-26, 66, 0, 0, () => bau.brunnen())
  bau.auf(-34, 62, 0, 0.3, () => bau.heuhaufen(1))
  bau.auf(-20, 72, 0, 1.3, () => bau.heuhaufen(0.8))
  for (const [x, z, s] of [[-34, 62, 1.9], [-20, 72, 1.5]]) land.verstecke.push({ x, z, r: s })
  bau.auf(28, 66, 0, 0, () => bau.brunnen())
  bau.auf(76, 60, 0, 0.2, () => bau.bank())
  for (const [x, z] of [[-76, -56], [-76, -62], [-82, -56], [-82, -62], [74, -24], [80, -24], [74, 24], [80, 24]]) bau.auf(x, z, 0, 0, () => bau.beet(4.4, 3))
  bau.auf(76, -17, 0, 0, () => bau.marktbrunnen(2))
  bau.auf(70, -68, 0, 0, () => bau.statue(0.7, 1.6))
  bau.auf(-72, -76, 0, 0, () => bau.kreuzgang(6))
  TAFELN.forEach(([x, z, d]) => bau.auf(x, z, 0, d, () => bau.tafel()))
  bau.fertig(szene)

  // ---------- Kathedrale ----------
  bau.auf(KATHEDRALE.x, KATHEDRALE.z, 0, 0, () => bau.kathedrale(KATHEDRALE.b, KATHEDRALE.t))
  for (const s of [-1, 1]) bau.auf(-30 + s * 9.5, -46.6, 0, 0, () => bau.feuerschale(1.2, 16))
  bau.fertig(szene)

  // ---------- Ratskanzlei ----------
  const K = KANZLEI
  bau.auf(K.x, K.z, 0, 0, () => {
    const [hb, ht] = [K.b / 2, K.t / 2]
    bau.halle({ b: K.b, t: K.t, h: K.h, dach: false, oeffnungen: [{ seite: 's', mitte: 0, breite: 2.4, hoehe: 3.4 }] })
    bau.quader(M.platten, K.b, 0.12, K.t, 0, K.h - 0.12, 0, 2)
    bau.flaeche(K.b, K.t, K.h)
    // Brüstung ringsum, im Osten eine Lücke für die Planke
    for (const [a, b] of [[V(-hb, 0, ht), V(hb, 0, ht)], [V(-hb, 0, -ht), V(hb, 0, -ht)], [V(-hb, 0, -ht), V(-hb, 0, ht)], [V(hb, 0, -ht), V(hb, 0, -3.6)], [V(hb, 0, -0.4), V(hb, 0, ht)]]) bau.zinnen(a, b, K.h, 0.4)
    for (const x of [-1, 1]) bau.teil(x * (hb - 0.6), ht - 0.4, 0, () => {
      bau.gotikturm(3, 13, 8, 0.6)
      bau.sperre(0, 0, 3.4, 3.4, 14)
    })
    // Fassade
    for (const x of [-6.2, -3.4, 3.4, 6.2]) bau.bogenfenster(x, 1.4, ht + 0.03, 0, 1.3, 3.4, true)
    for (const z of [-6, -2, 2, 6]) for (const s of [-1, 1]) bau.bogenfenster(s * (hb + 0.03), 1.6, z, s * O, 1.1, 3, z !== 2)
    for (const s of [-1, 1]) {
      bau.quader(M.sims, 0.5, 4.2, 0.7, s * 1.6, 0, ht + 0.3, 2)
      bau.stab(M.sims, V(s * 1.8, 4.2, ht + 0.3), V(0, 6.4, ht + 0.3), 0.4)
      bau.laterne(s * 2.2, 2.8, ht + 0.4, s > 0 ? 14 : 0)
    }
    // Innenwände: Saal im Süden, Wachstube im Südosten, Schreibzimmer und Archiv im Norden
    const wand = (x0, z0, x1, z1, unten = 0) => {
      const [wb, wt] = [Math.max(0.35, x1 - x0), Math.max(0.35, z1 - z0)]
      bau.quader(M.burg, wb, K.h - unten, wt, (x0 + x1) / 2, unten, (z0 + z1) / 2, 3)
      if (!unten) bau.sperre((x0 + x1) / 2, (z0 + z1) / 2, wb, wt, K.h - 0.4)
    }
    wand(-hb + 0.7, 0, -6.7, 0)
    wand(-5.3, 0, 4.2, 0)
    wand(5.8, 0, hb - 0.7, 0)
    wand(-6.7, 0, -5.3, 0, 2.6)
    wand(4.2, 0, 5.8, 0, 2.8)
    wand(-1, -ht + 0.7, -1, 0)
    wand(4.6, 3.2, 4.6, ht - 0.7)
    // Saal
    bau.quader(M.rot, 2, 0.03, 7, 0, 0.0, 4.4)
    bau.tisch(0, 5.6, 2.4)
    for (const x of [-4.6, 3]) {
      bau.add(M.quader, new THREE.CylinderGeometry(0.36, 0.44, K.h, 10), x, K.h / 2, 5)
      bau.sperreRund(x, 5, 0.45, K.h)
    }
    for (const [x, z] of [[-9, 4], [-3.4, 0.4], [3.4, 0.4], [-4.6, 5.5]]) bau.wandfackel(x, 2.5, z, 12)
    bau.teil(-8.8, 1.3, 0, () => bau.ruestung())
    // Wachstube
    bau.tisch(7.6, 5.6, 1.6)
    bau.teil(8.6, 7.6, 0, () => bau.waffenstaender())
    bau.wandfackel(9, 2.4, 3, 11)
    // Archiv
    bau.tisch(6.6, -6.4, 1.8)
    for (const [x, z, d] of [[0.8, -7.9, 0], [6.6, -7.9, 0], [-0.5, -3.4, O], [8.9, -3, -O]]) bau.teil(x, z, d, () => bau.regal())
    bau.wandfackel(9, 2.6, -5.4, 11)
    // Schreibzimmer
    bau.tisch(-6.6, -6.4, 2)
    for (const [x, z, d] of [[-3, -7.9, 0], [-8.9, -3, O]]) bau.teil(x, z, d, () => bau.regal())
    bau.quader(M.rot, 1.3, 3, 0.05, -6.4, 2, -8.25)
    bau.add(M.licht, new THREE.CylinderGeometry(0.03, 0.03, 0.15, 6), -7.3, 0.95, -6.5)
    bau.brand(-7.3, 1.04, -6.5, 0.03, 0.14, { rauch: false, licht: 11 })
  })
  // Vorhof mit Eisenzaun
  bau.auf(0, 0, 0, 0, () => {
    bau.gitterzaun(15.4, -45, 24, -45)
    bau.gitterzaun(28, -45, 38.4, -45)
    for (const x of [24, 28]) {
      bau.quader(M.quader, 0.7, 2.8, 0.7, x, 0, -45, 1.5)
      bau.sperre(x, -45, 0.7, 0.7, 2.8)
    }
  })
  for (const [x, z] of [[17, -47.4], [35, -47.4]]) bau.auf(x, z, 0, 0, () => bau.feuerschale(1.1, 15))
  for (const [x, z] of [[18.5, -52.6], [33.4, -52.6]]) {
    bau.auf(x, z, 0, 0, () => {
      bau.kiste(0, 0, 0.9, 0.2)
      bau.fass(0.9, 0.3)
    })
    land.verstecke.push({ x, z: z + 1.1, r: 1.1 })
  }
  bau.fertig(szene)

  // Tür zum Schreibzimmer
  const tuer = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 0.14).translate(0.7, 1.3, 0), M.holz)
  tuer.position.set(K.x - 6.7, 0, K.z)
  tuer.castShadow = tuer.receiveShadow = true
  szene.add(tuer)
  const tuerSperre = kollision.kasten(K.x - 6, K.z, 1.4, 0.35, 0, -1, 3)
  let tuerZiel = 0

  // ---------- Leitern, Planken, Schächte ----------
  const leitern = []
  const stelle = (l) => {
    const [ux, uz] = l.unten
    const [ox, oz] = l.oben
    leitern.push({ ...l, unten: { x: ux, z: uz }, oben: { x: ox, z: oz }, zu: Boolean(l.schloss) })
    return Math.atan2(ux - ox, uz - oz)
  }
  for (const l of LEITERN) bau.auf(l.unten[0], l.unten[1], 0, stelle(l), () => bau.leiter(l.y1))
  bau.auf(LUKE.unten[0], LUKE.unten[1], 0, stelle(LUKE), () => bau.leiter(LUKE.y1 - 0.8))
  const luke = [LUKE.oben[0], (LUKE.unten[1] + LUKE.oben[1]) / 2]
  const deckel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 1.2).translate(0, 0, 0.6), M.holz)
  deckel.position.set(luke[0], K.h + 0.14, luke[1] - 0.6)
  szene.add(deckel)
  bau.auf(luke[0], luke[1], K.h, 0, () => {
    bau.quader(M.stadtdunkel, 1.1, 0.03, 1.1, 0, 0.01, 0)
    for (const s of [-1, 1]) {
      bau.quader(M.balken, 1.4, 0.16, 0.12, 0, 0, s * 0.62)
      bau.quader(M.balken, 0.12, 0.16, 1.4, s * 0.62, 0, 0)
    }
  })
  for (const p of PLANKEN) bau.planke(p)
  for (const l of SCHAECHTE) {
    const d = stelle(l)
    bau.auf(l.unten[0], l.unten[1], 0, d, () => {
      bau.leiter(0, -TIEF)
      // Schacht nach oben und Rand auf der Straße
      bau.quader(M.stadtdunkel, 1.1, 0.03, 1.1, 0, 0.012, -0.4)
      for (const s of [-1, 1]) {
        bau.quader(M.quader, 1.5, 0.1, 0.2, 0, 0, -0.4 + s * 0.65)
        bau.quader(M.quader, 0.2, 0.1, 1.5, s * 0.65, 0, -0.4)
      }
      for (let i = 0; i < 4; i++) bau.quader(M.eisen, 0.05, 0.04, 1.1, -0.42 + i * 0.28, 0.03, -0.4)
      bau.quader(M.sims, 1.6, 0.12, 1.6, 0, DECKE - 0.1, -0.2)
      bau.add(M.ladenlicht, new THREE.PlaneGeometry(0.9, 0.9).rotateX(O), 0, DECKE - 0.12, -0.2)
    })
  }
  bau.fertig(szene)

  // ---------- Kanalisation ----------
  const bogenstein = new THREE.MeshStandardMaterial({ map: steinTextur(74, 8, 4, 4), color: 0x67655f, roughness: 0.7, side: THREE.DoubleSide })
  bogenstein.bumpMap = bogenstein.map
  bogenstein.bumpScale = 3
  M.kanal = bogenstein
  const grundriss = (y, material, unten) => {
    const m = wiederhole(steinTextur(unten ? 75 : 76, 6, 5, 6), 58, 46)
    const g = new THREE.PlaneGeometry(180, 140).rotateX(unten ? O : -O).translate(-6, y, 3)
    const q = flach(g, new THREE.MeshStandardMaterial({ map: m, bumpMap: m, bumpScale: 3, ...material }))
    q.castShadow = unten
  }
  grundriss(TIEF, { color: 0x5a5852, roughness: 0.5 }, false)
  grundriss(DECKE, { color: 0x4c4a46, roughness: 0.95 }, true)
  const rinne = new THREE.MeshStandardMaterial({ color: 0x16201f, roughness: 0.08, metalness: 0.5 })
  bau.auf(0, 0, TIEF, 0, () => {
    const lichte = DECKE - TIEF
    for (const [x, z, b, t] of kanalWaende(0.5)) {
      bau.quader(M.kanal, b, lichte, t, x, 0, z, 3)
      kollision.kasten(x, z, b, t, 0, TIEF - 1, DECKE + 0.5)
    }
    const inAnderem = (raum, x, z) => KANAELE.some((k) => k !== raum && x > k.r[0] && x < k.r[2] && z > k.r[1] && z < k.r[3])
    for (const raum of KANAELE) {
      const [x0, z0, x1, z1] = raum.r
      const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2]
      if (raum.art === 'gang') {
        const langZ = z1 - z0 > x1 - x0
        const l = langZ ? z1 - z0 : x1 - x0
        flach(new THREE.PlaneGeometry(langZ ? 1.1 : l, langZ ? l : 1.1).rotateX(-O).translate(mx, TIEF + 0.02, mz), rinne)
        let seite = 1
        for (let s = 3; s < l - 1; s += 6) {
          const [x, z] = langZ ? [mx, z0 + s] : [x0 + s, mz]
          if (inAnderem(raum, x, z)) continue
          bau.add(M.sims, new THREE.TorusGeometry(1.85, 0.16, 5, 12, Math.PI).rotateY(langZ ? 0 : O), x, lichte - 1.95, z)
          for (const q of [-1, 1]) bau.quader(M.sims, 0.34, lichte - 1.95, 0.34, langZ ? x + q * 1.85 : x, 0, langZ ? z : z + q * 1.85, 1.5)
          if (s % 12 === 3) {
            bau.wandfackel(langZ ? x + seite * 1.62 : x, 1.9, langZ ? z : z + seite * 1.62, 11)
            seite = -seite
          }
        }
        continue
      }
      for (const [x, z] of raum.saeulen ?? []) {
        bau.add(M.sims, new THREE.CylinderGeometry(0.4, 0.46, lichte, 10), x, lichte / 2, z)
        bau.quader(M.sims, 1.1, 0.35, 1.1, x, lichte - 0.35, z, 1.5)
        bau.quader(M.sims, 1.1, 0.25, 1.1, x, 0, z, 1.5)
        kollision.kreis(x, z, 0.55, TIEF - 1, DECKE)
        bau.wandfackel(x, 2, z + 0.52, 11)
      }
    }
    // Zisterne: flaches Wasser zwischen den Säulen
    flach(new THREE.PlaneGeometry(11, 14).rotateX(-O).translate(0, TIEF + 0.025, 7), rinne)

    // Schwarzmarkt
    for (const [x, z, d, tuch, ware] of [[-88.8, 46, O, M.rot, 'waffen'], [-82, 39.6, 0, M.gruen, 'obst'], [-82, 52.4, N, M.blau, 'ruestung']]) bau.teil(x, z, d, () => bau.marktstand(tuch, ware))
    for (const [x, z] of [[-92, 38], [-92, 54], [-75.6, 37.6], [-75.4, 54.4]]) bau.teil(x, z, x, () => {
      bau.kiste(0, 0)
      bau.fass(0.9, 0.2)
      bau.kiste(0.05, 0.95, 0.6, 0.4)
    })
    for (const [x, z] of [[-90.6, 43], [-90.6, 49]]) bau.teil(x, z, 0, () => bau.feuerschale(0.8, 14))
    // Versteck
    bau.tisch(70, 46, 2.2)
    for (const z of [40, 42.4]) bau.teil(76.4, z, 0, () => bau.pritsche())
    bau.teil(76.6, 52.4, 0, () => bau.kiste(0, 0))
    bau.fass(63.4, 52.6)
    bau.fass(64.2, 53)
    for (const [x, z] of [[70, 38.4], [70, 53.6], [77.6, 47.5]]) bau.wandfackel(x, 2, z, 13)
    bau.add(M.tuch, new THREE.PlaneGeometry(3, 1.8), 66, 1.7, 38.06)
    // Diebesnest
    bau.teil(-60, 13, 0, () => bau.lagerfeuer())
    bau.tisch(-65, 17.6, 1.8)
    for (const [x, z] of [[-54, 17.6], [-66.4, 11.6]]) bau.teil(x, z, 0.4, () => {
      bau.kiste(0, 0, 0.9)
      bau.kiste(0.1, 0.9, 0.6, 0.3)
    })
    // Krypta: Sarkophage
    for (const [x, z] of [[-40, -56], [-32, -56], [-24, -56], [-24, -63], [-32, -62]]) bau.teil(x, z, 0, () => {
      bau.quader(M.quader, 1.1, 0.8, 2.3, 0, 0, 0, 1.5)
      bau.quader(M.statue, 1.25, 0.18, 2.45, 0, 0.8, 0, 1.5)
      bau.sperre(0, 0, 1.2, 2.4, 1)
    })
    // Keller der Kanzlei: Vorräte und das Gitter vor der Leiter
    for (const [x, z] of [[26.6, -64.6], [26.8, -58], [13.4, -64.4], [14, -53.4]]) bau.teil(x, z, x, () => {
      bau.fass(0, 0)
      bau.fass(0.75, 0.2)
      bau.kiste(-0.2, 0.95, 0.7, 0.2)
    })
  })
  bau.fertig(szene)
  const gitter = new THREE.Group()
  for (let i = 0; i <= 7; i++) {
    const stab = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.5), M.eisen)
    stab.position.set(-0.7 + i * 0.2, 0, 0)
    gitter.add(stab)
  }
  gitter.position.set(18, TIEF + 2.3, -55.9)
  szene.add(gitter)

  // ---------- Burg des Königs über dem Wasserfall ----------
  const b0 = zufall(77)
  const tuerme = [
    [-11, -132, 13, 54, 30], [12, -134, 12, 48, 28], [0, -146, 18, 74, 40], [-26, -138, 10, 38, 24], [27, -140, 10, 41, 24],
    [-40, -134, 8, 26, 18], [41, -136, 8, 30, 18], [-53, -142, 7, 20, 14], [55, -143, 7, 22, 15], [-18, -152, 11, 58, 28], [19, -153, 11, 55, 28],
  ]
  for (const [x, z, b, h, spitze] of tuerme) bau.auf(x, z, FELS_Y - 4, 0, () => bau.gotikturm(b, h, spitze, 0.3))
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) bau.auf(s * (6 + i * 8), -126 - i * 1.6, FELS_Y - 4, 0, () => bau.gotikturm(4 + b0() * 2, 10 + b0() * 14, 8 + b0() * 7, 0.35))
  bau.auf(0, -130, FELS_Y - 6, 0, () => {
    for (const [x1, x2] of [[-58, -6], [6, 58]]) bau.mauerStueck(x1, 0, x2, 0, { h: 16, dicke: 4, unten: 4, sperren: false })
    bau.quader(M.haus[1], 26, 38, 14, 0, 0, -8, 5)
    bau.add(M.ziegel, satteldachQuer(26, 14, 12), 0, 38, -8)
  })
  bau.fertig(szene)
  const fall = wasserfall(szene, { x: 0, y: 0, z: -108.5, drehung: 0, breite: 8, hoehe: FELS_Y + 1 })

  // ---------- Bewuchs vor den Mauern und am Fels ----------
  const draussen = (x, z) => Math.abs(x) > STADT.x + 6 || Math.abs(z) > STADT.z + 9
  const steil = (x, z) => Math.hypot(boden.gelaende(x + 1, z) - boden.gelaende(x - 1, z), boden.gelaende(x, z + 1) - boden.gelaende(x, z - 1)) / 2
  land.nadelbaeume(420, (x, z) => draussen(x, z) && steil(x, z) < 1 && !(z > 0 && Math.abs(x) < 24) && !(z < -112 && Math.abs(x) < 66))
  land.gras(30000, 0x26321f, 0x66774a, (x, z) => !draussen(x, z) || z < -96)
  land.steine(160, 0x555a60)

  // ---------- Lichtscheine, Nebel, Feuer ----------
  const schein = scheinTextur()
  const punkte = new THREE.BufferGeometry()
  punkte.setAttribute('position', new THREE.Float32BufferAttribute(bau.laternen.flat(), 3))
  const glanz = new THREE.Points(punkte, new THREE.PointsMaterial({ map: schein, color: 0xff9238, size: 2.6, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
  glanz.frustumCulled = false
  szene.add(glanz)
  const dunst = nebel(szene, { anzahl: 26, farbe: 0x7f97b0, deckkraft: 0.24, groesse: 26, bereich: [[-26, 2, -106], [26, 16, -84]], startwert: 5 })
  const wolken = nebel(szene, { anzahl: 18, farbe: 0x5d7088, deckkraft: 0.16, groesse: 60, bereich: [[-150, 70, -190], [150, 130, -110]], startwert: 9 })
  const feuer = new Feuer(szene, bau.feuer, 8)
  feuer.etagen = true

  const nebelOben = new THREE.Color(0x26384a)
  const nebelUnten = new THREE.Color(0x12110f)
  const sonne = land.licht.intensity
  const imKanal = (y) => y < -1.5
  const welt = {
    szene,
    hoehe,
    kollision,
    feuer,
    verstecke: land.verstecke,
    scheiben: [],
    leitern,
    decke: (x, z, y = 0) => (imKanal(y) ? DECKE : bau.deckeBei(x, z, y)),
    radius: 146,
    rauschen(x, z) {
      return imKanal(welt.y ?? 0) ? 0.4 : clamp(1 - Math.hypot(x, z + 108) / 90, 0, 0.8)
    },
    /** Kellergitter, Dachluke, Schreibzimmer. sofort: beim Laden eines Spielstands. */
    schalte(name, sofort) {
      for (const l of leitern) if (l.schloss === name) l.zu = false
      if (name === 'keller') gitter.visible = false
      if (name === 'luke') deckel.rotation.x = -1.9
      if (name === 'schreibtuer') {
        tuerSperre.aus = true
        tuerZiel = 1.5
        if (sofort) tuer.rotation.y = tuerZiel
      }
    },
    update(t, pos, bildhoehe) {
      welt.y = pos.y
      const unten = imKanal(pos.y)
      const drin = bau.deckeBei(pos.x, pos.z, pos.y) < Infinity
      land.update(t, pos, drin && !unten ? 0.4 : 0)
      if (unten) land.himmelslicht.intensity *= 1.5
      land.licht.intensity = unten ? 0 : sonne
      szene.fog.color.lerp(unten ? nebelUnten : nebelOben, 0.1)
      szene.fog.density = lerp(szene.fog.density, unten ? 0.022 : 0.0052, 0.1)
      feuer.update(t, pos, bildhoehe)
      fall(t)
      dunst(t)
      wolken(t)
      tuer.rotation.y += (tuerZiel - tuer.rotation.y) * 0.06
    },
    ende() {
      land.umgebung.dispose()
    },
  }
  return welt
}

/** Satteldach mit First entlang x. */
function satteldachQuer(b, t, f) {
  const geo = new THREE.CylinderGeometry(0.01, 1, 1, 4, 1, true).rotateY(Math.PI / 4)
  return geo.scale(b / Math.SQRT2, f, t / Math.SQRT2).translate(0, f / 2, 0)
}
