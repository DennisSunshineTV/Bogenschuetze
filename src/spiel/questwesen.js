import * as THREE from 'three'
import { bandit, dorfbewohner, leibwache, ritter, soldat, spion } from '../three/figuren/leute.js'
import { blickZu, winkelDiff } from './gegner.js'

const { damp } = THREE.MathUtils
const LEBEN = 130
export const flach = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/** Figur für einen Menschen, der nicht kämpft. Auch gerüstete stehen dann nur da. */
export function figurVon(art) {
  const k = { spion, leibwache, ritter: () => ritter(), bandit: () => bandit('bandit'), jaeger: () => bandit('banditbogen'), soldat: () => soldat('wache', true), garde: () => leibwache() }[art]?.()
  return k ? { ...k, setzeStand: () => k.bewege({ t: 0 }) } : dorfbewohner(art)
}

/** Läuft Lorian auf dessen Spur nach und kann verletzt werden. */
export class Begleiter {
  lebt = true
  leben = LEBEN
  ducken = 0
  versteckt = false
  tempo = 0
  phase = Math.random() * 6
  zielen = 0
  fall = 0
  zucken = 0
  spur = []

  constructor(spiel, d, pos, nr) {
    Object.assign(this, { spiel, name: d.name, nr })
    this.pos = pos.clone()
    this.blick = d.blick ?? 0
    this.modell = figurVon(d.person)
    spiel.welt.szene.add(this.modell.figur)
  }

  /** Können Gegner ihn angreifen? */
  get dabei() {
    return this.lebt
  }

  get auge() {
    return this.pos.clone().setY(this.pos.y + 1.5)
  }

  leide(schaden) {
    if (!this.lebt) return
    this.leben -= schaden * 0.6
    this.zucken = 0.3
    if (this.leben <= 0) this.lebt = false
  }

  update(dt) {
    const { spieler, zeit, welt } = this.spiel
    const letzte = this.spur.at(-1) ?? this.pos
    if (spieler.amBoden !== false && !spieler.klettert && spieler.pos.distanceTo(letzte) > 0.7) this.spur.push(spieler.pos.clone())
    this.zucken = Math.max(0, this.zucken - dt)
    if (this.zucken === 0) this.leben = Math.min(LEBEN, this.leben + dt * 3)
    const halt = 2 + this.nr * 1.3
    let weit = this.spur.length ? this.pos.distanceTo(this.spur[0]) : 0
    for (let i = 1; i < this.spur.length; i++) weit += this.spur[i].distanceTo(this.spur[i - 1])
    const soll = this.lebt && weit > halt ? Math.min(7, Math.max(1.6, (weit - halt) * 1.4)) : 0
    this.tempo = damp(this.tempo, soll, 7, dt)
    let rest = soll ? this.tempo * dt : 0
    while (rest > 0 && this.spur.length) {
      const z = this.spur[0]
      const d = this.pos.distanceTo(z)
      if (flach(this.pos, z) > 0.05) this.blick += winkelDiff(blickZu(this.pos, z), this.blick) * Math.min(1, dt * 8)
      if (d > rest) {
        this.pos.lerp(z, rest / d)
        break
      }
      this.pos.copy(z)
      this.spur.shift()
      rest -= d
    }
    const boden = welt.hoehe(this.pos.x, this.pos.z, this.pos.y)
    if (Math.abs(boden - this.pos.y) < 1) this.pos.y = boden
    if (!soll && this.lebt) this.blick += winkelDiff(blickZu(this.pos, spieler.pos), this.blick) * Math.min(1, dt * 3)
    this.phase += this.tempo * dt * (this.tempo > 3 ? 1.75 : 2.5)
    this.ducken = spieler.ducken
    this.fall = this.lebt ? 0 : Math.min(1, this.fall + dt * 2)
    const { figur, mensch } = this.modell
    figur.position.copy(this.pos)
    figur.rotation.y = this.blick - Math.PI / 2
    if (mensch) mensch.koerper.rotation.z = -1.6 * this.fall ** 2
    this.modell.bewege({ phase: this.phase, tempo: this.tempo, ducken: this.ducken + this.zucken, t: zeit + this.phase })
  }

  weg() {
    this.modell.figur.removeFromParent()
  }
}

/** Läuft einen festen Weg entlang davon, sobald Lorian ihm nah kommt. */
export class Fluechtling {
  nr = 0
  tempo = 0
  phase = 0
  laeuft = false

