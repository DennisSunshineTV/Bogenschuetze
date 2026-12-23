import * as THREE from 'three'
import { tier } from '../three/figuren/tiere.js'
import { blickZu, winkelDiff } from './gegner.js'

const { damp } = THREE.MathUtils

/**
 * jagt: greift an, sobald es Lorian bemerkt. wehrt: greift nur an, wenn er zu nah kommt oder trifft.
 * kopf: [ab, bis, Mindesthöhe] entlang der Längsachse. rumpf: [halbe Länge, Höhe, halbe Breite].
 */
export const ARTEN = {
  hirsch: { leben: 50, merkt: 21, lauf: 8.2, hoch: 2, kopf: [0.5, 1.15, 1.2], rumpf: [0.85, 1.45, 0.34], dick: 0.6, beute: { felle: 1, kraeuter: 1 }, name: 'Hirsch' },
  wolf: { jagt: true, leben: 40, merkt: 17, lauf: 6.3, schaden: 5.8, pause: 1.3, hoch: 1.05, kopf: [0.5, 1.15, 0.5], rumpf: [0.6, 0.95, 0.34], dick: 0.45, beute: { felle: 1 }, name: 'Wolf' },
  eber: { wehrt: 5, leben: 75, merkt: 15, lauf: 7.2, schaden: 10.2, pause: 1.7, hoch: 1.1, kopf: [0.5, 1.05, 0.3], rumpf: [0.7, 1, 0.36], dick: 0.5, beute: { felle: 1 }, name: 'Wildschwein' },
  schaf: { zahm: true, leben: 1, merkt: 2.5, lauf: 3.5, hoch: 1, kopf: [0, 0, 9], rumpf: [0, 0, 0], dick: 0.45, beute: {}, name: 'Schaf' },
  // lauert: liegt im Wasser, nur die Augen schauen heraus; hört Platschen
  echse: { jagt: true, lauert: true, leben: 70, merkt: 9, lauf: 6.6, schaden: 9, pause: 1.2, hoch: 0.75, kopf: [0.6, 1.3, 0.15], rumpf: [0.9, 0.7, 0.32], dick: 0.55, beute: { felle: 1 }, name: 'Moorechse' },
  moorbestie: { jagt: true, lauert: true, leben: 340, merkt: 12, lauf: 6.2, schaden: 19.2, pause: 1.5, hoch: 1.2, kopf: [1, 2.2, 0.3], rumpf: [1.5, 1.2, 0.55], dick: 0.95, beute: { felle: 3, kraeuter: 2 }, name: 'Moorbestie' },
  baer: { jagt: true, leben: 230, merkt: 13, lauf: 5.6, schaden: 16.6, pause: 1.7, hoch: 1.6, kopf: [0.8, 1.6, 0.7], rumpf: [1.05, 1.55, 0.55], dick: 0.8, beute: { felle: 3 }, name: 'Bär' },
}

/** Hirsche fliehen, Wölfe und Bären greifen an, Wildschweine wehren sich. */
export class Wildtier {
  lebt = true
  zustand = 'grasen' // grasen | gehen | fliehen | angreifen | zurueck
  tempo = 0
  phase = Math.random() * 6
  dauer = Math.random() * 5
  grasen = 1
  biss = 0
  pause = 0
  fall = 0

  constructor(spiel, { id, art, x, z }) {
    this.spiel = spiel
    this.id = id
    this.art = art
    this.werte = ARTEN[art]
    this.leben = this.werte.leben
    this.heim = new THREE.Vector3(x, 0, z)
    this.pos = this.heim.clone()
    this.ziel = this.heim.clone()
    this.blick = Math.random() * 6
    this.modell = tier(art)
    spiel.welt.szene.add(this.modell.figur)
    this.#zeichne()
  }

  getroffen(p) {
    if (this.werte.zahm) return null
    const { hoch, kopf, rumpf } = this.werte
    const y = p.y - this.pos.y
    if (y < 0 || y > hoch) return null
    // Längsachse entlang der Blickrichtung
    const dx = p.x - this.pos.x
    const dz = p.z - this.pos.z
    const l = -(dx * Math.sin(this.blick) + dz * Math.cos(this.blick))
    const q = Math.abs(dx * Math.cos(this.blick) - dz * Math.sin(this.blick))
    if (q > rumpf[2]) return null
    if (l > kopf[0] && l < kopf[1] && y > kopf[2]) return 'kopf'
    return Math.abs(l) < rumpf[0] && y < rumpf[1] ? 'koerper' : null
  }

  leide(schaden, { dauernd = false } = {}) {
    if (!this.lebt || this.werte.zahm) return
    this.leben -= schaden * this.spiel.bonus.jagd
    if (this.leben <= 0) {
      this.lebt = false
      this.spiel.tierErlegt(this)
    } else if (!dauernd || this.zustand === 'grasen') {
      this.zustand = this.werte.schaden !== undefined ? 'angreifen' : 'fliehen'
      this.dauer = 8
    }
  }

  /** Nach einem Konter steht das Tier einen Moment benommen da. */
  taumle(dauer) {
    this.pause = dauer
  }

  hoere(ort) {
    if (this.lebt && this.art === 'hirsch' && this.pos.distanceTo(ort) < 14) {
      this.zustand = 'fliehen'
      this.dauer = 6
    }
    // Lauernde Kreaturen schwimmen dem Platschen nach.
    if (this.lebt && this.werte.lauert && this.zustand !== 'angreifen' && this.pos.distanceTo(ort) < 16) {
      this.zustand = 'gehen'
      this.ziel.copy(ort)
      this.dauer = 6
    }
  }

