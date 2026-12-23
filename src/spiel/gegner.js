import * as THREE from 'three'
import { bandit, elite, general, kerkermeister, leibwache, malrec, ritter, schatten, soeldner, soldat, spaeher, spion, verraeter, vogt } from '../three/figuren/leute.js'
import { POSEN } from '../three/figuren/posen.js'
import { flamme } from '../three/figuren/waffen.js'
import { decke, lager, wesenVon, wirdAnvisiert } from './fraktionen.js'

const { damp, clamp } = THREE.MathUtils
// parade: wie oft er leichte Hiebe abwehrt. wucht: Anteil schwerer Hiebe, denen man nur ausweichen kann.
export const WERTE = {
  schwert: { leben: 70, schaden: 8.8, tempo: 4.4, parade: 0.2, wucht: 0.12, beute: { pfeile: 2, muenzen: 3 }, name: 'Soldat' },
  bogen: { leben: 55, schaden: 8.6, tempo: 3.8, schiesst: true, beute: { pfeile: 6, muenzen: 2 }, name: 'Bogenschütze' },
  hauptmann: { leben: 150, schaden: 19.2, tempo: 4.2, parade: 0.4, wucht: 0.35, beute: { pfeile: 4, kraeuter: 1, muenzen: 12 }, name: 'Hauptmann' },
  wache: { leben: 80, schaden: 13.6, tempo: 4, reichweite: 2.7, schild: true, wucht: 0.15, beute: { pfeile: 2, steine: 1, muenzen: 3 }, name: 'Wache' },
  soeldner: { leben: 125, schaden: 15.2, tempo: 4.6, panzer: 0.25, parade: 0.4, wucht: 0.25, beute: { pfeile: 2, muenzen: 11, kraeuter: 1 }, name: 'Söldner' },
  // laden: Sekunden zum Spannen der Armbrust
  spaeher: { leben: 55, schaden: 12.8, tempo: 5, schiesst: true, bolzen: true, laden: 2.4, beute: { bolzen: 5, muenzen: 4 }, name: 'Späher' },
  bandit: { leben: 60, schaden: 9.4, tempo: 4.7, wucht: 0.2, beute: { pfeile: 2, holz: 1, muenzen: 4 }, name: 'Bandit' },
  // panzer: Anteil, den die Rüstung von Körpertreffern schluckt. Bodkinspitzen schlagen durch.
  ritter: { leben: 170, schaden: 17.6, tempo: 3.7, reichweite: 2.5, panzer: 0.6, parade: 0.3, wucht: 0.35, beute: { pfeile: 3, muenzen: 8 }, name: 'Ritter' },
  // mustert Fremde: wer ihm zu lange zu nahe kommt, wird erkannt
  spion: { leben: 60, schaden: 14.4, tempo: 5, mustert: 6, parade: 0.35, beute: { muenzen: 9, kraeuter: 1 }, name: 'Spion' },
  burghauptmann: {
    leben: 520, schaden: 22.4, tempo: 4.3, reichweite: 2.7, panzer: 0.5, schild: true, ansturm: true, boss: true,
    beute: { muenzen: 60, kraeuter: 2 }, name: 'Burghauptmann Harnulf',
  },
  kerkermeister: {
    leben: 620, schaden: 21.6, tempo: 4.5, reichweite: 2.9, panzer: 0.35, ansturm: true, boss: true,
    beute: { muenzen: 50, kraeuter: 2, pfeile: 8 }, name: 'Kerkermeister Vorgrim',
  },
  leibwache: { leben: 150, schaden: 16, tempo: 4, reichweite: 2.7, panzer: 0.45, schild: true, beute: { pfeile: 2, muenzen: 9 }, name: 'Leibwache' },
  // ruft bei halbem Leben Verstärkung. Mit kniet in den Daten ergibt er sich, statt zu sterben.
  verraeter: {
    leben: 700, schaden: 23.2, tempo: 4.5, reichweite: 3, panzer: 0.4, ansturm: true, boss: true, ruft: true,
    beute: { muenzen: 80, kraeuter: 2 }, name: 'Großkanzler Grauwald',
  },
  // Hauptmann der Roten Schar: Söldnerführer, der sich nicht hetzen lässt
  serik: {
    leben: 560, schaden: 20, tempo: 4.9, panzer: 0.3, parade: 0.5, wucht: 0.3, ansturm: true, boss: true,
    beute: { muenzen: 80, kraeuter: 1 }, name: 'Serik, Hauptmann der Roten Schar',
  },
  general: {
    leben: 1400, schaden: 24, tempo: 4.6, reichweite: 3, panzer: 0.45, schild: true, ansturm: true, boss: true, ruft: true,
    beute: { muenzen: 100, kraeuter: 2, pfeile: 10 }, name: 'General Roderik Sturm',
  },
  // Malrecs Elite in Kapitel 10
  elite: { leben: 130, schaden: 16, tempo: 4.7, panzer: 0.25, parade: 0.4, wucht: 0.25, beute: { pfeile: 3, muenzen: 7 }, name: 'Elite-Soldat' },
  elitebogen: { leben: 85, schaden: 10.8, tempo: 4, schiesst: true, beute: { pfeile: 8, muenzen: 5 }, name: 'Elite-Bogenschütze' },
  vogt: { leben: 1100, schaden: 30.4, tempo: 3.7, reichweite: 3.2, panzer: 0.5, ansturm: true, boss: true, beute: { muenzen: 60, kraeuter: 2 }, name: 'Der Eiserne Vogt' },
  schatten: { leben: 850, schaden: 19.2, tempo: 6, reichweite: 2.8, ansturm: true, boss: true, beute: { muenzen: 60, kraeuter: 2, pfeile: 10 }, name: 'Malrecs Schatten' },
  schemen: { leben: 95, schaden: 12, tempo: 5.2, beute: { pfeile: 4, kraeuter: 1 }, name: 'Schatten' },
  malrec: { leben: 2000, schaden: 25.6, tempo: 4.8, reichweite: 3.1, panzer: 0.4, ansturm: true, boss: true, ruft: true, beute: { muenzen: 200 }, name: 'Lord Malrec' },
  banditbogen: { leben: 48, schaden: 7.9, tempo: 4, schiesst: true, beute: { pfeile: 5, steine: 1, muenzen: 3 }, name: 'Bandit' },
}

export const winkelDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
export const blickZu = (von, nach) => Math.atan2(von.x - nach.x, von.z - nach.z)

const blass = new WeakMap() // Material -> durchscheinende Kopie
const blasse = (m) => {
  if (!blass.has(m)) blass.set(m, Object.assign(m.clone(), { transparent: true, opacity: 0.22 }))
  return blass.get(m)
}

/** Soldat mit Streife, Wahrnehmung, Verdacht, Kampf und Suche. */
export class Gegner {
  lebt = true
  zustand = 'ruhig' // ruhig | verdacht | kampf | suche
  entdeckt = 0
  wegpunkt = 0
  warten = 0
  tempo = 0
  phase = Math.random() * 6
  schlag = -1
  zielen = 0
  zug = 0
  pause = 1
  zucken = 0
  sturm = 0
  zeitSturm = 0
  umweg = 0
  fall = 0
  wucht = false // holt gerade zum schweren Hieb aus
  deckt = 0 // Sekunden, die er noch pariert
  taumelt = 0 // bis wann er benommen ist
  heim = [] // Weg zurück zum Posten
  sichtweite = 0
  gestoert = 0 // wie oft Lorian ihn zuletzt aus dem Tritt gebracht hat
  schlaf = 0 // 0 steht, 1 liegt oder sitzt schlafend da
  fluchtBis = 0
  wanktBis = 0

