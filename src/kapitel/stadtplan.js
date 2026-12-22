// Grundriss von Valenfurt, reine Rechnung: Häuserzeilen, Dächer, Planken, Leitern und Kanalisation.
// Die Kapiteldaten holen sich hier die Dachhöhen für Truhen und Wachen. Norden ist -z, Maße in Metern.

import { zufall } from '../three/helfer.js'

const O = Math.PI / 2
const N = Math.PI

/** Mitte der Stadtmauer in x und z, Höhe des Wehrgangs. */
export const STADT = { x: 98, z: 94, wehrgang: 8 }
export const inDerStadt = (x, z) => Math.abs(x) < STADT.x && Math.abs(z) < STADT.z + 4

/**
 * Häuserzeilen: a, b sind die Enden der Straßenfront, d die Blickrichtung (0 = Süden, O = Osten), t die Tiefe.
 * stil: burg (Hauptstraße), stadt, reich, arm. h: Traufhöhe, sonst zufällig. begeh: alle Dächer begehbar.
 */
const ZEILEN = [
  // Königsstraße
  { a: [-7, 87], b: [-7, 51], d: O, t: 8, stil: 'burg' },
  { a: [7, 51], b: [7, 87], d: -O, t: 8, stil: 'burg' },
  { a: [-7, 41], b: [-7, 30], d: O, t: 8, stil: 'burg' },
  { a: [7, 30], b: [7, 41], d: -O, t: 8, stil: 'burg' },
  { a: [-7, -24], b: [-7, -35.5], d: O, t: 8, stil: 'burg' },
  { a: [7, -35.5], b: [7, -24], d: -O, t: 8, stil: 'burg' },
  { a: [-7, -45], b: [-7, -84], d: O, t: 7, stil: 'burg' },
  { a: [7, -84], b: [7, -45], d: -O, t: 7, stil: 'burg' },
  // Marktplatz
  { a: [21, 11], b: [21, 27.5], d: -O, t: 8, stil: 'burg' },
  { a: [-21, 0], b: [-21, -13], d: O, t: 8, stil: 'burg' },
  { a: [21, -13], b: [21, 0], d: -O, t: 8, stil: 'burg' },
  { a: [-20, -15], b: [-7.6, -15], d: 0, t: 8, stil: 'stadt' },
  { a: [7.6, -15], b: [20, -15], d: 0, t: 8, stil: 'stadt' },
  // Hinter der Königsstraße im Südwesten
  { a: [-17.6, 50], b: [-46, 50], d: N, t: 7, stil: 'stadt' },
  { a: [-47, 86], b: [-47, 58.5], d: -O, t: 7, stil: 'arm' },
  { a: [-19, 78], b: [-38, 78], d: N, t: 7, stil: 'arm' },
  { a: [-46, 42], b: [-17, 42], d: 0, t: 6, stil: 'stadt' },
  { a: [-47, 34], b: [-47, 12], d: -O, t: 7, stil: 'stadt' },
  // Wohnviertel im Südosten
  { a: [46, 50], b: [17.6, 50], d: N, t: 7, stil: 'stadt', h: 6, begeh: true },
  { a: [47, 58.5], b: [47, 86], d: O, t: 7, stil: 'stadt' },
  { a: [38, 76], b: [19, 76], d: N, t: 7, stil: 'stadt' },
  { a: [17, 42], b: [46, 42], d: 0, t: 6, stil: 'stadt', h: 6, begeh: true },
  { a: [47, 12], b: [47, 34], d: O, t: 7, stil: 'stadt' },
  { a: [53, 41], b: [53, 12], d: -O, t: 7, stil: 'stadt' },
  { a: [61.5, 42], b: [88, 42], d: 0, t: 7, stil: 'stadt' },
  { a: [88, 10.5], b: [62, 10.5], d: N, t: 7, stil: 'stadt' },
  { a: [53, 86], b: [53, 52], d: -O, t: 7, stil: 'stadt' },
  { a: [87, 50], b: [61.5, 50], d: N, t: 7, stil: 'stadt' },
  { a: [62, 76], b: [87, 76], d: 0, t: 7, stil: 'stadt' },
  // Armenviertel
  { a: [-53, 52], b: [-53, 86], d: O, t: 6, stil: 'arm' },
  { a: [-62, 50], b: [-87, 50], d: N, t: 6, stil: 'arm' },
  { a: [-86, 68], b: [-63, 68], d: 0, t: 6, stil: 'arm' },
  { a: [-63, 79], b: [-86, 79], d: N, t: 6, stil: 'arm' },
  // Handwerkerviertel
  { a: [-53, 12], b: [-53, 41], d: O, t: 7, stil: 'stadt' },
  { a: [-88, 42], b: [-61.5, 42], d: 0, t: 7, stil: 'stadt' },
  { a: [-46, 1.5], b: [-30.5, 1.5], d: 0, t: 7, stil: 'stadt' },
  { a: [-47, -7], b: [-47, -27], d: -O, t: 7, stil: 'stadt' },
  { a: [-17, -36], b: [-46, -36], d: N, t: 7, stil: 'stadt' },
  { a: [-53, -35], b: [-53, 0], d: O, t: 7, stil: 'stadt' },
  { a: [-88, 1.5], b: [-61.5, 1.5], d: 0, t: 7, stil: 'stadt' },
  { a: [-61.5, -36], b: [-88, -36], d: N, t: 7, stil: 'stadt' },
  // Rund um die Kathedrale
  { a: [-53, -83], b: [-53, -45], d: O, t: 7, stil: 'burg' },
  { a: [-88, -44], b: [-61.5, -44], d: 0, t: 7, stil: 'stadt' },
  // Viertel der Ratsherren
  { a: [30.5, 1.5], b: [46, 1.5], d: 0, t: 8, stil: 'reich' },
  { a: [47, -27], b: [47, -8], d: O, t: 8, stil: 'reich' },
  { a: [46, -36], b: [17, -36], d: N, t: 7, stil: 'reich' },
  { a: [53, 0], b: [53, -35], d: -O, t: 8, stil: 'reich' },
  { a: [62.5, 1.5], b: [88, 1.5], d: 0, t: 8, stil: 'reich' },
  { a: [88, -36], b: [62.5, -36], d: N, t: 8, stil: 'reich' },
  { a: [47, -83], b: [47, -45], d: O, t: 8, stil: 'reich', h: 6, begeh: true },
  { a: [53, -45], b: [53, -83], d: -O, t: 8, stil: 'reich' },
  { a: [62.5, -44], b: [88, -44], d: 0, t: 8, stil: 'reich' },
]

