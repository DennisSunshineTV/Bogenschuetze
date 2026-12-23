import { Musik } from './musik.js'

const SCHLUESSEL = 'bogenschuetze-ton'
/** Lautstärke der Gruppen von 0 bis 1. Was zu keiner Gruppe gehört, läuft über die Summe. */
export const LAUT = { musik: 1, umgebung: 1, schritte: 1, bogen: 1 }
const GRUPPE = { schuss: 'bogen', spannen: 'bogen', nocke: 'bogen', armbrust: 'bogen', schritt: 'schritte', donner: 'umgebung' }
// Das Ohr hört nicht linear: so klingt 50 % etwa halb so laut.
const pegel = (wert) => wert ** 2

/** Alle Geräusche werden im Browser erzeugt, es gibt keine Tondateien. */
export class Ton {
  an = true
  laut = { ...LAUT }

  constructor() {
    try {
      const s = JSON.parse(localStorage.getItem(SCHLUESSEL))
      this.an = s?.an ?? true
      for (const k in LAUT) if (s?.laut?.[k] >= 0 && s.laut[k] <= 1) this.laut[k] = s.laut[k]
    } catch {
      /* Ohne Speicherrecht gelten die üblichen Lautstärken. */
    }
  }

  #merke() {
    try {
      localStorage.setItem(SCHLUESSEL, JSON.stringify({ an: this.an, laut: this.laut }))
    } catch {
      /* siehe oben */
    }
  }

  /** Lautstärke einer Gruppe, wert von 0 bis 1. */
  stelle(gruppe, wert) {
    this.laut[gruppe] = wert
    this.wege?.[gruppe].gain.setTargetAtTime(pegel(wert), this.ctx.currentTime, 0.02)
    this.#merke()
  }

  starte() {
    if (this.ctx) {
      this.ctx.resume()
      return
    }
    const Klasse = window.AudioContext ?? window.webkitAudioContext
    if (!Klasse) return
    this.ctx = new Klasse()
    this.summe = this.ctx.createGain()
    this.summe.gain.value = this.an ? 0.5 : 0
    this.summe.connect(this.ctx.destination)
    this.wege = {}
    for (const k in LAUT) {
      this.wege[k] = this.ctx.createGain()
      this.wege[k].gain.value = pegel(this.laut[k])
      this.wege[k].connect(this.summe)
    }
    const n = this.ctx.sampleRate * 2
    this.rauschen = this.ctx.createBuffer(1, n, this.ctx.sampleRate)
    const d = this.rauschen.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
    this.wind = this.#schleife('lowpass', 260, 0.12)
    this.sturm = this.#schleife('bandpass', 480, 0) // heulender Sturm
    this.feuer = this.#schleife('bandpass', 900, 0)
    this.wasser = this.#schleife('bandpass', 520, 0)
    this.regen = this.#schleife('highpass', 1700, 0)
  }

  #schleife(typ, frequenz, laut) {
    const q = this.ctx.createBufferSource()
    q.buffer = this.rauschen
    q.loop = true
    const f = this.ctx.createBiquadFilter()
    f.type = typ
    f.frequency.value = frequenz
    const g = this.ctx.createGain()
    g.gain.value = laut
    q.connect(f).connect(g).connect(this.wege.umgebung)
    q.start()
    return g.gain
  }

  schalte(an) {
    this.an = an
    if (this.ctx) this.summe.gain.value = an ? 0.5 : 0
    this.#merke()
  }

  stumm() {
    this.ctx?.suspend()
  }

  /** Lässt die Musik weiterspielen, während das Spiel steht. */
  musikWeiter() {
    if (this.ctx) this.musik?.update()
  }

  /** ruhig, wachsam, kampf, boss oder sieg */
  stimmung(name, kapitel) {
    if (!this.ctx) return
    this.musik ??= new Musik(this.ctx, this.wege.musik, kapitel)
    this.musik.stimmung = name
    this.musik.update()
  }

  /**
   * feuer, wasser 0..1: Nähe zum nächsten Feuer und zum Fluss. regen, nacht 0..1.
   * natur: wie viele Vögel und Grillen es gibt. innen: unter einem Dach.
   */
  umgebung(t, feuer, wasser = 0, { regen = 0, nacht = 0, natur = 0, innen = 0, wind = 0 } = {}) {
    if (!this.ctx) return
    this.regen.value = regen * 0.16
    const weg = this.wege.umgebung
    if (!innen && natur && t > (this.naechsterLaut ?? 0) && regen < 0.3) {
      const laut = 0.25 * natur
      if (nacht < 0.5) {
        const f = 2300 + Math.random() * 1500
        for (let i = 0; i < 2 + Math.random() * 4; i++) setTimeout(() => this.#klang(f * (0.9 + Math.random() * 0.25), f, 0.09, 0.1 * laut, 'sine', weg), i * 130)
        this.naechsterLaut = t + 2 + Math.random() * 7
      } else if (Math.random() < 0.12) {
        this.#klang(420, 380, 0.4, 0.28 * laut, 'sine', weg)
        setTimeout(() => this.#klang(400, 340, 0.8, 0.28 * laut, 'sine', weg), 560)
        this.naechsterLaut = t + 6
      } else {
        for (let i = 0; i < 5; i++) setTimeout(() => this.#klang(4200, 4300, 0.04, 0.05 * laut, 'sine', weg), i * 60)
        this.naechsterLaut = t + 0.8 + Math.random()
      }
    }
    const boeen = 0.75 + 0.25 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1)
    this.wind.value = (0.1 + 0.05 * Math.sin(t * 0.3) + 0.03 * Math.sin(t * 0.73)) * (1 + 2.2 * wind * boeen * (innen ? 0.3 : 1))
    if (this.sturm) this.sturm.value = wind * wind * 0.22 * boeen * (innen ? 0.25 : 1)
    this.feuer.value = feuer * (0.12 + Math.random() * 0.12)
    this.wasser.value = wasser * (0.3 + 0.04 * Math.sin(t * 2.3))
  }

  #stoss(frequenz, dauer, laut, typ = 'bandpass', ziel = frequenz, weg = this.summe) {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    const q = this.ctx.createBufferSource()
    q.buffer = this.rauschen
    const f = this.ctx.createBiquadFilter()
    f.type = typ
    f.frequency.setValueAtTime(frequenz, t)
    f.frequency.exponentialRampToValueAtTime(ziel, t + dauer)
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(laut, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + dauer)
    q.connect(f).connect(g).connect(weg)
    q.start(t, Math.random())
    q.stop(t + dauer)
  }

  #klang(von, bis, dauer, laut, form = 'triangle', weg = this.summe) {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    const o = this.ctx.createOscillator()
    o.type = form
    o.frequency.setValueAtTime(von, t)
    o.frequency.exponentialRampToValueAtTime(bis, t + dauer)
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(laut, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + dauer)
    o.connect(g).connect(weg)
    o.start(t)
    o.stop(t + dauer)
  }

  /** gruppe: welcher Regler dafür gilt, wenn es nicht der übliche ist. */
  spiele(name, laut = 1, gruppe = GRUPPE[name]) {
    if (!this.ctx || laut < 0.03) return
    const weg = this.wege[gruppe] ?? this.summe
    const s = (frequenz, dauer, staerke, typ, ziel) => this.#stoss(frequenz, dauer, staerke, typ, ziel, weg)
    const k = (von, bis, dauer, staerke, form) => this.#klang(von, bis, dauer, staerke, form, weg)
    switch (name) {
      case 'schuss':
        k(190, 70, 0.18, 0.5 * laut)
        s(1800, 0.22, 0.35 * laut, 'bandpass', 500)
        break
      case 'spannen':
        k(95, 150, 0.45, 0.1 * laut, 'sawtooth')
        s(420, 0.4, 0.1 * laut, 'bandpass', 760)
        break
      case 'nocke':
        k(1250, 700, 0.04, 0.12 * laut)
        s(3200, 0.05, 0.2 * laut)
        break
      case 'brennt':
        s(500, 0.7, 0.5 * laut, 'bandpass', 1400)
        break
      case 'knall':
        k(150, 32, 0.7, 0.9 * laut)
        k(1900, 500, 0.5, 0.18 * laut, 'sine')
        s(2600, 0.6, 0.8 * laut, 'lowpass', 120)
        break
      case 'wuchthieb':
        s(380, 0.32, 0.7 * laut, 'bandpass', 1700)
        break
      case 'klirr':
        k(2100, 1500, 0.22, 0.16 * laut, 'square')
        k(3300, 2700, 0.3, 0.12 * laut, 'triangle')
        s(4200, 0.08, 0.4 * laut)
        break
      case 'konter':
        k(2600, 2500, 0.7, 0.2 * laut, 'triangle')
        k(3900, 3800, 0.55, 0.14 * laut, 'sine')
        s(5200, 0.1, 0.5 * laut)
        break
      case 'warnung':
        k(330, 210, 0.3, 0.2 * laut, 'sawtooth')
        break
      case 'armbrust':
        k(320, 80, 0.12, 0.6 * laut, 'square')
        s(1300, 0.14, 0.5 * laut, 'bandpass', 400)
        break
      case 'holz':
        k(240, 90, 0.1, 0.5 * laut)
        s(900, 0.07, 0.6 * laut)
        break
      case 'treffer':
        k(120, 50, 0.14, 0.7 * laut)
        s(500, 0.12, 0.5 * laut, 'lowpass')
        break
      case 'kopf':
        k(900, 300, 0.12, 0.25 * laut, 'square')
        s(2500, 0.15, 0.5 * laut)
        break
      case 'hieb':
        s(700, 0.2, 0.5 * laut, 'bandpass', 2600)
        break
      case 'schritt':
        s(300 + Math.random() * 200, 0.07, 0.16 * laut, 'lowpass')
        break
      case 'alarm':
        k(330, 440, 0.16, 0.25 * laut, 'sawtooth')
        break
      case 'verletzt':
        k(150, 60, 0.25, 0.8 * laut, 'sawtooth')
        break
      case 'knurren':
        k(95, 60, 0.5, 0.4 * laut, 'sawtooth')
        break
      case 'brummen':
        k(70, 42, 0.9, 0.7 * laut, 'sawtooth')
        s(260, 0.8, 0.4 * laut, 'lowpass', 120)
        break
      case 'amboss':
        k(1250, 1180, 0.35, 0.16 * laut, 'square')
        k(1870, 1800, 0.25, 0.08 * laut)
        s(3000, 0.06, 0.3 * laut)
        break
      case 'donner':
        s(90, 3.2, 1.1 * laut, 'lowpass', 1)
        s(220, 1.2, 0.5 * laut, 'lowpass', 1)
        break
      case 'kette':
        for (let i = 0; i < 12; i++) setTimeout(() => k(900 + Math.random() * 500, 700, 0.06, 0.09 * laut, 'square'), i * 70)
        s(160, 1, 0.35 * laut, 'lowpass', 2)
        break
      case 'bruch':
        k(170, 60, 0.18, 0.5 * laut)
        for (let i = 0; i < 4; i++) setTimeout(() => s(700 + Math.random() * 900, 0.08, 0.5 * laut), i * 45)
        break
      case 'scherben':
        for (let i = 0; i < 6; i++) setTimeout(() => k(1500 + Math.random() * 2200, 1200, 0.12, 0.12 * laut, 'triangle'), i * 35)
        s(2600, 0.2, 0.4 * laut)
        break
      case 'stufe':
        ;[392, 494, 587, 784].forEach((f, i) => setTimeout(() => k(f, f, 0.7, 0.2 * laut), i * 110))
        break
      case 'platsch':
        s(700 + Math.random() * 400, 0.16, 0.28 * laut, 'bandpass', 300)
        break
      case 'glocke':
        for (const [f, l, d] of [[196, 0.3, 4], [392, 0.16, 3], [470, 0.12, 2.4], [588, 0.08, 1.6]]) k(f, f * 0.998, d, l * laut, 'sine')
        break
      case 'horn':
        k(174, 176, 1.3, 0.35 * laut, 'sawtooth')
        k(220, 222, 1.3, 0.25 * laut, 'sawtooth')
        break
      case 'pfiff':
        k(1500, 2300, 0.16, 0.16 * laut, 'sine')
        setTimeout(() => k(2300, 1700, 0.24, 0.16 * laut, 'sine'), 170)
        break
      case 'kiesel':
        for (let i = 0; i < 3; i++) setTimeout(() => {
          k(1300 - i * 180, 700, 0.05, (0.3 * laut) / (i + 1))
          s(2600, 0.04, (0.45 * laut) / (i + 1))
        }, i * 95)
        break
      case 'rascheln':
        for (let i = 0; i < 4; i++) setTimeout(() => s(2200 + Math.random() * 1800, 0.12, 0.2 * laut), i * 75)
        break
      case 'schnarchen':
        s(190, 1.1, 0.16 * laut, 'lowpass', 90)
        break
      case 'stimme':
        for (let i = 0; i < 3; i++) setTimeout(() => k(125 + Math.random() * 35, 105 + Math.random() * 45, 0.13, 0.13 * laut, 'sawtooth'), i * 150)
        break
      case 'fund':
        k(520, 530, 0.14, 0.2 * laut)
        setTimeout(() => k(780, 790, 0.25, 0.2 * laut), 90)
        break
      case 'upgrade':
        // Fähigkeit gelernt: tiefer Anschlag, aufsteigende Tonfolge, heller Glanz zum Schluss
        k(130, 98, 0.35, 0.3 * laut, 'sine')
        ;[523, 659, 784, 1047].forEach((f, i) => setTimeout(() => {
          k(f, f, 0.45, 0.17 * laut, 'triangle')
          k(f * 2, f * 2, 0.25, 0.04 * laut, 'sine')
        }, 40 + i * 75))
        setTimeout(() => {
          k(1568, 1580, 0.9, 0.07 * laut, 'sine')
          k(2093, 2100, 0.7, 0.05 * laut, 'sine')
          s(6000, 0.35, 0.08 * laut, 'highpass', 4000)
        }, 340)
        break
      case 'aufgabe':
        ;[392, 523, 659].forEach((f, i) => setTimeout(() => k(f, f, 0.5, 0.2 * laut), i * 130))
        break
    }
  }

  /** Gibt den Ton frei. Ein schon geschlossener Ton (oder einer ohne Audiogerät) darf hier keinen Fehler werfen. */
  ende() {
    const ctx = this.ctx
    this.ctx = null
    if (!ctx || ctx.state === 'closed') return
    try {
      ctx.close().catch(() => {})
    } catch {
      /* siehe oben */
    }
  }
}
