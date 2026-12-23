import * as THREE from 'three'
import { gilt, bekannt, AUSBAU, STATUS, TITEL, VERBUENDET, VORRAT_ARTEN, marke, questStand, schrittStand } from '../quests/plan.js'
import { Bauwerke } from './bauwerke.js'
import { Feuer } from './feuer.js'
import { Gegner } from './gegner.js'
import { Drehfigur, FEST, Kammer, Torhebel, fundstueck, irrlicht, scheibe, zeichen } from './questteile.js'
import { Begleiter, Fluechtling, Schiessstand, flach } from './questwesen.js'
import { Verbuendeter } from './verbuendete.js'
import { Wildtier } from './wildtiere.js'

const ENTDECKT = 15 // so nah muss Lorian an einem Auftraggeber sein, um von der Quest zu erfahren
const GEDULD = 80 // Sekunden im Suchgebiet, bis der Kompass die genaue Stelle zeigt
const FORT = 8 // Sekunden, die Lorian einen Kampf verlassen darf
const WILD = ['wolf', 'eber', 'baer', 'echse', 'moorbestie']

/** Alle Nebenquests eines Gebiets: entdecken, annehmen, Schritte, Belohnung. Aufbau der Daten: siehe quests/plan.js. */
export class Quests {
  lauf = new Map() // Kennung der Quest: was ihr laufender Schritt in der Welt braucht
  punkte = []
  drin = false // steht Lorian in einer geheimen Kammer?
  erlaubt = false // Wettschießen und Duelle: die Wachen nehmen keinen Anstoß
  lage = null

  /** Baut die geheimen Kammern. Alles Weitere folgt in stelleAuf, wenn die Punkte stehen. */
  constructor(spiel) {
    this.spiel = spiel
    const { stand, kap, welt } = spiel
    this.liste = (kap.QUESTS ?? []).filter((q) => gilt(q, stand.erledigt))
    stand.quests ??= {}
    this.kammern = new Map()
    const daten = this.liste.flatMap((q) => q.kammern ?? [])
    // Kleine Bauten über der Erde: Ruinen, Lager, Zelte
    const oben = new Bauwerke(welt.kollision, welt.hoehe)
    for (const q of this.liste) q.bauten?.(oben)
    oben.fertig(welt.szene)
    if (oben.feuer.length) this.lagerfeuer = this.#entzuende(oben.feuer)
    if (!daten.length) return
    const bau = new Bauwerke(welt.kollision, welt.hoehe)
    for (const d of daten) this.kammern.set(d.id, new Kammer(bau, welt, d))
    bau.fertig(welt.szene)
    this.feuer = this.#entzuende(bau.feuer)
    const raeume = [...this.kammern.values()]
    const { hoehe, decke } = welt
    welt.hoehe = (x, z, y) => raeume.find((k) => k.drin(x, z, y))?.boden ?? hoehe(x, z, y)
    welt.decke = (x, z, y) => {
      const k = raeume.find((r) => r.drin(x, z, y))
      return k ? k.boden + k.h : (decke?.(x, z, y) ?? Infinity)
    }
    // Was in einer Kammer liegt, bekommt deren Boden als Höhe.
    const setze = (d) => {
      if (d.in) d.y = this.kammern.get(d.in).boden + 0.5
    }
    kap.PUNKTE.forEach(setze)
    for (const s of this.liste.flatMap((q) => q.schritte)) {
      for (const d of [...(s.helfer ?? []), s, s.start, s.nach, s.stand, ...(s.teile ?? []), ...(s.ziele ?? []), ...(s.wachen ?? []), ...(s.wellen ?? []).flat()]) if (d) setze(d)
    }
  }