  constructor(spiel, s) {
    this.spiel = spiel
    this.s = s
    this.modell = figurVon(s.person)
    spiel.welt.szene.add(this.modell.figur)
    this.weg = [[s.start.x, s.start.z, s.start.y], ...s.weg].map(([x, z, y]) => new THREE.Vector3(x, spiel.welt.hoehe(x, z, y ?? s.start.y), z))
    this.pos = this.weg[0].clone()
    this.blick = s.start.blick ?? 0
  }

  /** Liefert 'gefangen', 'weg' oder null. */
  update(dt) {
    const { spieler, zeit, welt, ton } = this.spiel
    const d = this.pos.distanceTo(spieler.pos)
    const { s } = this
    if (!this.laeuft && d < (s.scheu ?? 8)) {
      this.laeuft = true
      ton.spiele('alarm', 0.7)
      this.spiel.zeigeRuf(`${s.wer} flieht!`, true)
    } else if (this.laeuft) {
      const z = this.weg[this.nr + 1]
      if (!z) return 'weg'
      // Wer weit voraus ist, dreht sich um und wird langsamer.
      const soll = (s.tempo ?? 6.2) * (d > 24 ? 0.72 : d > 14 ? 0.9 : 1)
      this.tempo = damp(this.tempo, soll, 4, dt)
      const weit = flach(this.pos, z)
      const schritt = this.tempo * dt
      if (weit <= schritt) {
        this.pos.copy(z)
        this.nr++
      } else {
        this.blick += winkelDiff(blickZu(this.pos, z), this.blick) * Math.min(1, dt * 10)
        const von = this.weg[this.nr]
        this.pos.x += ((z.x - this.pos.x) / weit) * schritt
        this.pos.z += ((z.z - this.pos.z) / weit) * schritt
        const f = 1 - flach(this.pos, z) / Math.max(0.01, flach(von, z))
        // Lücken zwischen Dächern überspringt er.
        const gerade = von.y + (z.y - von.y) * f
        const boden = welt.hoehe(this.pos.x, this.pos.z, Math.max(this.pos.y, gerade) + 0.5)
        this.pos.y = Math.abs(boden - gerade) < 1.4 ? boden : gerade + Math.sin(f * Math.PI) * 0.7
      }
      if (d < 1.9) return 'gefangen'
      if (d > 55) return 'weg'
    }
    this.phase += this.tempo * dt * 1.5
    this.modell.figur.position.copy(this.pos)
    this.modell.figur.rotation.y = this.blick - Math.PI / 2
    this.modell.bewege({ phase: this.phase, tempo: this.tempo, t: zeit })
    return null
  }

  entferne() {
    this.modell.figur.removeFromParent()
  }
}

const RINGE = [[0.22, 10], [0.5, 7], [0.75, 5], [1, 3]]

/** Schießprüfung: ein Kreis, in dem Lorian stehen muss, Scheiben, Schüsse und vielleicht eine Uhr. */
export class Schiessstand {
  an = false
  punkte = 0
  treffer = 0

