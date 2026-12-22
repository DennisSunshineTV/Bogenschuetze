import * as THREE from 'three'
import { blickZu, winkelDiff } from './gegner.js'
import { gespraech } from './gespraeche.js'

/**
 * Das Wesen jeder Gegnergruppe. Wie es wirkt, steht in gegner.js.
 * sicht: Faktor auf die Sichtweite. kegel: halber Blickwinkel. merkt: wie schnell er Lorian erkennt.
 * revier: weiter verfolgt er niemanden (Meter vom Posten). haelt: rückt mit den Kameraden zusammen vor.
 * abstand: Schützen halten sich zwischen diesen Entfernungen. wechselt: nach dem Schuss neuer Standort.
 * flieht: unter diesem Anteil Leben läuft er davon. umgeht: kommt von der Seite. weicht: springt vor Pfeilen weg.
 * finte, nachhieb: Wahrscheinlichkeit. dreht: wie schnell er sich im Kampf wendet. ruhig: Treffer bringen ihn nicht aus dem Tritt.
 * horn: ruft statt mit der Stimme mit dem Horn. fuehrt: gibt Befehle. suche: Stellen, die er absucht.
 */
export const WESEN = {
  soldat: { name: 'Königlicher Soldat', rat: 'Hält die Reihe und kehrt auf seinen Posten zurück', revier: 55, haelt: true },
  schuetze: { name: 'Bogenschütze', rat: 'Hält Abstand und wechselt nach jedem Schuss den Platz. Schwach im Nahkampf', abstand: [9, 26], wechselt: true, revier: 55 },
  bandit: { name: 'Bandit', rat: 'Lauert im Hinterhalt, kommt von der Seite und flieht, wenn es schlecht steht', flieht: 0.35, umgeht: true, merkt: 0.9 },
  soeldner: { name: 'Söldner', rat: 'Täuscht Hiebe an und weicht gezielten Pfeilen aus. Schieß, wenn er gerade zuschlägt', finte: 0.28, nachhieb: 0.45, weicht: true, merkt: 1.15, suche: 4 },
  ritter: { name: 'Ritter', rat: 'Schwer gepanzert, sieht schlecht und dreht sich langsam. Durchschlagspfeile, Kopftreffer und schwere Hiebe', kegel: 0.85, merkt: 0.75, dreht: 3, ruhig: true },
  spaeher: { name: 'Späher', rat: 'Sieht weit und bläst ins Horn. Schalte ihn zuerst aus', sicht: 1.4, kegel: 1.35, merkt: 2, abstand: [13, 28], wechselt: true, horn: true },
  hauptmann: { name: 'Hauptmann', rat: 'Gibt Befehle. Fällt er, geraten seine Leute ins Wanken', fuehrt: true, merkt: 1.1 },
  spion: { name: 'Spion', rat: 'Mischt sich unter die Leute und mustert Fremde', kegel: 1.2 },
}
const NACH_ART = {
  schwert: 'soldat', wache: 'soldat', leibwache: 'soldat', bogen: 'schuetze', elitebogen: 'schuetze', bandit: 'bandit', banditbogen: 'bandit',
  soeldner: 'soeldner', serik: 'soeldner', elite: 'soeldner', ritter: 'ritter', spaeher: 'spaeher', hauptmann: 'hauptmann', burghauptmann: 'hauptmann', general: 'hauptmann', spion: 'spion',
}
export const gruppeVon = (art) => NACH_ART[art] ?? null
export const wesenVon = (art) => WESEN[NACH_ART[art]] ?? {}

const RUFWEITE = 26 // so weit hört man den Hauptmann
const HOERWEITE = 17 // so nah muss Lorian sein, um mitzuhören
const SATZ = 3.1
const BEFEHLE = {
  salve: ['Schützen! Auf mein Zeichen!', 'Bögen spannen! Wartet!'],
  umzingeln: ['Umzingelt ihn!', 'Von allen Seiten!'],
  vor: ['Vorwärts, drauf!', 'Drängt ihn zurück!'],
  schilde: ['Schilde hoch!', 'Hinter die Schilde!'],
}

/** Was Gegner gemeinsam tun: Befehle, Salven, Wanken nach dem Tod des Anführers, Gespräche und Kontrollgänge. */
export class Truppen {
  zugleich = 2 // so viele schlagen zugleich nach Lorian
  salve = 0 // Zeitpunkt, zu dem alle Schützen loslassen
  gehoert = new Set()
  takt = 0

