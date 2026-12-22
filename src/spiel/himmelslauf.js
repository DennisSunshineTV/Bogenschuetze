import * as THREE from 'three'
import { flocken, regen, scheinTextur } from '../three/helfer.js'
import { RAUCHLICHT } from './feuer.js'
import { fensterGlanz } from './grafik.js'

const { damp, lerp, clamp, smoothstep } = THREE.MathUtils
const STUNDE = 75 // Sekunden je Spielstunde, ein Tag dauert also eine halbe Stunde

/**
 * Tag, Nacht und Wetter für jedes Gebiet. Jede Karte behält zu ihrer Stunde genau das Licht, für das sie gebaut ist;
 * von dort aus wandern Sonne, Farben und Helligkeit im Verhältnis weiter.
 * wetter: was hier vorkommt, das erste gilt beim Betreten. eigen: die Karte hat eigenen Regen. sekunden: Tempo der Uhr,
 * solange die Geschichte des Kapitels läuft.
 */
const GEBIETE = {
  0: { stunde: 19, wetter: ['klar', 'wolkig', 'klar', 'nebel', 'regen', 'sturm', 'klar', 'schnee'] },
  1: { stunde: 18.5, wetter: ['klar', 'wolkig', 'nebel', 'regen', 'sturm'] },
  2: { stunde: 21, wetter: ['klar', 'nebel', 'regen', 'wolkig', 'schnee'] },
  3: { stunde: 8, wetter: ['klar', 'wolkig', 'klar', 'regen', 'nebel', 'sturm'] },
  4: { stunde: 21, wetter: ['regen', 'wolkig', 'schnee', 'regen', 'sturm'], eigen: true },
  5: { stunde: 7, wetter: ['nebel', 'wolkig', 'klar', 'nebel', 'regen'], eigen: true },
  6: { stunde: 22, wetter: ['klar', 'regen', 'wolkig', 'sturm'] },
  7: { stunde: 21, wetter: ['klar', 'regen', 'wolkig', 'nebel', 'gewitter'] },
  8: { stunde: 22, wetter: ['klar', 'wolkig', 'regen', 'sturm'], sekunden: 260 },
  9: { stunde: 7.5, wetter: ['klar', 'wolkig', 'schnee', 'klar', 'nebel', 'regen', 'sturm'] },
  10: { stunde: 22, wetter: ['gewitter', 'wolkig', 'regen', 'sturm', 'gewitter'], sekunden: 220 },
}
// regen, dunst, wolken, schnee, wind: 0 bis 1. name: so heißt das Wetter am Tag, nachts gilt nachtname, wenn es einen gibt.
const LAGE = {
  klar: { regen: 0, dunst: 0, wolken: 0, schnee: 0, wind: 0.1, name: 'Sonnenschein', nachtname: 'Sternklar' },
  wolkig: { regen: 0, dunst: 0.15, wolken: 0.6, schnee: 0, wind: 0.25, name: 'Bewölkt' },
  nebel: { regen: 0, dunst: 1, wolken: 0.4, schnee: 0, wind: 0, name: 'Nebel' },
  regen: { regen: 0.75, dunst: 0.4, wolken: 0.8, schnee: 0, wind: 0.3, name: 'Regen' },
  gewitter: { regen: 1, dunst: 0.35, wolken: 1, schnee: 0, wind: 0.6, name: 'Gewitter' },
  schnee: { regen: 0, dunst: 0.55, wolken: 0.75, schnee: 1, wind: 0.2, name: 'Schneefall' },
  sturm: { regen: 0.08, dunst: 0.1, wolken: 0.7, schnee: 0, wind: 1, name: 'Starker Wind' },
}
const FELDER = ['regen', 'dunst', 'wolken', 'schnee', 'wind']
export const WETTER = LAGE
/** Die Tageszeiten. bis: Stunde, an der die nächste beginnt. */
export const TAGESZEITEN = [
  { name: 'Nacht', bis: 4 },
  { name: 'Morgendämmerung', bis: 6 },
  { name: 'Früher Morgen', bis: 8 },
  { name: 'Morgen', bis: 10 },
  { name: 'Vormittag', bis: 12 },
  { name: 'Mittag', bis: 14 },
  { name: 'Nachmittag', bis: 18 },
  { name: 'Abend', bis: 22 },
  { name: 'Nacht', bis: 24 },
]
export const tageszeitVon = (h) => TAGESZEITEN.find((t) => h < t.bis)?.name ?? 'Nacht'
// Zweimal am Tag lösen sich die Wachen ab: wenn der frühe Morgen beginnt und wenn die Nacht beginnt, jeweils eine knappe halbe Stunde.
const WACHWECHSEL = [[6, 6.4], [22, 22.4]]
// Stunde, Stärke von Sonne oder Mond, ihre Farbe, Himmelsfarbe, Himmelslicht
const TAG = [
  [0, 0.3, 0x9db8ea, [0.09, 0.12, 0.21], 0.3],
  [4.8, 0.3, 0x9db8ea, [0.1, 0.13, 0.22], 0.31],
  [6.3, 0.9, 0xffb478, [0.72, 0.58, 0.55], 0.68],
  [9, 1.45, 0xffe4bc, [0.95, 1, 1.05], 1],
  [12, 1.65, 0xfff4e2, [1, 1.05, 1.12], 1.1],
  [16.5, 1.4, 0xffdca6, [1, 0.97, 0.94], 1],
  [18.8, 0.95, 0xffa468, [0.8, 0.56, 0.46], 0.64],
  [20.6, 0.32, 0x9db8ea, [0.13, 0.16, 0.27], 0.34],
  [24, 0.3, 0x9db8ea, [0.09, 0.12, 0.21], 0.3],
].map(([h, staerke, farbe, himmel, licht]) => ({ h, staerke, farbe: new THREE.Color(farbe), himmel: new THREE.Color(...himmel), licht }))

