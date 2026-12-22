import * as THREE from 'three'
import { bandit, leibwache, soldat } from '../three/figuren/leute.js'
import { blickZu, winkelDiff } from './gegner.js'

const { damp, clamp } = THREE.MathUtils
const ARTEN = {
  soldat: { leben: 120, schaden: 12, tempo: 4.8, figur: () => soldat('wache', true) },
  miliz: { leben: 90, schaden: 10, tempo: 4.9, figur: () => soldat('schwert', true) },
  jaeger: { leben: 70, schaden: 13, tempo: 5, schiesst: true, figur: () => bandit('banditbogen') },
  kaempfer: { leben: 100, schaden: 12, tempo: 4.9, figur: () => bandit('bandit') },
  leibwache: { leben: 200, schaden: 17, tempo: 4.5, figur: leibwache },
}
const SUCHE = 28 // so weit entfernt greift ein Mitkämpfer Gegner an
const LEINE = 38 // weiter als das entfernt er sich im Gefolge nicht von Lorian

/**
 * Kämpft an Lorians Seite. einsatz: Liste von { ab, und, heim, blick, folgt }. Es gilt der letzte Eintrag,
 * dessen Punkte ab und und erledigt sind. folgt: läuft mit Lorian. Wer fällt, steht nach dem Kampf wieder auf.
 */
export class Verbuendeter {
  lebt = true
  tempo = 0
  phase = Math.random() * 6
  schlag = -1
  zielen = 0
  zug = 0
  pause = 0
  zucken = 0
  fall = 0
  ducken = 0 // Gegner lesen das wie bei Lorian
  versteckt = false
  zeitWahl = Math.random() * 0.5
  haengt = 0
  umweg = 0
  zurueck = 0 // Sekunden, seit er im Gefolge den Anschluss verloren hat

  constructor(spiel, daten, nr) {
    Object.assign(this, { spiel, id: daten.id, einsatz: daten.einsatz, nr, werte: { ...ARTEN[daten.art], ...(daten.schaden && { schaden: daten.schaden }) } })
    this.leben = this.werte.leben
    this.modell = this.werte.figur()
    const e = this.plan
    // Wer im Gefolge ist, steht beim Laden schon bei Lorian.
    const [x, z] = e?.folgt ? this.#platz().toArray().filter((_, i) => i !== 1) : (e?.heim ?? daten.einsatz[0].heim ?? [0, 0])
    this.pos = new THREE.Vector3(x, spiel.welt.hoehe(x, z, daten.y), z)
    this.blick = e?.blick ?? 0
    spiel.welt.szene.add(this.modell.figur)
    this.modell.figur.visible = false
  }

  get plan() {
    const { erledigt } = this.spiel.stand
    return this.einsatz.findLast((e) => (!e.ab || erledigt.has(e.ab)) && (!e.und || erledigt.has(e.und)))
  }

  /** Können Gegner ihn angreifen? */
  get dabei() {
    return this.lebt && Boolean(this.plan)
  }