  update(dt) {
    const { spieler, welt, ton } = this.spiel
    if (!this.lebt) {
      if (this.fall < 1) {
        this.fall = Math.min(1, this.fall + dt * 2)
        this.#zeichne()
      }
      return
    }
    const abstand = Math.hypot(spieler.pos.x - this.pos.x, spieler.pos.z - this.pos.z)
    if (abstand > 110) {
      this.modell.figur.visible = false
      return
    }
    const { werte } = this
    const { jagt, wehrt } = werte
    const merkt = wehrt ?? (spieler.versteckt ? 4 : spieler.ducken > 0.5 ? (werte.lauert ? 4.5 : 8) : werte.merkt)
    this.dauer -= dt
    this.pause = Math.max(0, this.pause - dt)
    this.biss = Math.max(0, this.biss - dt * 2.5)

    if (abstand < merkt && spieler.lebt) {
      if ((jagt || wehrt) && this.zustand !== 'angreifen' && this.zustand !== 'zurueck') {
        this.zustand = 'angreifen'
        ton.spiele(this.art === 'baer' ? 'brummen' : 'knurren', 0.9)
      } else if (!jagt && !wehrt) {
        this.zustand = 'fliehen'
        this.dauer = 5
      }
    }
    let richtung = null
    let tempo = 0
    if (this.zustand === 'angreifen') {
      richtung = blickZu(this.pos, spieler.pos)
      const nah = 1.1 + werte.dick
      tempo = abstand > nah ? werte.lauf : 0
      if (abstand < nah + 0.2 && this.pause === 0 && Math.abs(spieler.pos.y - this.pos.y) < 1.6) {
        this.biss = 1
        this.pause = werte.pause
        this.spiel.verletze(werte.schaden, this.pos, { nahkampf: true, gegner: this })
        ton.spiele(this.art === 'baer' ? 'brummen' : 'knurren')
      }
      if (!spieler.lebt || this.pos.distanceTo(this.heim) > 60 || abstand > 38) this.zustand = 'zurueck'
    } else if (this.zustand === 'zurueck') {
      richtung = blickZu(this.pos, this.heim)
      tempo = 4
      if (this.pos.distanceTo(this.heim) < 4) this.zustand = 'grasen'
    } else if (this.zustand === 'fliehen') {
      richtung = blickZu(spieler.pos, this.pos)
      // am Kartenrand zur Mitte abdrehen
      if (Math.hypot(this.pos.x, this.pos.z) > welt.radius - 12) richtung = blickZu(this.pos, new THREE.Vector3())
      tempo = werte.lauf
      if (this.dauer < 0 && abstand > (werte.zahm ? 6 : 30)) {
        this.zustand = 'grasen'
        this.heim.copy(this.pos)
      }
    } else if (this.zustand === 'gehen') {
      richtung = blickZu(this.pos, this.ziel)
      tempo = 1
      if (this.dauer < 0 || Math.hypot(this.pos.x - this.ziel.x, this.pos.z - this.ziel.z) < 1) {
        this.zustand = 'grasen'
        this.dauer = 4 + Math.random() * 7
      }
    } else if (this.dauer < 0) {
      this.zustand = 'gehen'
      this.dauer = 9
      this.ziel.set(this.heim.x + (Math.random() - 0.5) * 20, 0, this.heim.z + (Math.random() - 0.5) * 20)
      // Lauernde bleiben im Wasser
      if (werte.lauert && !(welt.wasserTiefe?.(this.ziel.x, this.ziel.z) > 0.25)) this.ziel.copy(this.heim)
    }
    this.taucht = damp(this.taucht ?? 1, werte.lauert && this.zustand !== 'angreifen' && (welt.wasserTiefe?.(this.pos.x, this.pos.z) ?? 0) > 0.25 ? 1 : 0, 3, dt)

    // In einer Falle gefangen: zappelt, kommt aber nicht vom Fleck.
    if (this.gefangenBis > this.spiel.zeit) tempo = 0
    const vorher = { x: this.pos.x, z: this.pos.z }
    if (richtung !== null) {
      this.blick += winkelDiff(richtung, this.blick) * Math.min(1, dt * (tempo > 3 ? 5 : 2))
      this.pos.x -= Math.sin(this.blick) * tempo * dt
      this.pos.z -= Math.cos(this.blick) * tempo * dt
      if (welt.kollision.schiebe(this.pos, werte.dick) && this.zustand === 'fliehen') this.blick += dt * 3
    }
    const neu = welt.hoehe(this.pos.x, this.pos.z)
    if (welt.steil && Math.abs(neu - this.pos.y) > Math.hypot(this.pos.x - vorher.x, this.pos.z - vorher.z) * 1.3 + 0.05) {
      this.pos.x = vorher.x
      this.pos.z = vorher.z
      if (this.zustand === 'fliehen') this.blick += dt * 3
    } else this.pos.y = neu
    this.tempo = damp(this.tempo, tempo, 6, dt)
    this.phase += this.tempo * dt * (this.tempo > 4 ? 1.7 : 3)
    this.grasen = damp(this.grasen, this.zustand === 'grasen' && this.dauer > 1.5 ? 1 : 0, 3, dt)
    this.#zeichne()
  }

  #zeichne() {
    const { figur, koerper, bewege } = this.modell
    figur.visible = true
    figur.position.copy(this.pos)
    figur.rotation.y = this.blick - Math.PI / 2
    koerper.rotation.x = 1.5 * this.fall * this.fall
    koerper.position.y = 0.15 * this.fall - (this.taucht ?? 0) * 0.38 * (this.werte.lauert ? 1 : 0)
    bewege(this)
  }
}