  constructor(spiel, daten) {
    this.spiel = spiel
    this.id = daten.id
    this.art = daten.art
    this.werte = WERTE[daten.art]
    this.wesen = wesenVon(daten.art)
    this.leben = this.werte.leben
    this.weg = daten.weg.map(([x, z]) => new THREE.Vector3(x, 0, z))
    this.posten = daten.blick ?? 0
    this.pos = this.weg[0].clone()
    this.pos.y = spiel.welt.hoehe(this.pos.x, this.pos.z, daten.y)
    this.blick = this.posten
    this.fest = daten.fest // Turmwache, verlässt ihren Platz nie
    this.stuermt = daten.stuermt // sucht den Kampf und verliert sein Ziel nie
    this.gegenueber = spiel.spieler // Lorian oder ein Verbündeter
    this.folgt = daten.folgt // geht in der Streife hinter diesem Gegner her
    this.reihe = daten.reihe ?? 1
    this.lauert = daten.lauert && !this.stuermt // hockt im Hinterhalt, bis Lorian nah genug ist
    this.lager = daten.lager // gehört zum Gefangenenlager
    this.duldet = daten.duldet // lässt Lorian in Ruhe, solange er nicht auffällt
    this.erscheint = daten.erscheint // kommt erst, wenn dieser Punkt erledigt ist
    if (this.erscheint && !spiel.stand.erledigt.has(this.erscheint)) this.lebt = false
    this.kniet = daten.kniet && spiel.stand.wahl?.[daten.kniet] !== 'rache'
    if (daten.kniet && spiel.stand.erledigt.has(this.id)) {
      this.lebt = false
      this.erscheint = null
      this.fall = 1
    }
    const eigene = { spion, soeldner, serik: soeldner, spaeher, kerkermeister, leibwache, verraeter, general, vogt, schatten, schemen: schatten, malrec, elite, elitebogen: () => elite(true) }[daten.art]
    this.modell = daten.art.startsWith('bandit')
      ? bandit(daten.art)
      : eigene
        ? eigene()
        : daten.art === 'ritter' || this.werte.boss
          ? ritter(this.werte.boss)
          : soldat(daten.art)
    this.letzterOrt = new THREE.Vector3()
    if (daten.schlaf) this.#richteBett(daten)
    if (this.stuermt && this.lebt) this.zustand = 'kampf'
    spiel.welt.szene.add(this.modell.figur)
    this.#zeichne(0)
    if (this.erscheint && !this.lebt) this.modell.figur.visible = false
  }