  /** Platz im Gefolge: versetzte Reihen hinter Lorian. */
  #platz() {
    const { pos } = this.spiel.spieler
    const g = this.spiel.gier ?? 0
    const reihe = Math.floor(this.nr / 5)
    const quer = ((this.nr % 5) - 2) * 2.3 + (reihe % 2) * 1.1
    const hinten = 3.6 + reihe * 2.2
    return new THREE.Vector3(pos.x + Math.sin(g) * hinten + Math.cos(g) * quer, 0, pos.z + Math.cos(g) * hinten - Math.sin(g) * quer)
  }

  leide(schaden) {
    if (!this.lebt) return
    this.leben -= schaden
    this.zucken = 0.25
    if (this.leben > 0) return
    this.lebt = false
    this.schlag = -1
    this.zug = 0
    this.liegt = 9 + Math.random() * 5
  }

  #sucheGegner(folgt) {
    const lorian = this.spiel.spieler.pos
    let nah = SUCHE
    this.gegner = null
    for (const g of this.spiel.gegner) {
      if (!g.lebt || g.zustand !== 'kampf' || (folgt && g.pos.distanceTo(lorian) > LEINE)) continue
      const d = g.pos.distanceTo(this.pos)
      if (d < nah) [nah, this.gegner] = [d, g]
    }
  }

  update(dt) {
    const { spiel } = this
    const { welt } = spiel
    const plan = this.plan
    if (!plan) return
    if (!this.lebt) {
      this.fall = Math.min(1, this.fall + dt * 2)
      this.liegt -= dt
      if (this.liegt < 0 && !spiel.gegner.some((g) => g.lebt && g.zustand === 'kampf' && g.pos.distanceTo(this.pos) < 14)) {
        this.lebt = true
        this.fall = 0
        this.leben = this.werte.leben * 0.7
      }
      return this.#zeichne()
    }
    this.zucken = Math.max(0, this.zucken - dt)
    this.pause = Math.max(0, this.pause - dt)
    this.zeitWahl -= dt
    if (this.zeitWahl < 0 || (this.gegner && !this.gegner.lebt)) {
      this.zeitWahl = 0.5
      this.#sucheGegner(plan.folgt)
      if (!this.gegner) this.leben = Math.min(this.werte.leben, this.leben + 4)
    }

    let ziel = null
    let tempo = 0
    let schaut = null
    let will = false
    const g = this.gegner
    if (g) {
      const d = Math.hypot(g.pos.x - this.pos.x, g.pos.z - this.pos.z)
      schaut = g.pos
      if (this.werte.schiesst) {
        const frei = d < 26 && welt.kollision.frei(this.auge, g.auge, welt.hoehe)
        will = frei
        if (!frei) [ziel, tempo] = [g.pos, this.werte.tempo]
        this.#schiesse(dt, frei, g, d)
      } else if (this.schlag < 0 && d < 1.9 && this.pause === 0 && this.zucken === 0) {
        this.schlag = 0
        this.traf = false
      } else if (this.schlag < 0 && d > 1.6) [ziel, tempo] = [g.pos, this.werte.tempo]
      if (this.schlag >= 0) this.#schlage(dt, g, d)
    } else {
      this.schlag = -1
      this.zug = 0
      const ort = plan.folgt ? this.#platz() : new THREE.Vector3(plan.heim[0], 0, plan.heim[1])
      const d = Math.hypot(ort.x - this.pos.x, ort.z - this.pos.z)
      this.zurueck = plan.folgt && d > 9 && spiel.spieler.pos.y > -1.5 ? this.zurueck + dt : 0
      if (plan.folgt && (d > 60 || this.zurueck > 6)) {
        // Zu weit zurück oder an einer Mauer hängen geblieben: hinter Lorian aufschließen.
        this.zurueck = 0
        this.pos.set(ort.x, welt.hoehe(ort.x, ort.z), ort.z)
      } else if (d > (plan.folgt ? 1.8 : 0.8)) {
        ziel = ort
        tempo = clamp(d * 0.9, 1.4, plan.folgt ? 7.4 : 3)
      }
      if (!ziel) this.blick += winkelDiff((plan.folgt ? spiel.gier : plan.blick ?? 0) + Math.sin(spiel.zeit * 0.4 + this.nr) * 0.3, this.blick) * Math.min(1, dt * 2)
    }

    if (this.zucken > 0) tempo *= 0.3
    const vorher = this.pos.clone()
    if (ziel && tempo > 0) {
      let richtung = blickZu(this.pos, ziel)
      if (this.umweg !== 0) {
        richtung += Math.sign(this.umweg) * 1.25
        this.umweg -= Math.sign(this.umweg) * Math.min(Math.abs(this.umweg), dt)
      }
      this.pos.x -= Math.sin(richtung) * tempo * dt
      this.pos.z -= Math.cos(richtung) * tempo * dt
      this.blick += winkelDiff(richtung, this.blick) * Math.min(1, dt * 7)
    } else if (schaut) this.blick += winkelDiff(blickZu(this.pos, schaut), this.blick) * Math.min(1, dt * 8)
    // Abstand zu Kameraden und zu Lorian
    for (const a of [...spiel.freunde, spiel.spieler]) {
      if (a === this || !a.lebt) continue
      const [dx, dz] = [this.pos.x - a.pos.x, this.pos.z - a.pos.z]
      const d = Math.hypot(dx, dz)
      if (d > 0 && d < 1) {
        this.pos.x += (dx / d) * (1 - d) * 0.4
        this.pos.z += (dz / d) * (1 - d) * 0.4
      }
    }
    welt.kollision.schiebe(this.pos, 0.36)
    this.pos.y = welt.hoehe(this.pos.x, this.pos.z, this.pos.y)
    const echt = Math.hypot(this.pos.x - vorher.x, this.pos.z - vorher.z) / Math.max(dt, 0.001)
    this.haengt = tempo > 0 && echt < tempo * 0.35 ? this.haengt + dt : 0
    if (this.haengt > 0.35) {
      this.umweg = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.8)
      this.haengt = 0
    }
    this.tempo = damp(this.tempo, tempo > 0 ? echt : 0, 8, dt)
    this.phase += this.tempo * dt * (this.tempo > 5 ? 1.45 : this.tempo > 3 ? 1.75 : 2.5)
    this.zielen = damp(this.zielen, will ? 1 : 0, 7, dt)
    this.#zeichne()
  }

  get auge() {
    return new THREE.Vector3(this.pos.x, this.pos.y + 1.55, this.pos.z)
  }

  #schlage(dt, g, d) {
    this.schlag += dt / 0.8
    if (!this.traf && this.schlag > 0.52) {
      this.traf = true
      if (d < 2.6 && Math.abs(g.pos.y - this.pos.y) < 1.6) {
        g.leide(this.werte.schaden, { teil: 'koerper', freund: true })
        this.spiel.ton.spiele('treffer', clamp(0.6 - this.pos.distanceTo(this.spiel.spieler.pos) / 40, 0, 0.6))
      }
    }
    if (this.schlag >= 1) {
      this.schlag = -1
      this.pause = 0.7 + Math.random() * 0.9
    }
  }

  #schiesse(dt, frei, g, d) {
    if (!frei || this.zielen < 0.9 || this.zucken > 0 || this.pause > 0) {
      this.zug = Math.max(0, this.zug - dt * 3)
      return
    }
    this.zug += dt / 1.2
    if (this.zug < 1) return
    this.zug = 0
    this.pause = 1.2 + Math.random() * 1.4
    const von = this.auge.add(new THREE.Vector3(-Math.sin(this.blick) * 0.7, -0.1, -Math.cos(this.blick) * 0.7))
    const nach = g.pos.clone()
    const flug = d / 38
    nach.y += 1.1 + 0.5 * 6.5 * flug * flug
    const streu = 0.2 + d * 0.016
    nach.x += (Math.random() - 0.5) * streu
    nach.z += (Math.random() - 0.5) * streu
    this.spiel.pfeile.schiesse(von, nach.sub(von), 38, { schaden: this.werte.schaden, freund: true })
    this.spiel.ton.spiele('schuss', clamp(0.6 - this.pos.distanceTo(this.spiel.spieler.pos) / 45, 0, 0.6))
  }

  #zeichne() {
    const { figur, mensch } = this.modell
    const weit = this.pos.distanceTo(this.spiel.spieler.pos)
    figur.visible = weit < (this.spiel.kap.KAPITEL.figurenSicht ?? 130)
    if (!figur.visible) return
    const nah = weit < 24
    if (nah !== this.nah) {
      this.nah = nah
      figur.traverse((o) => o.isMesh && (o.castShadow = nah))
    }
    figur.position.copy(this.pos)
    figur.rotation.y = this.blick - Math.PI / 2
    const f = this.fall ** 2
    mensch.koerper.rotation.z = -1.6 * f
    mensch.koerper.position.y = 0.12 * f
    this.modell.bewege({ phase: this.phase, tempo: this.lebt ? this.tempo : 0, zielen: this.zielen, zug: this.zug, schlag: this.schlag, ducken: this.zucken * 0.8, t: this.spiel.zeit + this.phase })
  }
}
