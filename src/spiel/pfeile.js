import * as THREE from 'three'
import { ERDE, KOPFTREFFER, PFEILE } from '../charakter/bogen.js'
import { pfeilModell } from '../three/figuren/waffen.js'

const WINDZUG = 0.32 // wie stark der Wind am Pfeil zieht, je m/s Wind

const OBEN = new THREE.Vector3(0, 1, 0)
const LAENGE = 0.82
const HOLZ = PFEILE.pfeile
/** Pfeile von Gegnern und Mitkämpfern fliegen flacher. gegner.js und verbuendete.js zielen danach. */
const SCHWERE_ANDERER = 6.5
const ANSATZ = 9 // Meter, nach denen das Bild genau auf der Flugbahn liegt

/** Fliegende und steckende Pfeile von Lorian und seinen Gegnern. */
export class Pfeile {
  liste = []
  #vorlagen = new Map()

  constructor(spiel) {
    this.spiel = spiel
  }

  #modell(art) {
    if (!this.#vorlagen.has(art)) this.#vorlagen.set(art, pfeilModell(art))
    return this.#vorlagen.get(art).clone()
  }

  /**
   * sorte: Schlüssel aus PFEILE. bogen: wo der Pfeil zu sehen ist, wenn er nicht genau in von beginnt.
   * durchschlag: Faktor gegen Rüstung aus Bogen und Können.
   */
  schiesse(von, richtung, tempo, { schaden, feind = false, freund = false, sorte = 'pfeile', bogen = null, durchschlag = 1 }) {
    const daten = PFEILE[sorte] ?? HOLZ
    const modell = this.#modell(daten.art)
    const v = richtung.clone().normalize().multiplyScalar(tempo)
    const eigen = !feind && !freund
    const p = {
      modell, pos: von.clone(), start: von.clone(), v, v0: tempo, schaden, feind, freund, eigen, sorte, daten, alter: 0, steckt: false,
      durchschlag: durchschlag * (daten.durchschlag ?? 1), durch: daten.art === 'durch' ? 2 : 0, traf: new Set(),
      versatz: bogen ? bogen.clone().sub(von) : null,
    }
    this.#richte(p)
    this.spiel.welt.szene.add(modell)
    this.liste.push(p)
    if (this.liste.length > 60) this.#entferne(this.liste.find((x) => x.steckt) ?? this.liste[0])
    return p
  }

