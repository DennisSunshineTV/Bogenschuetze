import * as THREE from 'three'
import { dorfbewohner } from '../three/figuren/leute.js'
import { POSEN, alltagsPose, bewegungsPose } from '../three/figuren/posen.js'
import { BERUF, ESSEN, FLUCHT, FLUCHT_KIND, FRAUEN, KINDER, MAENNER } from './alltagstexte.js'
import { blickZu, winkelDiff } from './gegner.js'

const SICHT = 55
const ANGST = 20 // so nah darf ein Kampf kommen, bevor jemand flieht
const WEIBLICH = new Set(['baeuerin', 'marktfrau', 'muellerin', 'magd', 'buergerin', 'dame', 'wirtin', 'heilerin', 'ruestungshaendlerin'])
// Was jemand bei der Arbeit tut, wenn er an seinem Platz steht.
const ARBEIT = {
  schmied: 'haemmern', knecht: 'hacken', baeuerin: 'hacken', mueller: 'tragen', magd: 'fegen', fischer: 'angeln',
  marktfrau: 'handeln', haendler: 'handeln', moench: 'beten', priester: 'beten', bettler: 'betteln', alter: 'sitzen', kind: 'spielen', junge: 'spielen',
}
// In der Stadt hackt niemand das Pflaster auf, und auf dem Markt angelt keiner.
const STADTARBEIT = { knecht: 'tragen', baeuerin: 'korb', fischer: 'handeln', buergerin: 'korb' }
const REICH = new Set(['adliger', 'dame'])

/** Zahl aus der Kennung, damit jeder Bewohner bei jedem Laden gleich heißt und gleich lebt. */
function zahl(text) {
  let h = 7
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 100003
  return h
}

/**
 * Bewohner mit Tagesablauf: arbeitet, isst, trifft sich am Abend, schläft nachts im Haus.
 * Bei Gefahr flieht er, bei Lärm schreckt er auf, und er redet mit Nachbarn und mit Lorian.
 */
export class Bewohner {
  wegpunkt = 0
  warten = Math.random() * 4
  tempo = 0
  phase = Math.random() * 6
  ducken = 0
  satz = 0
  denkt = Math.random() * 0.3
  plan = null
  ziel = null
  tut = 'arbeit'
  drinnen = false
  liegt = 0
  flucht = null
  angstBis = 0

  constructor(spiel, daten) {
    const { id, art, weg, blick = 0, tempo = 1.25, sagt, y, wer, bedroht } = daten
    Object.assign(this, { spiel, id, art, sagt, gruppe: wer, bedroht, schritt: tempo, posten: blick, blick })
    this.weg = weg.map(([x, z]) => new THREE.Vector3(x, 0, z))
    this.pos = this.weg[0].clone()
    this.pos.y = spiel.welt.hoehe(this.pos.x, this.pos.z, y)
    this.boden = y
    this.modell = dorfbewohner(art)
    spiel.welt.szene.add(this.modell.figur)
    const n = zahl(id)
    const kind = art === 'kind' || art === 'junge'
    const name = (kind ? KINDER : WEIBLICH.has(art) ? FRAUEN : MAENNER)[n % (kind ? KINDER.length : 20)]
    this.name = daten.name ?? BERUF[art]?.(name) ?? name
    this.kind = kind
    // Etwas versetzt, damit nicht alle zugleich aufstehen und heimgehen
    this.versatz = ((n % 13) / 12 - 0.5) * 1.2
    this.nachteule = !kind && n % 5 === 0
    // Wer unter der Erde oder an einen Auftrag gebunden ist, bleibt, wo er ist.
    this.bleibt = Boolean(y !== undefined || bedroht || art === 'schmuggler' || daten.bleibt)
    const k = spiel.kap.KAPITEL
    this.stadt = Boolean(k.stadt)
    this.arbeit = (this.stadt && STADTARBEIT[art]) || ARBEIT[art] || 'stehen'
    // Angeln nur, wer an einem Platz am Wasser steht, und nur, wo es Wasser gibt
    if (this.arbeit === 'angeln' && (this.weg.length > 1 || !k.angeln)) this.arbeit = 'stehen'
  }

  get alltag() {
    return this.spiel.alltag
  }

  /** Kann Lorian ihn gerade ansprechen? */
  get ansprechbar() {
    return !this.drinnen && !this.flucht && this.liegt < 0.5 && this.spiel.zeit > this.angstBis
  }

  get aengstlich() {
    return !this.ansprechbar
  }