  constructor(spiel) {
    this.spiel = spiel
  }

  /** Lebende Untergebene in Rufweite, die gerade kämpfen. */
  #leute(h) {
    return this.spiel.gegner.filter((g) => g !== h && g.lebt && g.zustand === 'kampf' && !g.werte.boss && g.pos.distanceTo(h.pos) < RUFWEITE)
  }

  /** Der Anführer in Rufweite, solange er lebt. */
  anfuehrer(g) {
    return this.spiel.gegner.find((h) => h !== g && h.lebt && !h.wartet && h.wesen.fuehrt && h.pos.distanceTo(g.pos) < RUFWEITE)
  }

  #befiehl(h) {
    const { spiel } = this
    const { zeit, spieler: sp } = spiel
    if (zeit < (h.naechsterBefehl ??= zeit + 1.5 + Math.random() * 1.5) || h.schlag >= 0 || h.zucken > 0) return
    const leute = this.#leute(h)
    if (!leute.length) return
    const schuetzen = leute.filter((g) => g.werte.schiesst && g.zielen > 0.5)
    const schilde = leute.filter((g) => g.werte.schild && g.pos.distanceTo(sp.pos) > 4)
    const wahl = ['vor']
    if (schuetzen.length > 1) wahl.push('salve', 'salve')
    if (leute.length - schuetzen.length > 1) wahl.push('umzingeln')
    if (schilde.length && sp.zielen > 0.4) wahl.push('schilde', 'schilde')
    const uebrig = wahl.filter((b) => b !== h.letzterBefehl)
    const b = (uebrig.length ? uebrig : wahl)[Math.floor(Math.random() * (uebrig.length || wahl.length))]
    h.letzterBefehl = b
    h.naechsterBefehl = zeit + 7 + Math.random() * 3
    h.winktBis = zeit + 0.9
    spiel.schleichen.sage(h, BEFEHLE[b][Math.floor(Math.random() * 2)], 40)
    if (b === 'salve') {
      this.salve = zeit + 1.7
      for (const g of schuetzen) [g.pause, g.salve] = [0, this.salve]
    } else if (b === 'umzingeln') this.umzingeltBis = zeit + 5
    else for (const g of b === 'schilde' ? schilde : leute) g[b === 'vor' ? 'vorBis' : 'schildBis'] = zeit + 5
  }

  /** Jemand ist gefallen: Ohne Anführer wankt die Truppe, Banditen verlieren schnell den Mut. */
  gefallen(g) {
    const { spiel } = this
    if (g.wesen.fuehrt) {
      const leute = this.#leute(g).filter((k) => !k.stuermt || !k.werte.panzer)
      for (const k of leute) k.wanke(k.stuermt ? 2 : 4)
      const zeuge = leute.find((k) => !k.werte.schiesst) ?? leute[0]
      if (zeuge) spiel.schleichen.sprich(zeuge, 'fuehrerlos')
    }
    if (gruppeVon(g.art) !== 'bandit') return
    const bande = spiel.gegner.filter((k) => k !== g && gruppeVon(k.art) === 'bandit' && k.pos.distanceTo(g.pos) < 25)
    const steht = bande.filter((k) => k.lebt && k.zustand === 'kampf')
    if (steht.length === 1 && bande.length > 1) steht[0].fliehe()
  }

  // ---------- Gespräche ----------
  #frei(g) {
    return g.lebt && !g.wartet && g.zustand === 'ruhig' && !g.schlaeft && !g.lauert && !g.stuermt && !g.werte.boss && g.entdeckt < 0.15 && !g.heim.length && !['schemen', 'schatten', 'spion'].includes(g.art)
  }

  #suchePaar() {
    const { gegner, spieler: sp, zeit, welt, kap } = this.spiel
    const nah = gegner.filter((g) => this.#frei(g) && zeit > (g.sprachBis ?? 0) && g.pos.distanceTo(sp.pos) < 45)
    for (const a of nah) {
      const b = nah.find((q) => q !== a && Math.abs(q.pos.y - a.pos.y) < 1.5 && q.pos.distanceTo(a.pos) < 4.6 && welt.kollision.frei(a.auge, q.auge, welt.hoehe))
      if (!b) continue
      // Wer den höheren Rang hat, beginnt.
      const paar = b.wesen.fuehrt ? [b, a] : [a, b]
      this.rede = { paar, saetze: gespraech(gruppeVon(paar[0].art), gruppeVon(paar[1].art), kap.KAPITEL.nummer, this.gehoert), nr: -1, bis: zeit + 0.8 }
      paar[0].redetMit = b.wesen.fuehrt ? a : b
      paar[1].redetMit = paar[0]
      return
    }
  }

  #rede() {
    const { zeit, spieler: sp, schleichen } = this.spiel
    const { paar, saetze } = this.rede
    const ende = paar.some((g) => !this.#frei(g))
    if (!ende && zeit < this.rede.bis) return
    this.rede.nr++
    if (ende || this.rede.nr >= saetze.length) {
      for (const g of paar) {
        g.redetMit = g.spricht = null
        g.sprachBis = zeit + 45 + Math.random() * 50
      }
      this.rede = null
      return
    }
    const wer = paar[this.rede.nr % 2]
    paar[0].spricht = paar[1].spricht = false
    wer.spricht = true
    this.rede.bis = zeit + SATZ
    if (wer.pos.distanceTo(sp.pos) < HOERWEITE) schleichen.sage(wer, saetze[this.rede.nr], HOERWEITE, SATZ)
  }

  /** Ein Hauptmann auf Streife weckt Schläfer, Lärm weckt sie ohnehin. */
  #kontrolle() {
    const { gegner, zeit, schleichen } = this.spiel
    for (const h of gegner) {
      if (!h.lebt || h.wartet || !h.wesen.fuehrt || h.zustand !== 'ruhig' || h.schlaeft) continue
      const g = gegner.find((q) => q.schlaeft && q.lebt && !q.bett.darf && Math.abs(q.pos.y - h.pos.y) < 1.5 && q.pos.distanceTo(h.pos) < 3.2)
      if (!g) continue
      schleichen.sage(h, 'He! Hier wird nicht geschlafen!', 26)
      g.wecke()
      g.wachsamBis = zeit + 90
      g.blick = blickZu(g.pos, h.pos)
    }
  }

  update(dt) {
    const { spiel } = this
    const { zeit, gegner } = spiel
    this.zugleich = zeit < (this.umzingeltBis ?? 0) ? 3 : 2
    if (this.rede) this.#rede()
    for (const h of gegner) if (h.lebt && h.wesen.fuehrt && h.zustand === 'kampf' && h.gegenueber === spiel.spieler) this.#befiehl(h)
    this.takt -= dt
    if (this.takt > 0) return
    this.takt = 0.5
    this.#kontrolle()
    if (!this.rede && !spiel.imKampf) this.#suchePaar()
  }
}