function schluessel(stunde) {
  const i = Math.max(1, TAG.findIndex((t) => t.h >= stunde))
  const [a, b] = [TAG[i - 1], TAG[i]]
  const f = smoothstep(stunde, a.h, b.h)
  return {
    staerke: lerp(a.staerke, b.staerke, f),
    farbe: a.farbe.clone().lerp(b.farbe, f),
    himmel: a.himmel.clone().lerp(b.himmel, f),
    licht: lerp(a.licht, b.licht, f),
  }
}
const teile = (a, b) => new THREE.Color(clamp(a.r / b.r, 0.05, 7), clamp(a.g / b.g, 0.05, 7), clamp(a.b / b.b, 0.05, 7))
const istNacht = (h) => 1 - smoothstep(h, 5, 7) * (1 - smoothstep(h, 18.6, 20.6))
const ACHSE = new THREE.Vector3(0, 0, 1)
const SCHNEELICHT = new THREE.Color(0.82, 0.86, 0.92)

export class Himmelslauf {
  wert = { regen: 0, dunst: 0, wolken: 0 }
  innen = 0
  blitz = 0
  gemerkt = new Map()

  constructor(spiel, nummer, stunde, frei) {
    this.spiel = spiel
    this.gebiet = GEBIETE[nummer]
    this.anfang = this.gebiet.stunde
    this.stunde = stunde ?? this.anfang
    this.sekunden = frei ? STUNDE : (this.gebiet.sekunden ?? STUNDE)
    this.basis = schluessel(this.anfang)
    const { szene } = spiel.welt
    this.szene = szene
    this.dunstbilder = []
    szene.traverse((o) => {
      if (o.isDirectionalLight) this.sonne = o
      else if (o.isHemisphereLight) this.licht = o
      else if (o.name === 'himmel') this.kuppel = o
      else if (o.name === 'fern') (this.fern ??= []).push(o)
      else if (o.name === 'dunst') this.dunstbilder.push(o)
      else if (o.name === 'sonnenschein') this.schein = o
      else if (o.name === 'regen') this.eigenerRegen = o
      else if (o.name === 'boden' && o.material) (this.boeden ??= []).push(o.material)
      for (const m of [o.material ?? []].flat()) if (m.userData?.nachtglanz) (this.fensterlicht ??= new Set()).add(m)
    })
    if (!this.gebiet.eigen) {
      this.guss = regen(szene, { anzahl: 2000, farbe: 0xa9bccc, deckkraft: 0.3 })
      this.linien = szene.children.at(-1)
      this.linien.visible = false
    }
    // Schnee und vom Sturm gejagtes Laub treiben um die Kamera.
    this.schneeTreiben = flocken(szene, { anzahl: 3200, farbe: 0xffffff, groesse: 0.2, fall: 1.1, name: 'schnee', bild: scheinTextur() })
    this.schneeFlocken = szene.children.at(-1)
    this.laubTreiben = flocken(szene, { anzahl: 420, farbe: 0x8a7434, groesse: 0.13, fall: 0.7, name: 'laub', deckkraft: 0.85 })
    this.laubFlocken = szene.children.at(-1)
    this.windWinkel = Math.random() * Math.PI * 2
    this.windZiel = this.windWinkel
    this.nr = 0
    this.wechselt = 100 + Math.random() * 80
    this.naechsterBlitz = 6
    this.setzeWetter(this.gebiet.wetter[0], true)
  }