  get sitzt() {
    return this.tut === 'essen' && !this.ziel
  }

  /** Nächster Satz als Dialog, der keine Aufgabe abschließt. */
  rede() {
    const text = []
    if (this.sitzt && this.satz === 0) text.push(ESSEN)
    text.push(this.sagt[this.satz++ % this.sagt.length])
    return { id: `${this.id}:${this.satz}`, wer: this.name, text, plausch: true }
  }

  /** Spricht einen Satz so, dass Lorian ihn in der Nähe hört. */
  sage(satz, weit = 16, dauer = 3) {
    this.spiel.schleichen.sage({ pos: this.pos, werte: { name: this.name } }, satz, weit, dauer)
    this.sprichtBis = this.spiel.zeit + dauer
  }

  getroffen(p) {
    if (this.drinnen) return false
    const y = p.y - this.pos.y
    return y > 0 && y < 1.8 && Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < 0.5
  }

  /** Lärm in der Nähe: kurz zusammenzucken und hinsehen. */
  erschrick(ort, satz) {
    if (this.drinnen || this.flucht || this.liegt > 0.5) return
    this.schreckBis = this.spiel.zeit + 0.9
    this.schautZu = ort.clone()
    if (satz) this.sage(satz)
  }

  /** Etwas Gefährliches bei ort: weglaufen, ins Haus oder in Deckung. */
  fliehe(ort, satz) {
    const { zeit } = this.spiel
    this.angstBis = zeit + 7
    if (this.flucht) {
      this.flucht.vor = ort.clone()
      return
    }
    if (this.bleibt) return
    this.#stehAuf()
    const weg = this.pos.clone().sub(ort).setY(0)
    if (weg.lengthSq() < 0.01) weg.set(Math.random() - 0.5, 0, Math.random() - 0.5)
    weg.normalize()
    const heim = this.plan?.heim
    // Ins Haus, wenn die Tür nicht in Richtung der Gefahr liegt
    const insHaus = heim?.art === 'tuer' && heim.pos.distanceTo(this.pos) < 35 && heim.pos.distanceTo(ort) > this.pos.distanceTo(ort)
    const ziel = insHaus ? heim.pos.clone() : this.pos.clone().addScaledVector(weg, 15)
    ziel.y = this.spiel.welt.hoehe(ziel.x, ziel.z, this.pos.y)
    this.flucht = { vor: ort.clone(), ziel, insHaus, fest: 0 }
    this.sage(satz ?? (this.kind ? FLUCHT_KIND : FLUCHT)[Math.floor(Math.random() * (this.kind ? 2 : FLUCHT.length))], 24, 2)
  }

  // ---------- Tagesablauf ----------

