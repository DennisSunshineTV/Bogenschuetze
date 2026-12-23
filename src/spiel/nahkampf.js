import * as THREE from 'three'
import { AUSRUESTUNG } from '../charakter/ausruestung.js'
import { AUSDAUER, KLINGEN, KONTERZEIT } from '../charakter/klingen.js'
import { blickZu, winkelDiff } from './gegner.js'

const { clamp, lerp } = THREE.MathUtils
const HALTEN = 0.24 // Sekunden, ab denen ein gehaltener Hieb zum schweren wird
const LADEN = 0.9 // Sekunden bis zur vollen Wucht
const AUSHOLEN = 0.38 // Stelle der Bewegung, an der die Waffe hinten steht
const TREFFEN = 0.5
/** War die Ausdauer ganz leer, füllt sie sich langsamer, bis sie wieder halb voll ist. */
const ERSCHOEPFT_TEMPO = 0.55
const ERSCHOEPFT_BIS = 0.5

/** Lorians Nahkampf: leichte und schwere Hiebe, Block, Konter, Ausdauer und Überraschungsangriffe. */
export class Nahkampf {
  ausdauer = AUSDAUER.voll
  ruhe = 0 // Sekunden bis zur Erholung
  folge = 0 // wievielter Hieb einer Reihe
  folgeBis = 0
  gehalten = null // seit wann die Maustaste gedrückt ist
  laedt = 0
  wunsch = null // vorgemerkter Hieb
  hieb = null // { art, schwer, ladung, dauer }
  deckt = false
  decktSeit = 0
  letzteDeckung = -9
  konterBis = 0
  benommen = 0
  sprung = null
  erschoepft = false

  constructor(spiel) {
    this.spiel = spiel
  }

  get waffe() {
    return KLINGEN[AUSRUESTUNG[this.spiel.stand.klinge].bauart]
  }

  get voll() {
    return AUSDAUER.voll + this.spiel.bonus.ausdauer
  }