/** Zielt Lorian gerade auf diesen Gegner? */
export function wirdAnvisiert(spiel, g) {
  const { spieler: sp } = spiel
  if (sp.zielen < 0.7 || sp.zug < 0.75) return false
  const d = g.pos.distanceTo(sp.pos)
  return d > 5 && d < 30 && Math.abs(winkelDiff(blickZu(sp.pos, g.pos), spiel.gier)) < 0.06 + 0.5 / d
}

const tuch = (color) => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide })
const MATTE = tuch(0x54452f)
const DECKEN = [0x4a2a24, 0x33402f, 0x3a3c48].map(tuch)

/** Schlafmatte und zusammengerolltes Bündel als Kissen. */
export function lager(szene, { x, y, z, blick }) {
  const g = new THREE.Group()
  const matte = new THREE.Mesh(new THREE.BoxGeometry(2, 0.06, 0.78), MATTE)
  matte.position.y = 0.03
  const rolle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 12).rotateX(Math.PI / 2), DECKEN[1])
  rolle.position.set(0.84, 0.1, 0)
  for (const m of [matte, rolle]) {
    m.castShadow = m.receiveShadow = true
    g.add(m)
  }
  g.position.set(x, y, z)
  g.rotation.y = blick - Math.PI / 2
  szene.add(g)
}

/** Decke über einem Liegenden, hängt an seiner Figur. */
export function decke() {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 1.15, 14, 1, true, Math.PI, Math.PI).rotateZ(-Math.PI / 2), DECKEN[Math.floor(Math.random() * 3)])
  m.scale.set(1, 0.85, 1)
  m.castShadow = m.receiveShadow = true
  return m
}