  constructor(spiel, s, scheibe) {
    this.spiel = spiel
    this.s = s
    const { szene, hoehe, scheiben } = spiel.welt
    const { x, z, y } = s.stand
    this.pos = new THREE.Vector3(x, hoehe(x, z, y), z)
    this.gruppe = new THREE.Group()
    const kreis = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.65, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc46a, transparent: true, opacity: 0.75 }))
    kreis.position.copy(this.pos).y += 0.05
    this.gruppe.add(kreis)
    this.rest = s.schuesse
    const holz = new THREE.MeshStandardMaterial({ color: 0x4a3524 })
    const seil = new THREE.MeshStandardMaterial({ color: 0xb59a63 })
    this.ziele = s.ziele.map((d) => {
      // welt: eine Scheibe, die schon auf der Karte steht
      if (d.welt !== undefined) return { d, r: scheiben[d.welt].r, pos: scheiben[d.welt].pos.clone(), winkel: 0 }
      const h = d.h ?? 1.4
      const pos = new THREE.Vector3(d.x, hoehe(d.x, d.z, d.y) + h, d.z)
      const winkel = Math.atan2(pos.z - z, pos.x - x)
      const bild = new THREE.Group()
      bild.add(scheibe(d.r ?? 0.6))
      // Feste Ziele stehen auf einem Pfosten, bewegliche hängen an einem Seil.
      const stab = d.weg
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.4, 5).translate(0, 1.2, 0), seil)
        : new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, h + 0.3, 7).translate(0.14, -(h + 0.3) / 2, 0), holz)
      bild.add(stab)
      bild.position.copy(pos)
      bild.rotation.y = -winkel
      this.gruppe.add(bild)
      return { d, r: d.r ?? 0.6, pos, heim: pos.clone(), winkel, bild }
    })
    szene.add(this.gruppe)
  }

  get ziel() {
    return this.s.treffer ?? this.s.ziele.length
  }

  starte() {
    const { stand, munition } = this.spiel
    this.vorrat = { [munition]: stand[munition] }
    stand[munition] = Math.max(stand[munition], this.s.schuesse + 1)
    Object.assign(this, { an: true, punkte: 0, treffer: 0, rest: this.s.schuesse, uhr: this.s.zeit ?? null, warte: 2.2 })
    for (const o of this.ziele) {
      o.weg = false
      if (o.bild) o.bild.visible = true
    }
    this.spiel.ton.spiele('horn', 0.6)
    this.spiel.zeigeRuf('Los!')
  }

  /** Verschossene und geliehene Pfeile: im Köcher ist danach wieder so viel wie vorher. */
  halt() {
    if (this.vorrat) Object.assign(this.spiel.stand, this.vorrat)
    this.vorrat = null
    this.an = false
  }

  weg() {
    this.halt()
    this.gruppe.removeFromParent()
  }

  trifft(p) {
    for (const o of this.ziele) {
      if (o.weg) continue
      const [dx, dy, dz] = [p.x - o.pos.x, p.y - o.pos.y, p.z - o.pos.z]
      const [c, s] = [Math.cos(o.winkel), Math.sin(o.winkel)]
      if (Math.abs(dx * c + dz * s) > 0.2) continue
      const weit = Math.hypot(dy, dz * c - dx * s) / o.r
      if (weit > 1) continue
      this.spiel.ton.spiele('holz')
      if (!this.an) return true
      const wert = RINGE.find(([r]) => weit <= r)[1]
      this.treffer++
      this.punkte += wert
      this.spiel.zeigeRuf(this.s.gegen ? `${wert} Punkte` : 'Treffer')
      if (!this.s.gegen) {
        o.weg = true
        if (o.bild) o.bild.visible = false
      }
      return true
    }
    return false
  }

  /** Liefert, sobald die Prüfung vorbei ist, { gut, text }. */
  update(dt) {
    const { s, spiel } = this
    for (const o of this.ziele) {
      if (!o.d.weg) continue
      const f = Math.sin((spiel.zeit / o.d.dauer) * Math.PI * 2 + (o.d.phase ?? 0))
      o.pos.set(o.heim.x + o.d.weg[0] * f, o.heim.y + (o.d.weg[1] ?? 0) * f, o.heim.z + (o.d.weg[2] ?? 0) * f)
      o.bild.position.copy(o.pos)
    }
    if (!this.an) return null
    if (this.uhr !== null) this.uhr -= dt
    if (this.rest <= 0) this.warte -= dt
    const weit = flach(this.pos, spiel.spieler.pos)
    if (weit > 7) return { gut: false, text: 'Du hast den Schießstand verlassen.' }
    const teile = [s.gegen ? `${this.punkte} Punkte` : `Treffer ${this.treffer}/${this.ziel}`, `${this.rest} Schuss`]
    if (this.uhr !== null) teile.push(`${Math.max(0, Math.ceil(this.uhr))} Sekunden`)
    this.lage = weit > 2 ? 'Zurück in den Kreis!' : teile.join(' · ')
    if (!s.gegen && this.treffer >= this.ziel) return { gut: true, text: 'Alle Ziele getroffen' }
    if (this.warte > 0 && !(this.uhr !== null && this.uhr <= 0)) return null
    if (!s.gegen) return { gut: false, text: `Nur ${this.treffer} von ${this.ziel} getroffen.` }
    const [wer, punkte] = s.gegen.reduce((a, b) => (b[1] > a[1] ? b : a))
    return { gut: this.punkte > punkte, text: `${wer}: ${punkte} Punkte, du: ${this.punkte}.` }
  }
}