  setzeWetter(name, sofort = false) {
    this.lage = name
    // Mit jedem Wetter dreht der Wind ein wenig.
    this.windZiel = (this.windZiel ?? 0) + (Math.random() - 0.5) * 2.2
    if (sofort) {
      this.wert = Object.fromEntries(FELDER.map((k) => [k, LAGE[name][k]]))
      this.naesse = LAGE[name].regen > 0.25 ? 1 : 0
      this.windWinkel = this.windZiel
    }
  }

  get nacht() {
    return istNacht(this.stunde)
  }

  /** Nacht, Morgendämmerung, Früher Morgen, Morgen, Vormittag, Mittag, Nachmittag oder Abend. */
  get tageszeit() {
    return tageszeitVon(this.stunde)
  }

  /** So heißt das Wetter gerade, nachts wird aus Sonnenschein ein sternklarer Himmel. */
  get wettername() {
    const l = LAGE[this.lage]
    return this.nacht > 0.5 && l.nachtname ? l.nachtname : l.name
  }

  /** Die Wachen lösen sich gerade ab. */
  get wachwechsel() {
    return WACHWECHSEL.some(([a, b]) => this.stunde >= a && this.stunde < b)
  }

  /** Nacht und Morgendämmerung: Wer nur nachts schläft, liegt von 22 bis 6 Uhr. */
  get schlafenszeit() {
    return this.stunde >= 22 || this.stunde < 6
  }

  /** Nach dem Wechsel um 22 Uhr übernimmt die Nachtwache und geht ihre Runden andersherum, bis 6 Uhr. */
  get nachtwache() {
    return this.stunde >= 22.2 || this.stunde < 6.2
  }

  /** Wind in m/s als Richtung über den Boden, drinnen und unter Dächern still. */
  get windVektor() {
    const v = this.wert.wind * 11 * (1 - this.innen)
    return { x: Math.sin(this.windWinkel) * v, z: Math.cos(this.windWinkel) * v }
  }

  /** Sichtweite der Wachen gegenüber dem gewohnten Licht dieses Gebiets. Nebel, Regen und Schnee verschlucken viel. */
  get sicht() {
    const s = (n) => 1 - 0.28 * n
    const { dunst, regen, schnee } = this.wert
    return clamp(s(this.nacht) / s(istNacht(this.anfang)), 0.7, 1.15) * (1 - 0.3 * Math.max(dunst, regen, 0.85 * schnee) * (this.gebiet.eigen ? 0.4 : 1))
  }

  /** Wie stark Wetter Geräusche schluckt: Regen prasselt, Wind heult, Schnee dämpft. 1: gar nicht. */
  get stille() {
    const { regen, wind, schnee } = this.wert
    const donner = this.spiel.zeit < (this.grollt ?? 0) ? 0.55 : 1
    return clamp(1 - (0.35 * regen + 0.28 * wind + 0.15 * schnee) * (1 - this.innen), 0.45, 1) * donner
  }

  get text() {
    return `${this.tageszeit}, ${this.wettername}`
  }