const TRAUFE = { burg: [6, 6.9, 7.8, 8.7], stadt: [5.1, 6, 6, 6.9], reich: [6, 6.9, 7.8], arm: [2.8, 3.4, 5.2] }

/** Jedes Haus: Mitte x, z, Drehung d, Breite b, Tiefe t, Traufe h, First first (über der Traufe), begeh: Dach begehbar. */
export const HAEUSER = ZEILEN.flatMap((zeile, nr) => {
  const r = zufall(700 + nr * 13)
  const [ax, az] = zeile.a
  const [bx, bz] = zeile.b
  const laenge = Math.hypot(bx - ax, bz - az)
  const n = Math.max(1, Math.round(laenge / (zeile.stil === 'arm' ? 6 : 8)))
  const teile = Array.from({ length: n }, () => 1 + (r() - 0.5) * 0.35)
  const summe = teile.reduce((s, v) => s + v, 0)
  let bei = 0
  return teile.map((v) => {
    const b = (v / summe) * laenge
    const f = (bei + b / 2) / laenge
    bei += b
    const traufen = TRAUFE[zeile.stil]
    const h = zeile.h ?? traufen[Math.floor(r() * traufen.length)]
    const begeh = zeile.begeh || r() < (zeile.stil === 'burg' ? 0.3 : 0.5)
    return {
      stil: zeile.stil, d: zeile.d, b, t: zeile.t, h, begeh,
      first: begeh ? 1.7 : zeile.stil === 'arm' ? 2.6 : 4.2 + r() * 1.8,
      x: ax + (bx - ax) * f - (Math.sin(zeile.d) * zeile.t) / 2,
      z: az + (bz - az) * f - (Math.cos(zeile.d) * zeile.t) / 2,
      laden: zeile.stil === 'burg' || (zeile.stil === 'stadt' && r() < 0.35),
      balkon: h > 5.5 && zeile.stil !== 'arm' && r() < 0.5,
    }
  })
})

/** Höhe des Hausdachs über x, z, oder null. */
export function dachHoehe(x, z) {
  for (const q of HAEUSER) {
    const [dx, dz] = [x - q.x, z - q.z]
    const lx = dx * Math.cos(q.d) - dz * Math.sin(q.d)
    const lz = dx * Math.sin(q.d) + dz * Math.cos(q.d)
    if (Math.abs(lx) <= q.b / 2 && Math.abs(lz) <= q.t / 2) return q.h + q.first * (1 - Math.abs(lz) / (q.t / 2))
  }
  return null
}

