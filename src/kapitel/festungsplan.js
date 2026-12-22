// Grundriss von Nachtfels, reine Rechnung. Norden ist -z, Maße in ganzen Metern. Felder wie in palastplan.js.
// gitter: Durchgang ohne Decke, in dem ein Tor aus Eisenstäben hängt.

export const TIEF = -6
export const MAUER = { x: 62, z0: -96, z1: 83.4, innen: 80, hoch: 8 }
export const GRABEN = { z0: 83.6, z1: 94.4 }
/** Umgestürzter Baum über dem Graben. */
export const STAMM = { x: -46, z0: 83.4, z1: 95.6 }
export const imBurghof = (x, z) => Math.abs(x) < MAUER.x + 1 && z > MAUER.z0 - 1 && z < MAUER.z1

export const RAEUME = [
  { id: 'vorhof', r: [-34, 44, 34, 80], offen: true, h: 8, n: 4.6, wand: 'burg', boden: 'pflaster' },
  { id: 'kaserne', r: [36, 56, 56, 78], h: 5, wand: 'burg', boden: 'dielen' },
  { id: 'waffenlager', r: [-56, 56, -36, 78], h: 5, wand: 'burg', boden: 'platten' },
  { id: 'lagerhaus', r: [36, 44, 52, 54], h: 4, wand: 'burg', boden: 'platten' },
  { id: 'innenhof', r: [-26, 12, 26, 42], offen: true, h: 10, s: 4.6, wand: 'fassade', boden: 'pflaster' },
  { id: 'schmiede', r: [-46, 18, -28, 36], h: 5, wand: 'burg', boden: 'platten' },
  { id: 'wachhalle', r: [28, 18, 46, 36], h: 5, wand: 'burg', boden: 'dielen' },
  { id: 'vorhalle', r: [-14, -8, 14, 10], h: 10, wand: 'schwarz', boden: 'spiegel' },
  { id: 'kammer', r: [-34, -10, -16, 8], h: 7, wand: 'holz', boden: 'dielen' },
  { id: 'geheim', r: [-32, -22, -18, -12], h: 3, wand: 'burg', boden: 'platten' },
  { id: 'schatz', r: [16, -10, 34, 8], h: 6, wand: 'burg', boden: 'platten' },
  { id: 'rittersaal', r: [-14, -40, 14, -10], h: 12, wand: 'schwarz', boden: 'spiegel' },
  { id: 'ruestkammer', r: [16, -34, 34, -14], h: 7, wand: 'burg', boden: 'platten' },
  { id: 'thron', r: [-18, -92, 18, -42], h: 18, wand: 'schwarz', boden: 'schwarzspiegel' },
]

const tuer = (x0, z0, x1, z1, h, mehr) => ({ r: [x0, z0, x1, z1], h, tuer: true, wand: 'burg', boden: 'platten', ...mehr })
export const TUEREN = [
  tuer(34, 66, 36, 68, 3),
  tuer(-36, 66, -34, 68, 3),
  tuer(34, 48, 36, 50, 3),
  tuer(-3, 42, 3, 44, 4.6, { gitter: true, schloss: 'gittertor', art: 'gitter', boden: 'pflaster' }),
  tuer(-28, 26, -26, 28, 3),
  tuer(26, 26, 28, 28, 3),
  tuer(-3, 10, 3, 12, 6, { schloss: 'portal', art: 'tor' }),
  tuer(-16, 0, -14, 2, 3),
  tuer(14, 0, 16, 2, 3, { schloss: 'schatz', art: 'eisen' }),
  tuer(-26, -12, -24, -10, 2.6, { schloss: 'regal', art: 'regal' }),
  tuer(-2, -10, 2, -8, 5),
  tuer(14, -26, 16, -24, 3.4),
  tuer(-3, -42, 3, -40, 6, { schloss: 'throntor', art: 'gold' }),
]

/** Unter der Festung: Tunnel vom Friedhof, Verlies mit Zellen, Gruft und der Weg zur Schatzkammer. */
export const ZELLEN = [[-18, -13], [-11, -6], [6, 11], [13, 18]]
export const UNTEN = [
  { id: 'gang1', r: [-44, 64, -40, 121], h: 3.4, gang: true },
  { id: 'gang2', r: [-40, 64, -20, 68], h: 3.4, gang: true },
  { id: 'verlies', r: [-20, 48, 20, 72], h: 3.4, saeulen: [[-10, 60], [0, 60], [10, 60]] },
  ...ZELLEN.map(([a, b], i) => ({ id: `zelle${i}`, r: [a, 42, b, 48], h: 3.4 })),
  { id: 'gang3', r: [20, 59, 22, 62], h: 3.4 },
  { id: 'wachstube', r: [22, 54, 34, 66], h: 3.4 },
  { id: 'gang4', r: [-2, 24, 2, 48], h: 3.4, gang: true },
  { id: 'gruft', r: [-12, 6, 12, 24], h: 3.4, saeulen: [[-6, 10], [6, 10], [-6, 20], [6, 20]] },
  { id: 'gang5', r: [12, 12, 26, 16], h: 3.4, gang: true },
  { id: 'gang6', r: [22, -3, 26, 12], h: 3.4, gang: true },
]

const schacht = (unten, oben, mehr) => ({ unten, oben, y0: TIEF, y1: 0, ...mehr })
export const LEITERN = [
  schacht([-42, 118.6], [-42, 116.8], { hinab: 'In den Tunnel unter der Kapelle steigen', hinauf: 'Zur Kapelle hinaufsteigen' }),
  schacht([28, 64], [28, 62.2], { hinab: 'Ins Verlies hinabsteigen', hinauf: 'In den Vorhof hinaufsteigen' }),
  schacht([24, -1], [24, 0.8], { hinab: 'In den Gang zur Gruft steigen', hinauf: 'Durch die Falltür steigen' }),
  { unten: [STAMM.x, 84.2], oben: [STAMM.x, 81.8], y0: 0, y1: MAUER.hoch, hinauf: 'An den Ranken zum Wehrgang klettern', hinab: 'Hinabklettern', ranken: true },
  { unten: [-14, 79.5], oben: [-14, 81], y0: 0, y1: MAUER.hoch, hinauf: 'Zum Wehrgang hinaufsteigen', hinab: 'In den Vorhof hinabsteigen' },
  { unten: [16, 79.5], oben: [16, 81], y0: 0, y1: MAUER.hoch, hinauf: 'Zum Wehrgang hinaufsteigen', hinab: 'In den Vorhof hinabsteigen' },
]