  /** Tagesabschnitt aus der Stunde: arbeit, mittag, feierabend, abend, schlaf. */
  #abschnitt() {
    const h = this.spiel.himmelslauf?.stunde ?? 12
    const x = (h - this.versatz + 24) % 24
    const t = x < 5.5 ? x + 24 : x
    const k = this.spiel.kap.KAPITEL.alltag ?? {}
    const schlaf = this.kind ? 20.5 : (k.schlaf ?? 22.5) + (this.nachteule ? 2 : 0)
    if (this.art === 'bettler') return t >= schlaf + 1 || t < 6.5 ? 'schlaf' : 'arbeit'
    if (t < 6.5 || t >= schlaf) return 'schlaf'
    if (t >= 12 && t < 13) return 'mittag'
    if (t < 18) return 'arbeit'
    if (t < 20) return this.kind ? 'arbeit' : 'feierabend'
    return 'abend'
  }

  /** Wählt Plätze für den Tag, einmal beim ersten Nachdenken. */
  #richteEin() {
    const a = this.alltag
    const anker = this.weg[0].clone()
    anker.y = this.pos.y
    const tuer = a.naechster('tuer', anker, 40)
    const zelt = !tuer && a.naechster('zelt', anker, 40)
    const feuer = !tuer && !zelt && a.naechster('feuer', anker, 30)
    let heim
    if (tuer) heim = { art: 'tuer', pos: a.punkt(tuer), blick: tuer.blick }
    else if (zelt) heim = { art: 'draussen', pos: a.punkt(zelt), blick: zelt.blick + 1.5 }
    else if (feuer) heim = { art: 'draussen', ...a.ring(feuer, 2.6, 'schlaf') }
    else heim = { art: 'draussen', pos: anker, blick: this.posten }
    this.plan = { heim, anker }
  }

  #setzeZiel(abschnitt) {
    const a = this.alltag
    this.#stehAuf()
    this.ziel = null
    this.drinnen = false
    const { heim, anker } = this.plan
    const regen = this.spiel.himmelslauf?.wert.regen > 0.5
    if (abschnitt === 'arbeit' || this.bleibt) {
      this.tut = 'arbeit'
      if (this.weg.length === 1 && this.pos.distanceTo(anker) > 0.6) this.ziel = { pos: anker.clone(), blick: this.posten }
      return
    }
    if (abschnitt === 'schlaf') {
      this.tut = 'schlaf'
      this.ziel = { pos: heim.pos.clone(), blick: heim.blick }
      return
    }
    // Am Abend trifft man sich am Brunnen oder am Feuer, bei Regen bleibt man daheim.
    if (abschnitt === 'feierabend' && !regen) {
      const ort = a.naechster('brunnen', this.pos, 40) ?? a.naechster('feuer', this.pos, 30)
      if (ort) {
        this.tut = 'treffen'
        this.ziel = a.ring(ort, ort.art === 'brunnen' ? 3.6 : 2, 'treffen')
        return
      }
      this.tut = 'arbeit'
      return
    }
    // Essen: auf einer Bank, am Feuer oder auf dem Boden. Vornehme Leute essen zu Hause.
    if (REICH.has(this.art) || (abschnitt === 'abend' && regen) || (abschnitt === 'abend' && heim.art === 'tuer' && this.versatz > 0.2)) {
      this.tut = heim.art === 'tuer' ? 'daheim' : 'essen'
      this.ziel = { pos: heim.pos.clone(), blick: heim.blick, boden: true }
      return
    }
    this.tut = 'essen'
    const sitz = a.naechster('sitz', this.pos, 30, true)
    if (sitz) {
      a.belege(sitz, this)
      this.sitzPlatz = sitz
      this.ziel = { pos: a.punkt(sitz), blick: sitz.blick, sitz }
      return
    }
    const feuer = a.naechster('feuer', this.pos, 30)
    if (feuer) {
      this.ziel = { ...a.ring(feuer, 1.7, 'essen'), boden: true }
      return
    }
    // In der Stadt setzt sich am Abend niemand aufs Pflaster: Wer keine Bank findet, isst daheim.
    if (this.stadt && abschnitt === 'abend' && heim.art === 'tuer') {
      this.tut = 'daheim'
      this.ziel = { pos: heim.pos.clone(), blick: heim.blick }
      return
    }
    this.ziel = { pos: (this.weg.length > 1 ? this.pos : anker).clone(), blick: this.posten, boden: !this.stadt }
  }

  #stehAuf() {
    if (this.sitzPlatz) this.alltag.gib(this.sitzPlatz)
    this.sitzPlatz = null
  }

  /** Geht auf ziel zu. Gibt true zurück, wenn er angekommen ist. */
  #gehe(ziel, dt, tempo, abstand) {
    const { welt } = this.spiel
    const dx = ziel.x - this.pos.x
    const dz = ziel.z - this.pos.z
    const d = Math.hypot(dx, dz)
    if (d < 0.4) return true
    // Unbeobachtet geht es auf geradem Weg, damit niemand an einer Hausecke hängen bleibt.
    if (abstand > SICHT + 8) {
      const s = Math.min(d, 4 * dt)
      this.pos.x += (dx / d) * s
      this.pos.z += (dz / d) * s
      this.pos.y = welt.hoehe(this.pos.x, this.pos.z, ziel.y ?? this.pos.y)
      this.blick = Math.atan2(-dx, -dz)
      return false
    }
    if (d < (this.besteD ?? Infinity) - 0.3) {
      this.besteD = d
      this.fest = 0
    } else this.fest = (this.fest ?? 0) + dt
    if (this.fest > 6) {
      this.fest = 0
      this.besteD = Infinity
      // Hängt er fest und Lorian schaut nicht zu, ist er eben schon da.
      if (abstand > 22) {
        this.pos.copy(ziel)
        this.pos.y = welt.hoehe(ziel.x, ziel.z, ziel.y ?? this.pos.y)
        return true
      }
      return 'fest'
    }
    let richtung = Math.atan2(-dx, -dz)
    if (this.umweg > 0) {
      this.umweg -= dt
      richtung += this.seite * 1.2
    }
    this.#drehe(richtung, dt)
    const s = Math.min(d, tempo * dt)
    this.pos.x -= Math.sin(this.blick) * s
    this.pos.z -= Math.cos(this.blick) * s
    if (welt.kollision.schiebe(this.pos, 0.35) && !(this.umweg > 0)) {
      this.haengt = (this.haengt ?? 0) + dt
      if (this.haengt > 0.4) {
        this.haengt = 0
        this.umweg = 0.8 + Math.random()
        this.seite = Math.random() < 0.5 ? -1 : 1
      }
    }
    this.pos.y = welt.hoehe(this.pos.x, this.pos.z, this.pos.y)
    this.laeuft = tempo
    return false
  }

  /** Prüft ein paarmal je Sekunde, ob Gefahr droht. */
  #gefahr(abstand) {
    const { spieler, gegner, zeit, quests } = this.spiel
    if (this.bedroht?.some((q) => !this.spiel.stand.erledigt.has(q))) {
      this.angstBis = zeit + 4
      return
    }
    if (this.drinnen && !this.flucht) return
    let nah = null
    let best = ANGST
    for (const g of gegner) {
      if (!g.lebt || g.zustand !== 'kampf') continue
      const d = g.pos.distanceTo(this.pos)
      if (d < best) [nah, best] = [g.pos, d]
    }
    if (!nah && spieler.zielen > 0.5 && abstand < 9 && !quests.erlaubt) nah = spieler.pos
    if (nah) this.fliehe(nah)
    // Ein Toter auf der Straße
    if (!this.flucht && abstand < SICHT && zeit > (this.leicheBis ?? 0)) {
      const tot = this.spiel.schleichen.stoerungen.find((s) => s.art === 'leiche' && !s.verborgen && s.pos.distanceTo(this.pos) < 7)
      if (tot) {
        this.leicheBis = zeit + 60
        this.alltag.leiche(this, tot.pos)
      }
    }
  }

  update(dt) {
    const { spieler, zeit } = this.spiel
    const { figur } = this.modell
    const abstand = Math.hypot(spieler.pos.x - this.pos.x, spieler.pos.z - this.pos.z)
    this.laeuft = 0
    this.denkt -= dt
    if (this.denkt < 0) {
      this.denkt = 0.3
      if (!this.plan) this.#richteEin()
      this.#gefahr(abstand)
      const abschnitt = this.#abschnitt()
      if (!this.flucht && zeit > this.angstBis && abschnitt !== this.abschnitt) {
        this.abschnitt = abschnitt
        this.#setzeZiel(abschnitt)
      }
    }

    let pose = null
    let halten = null
    let schlag
    let rede = zeit < (this.sprichtBis ?? 0) ? 1 : 0
    const ruhe = this.#ruhe(dt)
    if (this.flucht) {
      const f = this.flucht
      if (!f.da) {
        const an = this.#gehe(f.ziel, dt, this.kind ? 3.6 : 4.4, abstand)
        if (an === true) {
          f.da = true
          if (f.insHaus) this.drinnen = true
        } else if (an === 'fest') f.da = true
      }
      if (f.da && !f.insHaus) this.#drehe(blickZu(this.pos, f.vor), dt)
      if (zeit > this.angstBis + (f.insHaus ? 12 : 2)) {
        this.flucht = null
        this.drinnen = false
        this.abschnitt = null
      }
    } else if (this.ziel) {
      const an = this.#gehe(this.ziel.pos, dt, this.schritt * (ruhe.regen ? 1.35 : 1), abstand)
      if (an) {
        const z = this.ziel
        this.ziel = null
        this.besteD = Infinity
        if (an === 'fest' && z.sitz) this.#stehAuf()
        else {
          this.posten = z.blick ?? this.posten
          this.blick = this.posten
          this.amBoden = Boolean(z.boden)
          this.sitzBank = Boolean(z.sitz) && an === true
        }
        if (this.tut === 'schlaf' || this.tut === 'daheim') this.drinnen = this.plan.heim.art === 'tuer'
      }
    } else if (this.tut === 'arbeit' && this.weg.length > 1 && !this.redetMit && zeit > (this.schreckBis ?? 0)) {
      const ziel = this.weg[this.wegpunkt]
      const tempo = this.arbeit === 'spielen' ? 2.6 : this.schritt * (ruhe.regen ? 1.35 : 1)
      if (this.#gehe(ziel, dt, tempo, abstand)) {
        this.warten -= dt
        if (this.warten < 0) {
          this.warten = this.arbeit === 'spielen' ? 0.5 + Math.random() * 2 : 3 + Math.random() * 7
          this.wegpunkt = (this.wegpunkt + 1) % this.weg.length
          this.besteD = Infinity
        }
      }
    }

    // Was er an seinem Platz tut
    const steht = !this.flucht && !this.ziel && this.laeuft === 0
    if (this.flucht) {
      this.liegt = 0
    } else if (this.tut === 'schlaf' && steht && !this.drinnen) {
      this.liegt = Math.min(1, this.liegt + dt * 1.5)
      pose = POSEN.liegen
      rede = 0
    } else {
      this.liegt = 0
      if (this.tut === 'essen' && steht) pose = alltagsPose(this.sitzBank ? 'essen' : this.amBoden ? 'bodenEssen' : 'stehEssen', zeit + this.phase)
      else if (this.tut === 'arbeit' && steht && !this.redetMit && zeit > (this.schreckBis ?? 0)) {
        const t = zeit + this.phase
        const w = this.arbeit
        if (w === 'haemmern' || w === 'hacken') {
          const f = (t * (w === 'hacken' ? 0.55 : 0.75)) % 1.4
          schlag = f < 1 ? f : -1
          halten = w === 'hacken' ? 'hacke' : 'hammer'
          if (w === 'haemmern' && f >= 0.52 && (this.hammer ?? 0) < 0.52 && abstand < 30) this.spiel.ton.spiele('amboss', Math.max(0, 1 - abstand / 30))
          this.hammer = f
        } else if (w === 'fegen' || w === 'angeln' || w === 'beten') {
          pose = alltagsPose(w, t)
          halten = { fegen: 'besen', angeln: 'angel' }[w]
        } else if (w === 'betteln' || w === 'sitzen') {
          pose = alltagsPose(w === 'betteln' ? 'betteln' : 'boden', t)
        } else if (w === 'handeln') rede = Math.max(rede, 0.5 + 0.5 * Math.sin(t * 0.7))
        if (w === 'tragen' || w === 'korb') halten = w === 'tragen' ? 'sack' : 'korb'
      } else if (this.tut === 'arbeit' && (this.arbeit === 'tragen' || this.arbeit === 'korb')) halten = this.arbeit === 'tragen' ? 'sack' : 'korb'
      // Wer nichts zu tun hat, schaut Lorian an, wenn er nah ist.
      if (!pose && steht && !this.redetMit && abstand < 5 && (this.tut !== 'arbeit' || ['stehen', 'handeln'].includes(this.arbeit))) this.#drehe(blickZu(this.pos, spieler.pos), dt)
      else if (this.redetMit && !this.sitzBank && !this.amBoden) this.#drehe(blickZu(this.pos, this.redetMit.pos), dt)
      else if (this.schautZu && zeit < (this.schreckBis ?? 0)) this.#drehe(blickZu(this.pos, this.schautZu), dt)
      else if (steht && !pose && this.tut !== 'arbeit') this.#drehe(this.posten, dt)
    }
    this.tempo = THREE.MathUtils.damp(this.tempo, this.laeuft, 7, dt)
    this.phase += this.tempo * dt * 2.5
    const geduckt = (this.flucht?.da && !this.flucht.insHaus) || (zeit < this.angstBis && this.bleibt) ? 1.5 : zeit < (this.schreckBis ?? 0) ? 0.6 : 0
    this.ducken = THREE.MathUtils.damp(this.ducken, geduckt, 6, dt)

    figur.visible = abstand < SICHT && !this.drinnen
    // Schatten nur in der Nähe: spart in vollen Straßen viele Zeichenaufrufe.
    const nah = abstand < 24
    if (nah !== this.nah) {
      this.nah = nah
      figur.traverse((o) => o.isMesh && (o.castShadow = nah))
    }
    if (!figur.visible) return
    figur.position.copy(this.pos)
    figur.rotation.y = this.blick - Math.PI / 2
    const zustand = { phase: this.phase, tempo: this.tempo, ducken: this.ducken, t: zeit + this.phase, schlag, schlagart: 3, rede, halten, napf: this.tut === 'essen' && steht, liegt: this.liegt }
    if (halten === 'sack') zustand.pose = alltagsPose('tragen', zeit, bewegungsPose(zustand))
    else if (pose) zustand.pose = pose
    this.modell.bewege(zustand)
  }

  /** Wetter und Tageszeit, die das Gehen beeinflussen. */
  #ruhe() {
    return { regen: (this.spiel.himmelslauf?.wert.regen ?? 0) > 0.5 }
  }

  #drehe(richtung, dt) {
    this.blick += winkelDiff(richtung, this.blick) * Math.min(1, dt * 5)
  }
}