  /** Flammen für eigene Feuerstellen. Das Licht dazu verteilt die Karte, damit es nicht mehr Lampen werden. */
  #entzuende(stellen) {
    const { szene, feuer } = this.spiel.welt
    feuer.quellen.push(...stellen)
    return new Feuer(szene, stellen, 0)
  }

  ort({ x, z, y }) {
    return new THREE.Vector3(x, this.spiel.welt.hoehe(x, z, y), z)
  }

  stelleAuf() {
    const { spiel } = this
    const { szene, kollision } = spiel.welt
    this.punkte = spiel.punkte.filter((p) => p.quest && this.von(p.quest))
    for (const p of this.punkte) {
      if (!p.ding) continue
      p.bild = p.ding === 'irrlicht' ? irrlicht() : fundstueck(p.ding)
      p.bild.position.copy(p.pos).y += p.hoch ?? 0
      p.bild.rotation.y = p.blick ?? 0
      szene.add(p.bild)
      if (p.ding === 'tafel') kollision.kasten(p.x, p.z, 0.75, 0.24, p.blick ?? 0, p.pos.y - 1, p.pos.y + 1.5)
    }
    const [ruf, frage] = [zeichen('!'), zeichen('?')]
    this.zeichen = this.liste.map(() => {
      const z = { neu: ruf.clone(), wartet: frage.clone() }
      szene.add(z.neu, z.wartet)
      return z
    })
    // Rätsel stehen immer da, auch bevor und nachdem jemand an ihnen dreht.
    this.raetsel = new Map()
    for (const q of this.liste) q.schritte.forEach((s, k) => {
      if (s.art !== 'raetsel') return
      const geloest = this.schritt(q) > k
      this.raetsel.set(s, s.teile.map((d) => {
        const pos = this.ort(d)
        const bild = s.typ === 'gitter' ? new Torhebel(szene, pos, d.blick ?? 0) : new Drehfigur(szene, pos)
        const wert = geloest ? (d.ziel ?? 0) : (d.start ?? 0)
        bild.setze(wert, true)
        if (s.typ === 'gitter') kollision.kasten(d.x, d.z, 1.5, 0.3, d.blick ?? 0, pos.y - 1, pos.y + 2.6)
        else kollision.kreis(d.x, d.z, 0.5, pos.y - 1, pos.y + 1.6)
        return { ...d, pos, bild, wert }
      }))
    })
    for (const { q, s, schritt } of this.stand()) if (s === 'aktiv' && schritt < q.schritte.length) this.#beginne(q, schritt, true, true)
    this.#sichtbar()
  }

  stand() {
    const { quests, erledigt } = this.spiel.stand
    return questStand(this.liste, quests, erledigt)
  }

  status(id) {
    const { quests, erledigt } = this.spiel.stand
    const q = this.von(id)
    return quests[id]?.s ?? (q && bekannt(this.liste, q, erledigt) ? 'offen' : 'verborgen')
  }

  #setze(id, s) {
    this.spiel.stand.quests = { ...this.spiel.stand.quests, [id]: { s } }
  }

  schritt(q) {
    let k = 0
    while (k < q.schritte.length && this.spiel.stand.erledigt.has(marke(q.id, k + 1))) k++
    return k
  }

  von(id) {
    return this.liste.find((q) => q.id === id)
  }

  get #nacht() {
    return this.spiel.himmelslauf.nacht > 0.5
  }

  /** Kann Lorian diesen Punkt gerade benutzen? */
  offen(p) {
    const s = this.status(p.quest)
    if (p.geber) return s === 'offen' || s === 'fehl'
    const q = this.von(p.quest)
    return s === 'aktiv' && this.schritt(q) === p.schritt && (!q.schritte[p.schritt].nachts || this.#nacht)
  }

  /** Nach dem Benutzen eines Questpunkts. */
  punktFertig(p) {
    const q = this.von(p.quest)
    if (p.geber) return this.#nimmAn(q)
    this.#pruefe(q)
    this.#sichtbar()
  }

  #raste() {
    this.spiel.himmelslauf.stunde = 22.5
    this.spiel.nachricht('Stunden vergehen, bis es dunkel ist')
  }

  #nimmAn(q) {
    const { spiel } = this
    const { erledigt } = spiel.stand
    const neu = !erledigt.has(marke(q.id, 0))
    erledigt.add(marke(q.id, 0))
    this.#setze(q.id, 'aktiv')
    // Eine neue Hauptquest wird sofort verfolgt und löst die bisher verfolgte ab. Nebenquests verfolgt man im Tagebuch.
    if (q.haupt) spiel.stand.verfolgt = q.id
    spiel.nachricht(`${neu ? q.haupt ? 'Hauptquest' : 'Quest angenommen' : 'Neuer Versuch'}: ${q.name}`)
    spiel.ton.spiele('aufgabe')
    this.#beginne(q, this.schritt(q), !neu)
    spiel.speichere()
  }

  /** Welche Quest Kompass und Karte hervorheben (Haupt- oder Nebenquest, auch eine noch nicht angenommene). Es gibt immer nur eine verfolgte Quest. */
  verfolge(id) {
    const { stand } = this.spiel
    stand.verfolgt = stand.verfolgt === id ? null : id
  }

  // ---------- Schritte ----------
  /** weiter: nach dem Laden oder einem Fehlschlag. */
  #beginne(q, k, weiter = false, geladen = false) {
    const { spiel } = this
    const s = q.schritte[k]
    this.#raeume(q.id, !weiter)
    const l = { q, k, s, welle: -1, wesen: [], sucht: 0, fort: 0, uhr: s.frist, teile: this.raetsel.get(s) }
    this.lauf.set(q.id, l)
    if (s.ruhig) s.wellen.forEach((_, i) => this.#welle(l, i, true))
    s.wachen?.forEach((d, i) => this.#wesen(l, { ...d, id: marke(q.id, `${k}:w${i}`) }, true))
    // Mitkämpfer lenken ab und helfen, die Hauptarbeit bleibt bei Lorian.
    if (s.helfer) {
      l.helfer = s.helfer.map((d, i) => new Verbuendeter(spiel, { id: marke(q.id, `h${i}`), art: d.art, y: d.y, schaden: 5, einsatz: [{ heim: [d.x, d.z], blick: d.blick ?? 0 }] }, i))
      spiel.freunde.push(...l.helfer)
    }
    if (s.art === 'begleite') {
      const { pos } = spiel.spieler
      // Nach dem Laden stehen sie bei Lorian, nach einem Fehlschlag wieder am Anfang.
      l.leute = s.leute.map((d, i) => new Begleiter(spiel, d, geladen ? pos : this.ort({ ...s.von, ...d }), i))
      spiel.freunde.push(...l.leute)
    }
    if (s.art === 'jage') l.flucht = new Fluechtling(spiel, s)
    if (s.art === 'schiesse') l.schuss = new Schiessstand(spiel, s, scheibe)
    if (!weiter && k > 0) spiel.nachricht(`Neues Ziel: ${s.text}`)
    this.#sichtbar()
    this.#pruefe(q)
  }

  #wesen(l, d, ruhig) {
    const { spiel } = this
    if (spiel.stand.erledigt.has(d.id)) return
    const wild = WILD.includes(d.art)
    const w = wild ? new Wildtier(spiel, d) : new Gegner(spiel, { ...d, weg: d.weg ?? [[d.x, d.z]], stuermt: !ruhig })
    if (wild && !ruhig) w.zustand = 'angreifen'
    // Ein Gegner mit eigenem Namen: zäher als seinesgleichen, sein Leben steht oben im Bild.
    if (d.name) {
      w.werte = { ...w.werte, name: d.name, leben: d.leben, boss: true }
      w.leben = d.leben
    }
    w.duell = Boolean(d.kniet)
    ;(wild ? spiel.tiere : spiel.gegner).push(w)
    l.wesen.push(w)
  }

  #welle(l, i, ruhig = false) {
    l.welle = i
    l.s.wellen[i].forEach((d, j) => this.#wesen(l, { ...d, id: marke(l.q.id, `${l.k}:g${i}_${j}`) }, ruhig))
  }

  /** Nimmt alles aus der Welt, was nur zum laufenden Schritt gehört. */
  #raeume(id, geschafft) {
    const l = this.lauf.get(id)
    if (!l) return
    const { spiel } = this
    const raus = (liste, w) => liste.includes(w) && liste.splice(liste.indexOf(w), 1)
    for (const w of l.wesen) {
      if (!w.lebt) continue
      w.modell.figur.removeFromParent()
      raus(spiel.gegner, w)
      raus(spiel.tiere, w)
    }
    for (const b of l.leute ?? []) {
      b.weg()
      raus(spiel.freunde, b)
    }
    // Mitkämpfer bleiben nach einem Sieg stehen.
    if (!geschafft) for (const f of l.helfer ?? []) {
      f.modell.figur.removeFromParent()
      raus(spiel.freunde, f)
    }
    l.flucht?.entferne()
    l.schuss?.weg()
    this.lauf.delete(id)
  }

  /** Ist der laufende Schritt geschafft? */
  #pruefe(q) {
    if (this.status(q.id) !== 'aktiv') return
    const k = this.schritt(q)
    const s = q.schritte[k]
    if (!s) return
    const { erledigt } = this.spiel.stand
    if (s.rueckkehr) return erledigt.has(marke(q.id, `${k}:0`)) && this.#weiter(q)
    if (!(s.punkte || s.ids || s.wellen || s.art === 'heimlich')) return
    const { stand, ziel } = schrittStand(q, k, erledigt)
    if (stand >= ziel) this.#weiter(q)
  }

  #weiter(q) {
    const { spiel } = this
    const k = this.schritt(q)
    const s = q.schritte[k]
    const vorher = spiel.aufgaben()
    spiel.stand.erledigt.add(marke(q.id, k + 1))
    if (s.sagt) spiel.nachricht(s.sagt)
    if (k + 1 < q.schritte.length) {
      spiel.ton.spiele('fund')
      this.#beginne(q, k + 1)
    } else this.#schliesseAb(q)
    spiel.speichere()
    if (q.haupt) spiel.fortschritt(vorher)
  }

  #schliesseAb(q) {
    const { spiel } = this
    const s = spiel.stand
    this.#raeume(q.id, true)
    this.#setze(q.id, 'fertig')
    const b = q.belohnung
    spiel.ortMeldung = { text: `${q.haupt ? 'Hauptquest' : 'Quest'} abgeschlossen: ${q.name}`, bis: spiel.zeit + 5 }
    spiel.ton.spiele('aufgabe')
    spiel.erfahre(b.ep)
    if (!q.haupt) spiel.zaehle('quests')
    spiel.sammle(Object.fromEntries(VORRAT_ARTEN.filter((k) => b[k]).map((k) => [k, b[k]])), true)
    for (const id of [].concat(b.ausruestung ?? [])) spiel.sammle({ ausruestung: id }, true)
    if (b.punkte) {
      s.bonuspunkte = (s.bonuspunkte ?? 0) + b.punkte
      spiel.nachricht(b.punkte === 1 ? '+1 Fähigkeitspunkt (I)' : `+${b.punkte} Fähigkeitspunkte (I)`)
    }
    if (b.rabatt) {
      s.rabatt = Math.min(30, (s.rabatt ?? 0) + b.rabatt)
      spiel.zaehle('rabatt', s.rabatt, true)
      spiel.nachricht(`Händler geben dir jetzt ${s.rabatt} % Rabatt`)
    }
    if (b.titel) {
      s.titel = [...new Set([...(s.titel ?? []), b.titel])]
      s.titelAktiv = b.titel
      spiel.nachricht(`Neuer Titel: ${TITEL[b.titel]}`)
      spiel.zaehle('titel', s.titel.length, true)
    }
    if (b.verbuendete) {
      s.wahl[`quest_${b.verbuendete}`] = 'ja'
      spiel.nachricht(`Neue Verbündete: ${VERBUENDET[b.verbuendete]}`)
    }
    if (b.versteck) {
      s.versteck = [...new Set([...(s.versteck ?? []), b.versteck])]
      spiel.nachricht(`Für das Versteck: ${AUSBAU[b.versteck].name}`)
    }
    if (b.karte) {
      b.karte.forEach((id) => s.gezeigt.add(id))
      spiel.nachricht('Die Schatzkarte trägt Verstecke auf deiner Karte ein')
    }
    const naechste = q.haupt && this.liste.find((x) => x.haupt && this.status(x.id) === 'offen')
    if (naechste && !q.frei) spiel.nachricht(`Neue Hauptquest: ${naechste.name}`)
    if (s.verfolgt === q.id) s.verfolgt = null
    this.#sichtbar()
  }

  /** Die Quest ist gescheitert. Beim Auftraggeber beginnt ein neuer Versuch. */
  scheitere(id, grund) {
    if (this.status(id) !== 'aktiv') return
    const { spiel } = this
    const q = this.von(id)
    const k = this.schritt(q)
    const zurueck = q.schritte[k].rueck ?? k
    const { erledigt } = spiel.stand
    this.#raeume(id)
    for (const m of [...erledigt]) {
      const [, wer, n, rest] = /^q:([^:]+):(\d+)(:.*)?$/.exec(m) ?? []
      if (wer === id && (rest ? n >= zurueck : n > zurueck)) erledigt.delete(m)
    }
    erledigt.delete(marke(id, 'geber'))
    this.#setze(id, 'fehl')
    spiel.zeigeRuf('Quest fehlgeschlagen', true)
    spiel.nachricht(`${q.name}: ${grund}`)
    spiel.nachricht(`Neuer Versuch bei: ${q.geber.wer}`)
    spiel.ton.spiele('verletzt', 0.4)
    this.#sichtbar()
    spiel.speichere()
  }

  // ---------- Jede Runde ----------
  update(dt) {
    const { spiel } = this
    const { pos } = spiel.spieler
    this.lage = null
    this.erlaubt = this.drin = false
    for (const k of this.kammern.values()) {
      if (k.leitern[0].l.zu && spiel.stand.erledigt.has(k.d.offen)) {
        k.oeffne()
        if (spiel.zeit > 2) spiel.ton.spiele('kette')
      }
      k.bild(dt)
      if (k.drin(pos.x, pos.z, pos.y)) this.drin = true
    }
    this.#entdecke()
    for (const l of [...this.lauf.values()]) this.#treibe(l, dt)
    for (const teile of this.raetsel.values()) teile.forEach((t) => t.bild.bild(dt))
    this.#zeichne()
  }

  #entdecke() {
    const { spiel } = this
    if (spiel.imKampf) return
    for (const p of this.punkte) {
      if (!p.geber || this.status(p.quest) !== 'verborgen') continue
      const { erledigt } = spiel.stand
      if ((p.nach && !erledigt.has(p.nach)) || (p.kommt && !erledigt.has(p.kommt))) continue
      if (Math.abs(p.pos.y - spiel.spieler.pos.y) > 5 || flach(p.pos, spiel.spieler.pos) > (p.weit ?? ENTDECKT)) continue
      this.#setze(p.quest, 'offen')
      const { haupt, name } = this.von(p.quest)
      spiel.nachricht(`${haupt ? 'Neue Hauptquest' : 'Neue Quest entdeckt'}: ${name}`)
      spiel.ton.spiele('fund')
      return
    }
  }

  #nah(d, r = d.r ?? 6) {
    const { pos } = this.spiel.spieler
    return flach(d, pos) < r && Math.abs(this.ort(d).y - pos.y) < 4
  }

  #treibe(l, dt) {
    const { spiel } = this
    const { s, q } = l
    if (l.uhr !== undefined) {
      l.uhr -= dt
      this.lage = `Noch ${Math.ceil(l.uhr)} Sekunden`
      if (l.uhr < 0) return this.scheitere(q.id, s.fristText ?? 'Die Zeit ist abgelaufen.')
    }
    if (s.suche && !l.genau && this.#nah(s.suche, s.suche.r ?? 25)) {
      l.sucht += dt
      if (l.sucht > GEDULD) {
        l.genau = true
        spiel.nachricht('Der Kompass zeigt jetzt die genaue Stelle')
      }
    }
    if ((s.art === 'ort' && this.#nah(s)) || (s.art === 'ende' && spiel.stand.fertig)) return this.#weiter(q)
    if (s.laeutet && this.#nacht && spiel.zeit > (l.schlag ?? 0)) {
      l.schlag = spiel.zeit + 5
      spiel.ton.spiele('glocke', Math.max(0.05, 1 - flach(s.laeutet, spiel.spieler.pos) / 130))
    }
    if (l.wesen.some((w) => w.duell && w.lebt)) this.erlaubt = true
    if (s.wellen && !s.ruhig && this.#kaempfe(l, dt)) return
    if (l.leute) return this.#geleite(l)
    if (l.flucht) {
      const ende = l.flucht.update(dt)
      if (l.flucht.laeuft) this.lage = `Verfolgung: ${s.wer}`
      if (ende === 'gefangen') {
        spiel.ton.spiele('treffer', 0.6)
        return this.#weiter(q)
      }
      if (ende) return this.scheitere(q.id, `${s.wer} ist entkommen.`)
    }
    if (l.schuss) {
      const ende = l.schuss.update(dt)
      if (l.schuss.an) {
        this.erlaubt = true
        this.lage = l.schuss.lage
      }
      if (ende?.gut) {
        spiel.nachricht(ende.text)
        return this.#weiter(q)
      }
      if (ende) return this.scheitere(q.id, ende.text)
    }
    if (s.art === 'heimlich') this.#schleiche(l)
    this.#pruefe(q)
  }

  /** Wellen von Gegnern. Liefert true, wenn die Quest dabei gescheitert ist. */
  #kaempfe(l, dt) {
    const { spiel } = this
    const { s, q, k } = l
    if (l.welle < 0) {
      if (!this.#nah(s.start, s.start.r ?? 10)) return false
      spiel.ton.spiele('horn', 0.8)
      if (s.ruf) spiel.nachricht(s.ruf)
      l.pause = 2.5
      this.#welle(l, 0)
    } else if (l.welle < s.wellen.length - 1 && !l.wesen.some((w) => w.lebt)) {
      l.pause -= dt
      if (l.pause < 0) {
        l.pause = 2.5
        this.#welle(l, l.welle + 1)
        if (l.wesen.some((w) => w.lebt)) spiel.nachricht(`Angriff ${l.welle + 1} von ${s.wellen.length}`)
      }
    }
    const { stand, ziel } = schrittStand(q, k, spiel.stand.erledigt)
    this.lage = ziel > 1 ? `${q.name}: ${stand}/${ziel}` : q.name
    l.fort = flach(s.start, spiel.spieler.pos) > (s.start.r ?? 10) + 28 ? l.fort + dt : 0
    if (l.fort > 0) this.lage = `Kehre um! Noch ${Math.ceil(FORT - l.fort)} Sekunden`
    if (l.fort <= FORT) return false
    this.scheitere(q.id, 'Du hast den Kampf verlassen.')
    return true
  }

  #geleite({ q, s, leute }) {
    const tot = leute.find((b) => !b.lebt)
    if (tot) return this.scheitere(q.id, `${tot.name} wurde schwer verletzt.`)
    const r = s.nach.r ?? 6
    if (this.#nah(s.nach, r) && leute.every((b) => flach(b.pos, s.nach) < r + 5)) this.#weiter(q)
  }

  #schleiche(l) {
    const { spiel } = this
    const { s, q, k } = l
    if (this.#nah(s.start, s.start.r ?? 4)) l.an = true
    if (!l.an) return
    this.lage = 'Bleib unentdeckt'
    if (spiel.gegner.some((g) => g.lebt && g.zustand === 'kampf' && g.pos.distanceTo(spiel.spieler.pos) < 45)) return this.scheitere(q.id, 'Du wurdest entdeckt.')
    const { erledigt } = spiel.stand
    const i = s.ziele.findIndex((_, n) => !erledigt.has(marke(q.id, `${k}:z${n}`)))
    if (i < 0 || !this.#nah(s.ziele[i], s.ziele[i].r ?? 2.5)) return
    erledigt.add(marke(q.id, `${k}:z${i}`))
    spiel.nachricht(`Schattenzeichen ${i + 1} von ${s.ziele.length}`)
    spiel.ton.spiele('fund', 0.6)
  }

  /** Lorian hat geschossen. */
  schuss() {
    for (const { schuss } of this.lauf.values()) if (schuss?.an && schuss.rest > 0) schuss.rest--
  }

  /** Trifft der Pfeil an dieser Stelle eine Scheibe? */
  scheibe(p) {
    for (const { schuss } of this.lauf.values()) if (schuss?.trifft(p)) return true
    return false
  }

  // ---------- Handeln ----------
  /** Zusätzliche Möglichkeiten für die Taste E. */
  umsehen(pruefe) {
    const { spiel } = this
    for (const k of this.kammern.values()) {
      for (const { l } of k.leitern) if (l.zu) pruefe({ ...l.oben, y: l.y1 }, 1.6, 'Verschlossener Schacht', () => spiel.nachricht(k.d.zu ?? 'Er lässt sich nicht öffnen'))
    }
    for (const p of this.punkte) if (p.truhe && !spiel.stand.erledigt.has(p.id) && !this.offen(p)) pruefe(p.pos, 1.6, 'Verschlossene Truhe', () => spiel.nachricht('Sie gehört zu etwas, das noch nicht gelöst ist'), 0.6)
    for (const l of this.lauf.values()) {
      const { s } = l
      if (l.schuss && !l.schuss.an) pruefe(l.schuss.pos, 1.9, s.los ?? 'Prüfung beginnen', () => l.schuss.starte())
      l.teile?.forEach((t) => pruefe(t.pos, 1.8, s.typ === 'gitter' ? 'Hebel umlegen' : 'Figur drehen', () => this.#stelle(l, t)))
      if (s.warte && !this.#nacht) pruefe(this.ort(s.warte), 2.4, 'Auf die Nacht warten', () => this.#raste())
    }
  }

  #stelle(l, t) {
    const { spiel } = this
    const { s, q, teile } = l
    if (s.typ === 'gitter') for (const j of t.kippt) teile[j].wert = 1 - teile[j].wert
    else t.wert = (t.wert + 1) % 4
    spiel.ton.spiele(s.typ === 'gitter' ? 'kette' : 'kiesel')
    teile.forEach((x) => x.bild.setze(x.wert))
    if (!teile.every((x) => x.wert === (x.ziel ?? 0))) return
    this.#weiter(q)
  }

  // ---------- Bild und Anzeige ----------
  /** Welche Gegenstände gerade zu sehen sind. */
  #sichtbar() {
    const { erledigt } = this.spiel.stand
    for (const p of this.punkte) {
      const q = this.von(p.quest)
      if (p.geber) {
        if (p.bild) p.bild.visible = FEST.includes(p.ding) || !erledigt.has(p.id)
        continue
      }
      const k = this.schritt(q)
      const da = !erledigt.has(p.id)
      const an = da && (p.immer || (this.status(q.id) === 'aktiv' && k === p.schritt))
      // danach: der Gegenstand steht erst da, wenn Lorian ihn gebracht hat
      if (p.danach) p.bild.visible = !da
      // Schutt liegt schon vor der Quest da und verschwindet erst, wenn Lorian ihn wegräumt
      else if (p.bild) p.bild.visible = an || (p.ding === 'schutt' && da) || (FEST.includes(p.ding) && (p.immer || k >= p.schritt))
      if (p.fund) p.fund.visible = an
    }
    // schaltet: Merkmal der Karte, das mit dem Abschluss der Quest angeht, zum Beispiel ein Mühlrad
    for (const q of this.liste) if (q.schaltet) this.spiel.welt[q.schaltet] = this.status(q.id) === 'fertig'
  }

  #zeichne() {
    const { spiel } = this
    const { zeit } = spiel
    const { erledigt } = spiel.stand
    for (const { bild, pos, ding } of this.punkte) {
      if (ding !== 'irrlicht' || !bild.visible) continue
      const [hof, kern] = bild.children
      hof.visible = kern.visible = this.#nacht
      hof.material.opacity = 0.7 + 0.3 * Math.sin(zeit * 3 + pos.x)
      bild.position.set(pos.x + Math.sin(zeit * 0.7 + pos.z) * 0.5, pos.y + 1.3 + Math.sin(zeit * 1.3 + pos.x) * 0.25, pos.z + Math.cos(zeit * 0.6) * 0.5)
    }
    this.liste.forEach((q, i) => {
      const { neu, wartet } = this.zeichen[i]
      const s = this.status(q.id)
      const p = this.punkte.find((x) => x.quest === q.id && (s === 'aktiv'
        ? !x.geber && (x.person || x.gespraech) && this.offen(x) && !erledigt.has(x.id) && (!x.nach || erledigt.has(x.nach))
        : x.geber && s !== 'fertig'))
      const da = p && p.pos.distanceTo(spiel.spieler.pos) < 45 && (!p.kommt || erledigt.has(p.kommt))
      neu.visible = Boolean(da && s !== 'aktiv')
      wartet.visible = Boolean(da && s === 'aktiv')
      if (!da) return
      const kopf = p.figur?.figur.position ?? p.pos
      for (const z of [neu, wartet]) z.position.set(kopf.x, p.pos.y + (p.zeichenHoch ?? 2.25) + Math.sin(zeit * 2) * 0.06, kopf.z)
    })
  }

  bild(hoch) {
    const { zeit, spieler } = this.spiel
    this.lagerfeuer?.update(zeit, spieler.pos, hoch)
    if (!this.feuer) return
    for (const w of this.feuer.wolken) w.visible = this.drin
    if (this.drin) this.feuer.update(zeit, spieler.pos, hoch)
  }

  /** Marken für Kompass und Karte: verfügbare Quests, Ziele der Hauptquest und aller angenommenen Nebenquests (die verfolgte hervorgehoben). */
  marken() {
    const { stand } = this.spiel
    const liste = this.punkte.filter((p) => p.geber && ['offen', 'fehl'].includes(this.status(p.quest))).map((p) => ({ id: p.id, x: p.x, z: p.z, art: this.von(p.quest).haupt ? undefined : 'neu', wer: this.von(p.quest).name, verfolgt: p.quest === stand.verfolgt }))
    for (const l of this.lauf.values()) this.#zielmarken(l, liste)
    return liste
  }

  #zielmarken(l, liste) {
    const { tiere, gegner } = this.spiel
    const { erledigt } = this.spiel.stand
    const { s, q, k } = l
    const verfolgt = q.id === this.spiel.stand.verfolgt
    const mit = ({ x, z }, i = 0) => liste.push({ id: `${marke(q.id, k)}:${i}`, x, z, art: q.haupt ? undefined : 'quest', wer: s.text, verfolgt })
    if (s.suche && !l.genau) return mit(s.suche)
    if (s.nachts && !this.#nacht && s.warte) mit(s.warte)
    else this.punkte.filter((p) => p.quest === q.id && p.schritt === k && !erledigt.has(p.id) && (!p.nach || erledigt.has(p.nach))).forEach(mit)
    if (s.ids) {
      this.spiel.punkte.filter((p) => s.ids.includes(p.id) && !erledigt.has(p.id)).forEach((p, i) => mit(p, `p${i}`))
      ;[...tiere, ...gegner].filter((w) => s.ids.includes(w.id) && w.lebt).forEach((w, i) => mit(w.pos, `t${i}`))
    }
    const wesen = s.wellen ? l.wesen.filter((w) => w.lebt) : []
    wesen.forEach((w, i) => mit(w.pos, `w${i}`))
    if (s.start && !wesen.length && !l.flucht && !l.an) mit(s.start, 's')
    if (s.art === 'heimlich' && l.an) s.ziele.forEach((z, i) => !erledigt.has(marke(q.id, `${k}:z${i}`)) && mit(z, `z${i}`))
    for (const d of [l.flucht?.pos, s.art === 'ort' && s, s.nach, s.stand, ...(l.teile ?? [])].filter(Boolean)) mit(d, `d${liste.length}`)
  }

  /** Zeilen für die Aufgabenliste. Abgeschlossene Quests bleiben stehen. */
  zeilen() {
    return this.stand().filter(({ q, s }) => !q.haupt && ['aktiv', 'fertig', 'fehl'].includes(s)).map(({ q, s, schritt, stand, ziel }) => ({
      id: q.id, name: q.name, s, stand, ziel, verfolgt: this.spiel.stand.verfolgt === q.id,
      text: s === 'aktiv' ? q.schritte[schritt].text : s === 'fehl' ? `${STATUS.fehl.name}: ${q.geber.wer} aufsuchen` : null,
    }))
  }

  /** Kurzform, an der die Oberfläche Änderungen erkennt. */
  get kurz() {
    return `${this.spiel.stand.verfolgt}|${this.stand().map(({ s, schritt, stand }) => `${s}${schritt}.${stand}`).join()}`
  }
}