/** Die Ratskanzlei: Mitte, Breite, Tiefe, Höhe des flachen Dachs. */
export const KANZLEI = { x: 26, z: -64, b: 20, t: 18, h: 6 }
export const KATHEDRALE = { x: -30, z: -67, b: 14, t: 34 }

/** Planken von Dach zu Dach mit der Höhe ihrer Enden. */
export const PLANKEN = [
  { a: [35, -66], b: [40.6, -66], y0: 6.02, y1: 6.7 }, // Häuserzeile der Ratsherren zur Kanzlei
  { a: [32, 41.4], b: [32, 50.6], y0: 6.36, y1: 6.32 }, // über die Gasse im Wohnviertel
]

const aufsDach = (unten, oben) => ({ unten, oben, y0: 0, y1: dachHoehe(...oben) })
const zurMauer = (unten, oben) => ({ unten, oben, y0: 0, y1: STADT.wehrgang })
/** Leitern an Hauswänden und an der Stadtmauer. */
export const LEITERN = [
  aufsDach([43, -44.2], [43, -46]),
  aufsDach([16.8, 53.5], [18.8, 53.5]),
  aufsDach([46.8, 39], [44.8, 39]),
  zurMauer([-95.8, -24], [-97.8, -24]),
  zurMauer([95.8, -20], [97.8, -20]),
  zurMauer([20, 91.8], [20, 93.8]),
]

// ---------- Kanalisation ----------
export const KANAL = { boden: -6, decke: -2.6 }
/** Gänge und Kammern unter der Stadt: [x0, z0, x1, z1]. */
export const KANAELE = [
  { art: 'gang', r: [-2, -60, 2, 72] },
  { art: 'gang', r: [-74, 44, -2, 48] },
  { art: 'gang', r: [2, 44, 62, 48] },
  { art: 'gang', r: [2, -60, 12, -56] },
  { art: 'gang', r: [-34, -42, -2, -38] },
  { art: 'gang', r: [-34, -48, -30, -42] },
  { art: 'gang', r: [-62, 20, -58, 44] },
  { art: 'raum', r: [-94, 36, -74, 56], saeulen: [[-86, 41], [-79, 41], [-86, 51], [-79, 51]] }, // Schwarzmarkt
  { art: 'raum', r: [62, 38, 78, 54] }, // Versteck
  { art: 'raum', r: [12, -66, 28, -52], saeulen: [[16, -62], [24, -62], [24, -56]] }, // Keller der Kanzlei
  { art: 'raum', r: [-42, -66, -22, -48], saeulen: [[-37, -60], [-27, -60], [-37, -53], [-27, -53]] }, // Krypta
  { art: 'raum', r: [-12, -4, 12, 18], saeulen: [[-7, 1], [7, 1], [-7, 7], [7, 7], [-7, 13], [7, 13]] }, // Zisterne unter dem Markt
  { art: 'raum', r: [-68, 6, -52, 20] }, // Diebesnest
]

const schacht = (unten, oben, mehr = {}) => ({
  unten, oben, y0: KANAL.boden, y1: 0, hinab: 'In die Kanalisation steigen', hinauf: 'Zur Straße hinaufsteigen', ...mehr,
})
/** Schächte in die Kanalisation. schloss: verriegelt, bis dieser Schalter betätigt ist. */
export const SCHAECHTE = [
  schacht([-70, 47.4], [-70, 45.8]),
  schacht([-40, 47.4], [-40, 45.8]),
  schacht([40, 47.4], [40, 45.8]),
  schacht([1.4, -30], [-0.4, -30]),
  schacht([1.4, 66], [-0.4, 66]),
  schacht([-36, -65.2], [-35.4, -63.8], { hinab: 'In die Krypta steigen', hinauf: 'In die Kathedrale steigen' }),
  schacht([18, -55.8], [18, -57.4], { schloss: 'keller', hinab: 'In den Keller steigen', hinauf: 'In die Ratskanzlei steigen' }),
]
/** Die Luke im Dach der Kanzlei führt ins Archiv. */
export const LUKE = { unten: [29, -68.6], oben: [29, -70.2], y0: 0, y1: KANZLEI.h, schloss: 'luke', hinab: 'Durch die Luke hinabsteigen', hinauf: 'Aufs Dach steigen' }