  #merke(objekt, feld) {
    const s = objekt[feld]
    const wert = s?.isColor || s?.isVector3 ? s.clone() : s
    this.gemerkt.set(`${objekt.uuid ?? 'nebel'}:${feld}`, { objekt, feld, wert })
    return wert
  }

  /** Vor welt.update: gibt der Karte ihr eigenes Licht zurück, damit sie damit weiterrechnen kann. */
  vorher() {
    for (const { objekt, feld, wert } of this.gemerkt.values()) {
      if (wert?.isColor || wert?.isVector3) objekt[feld].copy(wert)
      else objekt[feld] = wert
    }
    this.gemerkt.clear()
  }

  nachher(dt, laeuft) {
    const { spiel, szene, wert } = this
    const { pos } = spiel.spieler
    if (laeuft) {
      this.stunde = (this.stunde + dt / this.sekunden) % 24
      this.wechselt -= dt
      if (this.wechselt < 0) {
        this.nr++
        this.wechselt = 90 + Math.random() * 130
        this.setzeWetter(this.gebiet.wetter[this.nr % this.gebiet.wetter.length])
      }
    }
    for (const k of FELDER) wert[k] = damp(wert[k] ?? 0, LAGE[this.lage][k], 0.18, dt)
    this.windWinkel = damp(this.windWinkel, this.windZiel, 0.1, dt)
    const dach = (spiel.welt.decke?.(pos.x, pos.z, pos.y) ?? Infinity) < Infinity
    const kammer = spiel.quests.drin
    const unten = kammer || (pos.y < -1.5 && dach) || (szene.userData.land?.dunkel ?? 0) > 0.8
    this.innen = damp(this.innen, unten ? 1 : 0, 4, dt)
    this.dach = dach || unten
    const { innen, basis } = this

    const jetzt = schluessel(this.stunde)
    const grau = 1 - 0.34 * wert.wolken
    const himmel = teile(jetzt.himmel, basis.himmel)
    const EINS = new THREE.Color(1, 1, 1)
    const farbig = himmel.clone().multiplyScalar(grau).lerp(EINS, innen)
    const hell = lerp((jetzt.licht / basis.licht) * (1 - 0.22 * wert.wolken), 1, innen)
    RAUCHLICHT.value = clamp((jetzt.licht / 1.05) * (1 - 0.25 * wert.wolken), 0.2, 1)

    // Gewitter: kurzes Aufleuchten, der Donner folgt
    if (this.lage === 'gewitter' && wert.regen > 0.6 && spiel.zeit > this.naechsterBlitz) {
      this.blitz = 1
      this.naechsterBlitz = spiel.zeit + 9 + Math.random() * 16
      spiel.welt.donner = spiel.zeit + 0.4 + Math.random() * 2
    }
    this.blitz = Math.max(0, this.blitz - dt * 4)
    const zucken = this.blitz * (0.6 + 0.4 * Math.sin(spiel.zeit * 80)) * (this.dach ? 0.15 : 1)

    const { sonne, licht, kuppel } = this
    const v = sonne.position.clone().sub(sonne.target.position)
    const lang = v.length()
    const stand = (q) => Math.abs(q.y) / lang
    const vorne = stand(v)
    // In kleinen Schritten, sonst flimmern die Schatten
    v.applyAxisAngle(ACHSE, (Math.round((this.stunde - this.anfang) * 60) / 60) * (Math.PI / 12))
    const flach = clamp(smoothstep(stand(v), 0.02, 0.22) / smoothstep(vorne, 0.02, 0.22), 0, 1)
    if (v.y < 0) v.negate()
    v.y = Math.max(v.y, lang * 0.3)
    sonne.position.copy(sonne.target.position).add(v)
    const staerke = this.#merke(sonne, 'intensity')
    sonne.intensity = Math.min(Math.max(5.2, staerke), staerke * lerp((jetzt.staerke / basis.staerke) * flach * (1 - 0.62 * wert.wolken), 1, innen))
    this.#merke(sonne, 'color')
    sonne.color.multiply(teile(jetzt.farbe, basis.farbe).lerp(EINS, innen))
    const grund = this.#merke(licht, 'intensity')
    licht.intensity = Math.min(Math.max(2.9, grund), grund * hell) + zucken * 3.4
    // Erleuchtete Fenster glühen nachts hell, am Tag sieht man das Licht kaum.
    // Wie stark, stellt man unter Optionen → Grafik → Beleuchtung ein.
    const glanz = lerp(1, fensterGlanz(this.spiel.grafik?.beleuchtung), this.nacht)
    for (const m of this.fensterlicht ?? []) {
      m.userData.grund ??= m.color.clone()
      m.color.copy(m.userData.grund).multiplyScalar(glanz)
    }
    // Regen macht den Boden nass: dunkler und glänzend, Lichter spiegeln sich. Danach trocknet er langsam.
    const regnet = wert.regen > 0.25
    this.naesse = damp(this.naesse ?? 0, regnet ? Math.min(1, wert.regen * 1.2) : 0, regnet ? 0.06 : 0.015, dt)
    for (const m of this.boeden ?? []) {
      m.userData.rauh ??= m.roughness
      m.userData.farbe ??= m.color.clone()
      const n = this.naesse * (1 - (this.schneedecke ?? 0) * 0.8)
      m.roughness = lerp(m.userData.rauh, 0.32, n)
      m.color.copy(m.userData.farbe).multiplyScalar(1 - 0.38 * n)
      m.envMapIntensity = 1 + 0.6 * n
    }
    // Liegt erst Schnee, wirft der Boden helleres Licht zurück.
    this.schneedecke = damp(this.schneedecke ?? 0, wert.schnee > 0.5 ? 1 : 0, wert.schnee > 0.5 ? 0.03 : 0.012, dt)
    if (licht.groundColor) {
      this.#merke(licht, 'groundColor')
      licht.groundColor.lerp(SCHNEELICHT, 0.5 * this.schneedecke * (1 - innen))
    }
    const umgebung = this.#merke(szene, 'environmentIntensity')
    szene.environmentIntensity = clamp(umgebung * hell, 0, 1.4)
    this.#merke(szene.fog, 'color')
    szene.fog.color.multiply(farbig)
    szene.fog.color.r = Math.min(0.85, szene.fog.color.r)
    const dichte = this.#merke(szene.fog, 'density')
    szene.fog.density = dichte * lerp(1 + (this.gebiet.eigen ? 0.25 : 0.9) * wert.dunst, 1, innen)
    // Im Schneetreiben wird der Dunst weißgrau, nachts bläulich.
    const weiss = wert.schnee * (1 - innen)
    if (weiss > 0.01) {
      const schneelicht = SCHNEELICHT.clone().multiplyScalar(clamp(hell, 0.22, 1) * 0.8)
      szene.fog.color.lerp(schneelicht, 0.55 * weiss)
      szene.fog.density *= 1 + 0.35 * weiss
    }
    this.#merke(kuppel.material, 'color')
    kuppel.material.color.multiply(farbig).lerp(szene.fog.color, 0.5 * weiss).addScalar(zucken * 0.7)
    for (const f of this.fern ?? []) {
      this.#merke(f.material, 'color')
      f.material.color.multiply(farbig).lerp(szene.fog.color, 0.35 * wert.dunst)
    }
    for (const d of this.dunstbilder) {
      this.#merke(d.material, 'color')
      d.material.color.multiply(farbig)
    }
    if (this.schein) {
      this.#merke(this.schein.material, 'opacity')
      const tag = 1 - this.nacht
      this.schein.material.opacity *= tag * (1 - 0.8 * wert.wolken)
      this.schein.position.copy(pos).addScaledVector(v, 260 / lang)
    }
    if (this.eigenerRegen) {
      this.#merke(this.eigenerRegen.material, 'opacity')
      if (this.lage !== 'regen' && this.anfang === 21) this.eigenerRegen.material.opacity *= clamp(wert.regen / 0.75, 0, 1)
    }
    if (kammer) {
      // Tief unter der Karte leuchten nur die Feuerschalen.
      sonne.intensity = 0
      licht.intensity = Math.min(licht.intensity, 0.5)
      szene.environmentIntensity = Math.min(szene.environmentIntensity, 0.22)
      szene.fog.color.setRGB(0.02, 0.018, 0.016)
      szene.fog.density = 0.012
    }
    if (this.eigenerRegen) this.eigenerRegen.visible = !kammer
    if (this.linien) {
      this.linien.visible = wert.regen > 0.04 && !this.dach
      this.linien.material.opacity = 0.34 * Math.max(wert.regen, wert.wind > 0.6 ? 0.25 : 0)
      if (this.linien.visible) this.guss(spiel.zeit, spiel.kamera, this.windVektor)
    }
    const draussen = !this.dach && !kammer
    this.schneeFlocken.visible = draussen && wert.schnee > 0.03
    if (this.schneeFlocken.visible) {
      this.schneeFlocken.material.opacity = 0.95 * wert.schnee
      this.schneeFlocken.material.color.setScalar(clamp(0.35 + 0.75 * hell, 0.35, 1))
      this.schneeTreiben(spiel.zeit, spiel.kamera, this.windVektor)
    }
    this.laubFlocken.visible = draussen && wert.wind > 0.5 && wert.schnee < 0.5
    if (this.laubFlocken.visible) {
      this.laubFlocken.material.opacity = 0.9 * clamp((wert.wind - 0.5) * 2.5, 0, 1)
      this.laubFlocken.material.color.setHex(0x8a7434).multiplyScalar(clamp(0.3 + 0.7 * hell, 0.3, 1))
      const w = this.windVektor
      this.laubTreiben(spiel.zeit, spiel.kamera, { x: w.x * 1.3, z: w.z * 1.3 })
    }
  }

  /** Regen auf der Haut: wie laut er gerade ist. */
  get rauschen() {
    return this.wert.regen * (this.gebiet.eigen ? 0 : this.dach ? 0.25 : 0.7)
  }
}
