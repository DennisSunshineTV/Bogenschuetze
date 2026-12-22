import * as THREE from 'three'
import { regen } from '../three/helfer.js'

const { damp, lerp, clamp, smoothstep } = THREE.MathUtils
const STUNDE = 75 // Sekunden je Spielstunde, ein Tag dauert also eine halbe Stunde

/**
 * Tag, Nacht und Wetter für jedes Gebiet. Jede Karte behält zu ihrer Stunde genau das Licht, für das sie gebaut ist;
 * von dort aus wandern Sonne, Farben und Helligkeit im Verhältnis weiter.
 * wetter: was hier vorkommt, das erste gilt beim Betreten. eigen: die Karte hat eigenen Regen. sekunden: Tempo der Uhr,
 * solange die Geschichte des Kapitels läuft.
 */
const GEBIETE = {
  1: { stunde: 18.5, wetter: ['klar', 'wolkig', 'nebel', 'regen'] },
  2: { stunde: 21, wetter: ['klar', 'nebel', 'regen', 'wolkig'] },
  3: { stunde: 8, wetter: ['klar', 'wolkig', 'klar', 'regen', 'nebel'] },
  4: { stunde: 21, wetter: ['regen', 'wolkig', 'regen'], eigen: true },
  5: { stunde: 7, wetter: ['nebel', 'wolkig', 'klar'], eigen: true },
  6: { stunde: 22, wetter: ['klar', 'regen', 'wolkig'] },
  7: { stunde: 21, wetter: ['klar', 'regen', 'wolkig', 'nebel'] },
  8: { stunde: 22, wetter: ['klar', 'wolkig', 'regen'], sekunden: 260 },
  9: { stunde: 7.5, wetter: ['klar', 'wolkig', 'klar', 'nebel', 'regen'] },
  10: { stunde: 22, wetter: ['gewitter', 'wolkig', 'regen', 'gewitter'], sekunden: 220 },
}
const LAGE = {
  klar: { regen: 0, dunst: 0, wolken: 0, name: 'klar' },
  wolkig: { regen: 0, dunst: 0.15, wolken: 0.6, name: 'bewölkt' },
  nebel: { regen: 0, dunst: 1, wolken: 0.4, name: 'neblig' },
  regen: { regen: 0.75, dunst: 0.4, wolken: 0.8, name: 'Regen' },
  gewitter: { regen: 1, dunst: 0.35, wolken: 1, name: 'Gewitter' },
}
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
    })
    if (!this.gebiet.eigen) {
      this.guss = regen(szene, { anzahl: 2000, farbe: 0xa9bccc, deckkraft: 0.3 })
      this.linien = szene.children.at(-1)
      this.linien.visible = false
    }
    this.nr = 0
    this.wechselt = 100 + Math.random() * 80
    this.naechsterBlitz = 6
    this.setzeWetter(this.gebiet.wetter[0], true)
  }

  setzeWetter(name, sofort = false) {
    this.lage = name
    if (sofort) this.wert = { ...LAGE[name] }
  }

  get nacht() {
    return istNacht(this.stunde)
  }

  /** Sichtweite der Wachen gegenüber dem gewohnten Licht dieses Gebiets. */
  get sicht() {
    const s = (n) => 1 - 0.28 * n
    return clamp(s(this.nacht) / s(istNacht(this.anfang)), 0.7, 1.15) * (1 - 0.22 * Math.max(this.wert.dunst, this.wert.regen) * (this.gebiet.eigen ? 0.4 : 1))
  }

  get text() {
    const h = this.stunde
    const zeit = h < 5 || h >= 21.5 ? 'Nacht' : h < 8 ? 'Früher Morgen' : h < 11 ? 'Vormittag' : h < 14 ? 'Mittag' : h < 18 ? 'Nachmittag' : 'Abend'
    return `${zeit}, ${LAGE[this.lage].name}`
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
    for (const k of ['regen', 'dunst', 'wolken']) wert[k] = damp(wert[k], LAGE[this.lage][k], 0.18, dt)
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
    const umgebung = this.#merke(szene, 'environmentIntensity')
    szene.environmentIntensity = clamp(umgebung * hell, 0, 1.4)
    this.#merke(szene.fog, 'color')
    szene.fog.color.multiply(farbig)
    szene.fog.color.r = Math.min(0.85, szene.fog.color.r)
    const dichte = this.#merke(szene.fog, 'density')
    szene.fog.density = dichte * lerp(1 + (this.gebiet.eigen ? 0.25 : 0.9) * wert.dunst, 1, innen)
    this.#merke(kuppel.material, 'color')
    kuppel.material.color.multiply(farbig).addScalar(zucken * 0.7)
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
      this.linien.material.opacity = 0.34 * wert.regen
      if (this.linien.visible) this.guss(spiel.zeit, spiel.kamera)
    }
  }

  /** Regen auf der Haut: wie laut er gerade ist. */
  get rauschen() {
    return this.wert.regen * (this.gebiet.eigen ? 0 : this.dach ? 0.25 : 0.7)
  }
}
