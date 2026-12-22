// Musik ohne Tondateien: Flächen, eine Laute und Trommeln, Takt für Takt im Browser erzeugt.
// Jedes Kapitel hat Grundton und Tempo, die Stimmung wechselt mit dem Geschehen.

const GRUND = { 1: 146.8, 2: 130.8, 3: 164.8, 4: 123.5, 5: 116.5, 6: 110, 7: 138.6, 8: 146.8, 9: 164.8, 10: 123.5 }
const TEMPO = { 1: 66, 2: 60, 3: 76, 4: 64, 5: 54, 6: 52, 7: 68, 8: 60, 9: 74, 10: 62 }
const LEITER = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15] // natürliches Moll
const AKKORDE = [[0, 7, 15], [-4, 3, 12], [-7, 5, 8], [-2, 5, 10]]
const ton = (grund, halb) => grund * 2 ** (halb / 12)

export class Musik {
  schritt = 0
  stimmung = 'ruhig' // ruhig | wachsam | kampf | boss | sieg

  constructor(ctx, ziel, kapitel) {
    this.ctx = ctx
    this.grund = GRUND[kapitel] ?? 146.8
    this.tempo = TEMPO[kapitel] ?? 64
    this.aus = ctx.createGain()
    this.aus.gain.value = 0
    this.aus.connect(ziel)
    this.filter = ctx.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 900
    this.filter.connect(this.aus)
    this.naechster = ctx.currentTime + 1
  }

  /** Eine Note: weiche Hüllkurve, gleich in die Zukunft geplant. */
  #note(form, f, t, dauer, laut, anstieg = 0.02, ziel = this.filter) {
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = form
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(laut, t + anstieg)
    g.gain.exponentialRampToValueAtTime(0.0008, t + dauer)
    o.connect(g).connect(ziel)
    o.start(t)
    o.stop(t + dauer + 0.05)
  }

  #trommel(t, laut, f = 78) {
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(36, t + 0.22)
    g.gain.setValueAtTime(laut, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34)
    o.connect(g).connect(this.aus)
    o.start(t)
    o.stop(t + 0.36)
  }

  /** Jeden Augenblick aufrufen: plant alles, was gleich erklingen muss. */
  update() {
    const { ctx } = this
    const jetzt = ctx.currentTime
    this.aus.gain.setTargetAtTime(0.5, jetzt, 0.6)
    const kampf = this.stimmung === 'kampf' || this.stimmung === 'boss'
    this.filter.frequency.setTargetAtTime(kampf ? 1500 : 900, jetzt, 1)
    if (this.naechster < jetzt - 0.5) this.naechster = jetzt + 0.1
    while (this.naechster < jetzt + 0.25) {
      this.#spiele(this.naechster, kampf)
      this.naechster += 60 / (kampf ? this.tempo + 62 : this.tempo) / 2
      this.schritt++
    }
  }

  #spiele(t, kampf) {
    const i = this.schritt % 16
    const takt = Math.floor(this.schritt / 16)
    const akkord = AKKORDE[takt % 4]
    const g = this.stimmung === 'sieg' ? ton(this.grund, 3) : this.grund
    const viertel = 60 / this.tempo
    if (i === 0) {
      const lang = (kampf ? 4.6 : 8.6) * (kampf ? 60 / (this.tempo + 62) : viertel) * 1.05
      for (const [n, halb] of akkord.entries()) {
        for (const v of [0.997, 1.004]) this.#note(this.stimmung === 'ruhig' ? 'triangle' : 'sawtooth', ton(g / 2, halb) * v, t, lang * 1.2, this.stimmung === 'ruhig' ? 0.05 : 0.02 - n * 0.003, lang * 0.35)
      }
      this.#note('sine', ton(g / 4, akkord[0]), t, lang, 0.1, 0.6)
    }
    if (kampf) {
      if ([0, 3, 6, 8, 11, 14].includes(i)) this.#trommel(t, i % 8 === 0 ? 0.5 : 0.26, i % 8 === 0 ? 82 : 110)
      this.#note('sawtooth', ton(g / 2, akkord[0] + (i % 4 === 2 ? 12 : i % 8 === 5 ? 7 : 0)), t, 0.2, 0.05)
      if (this.stimmung === 'boss' && i % 8 === 0) for (const h of [12, 15, 19]) this.#note('triangle', ton(g, akkord[0] + h), t, 1.5, 0.035, 0.25)
      return
    }
    if (this.stimmung === 'wachsam') {
      if (i === 0 || i === 6) this.#trommel(t, 0.12, 60)
      if (i % 8 === 4) this.#note('triangle', ton(g, LEITER[(takt * 3 + i) % 4]), t, 1.6, 0.04)
      return
    }
    // Die Laute spielt nur in jeder zweiten Zeile, dazwischen bleibt Ruhe.
    if (this.stimmung === 'ruhig' && Math.floor(takt / 2) % 2 === 1) return
    if (i % 2 === 0 && Math.random() < 0.62) {
      this.stufe = Math.max(0, Math.min(LEITER.length - 1, (this.stufe ?? 4) + Math.round((Math.random() - 0.5) * 4)))
      const f = ton(g, i % 8 === 0 ? akkord[1] + 12 : LEITER[this.stufe])
      this.#note('triangle', f, t, 1.7, 0.09, 0.006)
      this.#note('sine', f * 2, t, 0.7, 0.03, 0.004)
    }
  }
}