  get #bereit() {
    const { spieler: sp, rechtsGedrueckt } = this.spiel
    return sp.lebt && !rechtsGedrueckt && !sp.klettert && !this.sprung && this.benommen <= 0 && sp.ausweichen <= 0
  }

  /** Zieht Ausdauer ab. Ganz leer kommt Lorian eine Weile außer Atem. */
  verbrauche(n) {
    this.ausdauer -= n
    this.ruhe = Math.max(this.ruhe, AUSDAUER.warten)
    if (this.ausdauer > 0) return
    this.ausdauer = 0
    this.ruhe = 1.4
  }

  #kannNoch() {
    if (this.ausdauer > 1) return true
    this.spiel.nachricht('Außer Atem')
    return false
  }

  // ---------- Eingabe ----------
  druecke() {
    this.gehalten = this.spiel.zeit
  }

  lasse() {
    if (this.gehalten === null) return
    const lang = this.spiel.zeit - this.gehalten
    this.gehalten = null
    if (this.spiel.zustand !== 'laeuft') return void this.#brichAb()
    if (this.laedt > 0) return this.#entlade()
    if (lang < HALTEN) this.schlage(false)
  }

  schlage(schwer) {
    if (!this.#bereit) return
    const sp = this.spiel.spieler
    if (sp.schlag >= 0) {
      // Ein Klick mitten im Hieb gilt dem nächsten.
      if (sp.schlag > 0.35) this.wunsch = { schwer }
      return
    }
    this.#beginne(schwer, 0)
  }

  #beginne(schwer, ladung) {
    if (!this.#kannNoch()) return
    const { spiel, waffe } = this
    const sp = spiel.spieler
    this.folge = spiel.zeit < this.folgeBis ? (this.folge + 1) % 3 : 0
    this.deckt = false
    const stich = waffe === KLINGEN.dolch ? this.folge !== 1 : this.folge === 2 && !waffe.beidhaendig && !waffe.bricht
    this.hieb = { schwer, ladung, art: schwer ? 3 : stich ? 2 : this.folge % 2, dauer: waffe.dauer * (schwer ? 1.45 : this.folge === 2 ? 1.12 : 1) }
    Object.assign(sp, { schlag: 0, traf: false, gezogen: 4, schlagart: this.hieb.art })
    this.verbrauche(waffe.kraft * (schwer ? 1.9 : 1))
  }

  #entlade() {
    const ladung = clamp((this.laedt - HALTEN) / (LADEN - HALTEN), 0, 1)
    this.laedt = 0
    if (this.hieb) this.hieb.ladung = ladung
  }

  #brichAb() {
    this.laedt = 0
    this.gehalten = this.wunsch = this.hieb = null
    this.spiel.spieler.schlag = -1
  }

  // ---------- Ablauf ----------
  update(dt) {
    const { spiel } = this
    const sp = spiel.spieler
    this.benommen = Math.max(0, this.benommen - dt)
    if (this.sprung) return this.#springe(dt)
    if (!this.#bereit) {
      this.deckt = false
      if (sp.schlag >= 0 && !(sp.schlag > TREFFEN)) this.#brichAb()
      this.gehalten = null
      this.laedt = 0
    }
    // Block: gilt, solange die Taste gedrückt ist und gerade kein Hieb läuft.
    const will = this.#bereit && sp.schlag < 0 && sp.amBoden && (spiel.tasten.has('KeyV') || spiel.mitteGedrueckt) && this.ausdauer > 0
    if (will && !this.deckt) {
      // Wer nur hämmert, bekommt keinen Konter.
      this.decktSeit = spiel.zeit - this.letzteDeckung > 0.45 ? spiel.zeit : -9
      sp.gezogen = 4
    }
    if (this.deckt && !will) this.letzteDeckung = spiel.zeit
    this.deckt = will
    if (will) sp.gezogen = Math.max(sp.gezogen, 1.5)

    this.ruhe = Math.max(0, this.ruhe - dt)
    if (this.ausdauer <= 0) this.erschoepft = true
    else if (this.ausdauer >= this.voll * ERSCHOEPFT_BIS) this.erschoepft = false
    if (this.ruhe === 0 && this.laedt === 0) this.ausdauer = Math.min(this.voll, this.ausdauer + dt * AUSDAUER.erholung * (this.deckt ? 0.35 : 1) * (this.erschoepft ? ERSCHOEPFT_TEMPO : 1))

    // Gehaltene Maustaste: ausholen und Kraft sammeln.
    if (this.gehalten !== null && spiel.zeit - this.gehalten >= HALTEN && sp.schlag < 0 && !this.laedt) {
      this.#beginne(true, 0)
      if (this.hieb) this.laedt = HALTEN
      else this.gehalten = null
    }
    if (sp.schlag < 0) return
    if (this.laedt > 0) {
      this.laedt += dt
      sp.schlag = Math.min(AUSHOLEN, sp.schlag + dt / 0.45)
      if (this.laedt > LADEN + 0.8) {
        this.gehalten = null
        this.#entlade()
      }
      return
    }
    if (!this.hieb) {
      // Lautloses Ausschalten bringt seine eigene Bewegung mit.
      sp.schlag += (dt / 0.55) * spiel.bonus.ueberfall
      if (sp.schlag >= 1) sp.schlag = -1
      return
    }
    sp.schlag += dt / this.hieb.dauer
    if (!sp.traf && sp.schlag > TREFFEN) {
      sp.traf = true
      this.#triff()
    }
    if (sp.schlag < 1 && !(this.wunsch && sp.schlag > 0.78)) return
    sp.schlag = -1
    this.hieb = null
    this.folgeBis = spiel.zeit + 0.6
    const { wunsch } = this
    this.wunsch = null
    if (wunsch && this.#bereit) this.#beginne(wunsch.schwer, 0)
  }

  #triff() {
    const { spiel, waffe, hieb } = this
    const { spieler: sp, ton, zerbrechlich } = spiel
    ton.spiele(hieb.schwer ? 'wuchthieb' : 'hieb')
    const weite = waffe.weite + (hieb.schwer ? 0.25 : 0) + (hieb.art === 2 ? 0.15 : 0)
    const winkel = hieb.art === 2 ? 0.6 : waffe.winkel
    const vorn = (pos, w) => Math.abs(winkelDiff(blickZu(sp.pos, pos), sp.blick)) < w
    const kontert = spiel.zeit < this.konterBis
    const faktor = (hieb.schwer ? 1.9 + 0.7 * hieb.ladung : this.folge === 2 ? 1.25 : 1) * (kontert ? 2 : 1)
    const ziele = [...spiel.gegner, ...spiel.tiere]
      .filter((g) => g.lebt && Math.hypot(g.pos.x - sp.pos.x, g.pos.z - sp.pos.z) <= weite && Math.abs(g.pos.y - sp.pos.y) <= 1.6 && vorn(g.pos, winkel))
      .sort((a, b) => a.pos.distanceTo(sp.pos) - b.pos.distanceTo(sp.pos))
    // Durch eine Reihe von Gegnern verliert die Klinge an Wucht, das Langschwert kaum.
    const verlust = waffe.beidhaendig ? 0.9 : 0.6
    ziele.forEach((g, i) => {
      const ort = g.pos.clone().lerp(sp.pos, 0.3).setY(g.pos.y + 1.1)
      const folge = g.leide(waffe.schaden * spiel.bonus.hieb * faktor * verlust ** i, {
        teil: 'koerper', nahkampf: true, schwer: hieb.schwer, bricht: waffe.bricht, hinterhalt: (waffe.hinterhalt ?? 2.2) * spiel.bonus.ueberfall, von: sp.pos,
      })
      if (folge === 'geblockt') {
        ton.spiele('klirr')
        spiel.wirkungen.funken(ort)
        sp.v.addScaledVector(sp.pos.clone().sub(g.pos).setY(0).normalize(), 2.5)
        this.verbrauche(5)
        return
      }
      if (folge === 'gebrochen') {
        ton.spiele('klirr')
        spiel.wirkungen.funken(ort, 0xffc070)
      }
      spiel.laerm(ort, folge === 'hinterhalt' ? 6 : 12, true, false, 'kampf')
      if (hieb.schwer && spiel.gegner.includes(g)) spiel.zaehle('wucht')
      if (folge === 'hinterhalt') spiel.zaehle('hinterhalt')
      else if (spiel.gegner.includes(g)) spiel.zaehle('hiebe') // offener Kampf, zählt für „Dein Weg“
      if (i === 0 && this.folge === 2 && !hieb.schwer && spiel.gegner.includes(g)) spiel.zaehle('folge')
      ton.spiele(folge === 'hinterhalt' ? 'kopf' : 'treffer')
      spiel.zeigeTreffer(folge === 'hinterhalt' || (kontert && i === 0) ? 'kopf' : 'koerper')
      if (folge === 'hinterhalt') spiel.zeigeRuf('Überraschungsangriff')
      if (i === 0 && (hieb.schwer || kontert)) spiel.bremse(0.07)
    })
    if (kontert && ziele.length) this.konterBis = 0
    for (const q of zerbrechlich.liste) {
      if (q.heil && Math.hypot(q.pos.x - sp.pos.x, q.pos.z - sp.pos.z) < weite && Math.abs(q.pos.y - sp.pos.y) < 1.2 && vorn(q.pos, 1)) zerbrechlich.zerbrich(q)
    }
  }

  // ---------- Verteidigung ----------
  /** Was von einem Treffer durchkommt. angriff: { nahkampf, wucht, pfeil, gegner } oder leer für Stürze und Feuer. */
  wehre(schaden, von, angriff) {
    if (!angriff) return schaden
    const { spiel } = this
    const sp = spiel.spieler
    const seite = Math.abs(winkelDiff(blickZu(sp.pos, von), sp.blick))
    const imRuecken = seite > 2 && angriff.nahkampf
    if (!this.deckt || seite > 1.15) {
      if (imRuecken) spiel.zeigeRuf('Im Rücken getroffen', true)
      if (sp.schlag >= 0 && sp.schlag < TREFFEN) this.#brichAb()
      return schaden * (imRuecken ? 1.4 : 1)
    }
    const { waffe } = this
    const ort = von.clone().sub(sp.pos).setY(0).normalize().multiplyScalar(0.6).add(sp.pos).setY(sp.pos.y + 1.25)
    spiel.wirkungen.funken(ort)
    if (angriff.wucht) {
      // Schwere Hiebe schlagen jede Deckung zur Seite. Hier hilft nur Ausweichen.
      this.#gibNach()
      return schaden * 0.75
    }
    // Besseres Blocken: ein größeres Zeitfenster für den Konter.
    if (angriff.nahkampf && spiel.zeit - this.decktSeit < KONTERZEIT * (1 + (1 - spiel.bonus.block) * 0.8)) {
      this.konterBis = spiel.zeit + 1.7
      this.ausdauer = Math.min(this.voll, this.ausdauer + 18)
      this.decktSeit = -9
      angriff.gegner?.taumle?.(1.7)
      spiel.ton.spiele('konter')
      spiel.zeigeRuf('Konter!')
      spiel.zaehle('konter')
      spiel.bremse(0.22)
      return 0
    }
    spiel.ton.spiele('klirr')
    const deckung = angriff.pfeil ? waffe.deckung * 0.7 : waffe.deckung
    this.verbrauche((6 + schaden * (1.35 - deckung) * 1.3) * spiel.bonus.block)
    if (this.ausdauer === 0) {
      this.#gibNach()
      return schaden * 0.6
    }
    return schaden * (1 - deckung)
  }

  #gibNach() {
    this.verbrauche(35)
    this.deckt = false
    this.benommen = 0.7
    this.letzteDeckung = this.spiel.zeit
    this.spiel.ton.spiele('klirr', 1.3)
    this.spiel.zeigeRuf('Deckung durchbrochen', true)
  }

  // ---------- Überraschung von oben ----------
  /** Ein ahnungsloser Gegner unter Lorian, auf den er springen kann. */
  unten() {
    const { spiel } = this
    const sp = spiel.spieler
    if (!sp.amBoden || this.sprung) return null
    return spiel.gegner.find((g) => {
      if (!g.lebt || g.werte.boss || g.zustand === 'kampf') return false
      const tief = sp.pos.y - g.pos.y
      return tief > 1.9 && tief < 8 && Math.hypot(g.pos.x - sp.pos.x, g.pos.z - sp.pos.z) < 3.6 && spiel.welt.kollision.frei(sp.pos.clone().setY(sp.pos.y + 1.5), g.auge, () => -99)
    })
  }

  springeAuf(g) {
    const sp = this.spiel.spieler
    sp.blick = this.spiel.gier = blickZu(sp.pos, g.pos)
    this.sprung = { g, von: sp.pos.clone(), f: 0 }
    sp.gezogen = 2
  }

  #springe(dt) {
    const { spiel, sprung } = this
    const sp = spiel.spieler
    const { g, von } = sprung
    sprung.f = Math.min(1, sprung.f + dt / 0.55)
    const { f } = sprung
    sp.pos.x = lerp(von.x, g.pos.x + Math.sin(sp.blick) * 0.7, f)
    sp.pos.z = lerp(von.z, g.pos.z + Math.cos(sp.blick) * 0.7, f)
    sp.pos.y = lerp(von.y, g.pos.y, f * f) + Math.sin(Math.PI * Math.min(1, f * 1.6)) * 0.3 * (1 - f)
    sp.v.set(0, 0, 0)
    sp.schlagart = 3
    sp.schlag = Math.min(0.5, 0.1 + f * 0.4)
    sp.luft = 1
    if (f < 1) return
    this.sprung = null
    sp.schlag = 0.5
    sp.traf = true
    if (g.lebt) {
      g.leide(9999, { leise: true })
      spiel.zeigeRuf('Von oben überrascht')
      spiel.zaehle('oben')
    }
    spiel.ton.spiele('treffer')
    spiel.laerm(sp.pos, 5)
  }
}