  /**
   * schlaf: { x, z, blick, hoch, sitzt, nachts, darf }. Ohne x, z schläft er auf seinem Posten. hoch: Höhe eines Bettes.
   * nachts: schläft nur von 22 bis 6 Uhr, sonst geht er seinen Weg. darf: hat frei, der Hauptmann weckt ihn nicht.
   */
  #richteBett({ schlaf, y }) {
    const { welt } = this.spiel
    const [x, z] = [schlaf.x ?? this.pos.x, schlaf.z ?? this.pos.z]
    this.bett = { ...schlaf, blick: schlaf.blick ?? this.posten, ort: new THREE.Vector3(x, welt.hoehe(x, z, y), z) }
    if (!schlaf.sitzt && !schlaf.hoch) lager(welt.szene, { ...this.bett.ort, blick: this.bett.blick })
    this.neu = true
  }

  get #schlafenszeit() {
    return this.bett && (!this.bett.nachts || this.spiel.himmelslauf.schlafenszeit) && this.spiel.zeit > (this.wachsamBis ?? 0)
  }

  /** Beim Wachwechsel im Morgengrauen und am Abend stehen die Streifen kurz still. */
  get wechseltWache() {
    return this.spiel.himmelslauf.wachwechsel && this.weg.length > 1 && !this.fest && !this.lauert && !this.folgt && !this.stuermt && this.zustand === 'ruhig'
  }

  #legeSichHin() {
    this.schlaeft = true
    this.pos.copy(this.bett.ort)
    this.pos.y += this.bett.hoch ?? 0
    this.blick = this.bett.blick
    this.entdeckt = this.zielen = 0
    this.redetMit = this.spricht = null
  }

  /** sanft: der Morgen kommt. Sonst schreckt er hoch und braucht einen Moment, bis er steht. */
  wecke(sanft = false) {
    if (!this.schlaeft) return
    this.schlaeft = false
    this.pos.y = this.bett.ort.y
    if (!sanft) this.taumelt = this.spiel.zeit + 1.3
  }

  #schlafe(dt) {
    const { spieler, zeit, ton, himmelslauf } = this.spiel
    this.gegenueber = spieler
    this.schlaf = damp(this.schlaf, 1, 4, dt)
    this.tempo = this.sichtweite = this.entdeckt = 0
    const d = spieler.pos.distanceTo(this.pos)
    if (this.bett.nachts && !himmelslauf.schlafenszeit) this.wecke(true)
    else if (this.wirkt?.fessel || (d < 0.85 && spieler.tempo > 2.4)) {
      this.wecke()
      this.hoere(spieler.pos)
    } else if (d < 13 && zeit > (this.schnarcht ?? 0)) {
      this.schnarcht = zeit + 3.6 + Math.random()
      ton.spiele('schnarchen', 1 - d / 14)
    }
    this.#zeichne(dt)
  }

  /** Läuft davon, wenn kein Anführer ihn hält. Nur einmal im Leben. */
  fliehe() {
    if (this.floh || this.stuermt || this.fest || !this.lebt || this.zustand !== 'kampf' || this.spiel.truppen.anfuehrer(this)) return
    this.floh = true
    this.fluchtBis = this.spiel.zeit + 10
    this.schlag = -1
    this.zug = this.rufIn = 0
    this.spiel.schleichen.sprich(this, 'flucht')
  }

  /** Verliert für einen Moment den Mut und weicht zurück. */
  wanke(dauer) {
    this.wanktBis = this.spiel.zeit + dauer
    this.pause = Math.max(this.pause, dauer)
    this.schlag = -1
    this.zug = 0
  }

  get wartet() {
    return this.erscheint && !this.lebt && !this.spiel.stand.erledigt.has(this.erscheint)
  }

  /** Der Punkt erscheint ist erledigt: auftreten und sofort angreifen. */
  tritt() {
    this.lebt = true
    this.erscheint = null
    this.modell.figur.visible = true
    this.alarmiere()
  }

  /** Ein Kniender wird gerichtet. */
  stirb() {
    this.kniet = false
    this.fall = 0
  }

  get reichweite() {
    return this.werte.reichweite ?? 2.2
  }

  get auge() {
    return new THREE.Vector3(this.pos.x, this.pos.y + (this.schlaeft ? 0.6 : 1.6), this.pos.z)
  }

  getroffen(p) {
    const d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z)
    const y = p.y - this.pos.y
    if (this.schlaf > 0.5) {
      if (this.bett.sitzt) return y < 0 || y > 1.2 || d > 0.42 ? null : y > 0.8 && d < 0.3 ? 'kopf' : 'koerper'
      // Er liegt auf dem Rücken, der Kopf entgegen der Blickrichtung.
      const laengs = (p.x - this.pos.x) * Math.sin(this.blick) + (p.z - this.pos.z) * Math.cos(this.blick)
      if (y < -0.1 || y > 0.6 || Math.abs(laengs) > 0.95 || d * d - laengs * laengs > 0.13) return null
      return laengs > 0.62 ? 'kopf' : 'koerper'
    }
    if (y < 0 || y > 1.9) return null
    if (y > 1.5) return d < 0.22 ? 'kopf' : null
    return d < 0.36 ? 'koerper' : null
  }

  leide(schaden, { leise = false, pfeil = false, teil, freund = false, durchschlag = 1, ohneSchild = false, stoss = null, dauernd = false, nahkampf = false, schwer = false, bricht = false, hinterhalt = 2.2, von } = {}) {
    if (!this.lebt) return
    if (dauernd) return this.#zehrt(schaden)
    let folge = null
    const offen = this.spiel.zeit < this.taumelt
    if (nahkampf && this.zustand === 'kampf' && !offen && !this.wirkt?.fessel && this.schlag < 0 && Math.abs(winkelDiff(blickZu(this.pos, von), this.blick)) < 1.1) {
      // Schild oder Klinge oben: leichte Hiebe prallen ab, schwere und Äxte brechen durch.
      if (Math.random() < (this.werte.schild ? (this.werte.boss ? 0.5 : 1) : (this.werte.parade ?? (this.werte.boss ? 0.3 : 0)))) {
        folge = schwer || bricht ? 'gebrochen' : 'geblockt'
        schaden *= schwer ? 0.8 : bricht ? 0.6 : 0.2
        if (folge === 'gebrochen') this.taumle(this.werte.boss ? 0.5 : schwer ? 1.2 : 0.6)
        else {
          this.deckt = 0.4
          this.pause = Math.min(this.pause, 0.3) // schlägt gleich zurück
        }
      }
    }
    if (offen && nahkampf) schaden *= 1.4
    // Ein wachsamer Schildträger fängt Pfeile von vorn ab.
    if (pfeil && teil === 'koerper' && this.werte.schild && !ohneSchild && this.zustand === 'kampf' && !freund && Math.abs(winkelDiff(blickZu(this.pos, this.spiel.spieler.pos), this.blick)) < 0.9) {
      this.spiel.ton.spiele('holz')
      this.letzterOrt.copy(this.spiel.spieler.pos)
      schaden *= 0.2
    }
    if (freund && this.werte.boss) schaden *= 0.45 // Der Boss bleibt Lorians Gegner.
    const panzer = this.werte.panzer ?? 0
    if (panzer && !leise) {
      if (pfeil && teil === 'koerper') {
        schaden *= 1 - panzer / durchschlag
        if (durchschlag < 2) this.spiel.ton.spiele('holz', 0.5)
      } else if (!pfeil) schaden *= 1 - panzer * (bricht ? 0.15 : schwer ? 0.3 : 0.5)
    }
    const ahnungslos = this.zustand === 'ruhig' || this.zustand === 'verdacht'
    if (ahnungslos && nahkampf) folge = 'hinterhalt'
    this.leben -= schaden * (ahnungslos && !freund ? (nahkampf ? hinterhalt : 2.2) : 1)
    // Wer dauernd getroffen wird, beißt die Zähne zusammen und schlägt trotzdem zu.
    if (this.spiel.zeit > (this.stoerBis ?? 0)) this.gestoert = 0
    if (!freund) {
      this.gestoert++
      this.stoerBis = this.spiel.zeit + 2.5
    }
    const steht = !schwer && !offen && (this.wesen.ruhig || this.gestoert > 2 || (this.wucht && this.schlag >= 0))
    this.zucken = folge === 'geblockt' ? 0 : freund ? 0.08 : steht ? 0.06 : this.werte.panzer ? 0.12 : 0.3
    if (nahkampf && schwer && !this.werte.boss) this.zucken = 0.5
    if (stoss && !this.werte.boss) {
      // Ein schwerer Pfeil wirft zurück.
      this.zucken = 0.55
      const weg = stoss.clone().setY(0).normalize().multiplyScalar(this.werte.panzer ? 0.25 : 0.5)
      if (!this.fest) this.pos.add(weg)
    }
    if (!leise && folge !== 'geblockt' && schaden > 6 && !['schemen', 'schatten'].includes(this.art)) this.spiel.schleichen.flecke(this.pos, this.leben <= 0 ? 0.55 : 0.16 + Math.random() * 0.12)
    this.#ruft()
    if (this.schlag >= 0 && this.schlag < 0.4 && !this.werte.boss && !freund && !steht) this.schlag = -1
    if (this.leben <= 0) this.#stirbt(leise)
    else {
      this.alarmiere()
      if (this.rufIn > 0 && this.wesen.horn) this.rufIn += 0.8 // das Horn rutscht ihm vom Mund
      if (this.leben < this.werte.leben * (this.wesen.flieht ?? 0)) this.fliehe()
    }
    return folge
  }

  /** Aus dem Gleichgewicht: wehrlos und verwundbarer. */
  taumle(dauer) {
    if (!this.lebt) return
    this.taumelt = this.spiel.zeit + dauer * (this.werte.boss ? 0.7 : 1)
    this.schlag = -1
    this.sturm = this.zug = this.deckt = 0
  }

  /** Schlagen schon genug andere nach Lorian? */
  get #darf() {
    if (this.spiel.zeit < this.wanktBis) return false
    if (this.werte.boss || this.gegenueber !== this.spiel.spieler) return true
    return this.spiel.gegner.filter((g) => g !== this && g.lebt && g.schlag >= 0 && g.gegenueber === this.spiel.spieler).length < this.spiel.truppen.zugleich
  }

  /** Platz im Kreis um Lorian, weg vom nächsten Kameraden: so kommt immer einer in seinen Rücken. */
  #umstelle() {
    const m = this.gegenueber.pos
    const w = Math.atan2(this.pos.x - m.x, this.pos.z - m.z)
    let nah = Math.PI
    for (const g of this.spiel.gegner) {
      if (g === this || !g.lebt || g.zustand !== 'kampf' || g.werte.schiesst || g.pos.distanceTo(m) > 6) continue
      const d = winkelDiff(w, Math.atan2(g.pos.x - m.x, g.pos.z - m.z))
      if (Math.abs(d) < Math.abs(nah)) nah = d
    }
    if (Math.abs(nah) > 2) return null
    const zu = w + Math.sign(nah || 1) * 0.6
    return new THREE.Vector3(m.x + Math.sin(zu) * 2.7, this.pos.y, m.z + Math.cos(zu) * 2.7)
  }

  #ruft() {
    if (!this.werte.ruft || this.gerufen || this.leben >= this.werte.leben / 2) return
    this.gerufen = true
    this.spiel.verstaerkung(`${this.id}:halb`)
  }

  #stirbt(leise) {
    this.lebt = this.schlaeft = false
    this.schlag = -1
    this.zucken = 0
    this.spiel.gegnerBesiegt(this, leise)
    if (!leise) this.spiel.laerm(this.pos, 7)
  }

  /** Brand und Gift nagen, ohne ihn aus dem Tritt zu bringen. */
  #zehrt(schaden) {
    this.leben -= schaden
    this.#ruft()
    if (this.leben <= 0) this.#stirbt(false)
    else if (this.zustand === 'ruhig') this.hoere(this.pos)
  }

  alarmiere(weiter = true) {
    if (!this.lebt) return
    this.letzterOrt.copy(this.gegenueber.pos)
    if (this.zustand === 'kampf') return
    this.wecke()
    this.zustand = 'kampf'
    this.lauert = false
    this.gibtAufBis = 0
    this.kampfSeit = this.spiel.zeit
    this.entdeckt = 1
    this.ungesehen = 0
    this.prueft = null
    this.pause = 0.5 + Math.random() * 0.6
    if (!weiter) return
    this.spiel.ton.spiele('alarm', Math.max(0.15, 1 - this.pos.distanceTo(this.spiel.spieler.pos) / 60))
    // Der Ruf nach den Kameraden braucht einen Atemzug. Wer ihn vorher ausschaltet, verhindert den Alarm.
    this.rufIn = this.wesen.horn ? 2.4 : 1.1
    if (this.wesen.horn && !this.stuermt && this.pos.distanceTo(this.spiel.spieler.pos) < 40) this.spiel.zeigeRuf('Der Späher greift zum Horn', true)
    if (this.stuermt || this.werte.boss) this.#rufeKameraden()
  }

  #rufeKameraden() {
    this.rufIn = 0
    const horn = this.wesen.horn && !this.stuermt
    if (horn) this.spiel.ton.spiele('horn', Math.max(0.3, 1 - this.pos.distanceTo(this.spiel.spieler.pos) / 90))
    if (this.lager) this.spiel.lagerAlarm()
    this.spiel.schleichen.sprich(this, 'alarm')
    for (const g of this.spiel.gegner) {
      const zweiEbenen = Math.min(g.pos.y, this.pos.y) < -3 && Math.max(g.pos.y, this.pos.y) > -1 && this.spiel.welt.leitern?.some((l) => l.y0 < -3)
      if (g !== this && !zweiEbenen && g.pos.distanceTo(this.pos) < (horn ? 38 : this.lager ? 26 : 17)) g.alarmiere(false)
    }
    // Wer weiter weg ist, kommt nachsehen.
    if (!this.stuermt) this.spiel.schleichen.rufe(this, this.letzterOrt, horn ? 65 : 32)
  }

  /** schritte: nur Laufgeräusche, die eine duldende Wache nicht kümmern. zuFuss: geht hin, statt nur hinzusehen. */
  hoere(ort, schritte = false, grund = 'geraeusch', zuFuss = true) {
    if (!this.lebt || this.zustand === 'kampf') return
    if (schritte && this.duldet && !this.spiel.auffaellig) return
    this.verdaechtige(ort, grund, { zuFuss })
  }

  /** Etwas stimmt nicht: hinsehen und, wenn zuFuss, hingehen. stark: gleich die ganze Umgebung absuchen. */
  verdaechtige(ort, grund, { stark = false, zuFuss = false } = {}) {
    if (!this.lebt || this.wartet || this.zustand === 'kampf' || (this.lauert && !stark)) return
    const neu = this.zustand === 'ruhig'
    if (neu && zuFuss && !stark && this.wesen.fuehrt && this.#schickt(ort)) [zuFuss, grund] = [false, null]
    this.wecke()
    if (!neu && !zuFuss) return
    // Zwei Schritte näher am selben Fleck sind kein neuer Verdacht.
    if (!neu && !this.nurSchauen && !stark && ort.distanceTo(this.letzterOrt) < 1.2) return
    if (stark || this.zustand !== 'suche') this.zustand = stark ? 'suche' : 'verdacht'
    this.plan = this.prueft = null
    this.nurSchauen = !zuFuss
    this.stutzt = neu ? 0.7 + Math.random() * 0.5 : 0.2
    this.geheZu(ort, stark ? 2.5 : zuFuss ? 3 : 4)
    this.entdeckt = Math.max(this.entdeckt, 0.35)
    if (grund && (neu || stark)) this.spiel.schleichen.sprich(this, grund)
  }

  /** Ein Hauptmann sieht nicht selbst nach, solange jemand da ist, den er schicken kann. */
  #schickt(ort) {
    const g = this.spiel.gegner.find((k) => k !== this && k.lebt && !k.wartet && !k.fest && !k.schlaeft && k.zustand === 'ruhig' && !k.wesen.fuehrt && k.pos.distanceTo(this.pos) < 16 && Math.abs(k.pos.y - this.pos.y) < 3)
    if (!g) return false
    this.spiel.schleichen.sprich(this, 'schickt')
    g.verdaechtige(ort, null, { zuFuss: true })
    return true
  }

  /** Neues Ziel beim Nachsehen. warten: wie lange er sich dort umsieht. */
  geheZu(ort, warten) {
    this.letzterOrt.copy(ort)
    this.warten = warten
    this.naehe = Infinity
    this.stockt = 0
  }

  /** Folgt der eigenen Spur zurück. Sieht er eine frühere Stelle direkt, kürzt er ab. */
  #heimweg(dt) {
    const { kollision, hoehe } = this.spiel.welt
    this.kuerze = (this.kuerze ?? 0) - dt
    if (this.kuerze < 0) {
      this.kuerze = 0.7
      const { auge } = this
      const i = this.heim.findIndex((p) => p.distanceTo(this.pos) < 18 && Math.abs(p.y - this.pos.y) < 1.5 && kollision.frei(auge, p.clone().setY(p.y + 0.7), hoehe))
      if (i >= 0) this.heim.length = i + 1
    }
    const letzte = this.heim.at(-1)
    const d = Math.hypot(letzte.x - this.pos.x, letzte.z - this.pos.z)
    if (letzte !== this.heimZiel || d < this.naehe - 0.2) [this.heimZiel, this.naehe, this.stockt] = [letzte, d, 0]
    else this.stockt += dt
    if (d < 0.9 || this.stockt > 5) this.heim.pop()
    return letzte
  }

  /** Im Kampf nimmt er sich den Nächsten vor, sonst achtet er nur auf Lorian. */
  #waehleZiel(dt) {
    const { spieler, freunde } = this.spiel
    if (!freunde.length || this.zustand !== 'kampf') {
      this.gegenueber = spieler
      return
    }
    this.zeitWahl = (this.zeitWahl ?? 0) - dt
    if (this.zeitWahl > 0 && this.gegenueber.lebt) return
    this.zeitWahl = 1 + Math.random()
    // Bosse wollen Lorian.
    let nah = spieler.lebt ? spieler.pos.distanceTo(this.pos) * (this.werte.boss ? 0.4 : 0.85) : Infinity
    this.gegenueber = spieler
    for (const f of freunde) {
      const d = f.dabei ? f.pos.distanceTo(this.pos) : Infinity
      if (d < nah && d < 45) [nah, this.gegenueber] = [d, f]
    }
  }

  #triff(schaden, wucht = false) {
    if (this.gegenueber === this.spiel.spieler) this.spiel.verletze(schaden, this.pos, { nahkampf: true, wucht, gegner: this })
    else this.gegenueber.leide(schaden)
  }

  #sieht(abstand) {
    const { welt } = this.spiel
    const spieler = this.gegenueber
    const wachsam = this.zustand === 'suche' || this.spiel.zeit < (this.wachsamBis ?? 0)
    let weite = this.zustand === 'kampf' ? (spieler.versteckt ? 9 : 42) : this.spiel.schleichen.weite * (wachsam ? 1.2 : 1)
    if (spieler.versteck && !spieler.versteck.verraten) weite = 0
    if (this.zustand !== 'kampf') weite *= (this.wesen.sicht ?? 1) * (this.redetMit ? 0.8 : 1) * (this.wechseltWache ? 0.6 : 1)
    weite *= (this.spiel.kap.KAPITEL.sicht ?? 1) * (this.spiel.himmelslauf.innen > 0.5 ? 1 : this.spiel.himmelslauf.sicht)
    if (this.spiel.verhuellt && spieler === this.spiel.spieler) weite = Math.min(weite * 0.35, 6)
    this.sichtweite = weite
    if (abstand > weite || (abstand > 7 && this.spiel.zeit < (this.gibtAufBis ?? 0))) return 0
    // Wer nicht auffällt, ist für duldende Wachen nur ein weiterer Fremder.
    if (this.duldet && this.zustand !== 'kampf' && this.zustand !== 'suche' && !this.spiel.auffaellig && !(this.spiel.bote && abstand < 9) && !(abstand < this.werte.mustert)) return 0
    const diff = Math.abs(winkelDiff(blickZu(this.pos, spieler.pos), this.blick))
    if (diff > (this.zustand === 'kampf' ? 2 : (this.wesen.kegel ?? 1.05)) && abstand > 1.6) return 0
    const kopf = spieler.pos.clone()
    kopf.y += spieler.ducken > 0.5 ? 0.95 : 1.5
    if (!welt.kollision.frei(this.auge, kopf, welt.hoehe)) return 0
    const mustert = this.werte.mustert && this.duldet && !this.spiel.auffaellig && this.zustand !== 'kampf'
    return (1 - (abstand / weite) * 0.75) * (mustert ? 0.3 : 1)
  }

  update(dt) {
    const { welt } = this.spiel
    if (this.wartet) return
    if (!this.lebt) {
      if (this.fall < 1) {
        this.fall = Math.min(1, this.fall + dt * 1.9)
        this.#zeichne(dt)
      }
      return
    }
    if (this.neu) {
      this.neu = false
      if (this.#schlafenszeit) this.#legeSichHin()
      this.schlaf = this.schlaeft ? 1 : 0
    }
    if (this.schlaeft) return this.#schlafe(dt)
    this.schlaf = this.schlaf < 0.01 ? 0 : damp(this.schlaf, 0, 4, dt)
    if (this.wirkt?.fessel) {
      this.schlag = -1
      this.tempo = this.zug = this.sturm = 0
      this.zielen = damp(this.zielen, 0, 7, dt)
      this.zucken = 0.25 + 0.15 * Math.sin(this.spiel.zeit * 9) // windet sich
      this.#zeichne(dt)
      this.zucken = 0
      return
    }
    if (this.spiel.zeit < this.taumelt) {
      this.schlag = -1
      this.tempo = damp(this.tempo, 0, 8, dt)
      this.zielen = damp(this.zielen, 0, 7, dt)
      this.zucken = 0.55 + 0.2 * Math.sin(this.spiel.zeit * 7)
      this.#zeichne(dt)
      this.zucken = 0
      return
    }
    this.deckt = Math.max(0, this.deckt - dt)
    this.#waehleZiel(dt)
    const spieler = this.gegenueber
    const flach = Math.hypot(spieler.pos.x - this.pos.x, spieler.pos.z - this.pos.z)
    // Ein Stockwerk Unterschied zählt mit, damit niemand vom Boden aus auf ein Dach schlägt.
    const hoch = Math.abs(spieler.pos.y - this.pos.y)
    const abstand = hoch > 2 ? Math.hypot(flach, hoch) : flach
    const sicht = spieler.lebt ? this.#sieht(abstand) : 0
    if (this.lauert) {
      this.entdeckt = 0
      if (sicht > 0 && abstand < 8.5) {
        this.spiel.schleichen.sprich(this, 'hinterhalt')
        this.alarmiere()
      }
    } else if (sicht > 0) {
      this.entdeckt = Math.min(1, this.entdeckt + dt * sicht * (spieler.ducken > 0.5 ? 0.9 : 1.7) * (spieler.tempo > 0.4 ? 1 : 0.75) * this.spiel.bonus.erkennen * (this.wesen.merkt ?? 1))
      this.letzterOrt.copy(spieler.pos)
      this.ungesehen = 0
      if (this.entdeckt >= 1 && this.zustand !== 'kampf') this.alarmiere()
      else if (this.entdeckt > 0.4) this.verdaechtige(spieler.pos, 'sicht', { zuFuss: true })
    } else {
      this.ungesehen = (this.ungesehen ?? 0) + dt
      if (this.zustand !== 'kampf') this.entdeckt = Math.max(0, this.entdeckt - dt * 0.22)
    }
    if (this.stuermt && this.zustand !== 'ruhig') {
      this.zustand = 'kampf'
      this.ungesehen = 0
      this.letzterOrt.copy(spieler.pos)
    }
    if (!this.spiel.spieler.lebt && this.zustand !== 'ruhig') this.zustand = 'ruhig'

    this.zucken = Math.max(0, this.zucken - dt)
    this.pause = Math.max(0, this.pause - dt)
    let ziel = null
    let tempo = 0
    let schaut = null
    let will = false // Bogen heben

    if (this.rufIn > 0 && this.zustand === 'kampf') {
      this.rufIn -= dt
      if (this.rufIn <= 0) this.#rufeKameraden()
    }
    // Merkt sich den Weg für den Rückweg.
    if (this.zustand !== 'ruhig' && !this.fest && !this.stuermt && this.heim.length < 160 && !(this.heim.at(-1)?.distanceTo(this.pos) < 1.7)) this.heim.push(this.pos.clone())
    if (this.zustand !== 'kampf') this.spiel.schleichen.bemerke(this)

    if (this.zustand === 'kampf') {
      schaut = this.letzterOrt
      if (this.ungesehen > (this.spiel.spieler.versteckt ? 2.5 : 5)) {
        this.zustand = 'suche'
        this.plan = this.prueft = null
        this.nurSchauen = false
        this.stutzt = this.rufIn = 0
        this.geheZu(this.letzterOrt, 1.6)
        this.spiel.schleichen.kennt(this)
        this.spiel.schleichen.sprich(this, 'verloren')
      }
      const { zeit } = this.spiel
      const weg = () => this.pos.clone().multiplyScalar(2).sub(spieler.pos)
      if (this.fluchtBis) {
        [ziel, tempo, schaut] = [weg(), this.werte.tempo * 1.15, null]
        if (zeit > this.fluchtBis || abstand > 48) {
          this.fluchtBis = this.entdeckt = 0
          this.zustand = 'ruhig'
          this.wachsamBis = zeit + 60
        }
      } else if (this.#gibtAuf(abstand)) ziel = null
      else if (zeit < this.wanktBis) {
        if (abstand < 9) [ziel, tempo] = [weg(), 2.2]
      } else if (this.rufIn > 0 && this.wesen.horn) ziel = null // bläst
      else if (this.werte.schiesst) {
        const [nah, fern] = this.wesen.abstand ?? [7, 26]
        will = sicht > 0
        if (zeit < (this.platzBis ?? 0)) [ziel, tempo, will] = [this.platz, this.werte.tempo, false]
        else if (!will || abstand > fern + 4) [ziel, tempo] = [this.letzterOrt, this.werte.tempo]
        else if (abstand < nah && spieler === this.spiel.spieler) {
          // Nur vor Lorian weichen Schützen zurück, sonst jagen Mitkämpfer sie endlos im Kreis.
          ziel = this.pos.clone().multiplyScalar(2).sub(spieler.pos)
          tempo = this.werte.tempo * 0.7
          will = abstand > 4
          // In die Enge getrieben stößt er mit der Waffe zu.
          if (abstand < 1.9 && this.schlag < 0 && this.pause === 0 && this.zucken === 0 && this.#darf) this.#holeAus(false)
        }
        this.#schiesse(dt, sicht, abstand)
      } else if (this.werte.ansturm && this.schlag < 0 && (this.sturm > 0 || (abstand > 5 && abstand < 13 && sicht > 0 && this.zeitSturm < this.spiel.zeit))) {
        // Ansturm mit dem Schild: schnell und geradeaus, Ausweichen hilft.
        if (!this.sturm) {
          this.sturm = 1.1
          this.sturmZiel = spieler.pos.clone()
          this.spiel.ton.spiele('alarm', 0.6)
        }
        this.sturm -= dt
        ;[ziel, tempo] = [this.sturmZiel.clone().sub(this.pos).setY(0).normalize().multiplyScalar(5).add(this.pos), 10.5]
        if (abstand < 1.5 && !this.sturmTraf) {
          this.sturmTraf = true
          this.#triff(this.werte.schaden * 0.8, true)
          spieler.v?.addScaledVector(spieler.pos.clone().sub(this.pos).setY(0).normalize(), 6)
        }
        if (this.sturm <= 0) {
          this.sturm = 0
          this.sturmTraf = false
          this.zeitSturm = this.spiel.zeit + 5 + Math.random() * 3
          this.pause = 0.8
        }
      } else if (this.schlag < 0 && abstand < this.reichweite - 0.3 && this.pause === 0 && this.zucken === 0 && this.#darf) {
        this.#holeAus(!this.schnell && Math.random() < (this.werte.wucht ?? (this.werte.boss ? 0.35 : 0)))
      } else if (this.schlag < 0 && abstand < 3.4 && (this.pause > 0.3 || !this.#darf)) {
        // Wer nicht dran ist, geht um Lorian herum.
        ziel = this.#umstelle()
        tempo = ziel ? 1.9 : 0
      } else if (this.schlag < 0 && abstand > this.reichweite - 0.6) {
        ziel = this.#anmarsch(abstand, sicht)
        tempo = this.#marschtempo(abstand)
      }
      if (this.wesen.weicht && !this.fest && this.#springtWeg(dt)) [ziel, tempo] = [this.sprung.ziel, 7]
    } else if (this.zustand === 'verdacht' || this.zustand === 'suche') {
      schaut = this.letzterOrt
      const fern = Math.hypot(this.letzterOrt.x - this.pos.x, this.letzterOrt.z - this.pos.z)
      if (fern < this.naehe - 0.3) [this.naehe, this.stockt] = [fern, 0]
      else this.stockt += dt
      if (this.stutzt > 0) {
        this.stutzt -= dt
        this.stockt = 0
      } else if (!this.nurSchauen && !this.fest && fern > (this.prueft ? 2.2 : 1.5) && this.stockt < 3) {
        ziel = this.letzterOrt
        tempo = this.zustand === 'suche' ? 3 : 1.8
      } else {
        // Umsehen, dann die nächste Stelle
        if (!this.nurSchauen && !this.prueft) {
          this.blick += Math.cos(this.spiel.zeit * 1.9 + this.phase) * dt * 1.8
          schaut = null
        }
        this.warten -= dt
        if (this.warten <= 0) this.spiel.schleichen.weiter(this)
      }
    } else if (this.redetMit) schaut = this.redetMit.pos
    else if (this.lauert) this.blick += winkelDiff(this.posten, this.blick) * Math.min(1, dt * 2)
    else {
      const punkt = this.weg[this.wegpunkt]
      const d = Math.hypot(punkt.x - this.pos.x, punkt.z - this.pos.z)
      if (this.heim.length) [ziel, tempo] = [this.#heimweg(dt), 1.7]
      else if (this.#schlafenszeit) {
        [ziel, tempo] = [this.bett.ort, 1.35]
        if (Math.hypot(ziel.x - this.pos.x, ziel.z - this.pos.z) < 0.6) this.#legeSichHin()
      } else if (this.wechseltWache) {
        // Wachwechsel: die Streife bleibt stehen, redet mit der Ablösung und schaut kaum hin.
        this.blick += winkelDiff(this.posten + Math.sin(this.spiel.zeit * 0.3 + this.phase) * 1.2, this.blick) * Math.min(1, dt * 1.5)
      } else if (this.folgt && (this.anfuehrer ??= this.spiel.gegner.find((g) => g.id === this.folgt))?.lebt) {
        const { pos, blick, tempo: schritt } = this.anfuehrer
        const [hinten, seite] = [1.7 * this.reihe, this.reihe % 2 ? 0.55 : -0.55]
        ziel = new THREE.Vector3(pos.x + Math.sin(blick) * hinten + Math.cos(blick) * seite, pos.y, pos.z + Math.cos(blick) * hinten - Math.sin(blick) * seite)
        const fern = Math.hypot(ziel.x - this.pos.x, ziel.z - this.pos.z)
        tempo = fern > 3 ? 2.4 : fern > 1 || (schritt > 0.5 && fern > 0.3) ? 1.4 : 0
        if (!tempo) {
          ziel = null
          this.blick += winkelDiff(blick + Math.sin(this.spiel.zeit * 0.5 + this.phase) * 0.6, this.blick) * Math.min(1, dt * 2)
        }
      } else if (d > 0.7) [ziel, tempo] = [punkt, this.spiel.himmelslauf.nachtwache ? 1.15 : 1.35]
      else if (this.weg.length > 1) {
        // Die Nachtwache geht ihre Runde andersherum und bleibt an jedem Punkt länger stehen.
        const nachts = this.spiel.himmelslauf.nachtwache
        this.warten += dt
        if (this.warten > (nachts ? 4 : 2.5)) {
          this.warten = 0
          const n = this.weg.length
          this.wegpunkt = (this.wegpunkt + (nachts && n > 2 ? n - 1 : 1)) % n
        }
      } else {
        this.blick += winkelDiff(this.posten + Math.sin(this.spiel.zeit * 0.4 + this.phase) * 0.5, this.blick) * Math.min(1, dt * 2)
      }
    }

    if (this.schlag >= 0) this.#schlage(dt, abstand)
    if (this.zucken > 0) tempo *= 0.2
    if (this.wirkt?.gift) tempo *= 0.65
    if (this.fest) tempo = 0
    const vorher = this.pos.clone()
    if (this.sturm > 0) this.blick = blickZu(this.pos, ziel)
    if (ziel && tempo > 0) {
      let richtung = blickZu(this.pos, ziel)
      if (this.umweg !== 0) {
        richtung += Math.sign(this.umweg) * 1.25
        this.umweg -= Math.sign(this.umweg) * Math.min(Math.abs(this.umweg), dt)
      }
      this.pos.x -= Math.sin(richtung) * tempo * dt
      this.pos.z -= Math.cos(richtung) * tempo * dt
      if (!schaut || abstand > 12) this.blick += winkelDiff(richtung, this.blick) * Math.min(1, dt * 6)
    }
    if (schaut && (!ziel || abstand <= 12)) this.blick += winkelDiff(blickZu(this.pos, schaut), this.blick) * Math.min(1, dt * (this.zustand === 'kampf' ? (this.wesen.dreht ?? 7) : 7))
    for (const g of this.spiel.gegner) {
      if (g === this || !g.lebt) continue
      const dx = this.pos.x - g.pos.x
      const dz = this.pos.z - g.pos.z
      const d = Math.hypot(dx, dz)
      if (d < 0.9 && d > 0) {
        this.pos.x += (dx / d) * (0.9 - d) * 0.5
        this.pos.z += (dz / d) * (0.9 - d) * 0.5
      }
    }
    welt.kollision.schiebe(this.pos, 0.38)
    const neu = welt.hoehe(this.pos.x, this.pos.z, this.pos.y)
    if (welt.steil && Math.abs(neu - this.pos.y) > Math.hypot(this.pos.x - vorher.x, this.pos.z - vorher.z) * 1.3 + 0.05) {
      this.pos.x = vorher.x
      this.pos.z = vorher.z
    } else this.pos.y = neu
    const echt = Math.hypot(this.pos.x - vorher.x, this.pos.z - vorher.z) / Math.max(dt, 0.001)
    // Hängt er an einem Hindernis fest, geht er seitlich daran vorbei.
    this.haengt = tempo > 0 && echt < tempo * 0.35 ? (this.haengt ?? 0) + dt : 0
    if (this.haengt > 0.35) {
      this.umweg = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.8)
      this.haengt = 0
    }
    this.tempo = damp(this.tempo, tempo > 0 ? echt : 0, 8, dt)
    this.phase += this.tempo * dt * (this.tempo > 3 ? 1.75 : 2.5)
    this.zielen = damp(this.zielen, will ? 1 : 0, 7, dt)
    this.#zeichne(dt)
  }

  #holeAus(wucht) {
    this.schlag = 0
    this.schlagTraf = false
    this.wucht = wucht
    if (wucht && this.gegenueber === this.spiel.spieler) this.spiel.ton.spiele('warnung')
  }

  /** Wer seinen Posten bewacht, läuft niemandem durch das halbe Land nach. */
  #gibtAuf(abstand) {
    const { zeit, schleichen } = this.spiel
    if (!this.wesen.revier || this.stuermt || this.lager || abstand < 9 || this.gegenueber !== this.spiel.spieler) return false
    if (Math.hypot(this.pos.x - this.weg[0].x, this.pos.z - this.weg[0].z) < this.wesen.revier) return false
    this.zustand = 'suche'
    this.plan = []
    this.prueft = null
    this.nurSchauen = false
    this.entdeckt = this.stutzt = this.rufIn = this.zug = 0
    this.gibtAufBis = zeit + 14
    this.geheZu(this.pos, 1.8)
    schleichen.kennt(this)
    schleichen.sprich(this, 'revier')
    return true
  }

  /** Von wo er kommt: Banditen fallen Lorian in die Seite, sobald ein anderer ihn beschäftigt. */
  #anmarsch(abstand, sicht) {
    const { spieler, gegner } = this.spiel
    if (!this.wesen.umgeht || this.gegenueber !== spieler || abstand < 4.5 || !sicht || !gegner.some((g) => g !== this && g.lebt && g.zustand === 'kampf' && g.pos.distanceTo(spieler.pos) < 22)) return this.letzterOrt
    this.seite ??= Math.random() < 0.5 ? -1 : 1
    const m = spieler.pos
    const w = Math.atan2(this.pos.x - m.x, this.pos.z - m.z) + this.seite * 1.25
    return new THREE.Vector3(m.x + Math.sin(w) * 3.4, this.pos.y, m.z + Math.cos(w) * 3.4)
  }

  /** Soldaten rücken in einer Reihe vor, Schildträger langsam hinter dem Schild, solange Lorian zielt. */
  #marschtempo(abstand) {
    const { spieler, gegner, zeit } = this.spiel
    let { tempo } = this.werte
    if (zeit < (this.vorBis ?? 0)) return tempo * 1.2
    if (this.gegenueber !== spieler || this.werte.boss) return tempo
    if (this.werte.schild && abstand > 4 && (spieler.zielen > 0.5 || zeit < (this.schildBis ?? 0))) {
      this.deckt = 0.15
      return tempo * 0.6
    }
    const fern = (g) => g.pos.distanceTo(spieler.pos) - abstand
    if (this.wesen.haelt && abstand > 5 && gegner.some((g) => g !== this && g.lebt && g.zustand === 'kampf' && g.wesen.haelt && fern(g) > 3 && fern(g) < 14)) tempo *= 0.6
    return tempo
  }

  /** Söldner springen zur Seite, wenn Lorian zu lange auf sie zielt. */
  #springtWeg(dt) {
    const { zeit, spieler } = this.spiel
    if (zeit < (this.sprung?.bis ?? 0)) return true
    this.imZiel = wirdAnvisiert(this.spiel, this) ? (this.imZiel ?? 0) + dt : 0
    if (this.imZiel < 0.3 || this.schlag >= 0 || this.zucken > 0 || zeit < (this.naechsterSprung ?? 0)) return false
    const zu = blickZu(this.pos, spieler.pos)
    const s = Math.random() < 0.5 ? -1 : 1
    this.sprung = { bis: zeit + 0.32, ziel: new THREE.Vector3(this.pos.x + Math.cos(zu) * s * 5, this.pos.y, this.pos.z - Math.sin(zu) * s * 5) }
    this.naechsterSprung = zeit + 2.6 + Math.random() * 1.8
    return true
  }

  /** Schützen wechseln nach dem Schuss den Platz, wenn sie von dort freie Sicht haben. */
  #suchePlatz() {
    const { welt, zeit } = this.spiel
    if (!this.wesen.wechselt || this.fest || Math.random() < 0.3) return
    const zu = blickZu(this.pos, this.gegenueber.pos)
    const kopf = this.gegenueber.pos.clone().setY(this.gegenueber.pos.y + 1.2)
    for (const s of Math.random() < 0.5 ? [1, -1] : [-1, 1]) {
      const [x, z] = [this.pos.x + Math.cos(zu) * s * 3.2, this.pos.z - Math.sin(zu) * s * 3.2]
      const y = welt.hoehe(x, z, this.pos.y)
      const auge = new THREE.Vector3(x, y + 1.6, z)
      if (Math.abs(y - this.pos.y) > 1 || welt.kollision.trifft(x, y + 0.8, z, 0.4) || (welt.wasserTiefe?.(x, z) ?? 0) > 0.4) continue
      if (!welt.kollision.frei(auge, kopf, welt.hoehe)) continue
      this.platz = new THREE.Vector3(x, y, z)
      this.platzBis = zeit + 3 / this.werte.tempo
      return
    }
  }

  #schlage(dt, abstand) {
    const { ton } = this.spiel
    const spieler = this.gegenueber
    this.schlag += dt / (this.wucht ? 1.45 : this.schnell ? 0.7 : 0.95)
    if (this.wesen.finte && !this.wucht && !this.schnell && !this.getaeuscht && this.schlag > 0.36 && spieler === this.spiel.spieler) {
      this.getaeuscht = true
      if (Math.random() < this.wesen.finte) {
        // Angetäuscht: bricht ab und schlägt gleich darauf schneller zu.
        this.schlag = -1
        this.pause = 0.14
        this.schnell = true
        return
      }
    }
    if (!this.schlagTraf && this.schlag > 0.52) {
      this.schlagTraf = true
      ton.spiele('hieb', 0.8)
      const vorn = Math.abs(winkelDiff(blickZu(this.pos, spieler.pos), this.blick)) < 0.9
      if (abstand < this.reichweite + (this.wucht ? 0.3 : 0) && vorn && Math.abs(spieler.pos.y - this.pos.y) < 1.6) this.#triff(this.werte.schaden * (this.wucht ? 1.6 : this.werte.schiesst ? 0.6 : 1), this.wucht)
    }
    if (this.schlag >= 1) {
      this.schlag = -1
      this.pause = this.art === 'hauptmann' || this.werte.boss ? 0.5 : this.wesen.ruhig && this.wucht ? 1.8 : 0.9 + Math.random() * 0.8
      if (!this.schnell && !this.setztNach && Math.random() < (this.wesen.nachhieb ?? 0)) [this.pause, this.setztNach] = [0.12, true]
      else this.setztNach = false
      this.schnell = this.getaeuscht = false
    }
  }

  #schiesse(dt, sicht, abstand) {
    if (sicht === 0 || this.zielen < 0.9 || this.zucken > 0) {
      this.zug = Math.max(0, this.zug - dt * 3)
      return
    }
    if (this.pause > 0) return
    this.zug += dt / 1.25
    if (this.salve > this.spiel.zeit) this.zug = Math.min(this.zug, 0.99) // wartet auf das Zeichen des Hauptmanns
    if (this.zug < 1) return
    this.zug = 0
    this.pause = (this.werte.laden ?? 1) + Math.random() * 1.2
    const von = this.auge.add(new THREE.Vector3(-Math.sin(this.blick) * 0.7, -0.12, -Math.cos(this.blick) * 0.7))
    const ziel = this.gegenueber.pos.clone()
    ziel.y += this.gegenueber.ducken > 0.5 ? 0.7 : 1.1
    const flug = abstand / 36
    ziel.y += 0.5 * 6.5 * flug * flug
    const streu = 0.3 + abstand * 0.022
    ziel.x += (Math.random() - 0.5) * streu
    ziel.z += (Math.random() - 0.5) * streu
    this.spiel.pfeile.schiesse(von, ziel.sub(von), 36, { schaden: this.werte.schaden, feind: true, sorte: this.werte.bolzen ? 'bolzen' : 'pfeile' })
    this.#suchePlatz()
    this.spiel.ton.spiele('schuss', clamp(1 - abstand / 45, 0.1, 0.7))
  }

  /** Durchscheinend, solange er Lorian vor der Kamera verdeckt. */
  scheine(an) {
    if (an === Boolean(this.deckend)) return
    if (an) {
      this.deckend = []
      this.modell.figur.traverse((o) => {
        if (!o.isMesh) return
        this.deckend.push([o, o.material])
        o.material = Array.isArray(o.material) ? o.material.map(blasse) : blasse(o.material)
      })
    } else {
      for (const [o, m] of this.deckend) o.material = m
      this.deckend = null
    }
  }

  /** Aufblitzen beim Ausholen: weiß lässt sich blocken und kontern, rot nur ausweichen. */
  #glanz() {
    const an = this.lebt && this.schlag >= 0 && this.schlag < 0.52 && this.gegenueber === this.spiel.spieler
    if (!an && !this.schein) return
    if (!this.schein) {
      this.schein = flamme(0.4, 0xffffff)
      this.schein.position.set(0, 2.15, 0)
      this.modell.figur.add(this.schein)
    }
    this.schein.visible = an
    if (!an) return
    this.schein.material.color.set(this.wucht ? 0xff2a18 : 0xdfe8ff)
    this.schein.scale.setScalar((this.wucht ? 0.95 : 0.45) * (0.6 + 0.8 * Math.sin((Math.PI * this.schlag) / 0.52)))
  }

  #zeichne() {
    const { figur, mensch } = this.modell
    const weit = this.pos.distanceTo(this.spiel.spieler.pos)
    figur.visible = weit < (this.spiel.kap.KAPITEL.figurenSicht ?? 130)
    if (!figur.visible) return
    figur.position.copy(this.pos)
    figur.rotation.y = this.blick - Math.PI / 2
    const { schlaf } = this
    const sitzt = this.bett?.sitzt
    // Wer im Schlaf stirbt, bleibt liegen, wie er lag.
    const f = this.kniet || schlaf > 0.5 ? 0 : this.fall * this.fall
    const liegt = sitzt ? 0 : schlaf
    mensch.koerper.rotation.z = -1.6 * f - 1.52 * liegt
    mensch.koerper.position.set(-0.85 * liegt, 0.12 * f + 0.2 * liegt, 0)
    if (this.bett && !sitzt) {
      if (!this.decke) {
        this.decke = decke()
        this.decke.position.set(-0.28, 0.08, 0)
        figur.add(this.decke)
      }
      this.decke.visible = schlaf > 0.8
    }
    if (weit > 70 && this.lebt) return
    this.#glanz()
    const pitch = this.zielen > 0.1 ? clamp((this.gegenueber.pos.y - this.pos.y) / Math.max(3, this.pos.distanceTo(this.gegenueber.pos)), -0.5, 0.5) : 0
    const { zeit } = this.spiel
    const ruht = schlaf > 0.5 ? (sitzt ? 'sitzt' : 'liegt') : null
    this.modell.bewege({
      ruht,
      pose: ruht ? POSEN[sitzt ? 'doesen' : 'liegen'] : undefined,
      rede: this.lebt && this.spricht ? 1 : 0,
      horn: this.lebt && ((this.rufIn > 0 && this.wesen.horn) || zeit < (this.winktBis ?? 0)) ? 1 : 0,
      phase: this.phase,
      tempo: this.lebt ? this.tempo : 0,
      zielen: this.lebt ? this.zielen : 0,
      zug: this.zug,
      schlag: this.schlag,
      schlagart: this.wucht ? 3 : 0,
      deckung: this.deckt > 0 ? 1 : 0,
      pitch,
      ducken: this.kniet && !this.lebt ? 1.6 * this.fall : this.zucken * 0.8 + (this.lebt ? (this.lauert ? 1.25 : this.wesen.umgeht && this.zustand === 'verdacht' ? 0.7 : zeit < (this.sprung?.bis ?? 0) ? 0.6 : 0) : 0),
      t: this.spiel.zeit + this.phase,
    })
  }
}
