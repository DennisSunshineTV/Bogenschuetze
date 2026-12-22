import * as THREE from 'three'
import { GERUECHTE, GRUSS, LEICHE, SCHRECK, plauderei } from './alltagstexte.js'
import { orteDerWelt } from './bauwerke.js'
import { blickZu } from './gegner.js'

const HOERWEITE = 14 // so nah muss Lorian sein, um zwei Bewohnern zuzuhören
const SATZ = 3.1
const ZUGLEICH = 3 // so viele Gespräche laufen höchstens zugleich

/**
 * Das Leben zwischen den Bewohnern: Plätze, die sie aufsuchen, Gespräche, Grüße an Lorian,
 * und wie sich Lärm und Schreie herumsprechen. Jeder Bewohner selbst steht in bewohner.js.
 */
export class Alltag {
  belegt = new Map()
  ringe = new Map()
  gespraeche = []
  gehoert = new Set()
  gegruesst = new Map()
  naechsterGruss = 0
  suche = 0
  gerede = 0
  ruhm = 0

  constructor(spiel) {
    this.spiel = spiel
    this.orte = orteDerWelt()
    for (const [art, liste] of Object.entries(this.orte)) for (const o of liste) o.art = art
  }

  /** Boden unter einem Platz. */
  punkt(o) {
    return new THREE.Vector3(o.x, o.y - (o.hoch ?? 0), o.z)
  }

  /** Nächster Platz einer Art in Reichweite, auf ungefähr gleicher Höhe. frei: nur unbesetzte Sitze. */
  naechster(art, von, weit, frei = false) {
    let best = null
    let bd = weit
    for (const o of this.orte[art] ?? []) {
      if (frei && this.belegt.has(o)) continue
      if (Math.abs(o.y - (o.hoch ?? 0) - von.y) > 2.5) continue
      const d = Math.hypot(o.x - von.x, o.z - von.z)
      if (d < bd) [best, bd] = [o, d]
    }
    return best
  }

  /** Ein Platz im Kreis um einen Brunnen oder ein Feuer, mit Blick zur Mitte. */
  ring(o, r, wozu) {
    const schluessel = `${wozu}:${o.x}:${o.z}`
    const n = this.ringe.get(schluessel) ?? 0
    this.ringe.set(schluessel, n + 1)
    // Nebeneinander, damit Nachbarn miteinander reden können
    const w = (n % 8) * (Math.min(2.4, 2.6 / r) + 0.05) + (wozu === 'schlaf' ? 1.2 : 0)
    const pos = new THREE.Vector3(o.x + Math.sin(w) * r, 0, o.z + Math.cos(w) * r)
    pos.y = this.spiel.welt.hoehe(pos.x, pos.z, o.y)
    return { pos, blick: blickZu(pos, o) }
  }

  belege(sitz, wer) {
    this.belegt.set(sitz, wer)
  }

  gib(sitz) {
    this.belegt.delete(sitz)
  }

  /** Lärm aus spiel.laerm: Kampflärm vertreibt, alles andere lässt aufhorchen. */
  hoere(ort, weite, grund) {
    for (const b of this.spiel.bewohner) {
      const d = b.pos.distanceTo(ort)
      if (d > weite) continue
      if (grund === 'kampf') b.fliehe(ort)
      else if (d < weite * 0.7 && grund !== 'schritte') b.erschrick(ort, Math.random() < 0.3 ? SCHRECK[Math.floor(Math.random() * SCHRECK.length)] : null)
    }
  }

  /** Jemand entdeckt einen Toten: Er schreit, die Nachbarn laufen mit, und die Wachen hören es. */
  leiche(b, ort) {
    b.fliehe(ort, LEICHE[Math.floor(Math.random() * LEICHE.length)])
    for (const n of this.spiel.bewohner) if (n !== b && n.pos.distanceTo(b.pos) < 12) n.fliehe(ort)
    this.spiel.laerm(b.pos, 22, true, false, 'geraeusch')
  }

  /** Was ein Bettler für eine Münze verrät, der Reihe nach. */
  geruecht() {
    const s = this.spiel.stand
    s.geruechte = (s.geruechte ?? 0) + 1
    return GERUECHTE[(s.geruechte - 1) % GERUECHTE.length]
  }

