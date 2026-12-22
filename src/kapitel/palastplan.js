// Grundriss des Königspalasts, reine Rechnung: Räume, Türen und die Wände dazwischen. Norden ist -z, Maße in ganzen Metern.

/** Außenmauer des Palasts. hoch: Traufhöhe. */
export const PALAST = { x0: -61, x1: 61, z0: -92, z1: 35, hoch: 12 }
export const TIEF = -6
export const imPalast = (x, z) => Math.abs(x) < 61.5 && z > -92.5 && z < 36

/**
 * r: [x0, z0, x1, z1]. h: Deckenhöhe, bei offenen Höfen die Höhe der Mauern (n: abweichend im Norden).
 * wand, boden: Material. fenster: Seite mit Mondlichtfenstern.
 */
export const RAEUME = [
  { id: 'garten', r: [-60, 36, 60, 96], offen: true, h: 5, n: 12, wand: 'fassade' },
  { id: 'halle', r: [-12, 20, 12, 34], h: 9, wand: 'marmor', boden: 'spiegel' },
  { id: 'kueche', r: [-36, 20, -14, 34], h: 5, wand: 'stein', boden: 'platten' },
  { id: 'diener', r: [-58, 20, -38, 34], h: 5, wand: 'putz', boden: 'dielen', fenster: 'w' },
  { id: 'waffen', r: [14, 20, 36, 34], h: 5, wand: 'stein', boden: 'platten' },
  { id: 'wachstube', r: [38, 20, 58, 34], h: 5, wand: 'stein', boden: 'dielen', fenster: 'o' },
  { id: 'galerie', r: [-6, -18, 6, 18], h: 9, wand: 'marmor', boden: 'spiegel' },
  { id: 'westhof', r: [-34, -18, -8, 18], offen: true, h: 12, wand: 'fassade', boden: 'hof' },
  { id: 'osthof', r: [8, -18, 34, 18], offen: true, h: 12, wand: 'fassade', boden: 'hof' },
  { id: 'bibliothek', r: [-58, -16, -36, 18], h: 9, wand: 'holz', boden: 'dielen', fenster: 'w' },
  { id: 'bankett', r: [36, -16, 58, 18], h: 9, wand: 'marmor', boden: 'spiegel', fenster: 'o' },
  { id: 'geheim1', r: [-58, -20, -38, -18], h: 3, wand: 'stein', boden: 'platten' },
  { id: 'geheim2', r: [-32, -34, -18, -32], h: 3, wand: 'stein', boden: 'platten' },
  { id: 'vorhalle', r: [-14, -32, 14, -20], h: 9, wand: 'marmor', boden: 'spiegel' },
  { id: 'korrw', r: [-34, -30, -16, -26], h: 5, wand: 'putz', boden: 'dielen' },
  { id: 'flurw', r: [-38, -76, -34, -22], h: 5, wand: 'putz', boden: 'dielen' },
  { id: 'koenig', r: [-58, -44, -40, -22], h: 6, wand: 'holz', boden: 'dielen', fenster: 'w' },
  { id: 'prinzessin', r: [-58, -64, -40, -46], h: 6, wand: 'putz', boden: 'dielen', fenster: 'w' },
  { id: 'turm', r: [-58, -82, -40, -66], h: 7, wand: 'stein', boden: 'platten', fenster: 'w' },
  { id: 'besprechung', r: [-32, -50, -18, -36], h: 5, wand: 'holz', boden: 'dielen' },
  { id: 'thron', r: [-16, -82, 16, -34], h: 16, wand: 'schwarz', boden: 'schwarzspiegel' },
  { id: 'korro', r: [16, -30, 34, -26], h: 5, wand: 'putz', boden: 'dielen' },
  { id: 'fluro', r: [34, -76, 38, -22], h: 5, wand: 'putz', boden: 'dielen' },
  { id: 'rat', r: [40, -44, 58, -22], h: 6, wand: 'holz', boden: 'dielen', fenster: 'o' },
  { id: 'kanzler', r: [40, -64, 58, -46], h: 6, wand: 'holz', boden: 'dielen', fenster: 'o' },
  { id: 'kapelle', r: [40, -82, 58, -66], h: 8, wand: 'marmor', boden: 'platten', fenster: 'o' },
  { id: 'schatz', r: [18, -50, 32, -36], h: 5, wand: 'stein', boden: 'platten' },
  { id: 'koenigsgang', r: [-4, -88, 4, -84], h: 3, wand: 'stein', boden: 'platten' },
]