  #richte(p) {
    const d = p.v.clone().normalize()
    p.modell.quaternion.setFromUnitVectors(OBEN, d)
    p.modell.position.copy(p.pos).addScaledVector(d, -LAENGE)
    if (p.versatz) p.modell.position.addScaledVector(p.versatz, Math.max(0, 1 - p.pos.distanceTo(p.start) / ANSATZ))
  }

  #entferne(p) {
    p.modell.removeFromParent()
    this.liste.splice(this.liste.indexOf(p), 1)
  }

  update(dt) {
    for (const p of [...this.liste]) {
      p.alter += dt
      if (p.steckt) {
        const s = this.spiel.spieler.pos
        if (p.eigen && p.sammelbar && p.alter > 0.6 && p.pos.distanceTo(s) < 1.9 && this.spiel.sammle({ [p.sorte]: 1 }, true)) {
          this.spiel.zaehle('aufsammeln')
          this.#entferne(p)
        }
        else if (p.alter > 90) this.#entferne(p)
        continue
      }
      // Starker Wind treibt den Pfeil seitlich ab.
      const wind = this.spiel.himmelslauf?.windVektor
      const treibt = wind && Math.hypot(wind.x, wind.z) > 2
      const schritte = Math.ceil((p.v.length() * dt) / (p.eigen ? 0.2 : 0.35))
      const h = dt / schritte
      for (let i = 0; i < schritte && !p.steckt; i++) {
        // Luftwiderstand wächst mit dem Quadrat des Tempos, dazu zieht die Erde.
        if (p.eigen) p.v.multiplyScalar(1 - p.daten.luft * p.v.length() * h)
        p.v.y -= (p.eigen ? ERDE : SCHWERE_ANDERER) * h
        if (treibt) {
          p.v.x += wind.x * WINDZUG * h
          p.v.z += wind.z * WINDZUG * h
        }
        p.pos.addScaledVector(p.v, h)
        this.#pruefe(p)
      }
      if (!this.liste.includes(p)) continue
      this.#richte(p)
      if (p.alter > 7 && !p.steckt) this.#entferne(p)
    }
  }

  #pruefe(p) {
    const { spiel } = this
    const { welt, spieler } = spiel
    if (p.feind) {
      const s = spieler.pos
      const hoch = spieler.ducken > 0.5 ? 1.25 : 1.75
      if (Math.hypot(p.pos.x - s.x, p.pos.z - s.z) < 0.38 && p.pos.y > s.y && p.pos.y < s.y + hoch) {
        spiel.verletze(p.schaden, p.pos.clone().addScaledVector(p.v, -1), { pfeil: true })
        this.#entferne(p)
        p.steckt = true
        return
      }
      for (const f of spiel.freunde) {
        if (!f.dabei || Math.hypot(p.pos.x - f.pos.x, p.pos.z - f.pos.z) > 0.4 || p.pos.y < f.pos.y || p.pos.y > f.pos.y + 1.8) continue
        f.leide(p.schaden)
        this.#entferne(p)
        p.steckt = true
        return
      }
    } else {
      for (const g of p.freund ? spiel.gegner : [...spiel.gegner, ...spiel.tiere]) {
        const teil = g.lebt && !p.traf.has(g) && g.getroffen(p.pos)
        if (!teil) continue
        this.#triff(p, g, teil)
        if (p.steckt) return
      }
      if (p.eigen) {
        if (spiel.quests.scheibe(p.pos)) return this.#schlageAuf(p)
        for (const s of welt.scheiben) {
          if (Math.abs(p.pos.x - s.pos.x) < 0.2 && Math.hypot(p.pos.y - s.pos.y, p.pos.z - s.pos.z) < s.r) {
            spiel.scheibeGetroffen(s)
            return this.#schlageAuf(p)
          }
        }
        if (p.daten.art === 'seil' && spiel.hochsitze.trifft(p.pos)) {
          this.#entferne(p)
          p.steckt = true
          return
        }
      }
    }
    const bruch = p.eigen && spiel.zerbrechlich.bei(p.pos)
    if (bruch) {
      spiel.zerbrechlich.zerbrich(bruch)
      if (p.durch > 0) return void p.durch--
    }
    if (bruch || welt.hoehe(p.pos.x, p.pos.z, p.pos.y) > p.pos.y || welt.kollision.trifft(p.pos.x, p.pos.y, p.pos.z)) this.#schlageAuf(p)
  }

  #triff(p, g, teil) {
    const { spiel } = this
    p.traf.add(g)
    const { art, schaden } = p.daten
    // Ein Pfeil, der weit geflogen ist, hat Wucht verloren.
    const wucht = p.eigen ? THREE.MathUtils.clamp((p.v.length() / p.v0) ** 2, 0.55, 1.05) : 1
    const kopf = teil === 'kopf'
    g.leide(p.schaden * schaden * wucht * (kopf ? (p.eigen ? KOPFTREFFER * spiel.bonus.kopf : 2.6) : 1), {
      teil, pfeil: true, freund: p.freund, durchschlag: p.durchschlag, ohneSchild: art === 'durch', stoss: art === 'schwer' ? p.v : null,
    })
    if (p.eigen) {
      spiel.ton.spiele(kopf ? 'kopf' : 'treffer')
      const weite = Math.round(p.start.distanceTo(p.pos))
      spiel.zeigeTreffer(teil, weite)
      if (kopf) {
        spiel.erfahre(5)
        spiel.zaehle('kopf')
        if (weite >= 40 && spiel.gegner.includes(g)) spiel.zaehle('kopfweit')
      }
      if (weite >= 50 && spiel.gegner.includes(g)) spiel.zaehle('weit')
      if (weite >= 70 && spiel.gegner.includes(g)) spiel.zaehle('weit70')
      if (kopf && spiel.tiere.includes(g)) spiel.zaehle('tierkopf')
      if (spiel.gegner.includes(g)) {
        spiel.zaehle('treffer')
        if (['durch', 'schwer', 'stern', 'brand', 'gift'].includes(art)) spiel.zaehle(art)
        if (art === 'seil') spiel.zaehle('fessel')
        if (p.sorte === 'bolzen') spiel.zaehle('bolzen')
      }
      if (art === 'brand' || art === 'gift') {
        spiel.wirkungen.gib(g, art, p.schaden / 48)
        if (spiel.gegner.includes(g)) spiel.zaehle('elemente')
      }
      if (art === 'seil') spiel.wirkungen.gib(g, 'fessel')
    }
    if (art === 'stern') {
      this.#entferne(p)
      p.steckt = true
      return spiel.wirkungen.zerspringe(p.pos, p.schaden * 1.7)
    }
    if (p.durch > 0) {
      p.durch--
      p.schaden *= 0.75
      p.v.multiplyScalar(0.8)
      return
    }
    // Der Pfeil bleibt im Getroffenen stecken und lässt sich dort später herausziehen.
    p.steckt = true
    this.liste.splice(this.liste.indexOf(p), 1)
    this.#richte(p)
    g.pfeile ??= []
    if (p.eigen && p.daten.heil && Math.random() < 0.55 + spiel.bonus.bergen) g.pfeile.push(p.sorte)
    const traeger = g.modell.mensch?.koerper ?? g.modell.figur
    if ((g.stecken = (g.stecken ?? 0) + 1) > 6) p.modell.removeFromParent()
    else {
      p.modell.position.addScaledVector(p.v.clone().normalize(), 0.12)
      for (const kind of [...p.modell.children]) if (kind.isSprite) kind.removeFromParent()
      traeger.updateWorldMatrix(true, false)
      traeger.attach(p.modell)
    }
  }

  /** Aufschlag auf Boden, Wand, Scheibe oder Fass. */
  #schlageAuf(p) {
    const { spiel } = this
    const { art, heil } = p.daten
    if (p.eigen && art === 'stern') {
      this.#entferne(p)
      p.steckt = true
      return spiel.wirkungen.zerspringe(p.pos, p.schaden * 1.7)
    }
    p.steckt = true
    // Manche brechen. Ein Seilpfeil, der nichts gegriffen hat, lässt sich immer wieder aufwickeln.
    p.sammelbar = p.eigen && (art === 'seil' || (heil && Math.random() < 0.75 + spiel.bonus.bergen))
    p.alter = p.feind || p.sammelbar ? 0 : 80
    if (p.feind) p.alter = 60
    const d = p.pos.distanceTo(spiel.spieler.pos)
    spiel.ton.spiele('holz', Math.max(0.1, 1 - d / 50))
    if (!p.eigen) return
    spiel.laerm(p.pos, 9)
    if (art === 'brand') spiel.wirkungen.entzuende(p.pos)
  }
}