  #lage() {
    const { himmelslauf: h, kap, stand } = this.spiel
    const stunde = h?.stunde ?? 12
    return {
      nummer: kap.KAPITEL.nummer,
      stunde,
      abend: stunde >= 18 && stunde < 22,
      nacht: stunde >= 22 || stunde < 4,
      regen: (h?.wert.regen ?? 0) > 0.5,
      frei: Boolean(stand.fertig) || this.spiel.heimkehr,
    }
  }

  #frei(b) {
    return b.ansprechbar && !b.ziel && !b.redetMit && b.laeuft === 0 && ['arbeit', 'treffen', 'essen'].includes(b.tut) && b.arbeit !== 'spielen' && b.arbeit !== 'angeln' && !b.bleibt
  }

  #suchePaar() {
    const { zeit, spieler } = this.spiel
    const nah = this.spiel.bewohner.filter((b) => this.#frei(b) && zeit > (b.sprachBis ?? 0) && b.pos.distanceTo(spieler.pos) < 45)
    for (const a of nah) {
      const b = nah.find((q) => q !== a && Math.abs(q.pos.y - a.pos.y) < 1 && q.pos.distanceTo(a.pos) < (a.tut === 'treffen' && q.tut === 'treffen' ? 4.5 : 3.4))
      if (!b) continue
      const saetze = plauderei(this.#lage(), this.gehoert)
      a.redetMit = b
      b.redetMit = a
      // Wer gerade unterwegs ist, bleibt für das Gespräch stehen.
      for (const q of [a, b]) q.warten = Math.max(q.warten, saetze.length * SATZ + 1)
      this.gespraeche.push({ paar: [a, b], saetze, nr: -1, bis: zeit + 0.6 })
      return
    }
  }

  #rede() {
    const { zeit, spieler } = this.spiel
    // Untertitel nur für das Gespräch, das Lorian am nächsten ist
    let hoerbar = null
    let bd = HOERWEITE
    for (const g of this.gespraeche) {
      const d = g.paar[0].pos.distanceTo(spieler.pos)
      if (d < bd) [hoerbar, bd] = [g, d]
    }
    for (const g of [...this.gespraeche]) {
      const ende = g.paar.some((b) => !b.ansprechbar || b.ziel || b.redetMit === null)
      if (!ende && zeit < g.bis) continue
      g.nr++
      if (ende || g.nr >= g.saetze.length) {
        for (const b of g.paar) {
          b.redetMit = null
          b.sprachBis = zeit + 40 + Math.random() * 60
        }
        this.gespraeche.splice(this.gespraeche.indexOf(g), 1)
        continue
      }
      const wer = g.paar[g.nr % 2]
      g.bis = zeit + SATZ
      if (g === hoerbar) wer.sage(g.saetze[g.nr], HOERWEITE, SATZ)
      else wer.sprichtBis = zeit + SATZ
    }
  }

  /** Wer Lorian nahe kommt, sagt manchmal etwas, das zur Lage passt. */
  #gruesse() {
    const { zeit, spieler, stand } = this.spiel
    if (zeit < this.naechsterGruss) return
    let b = null
    let bd = 3.4
    for (const q of this.spiel.bewohner) {
      if (!q.ansprechbar || q.redetMit || q.tut === 'schlaf' || zeit < (this.gegruesst.get(q) ?? -1e9) + 150) continue
      const d = q.pos.distanceTo(spieler.pos)
      if (d < bd) [b, bd] = [q, d]
    }
    if (!b) return
    this.gegruesst.set(b, zeit)
    this.naechsterGruss = zeit + 6
    if (Math.random() < 0.4) return
    const lage = this.#lage()
    const r = Math.random()
    let topf
    if (b.kind) topf = GRUSS.kind
    else if (stand.leben < 35) topf = GRUSS.verletzt
    else if (spieler.ducken > 0.5 && r < 0.5) topf = GRUSS.schleicht
    else if ((lage.frei || this.ruhm >= 2) && r < 0.6) topf = GRUSS.ruhm
    else if (lage.regen && r < 0.5) topf = GRUSS.regen
    else topf = lage.stunde < 4 || lage.stunde >= 22 ? GRUSS.nacht : lage.stunde < 10 ? GRUSS.morgen : lage.stunde < 18 ? GRUSS.tag : GRUSS.abend
    b.sage(topf[Math.floor(Math.random() * topf.length)], 8, 2.6)
  }

  update(dt) {
    const { zeit, quests } = this.spiel
    this.suche -= dt
    if (this.suche < 0 && this.gespraeche.length < ZUGLEICH) {
      this.suche = 1.2
      this.#suchePaar()
    }
    this.#rede()
    this.gerede -= dt
    if (this.gerede < 0) {
      this.gerede = 0.5
      this.#gruesse()
    }
    // Wie viele Hauptquests dieses Kapitels Lorian schon erledigt hat: Die Leute reden darüber.
    if (zeit > (this.ruhmZeit ?? 0)) {
      this.ruhmZeit = zeit + 5
      this.ruhm = quests.liste.filter((q) => q.haupt && quests.status(q.id) === 'fertig').length
    }
  }
}