/** Durchgänge zwischen den Räumen. schloss: geschlossen, bis der Schalter betätigt ist. art: Aussehen der Tür. */
const tuer = (x0, z0, x1, z1, h, mehr) => ({ r: [x0, z0, x1, z1], h, tuer: true, wand: 'marmor', boden: 'platten', ...mehr })
export const TUEREN = [
  tuer(-3, 96, 3, 97, 4.4, { schloss: 'gartentor', art: 'tor', wand: 'fassade' }),
  tuer(-2, 34, 2, 36, 4.5),
  tuer(-2, 18, 2, 20, 4.5),
  tuer(-14, 26, -12, 28, 3),
  tuer(12, 26, 14, 28, 3),
  tuer(-38, 26, -36, 28, 2.6),
  tuer(-26, 34, -24, 36, 2.6),
  tuer(36, 26, 38, 28, 2.6),
  tuer(-22, 18, -20, 20, 2.6),
  tuer(20, 18, 22, 20, 2.6),
  tuer(-8, -2, -6, 2, 4),
  tuer(6, -2, 8, 2, 4),
  tuer(-36, -2, -34, 2, 4),
  tuer(34, -2, 36, 2, 4),
  tuer(-2, -20, 2, -18, 4.5),
  tuer(-16, -29, -14, -27, 3),
  tuer(14, -29, 16, -27, 3),
  tuer(-40, -34, -38, -32, 3),
  tuer(-40, -56, -38, -54, 3),
  tuer(-34, -44, -32, -42, 3),
  tuer(38, -34, 40, -32, 3),
  tuer(38, -56, 40, -54, 3),
  tuer(38, -74, 40, -72, 3),
  tuer(-49, -18, -47, -16, 2.6, { schloss: 'regal', art: 'regal', wand: 'stein' }),
  tuer(-51, -22, -49, -20, 2.6, { schloss: 'koenigsbild', art: 'bild', wand: 'stein' }),
  tuer(-26, -32, -24, -30, 2.6, { schloss: 'gemaelde', art: 'bild', wand: 'stein' }),
  tuer(-40, -74, -38, -72, 3, { schloss: 'turm', art: 'eisen' }),
  tuer(32, -44, 34, -42, 3, { schloss: 'schatz', art: 'eisen' }),
  tuer(-2, -34, 2, -32, 5, { schloss: 'thronsaal', art: 'gold' }),
  tuer(-1, -84, 1, -82, 2.6, { schloss: 'koenigsgang', art: 'gold' }),
]

/** Unter dem Palast: Weinkeller mit Abfluss nach Westen, Fluchtweg der Könige bis zur Bootsgrotte. */
export const UNTEN = [
  { id: 'weinkeller', r: [-36, 20, -14, 34], h: 3.4, saeulen: [[-29, 27], [-22, 27]] },
  { id: 'abfluss', r: [-82, 24, -36, 28], h: 3.4, gang: true },
  { id: 'flucht1', r: [-2, -100, 2, -84], h: 3.4, gang: true },
  { id: 'gruft', r: [-14, -114, 14, -100], h: 3.4, saeulen: [[-7, -104], [7, -104], [-7, -110], [7, -110]] },
  { id: 'flucht2', r: [14, -109, 38, -105], h: 3.4, gang: true },
  { id: 'flucht3', r: [34, -105, 38, -70], h: 3.4, gang: true },
  { id: 'grotte', r: [22, -70, 52, -46], h: 3.4, saeulen: [[29, -64], [29, -52]] },
]

const schacht = (unten, oben, mehr) => ({ unten, oben, y0: TIEF, y1: 0, ...mehr })
export const LEITERN = [
  { unten: [-62.6, 70], oben: [-60.5, 70], y0: 0, y1: 5, hinauf: 'An den Rosenranken hinaufklettern', hinab: 'Hinabklettern' },
  schacht([-79, 26], [-79, 24.4], { hinab: 'In den Abfluss steigen', hinauf: 'Ins Freie steigen' }),
  schacht([-17, 23], [-17, 24.6], { hinab: 'In den Weinkeller steigen', hinauf: 'In die Küche steigen' }),
  schacht([1.4, -86], [-0.4, -86], { hinab: 'In den Fluchtweg der Könige steigen', hinauf: 'In den Palast steigen' }),
]

/**
 * Wandstücke eines Grundrisses: { raum, seite, x, z, b, t, y0, y1, nx, nz, l, quer }.
 * nx, nz zeigt von der Wand in den Raum. Über Durchgängen bleibt ein Sturz stehen (y0 > 0).
 */
export function waende(raeume, dicke = 0.5) {
  const [xs, zs] = [raeume.flatMap(({ r }) => [r[0], r[2]]), raeume.flatMap(({ r }) => [r[1], r[3]])]
  const [x0, z0] = [Math.min(...xs) - 2, Math.min(...zs) - 2]
  const [B, T] = [Math.max(...xs) + 2 - x0, Math.max(...zs) + 2 - z0]
  const wem = new Int16Array(B * T).fill(-1)
  raeume.forEach(({ r }, n) => {
    for (let z = r[1]; z < r[3]; z++) for (let x = r[0]; x < r[2]; x++) wem[(z - z0) * B + x - x0] = n
  })
  const bei = (x, z) => wem[(z - z0) * B + x - x0]
  const liste = []
  for (const raum of raeume) {
    const [ax, az, bx, bz] = raum.r
    for (const [seite, nx, nz] of [['n', 0, 1], ['s', 0, -1], ['w', 1, 0], ['o', -1, 0]]) {
      const quer = nz !== 0
      const [von, bis] = quer ? [ax, bx] : [az, bz]
      const fest = { n: az, s: bz, w: ax, o: bx }[seite]
      const aussen = seite === 'n' || seite === 'w' ? fest - 1 : fest
      // Ab welcher Höhe steht hier Wand? 0: ganz, null: offen.
      const art = (v) => {
        const m = quer ? bei(v, aussen) : bei(aussen, v)
        if (m < 0) return 0
        return raeume[m].tuer && !raum.tuer ? raeume[m].h : null
      }
      let ab = von
      for (let v = von + 1; v <= bis; v++) {
        if (v < bis && art(v) === art(ab)) continue
        const y0 = art(ab)
        if (y0 !== null) {
          const [m, l] = [(ab + v) / 2, v - ab]
          const d = fest - ((quer ? nz : nx) * dicke) / 2
          liste.push({ raum, seite, x: quer ? m : d, z: quer ? d : m, b: quer ? l : dicke, t: quer ? dicke : l, y0, y1: raum[seite] ?? raum.h, nx, nz, l, quer })
        }
        ab = v
      }
    }
  }
  return liste
}
