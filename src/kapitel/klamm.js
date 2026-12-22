// Gelände von Kapitel 4: ein Gebirge, aus dem Tal, Schlucht und Plateaus herausgeschnitten sind.
// Reine Rechnung ohne Three.js, damit die Kapiteldaten den Bergpfad daraus ableiten können.

const smooth = (x, a, b) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Höhe des Burgplateaus und des Vorplatzes. */
export const BURG_Y = 24

// Linienzüge: x, z, Bodenhöhe, halbe Breite
const TAL = [
  ...[170, 150, 130, 110, 90, 70, 50].map((z) => [8 * Math.sin(z * 0.03), z, 2 + (150 - z) * 0.03, 22]),
  [6, 30, 5.6, 22], [4, 14, 13, 18], [1, 0, 21, 15], [0, -4, BURG_Y, 14], [0, -10, BURG_Y, 14],
]
/** Der alte Grubengang mit der Höhe seiner Decke: von der Mine bis an den Kerker. */
export const GANGPROFIL = [[-95, -27, 30], [-84, -36, 30], [-72, -48, 29], [-62, -62, 28], [-54, -76, 27], [-50, -85.5, 25.5], [-37.6, -85.5, BURG_Y]]

// Rechtecke: x0, x1, z0, z1, Höhe, Steilheit der Wände
const FLAECHEN = [
  [-49, 49, -122, -28, BURG_Y, 2.5], // Burgfelsen
  [-102, -78, -38, -8, 30, 2], // Mine
  [-78, -49, -90, -36, 28, 2], // Westsattel
]
export const KLUFT = { x0: -78, x1: 62, z0: -27, z1: -16, y: -18, steil: 7, nord: 14 }
const STOLLEN = { x: 31, z: 74, r: 6.5, y: 6.2 }

function strecke(punkte, x, z) {
  let best = { d: Infinity, y: 0, halb: 0 }
  for (let i = 1; i < punkte.length; i++) {
    const [ax, az, ay, ah] = punkte[i - 1]
    const [bx, bz, by, bh] = punkte[i]
    const [dx, dz] = [bx - ax, bz - az]
    const f = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
    const d = Math.hypot(x - ax - dx * f, z - az - dz * f)
    if (d < best.d) best = { d, y: ay + (by - ay) * f, halb: (ah ?? 0) + ((bh ?? 0) - (ah ?? 0)) * f }
  }
  return best
}

const fels = (x, z) => 1.4 * Math.sin(x * 0.5 + z * 0.3) + 0.9 * Math.sin(x * 0.93 - z * 0.71) + 0.5 * Math.sin(z * 1.7 + x * 0.2)

/** Das Gebirge ohne den Bergpfad. */
export function berg(x, z) {
  const weit = Math.hypot(x, z)
  let h = 52 + 9 * Math.sin(x * 0.045 + 1) * Math.cos(z * 0.04 + 0.5) + 5 * Math.sin(x * 0.11 + z * 0.07) + 2.5 * Math.sin(z * 0.19 - x * 0.15)
  h += Math.max(0, weit - 110) * 0.35
  const schneide = (boden, abstand, steil) => {
    const ueber = Math.max(0, abstand)
    h = Math.min(h, boden + ueber * steil + fels(x, z) * Math.min(1, ueber / 3))
  }
  const t = strecke(TAL, x, z)
  schneide(t.y + Math.sin(x * 0.3) * Math.cos(z * 0.25) * 0.15, t.d - t.halb, 1.5)
  for (const [x0, x1, z0, z1, y, steil] of FLAECHEN) schneide(y, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)), steil)
  const k = KLUFT
  // Die Nordwand unter der Burg fällt fast senkrecht ab.
  schneide(k.y, Math.hypot(Math.max(k.x0 - x, 0, x - k.x1), Math.max(k.z0 - z, 0, z - k.z1)), z < k.z0 ? k.nord : k.steil)
  const g = strecke(GANGPROFIL, x, z)
  schneide(g.y, g.d - 3.5, 1.5)
  schneide(STOLLEN.y, Math.hypot(x - STOLLEN.x, z - STOLLEN.z) - STOLLEN.r, 1.4)
  return h
}

// Der Bergpfad: im Tal an der Westwand hinauf, dann an der Kante der Schlucht nach Westen.
const STEIGUNG = [[112, 3.4], [92, 7], [72, 11], [52, 15], [32, 19], [14, 23], [2, 25.5]]
const WESTWAERTS = [[-30, 27], [-44, 28.5], [-58, 29.5], [-70, 30]]

/** Wo der Pfad 1,2 m in die Felswand geschnitten ist: von der Mitte aus nach Westen gesucht. */
function anDerWand(z, y) {
  for (let x = 0; x > -80; x -= 0.25) if (berg(x, z) >= y + 1.2) return x
  return -30
}
function anDerKante(x, y) {
  for (let z = -12; z < 30; z += 0.25) if (berg(x, z) >= y + 1.2) return z
  return 0
}

export const BERGPFAD = [
  ...STEIGUNG.map(([z, y]) => [Math.round(anDerWand(z, y) * 10) / 10, z, y]),
  ...WESTWAERTS.map(([x, y]) => [x, Math.round(anDerKante(x, y) * 10) / 10, y]),
  [-80, -14, 30],
  [-88, -20, 30],
]

/** Das ganze Gelände: Gebirge mit eingeschnittenem Pfad. */
export function grund(x, z) {
  const h = berg(x, z)
  const p = strecke(BERGPFAD, x, z)
  return p.d > 2.7 ? h : h + (p.y - h) * (1 - smooth(p.d, 1.7, 2.7))
}
