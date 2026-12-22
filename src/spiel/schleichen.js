import * as THREE from 'three'
import { blickZu, winkelDiff } from './gegner.js'
import { Verstecke } from './verstecke.js'

const { clamp, damp, lerp } = THREE.MathUtils
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

/** Was Gegner stutzig macht. weit: wie weit man es sieht. dauer: Sekunden. stark: löst gleich eine Suche aus. */
const STOERUNG = {
  leiche: { weit: 14, stark: true },
  blut: { weit: 8, dauer: 150 },
  truhe: { weit: 9 },
  tuer: { weit: 13 },
  truemmer: { weit: 8 },
  feuer: { weit: 24, dauer: 8 },
}
const SAETZE = {
  geraeusch: ['Was war das?', 'Hast du das gehört?', 'Da ist doch jemand.'],
  kiesel: ['Da drüben war etwas.', 'Hm? Ein Stein?', 'Wer ist da?'],
  pfiff: ['Wer pfeift da?', 'He! Wer ist das?'],
  kampf: ['Da kämpft jemand!', 'Waffenlärm! Nachsehen!'],
  sicht: ['Da hat sich etwas bewegt.', 'Halt! Ist da wer?', 'War da ein Schatten?'],
  leiche: ['Hier liegt einer von uns!', 'Er ist tot! Sucht alles ab!'],
  blut: ['Blut. Ganz frisch.', 'Hier hat jemand geblutet.', 'Die Spur führt weiter.'],
  truhe: ['Die Truhe stand vorhin nicht offen.', 'Hier war jemand am Lager.'],
  tuer: ['Wer hat das offen gelassen?', 'Hier war doch zu.'],
  truemmer: ['Wer hat das zerschlagen?', 'Hier hat jemand gewütet.'],
  feuer: ['Feuer! Da brennt es!', 'Woher kommt das Feuer?'],
  ruf: ['Verstanden, wir suchen!', 'Ich komme!'],
  alarm: ['Eindringling! Zu mir!', 'Alarm! Hierher!'],
  verloren: ['Wo ist er hin?', 'Er kann nicht weit sein. Sucht ihn!'],
  heu: ['Steckt da jemand drin?', 'Ich sehe im Versteck nach.'],
  hinterhalt: ['Her mit dem Beutel!', 'Überraschung!', 'Falscher Weg, Freund!'],
  flucht: ['Das ist es nicht wert!', 'Ich bin weg!', 'Lauft!'],
  fuehrerlos: ['Der Hauptmann ist gefallen!', 'Er hat den Hauptmann erwischt! Zurück!'],
  revier: ['Lass ihn laufen. Zurück auf den Posten.', 'Weiter gehe ich nicht. Wer bewacht sonst das Tor?'],
  schickt: ['Du da, sieh nach!', 'Was war das? Geh nachsehen!'],
  nichts: ['Nichts. Muss der Wind gewesen sein.', 'Hier ist niemand.', 'Zurück auf den Posten.'],
}
// Türen, Gitter und Geheimgänge, die offen stehen bleiben. Hebel und Winden zählen nicht.
const TUEREN = /^(zelle|platte|krypta|gitter|keller|luke|schreibtuer|schatz|turm|regal|gemaelde|koenigsbild|archiv|tor_)/
const STUMM = ['schemen', 'schatten']
const WURF = 14.5 // Tempo eines Steins in m/s
const KEGEL = 5
const FLECKEN = 140

function zeichenTextur(text, farbe) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')
  x.font = 'bold 54px Georgia, serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.lineWidth = 8
  x.strokeStyle = 'rgba(0,0,0,.75)'
  x.strokeText(text, 32, 34)
  x.fillStyle = farbe
  x.fillText(text, 32, 34)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/**
 * Schleichen: wie sichtbar und laut Lorian ist, Verstecke, Ablenkung mit Steinen und Pfiffen, Beobachten,
 * Leichen und alles, was Gegner als verdächtig bemerken. Ihr Verhalten dazu steht in gegner.js.
 */
export class Schleichen {
  weite = 27 // auf welche Entfernung ihn eine ahnungslose Wache sieht
  hell = 1
  mauer = false
  laut = 0 // letztes eigenes Geräusch in Metern, klingt ab
  stoerungen = []
  wurf = null // T ist gedrückt, die Flugbahn wird gezeigt
  steine = []
  stimmeBis = 0
  takt = 0

  constructor(spiel) {
    this.spiel = spiel
    const { szene } = spiel.welt
    this.bilder = { frage: zeichenTextur('?', '#ffd27a'), ruf: zeichenTextur('!', '#ff5a44'), marke: zeichenTextur('◆', '#dfe8ff'), schlaf: zeichenTextur('Z', '#a9c4ff') }
    this.kiesel = new THREE.IcosahedronGeometry(0.05)
    this.steinMat = new THREE.MeshStandardMaterial({ color: 0x8a8c90, roughness: 0.9 })
    this.bahn = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 5), new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0.75, depthWrite: false }), 26)
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.34, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide }))
    // Blutflecken mit ausgefranstem Rand
    const fleck = new THREE.CircleGeometry(1, 11).rotateX(-Math.PI / 2)
    const p = fleck.attributes.position
    for (let i = 1; i < p.count; i++) {
      const k = 0.62 + 0.38 * Math.abs(Math.sin((i % 11) * 2.7))
      p.setXYZ(i, p.getX(i) * k, 0, p.getZ(i) * k)
    }
    this.blut = new THREE.InstancedMesh(fleck, new THREE.MeshStandardMaterial({ color: 0x4a0906, roughness: 0.35, transparent: true, opacity: 0.86, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), FLECKEN)
    this.blut.count = 0
    this.blutNr = 0
    // Sichtkegel beobachteter Wachen
    this.kegel = Array.from({ length: KEGEL }, () => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 10, 4), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }))
      m.visible = false
      return m
    })
    for (const m of [this.bahn, this.ring, this.blut, ...this.kegel]) {
      m.frustumCulled = false
      m.renderOrder = 2
      szene.add(m)
    }
    this.bahn.visible = this.ring.visible = false
    this.heu = new Verstecke(spiel).liste
  }

  // ---------- Verstecke ----------
  /** Lorian kriecht ganz hinein. Wer dabei zusieht, weiß, wo er steckt. */
  hinein(v) {
    const { spieler: sp, gegner, ton } = this.spiel
    this.spiel.zaehle('verstecken')
    sp.vorher = sp.pos.clone()
    sp.versteck = v
    sp.pos.set(v.x, v.y, v.z)
    sp.v.set(0, 0, 0)
    Object.assign(sp, { zielen: 0, zug: 0, gezogen: 0, tempo: 0 })
    v.sperre.aus = true
    v.verraten = gegner.some((g) => g.lebt && g.zustand === 'kampf' && g.ungesehen < 0.7)
    ton.spiele('rascheln')
    if (v.verraten) this.spiel.nachricht('Sie haben gesehen, wo du dich versteckst')
  }

  heraus() {
    const { spieler: sp, ton, welt } = this.spiel
    const v = sp.versteck
    if (!v) return
    sp.versteck = null
    v.sperre.aus = false
    // Auf der Seite wieder heraus, auf der er hineingekrochen ist.
    const weg = sp.vorher.clone().sub(sp.pos).setY(0)
    if (weg.lengthSq() < 0.01) weg.set(Math.sin(this.spiel.gier), 0, Math.cos(this.spiel.gier))
    sp.pos.addScaledVector(weg.normalize(), 1.45)
    sp.pos.y = welt.hoehe(sp.pos.x, sp.pos.z, sp.pos.y)
    this.spiel.geduckt = true
    ton.spiele('rascheln')
  }

  /** Das nächste Versteck oder die nächste Leiter, solange Lorian verfolgt wird. Der Kompass zeigt dorthin. */
  fluchtweg() {
    const { spieler: sp, gegner, welt } = this.spiel
    if (sp.versteckt || !gegner.some((g) => g.lebt && (g.zustand === 'kampf' || g.zustand === 'suche') && g.pos.distanceTo(sp.pos) < 45)) return null
    let nah = 55
    let ziel = null
    const pruefe = (x, z, y, text) => {
      const d = Math.hypot(x - sp.pos.x, z - sp.pos.z)
      if (d > nah || (y !== undefined && Math.abs(y - sp.pos.y) > 4)) return
      if (gegner.some((g) => g.lebt && Math.hypot(g.pos.x - x, g.pos.z - z) < 5)) return
      nah = d
      ziel = { x, z, text }
    }
    for (const v of welt.verstecke) pruefe(v.x, v.z, v.y, 'Versteck')
    for (const l of welt.leitern ?? []) if (!l.zu) pruefe(l.unten.x, l.unten.z, l.y0, 'Leiter')
    return ziel
  }

  // ---------- Störungen ----------
  stoere(art, pos, mehr = {}) {
    if (art === 'blut' && this.stoerungen.some((s) => s.art === 'blut' && s.pos.distanceTo(pos) < 1.4)) return
    const { zeit, himmelslauf } = this.spiel
    let { dauer = Infinity } = STOERUNG[art]
    if (art === 'blut' && !himmelslauf.dach) dauer *= 1 - 0.65 * himmelslauf.wert.regen // Regen wäscht es fort
    this.stoerungen.push({ art, pos, bis: zeit + dauer, gesehen: new Set(), ...mehr })
  }

  /** Ein Punkt der Karte wurde benutzt: offene Truhen und Türen fallen auf. */
  geoeffnet(p) {
    if (p.truhe && !p.hochsitz) this.stoere('truhe', p.pos, { von: p })
    else if (p.schalter && (TUEREN.test(p.schalter) || p.personZ !== undefined)) this.stoere('tuer', p.pos, { von: p })
  }

  schliesse(p) {
    p.deckel.rotation.x = 0
    this.stoerungen = this.stoerungen.filter((s) => s.von !== p)
    this.spiel.ton.spiele('holz', 0.3)
  }

  flecke(pos, gross) {
    const { welt } = this.spiel
    if ((welt.wasserTiefe?.(pos.x, pos.z) ?? 0) > 0.05) return
    const [x, z] = [pos.x + (Math.random() - 0.5) * 0.3, pos.z + (Math.random() - 0.5) * 0.3]
    const y = welt.hoehe(x, z, pos.y)
    const h = (dx, dz) => welt.hoehe(x + dx, z + dz, pos.y)
    const n = V(h(-0.3, 0) - h(0.3, 0), 0.6, h(0, -0.3) - h(0, 0.3)).normalize()
    if (n.y < 0.6) n.set(0, 1, 0)
    const oben = V(0, 1, 0)
    const q = new THREE.Quaternion().setFromUnitVectors(oben, n).multiply(new THREE.Quaternion().setFromAxisAngle(oben, Math.random() * 6.3))
    this.blut.setMatrixAt(this.blutNr % FLECKEN, new THREE.Matrix4().compose(V(x, y + 0.025, z), q, V(gross, 1, gross * (0.7 + Math.random() * 0.4))))
    this.blut.instanceMatrix.needsUpdate = true
    this.blutNr++
    this.blut.count = Math.min(FLECKEN, this.blutNr)
    this.stoere('blut', V(x, y, z))
  }

  /** Was ein ahnungsloser Gegner auf seiner Streife entdeckt. */
  bemerke(g) {
    const { welt, zeit } = this.spiel
    if (zeit < (g.schautWieder ?? 0)) return
    g.schautWieder = zeit + 0.35 + Math.random() * 0.15
    let fund = null
    for (const s of this.stoerungen) {
      if (s.gesehen.has(g) || s.verborgen || (fund && STOERUNG[s.art].weit <= STOERUNG[fund.art].weit)) continue
      const d = Math.hypot(s.pos.x - g.pos.x, s.pos.z - g.pos.z)
      if (d > STOERUNG[s.art].weit * (g.wesen.sicht ?? 1) || Math.abs(s.pos.y - g.pos.y) > 3.5) continue
      if (d > STOERUNG[s.art].weit * lerp(0.7, 1, this.#licht(s.pos))) continue
      if (d > 1.5 && Math.abs(winkelDiff(blickZu(g.pos, s.pos), g.blick)) > 1.05) continue
      const ziel = s.pos.clone().setY(s.pos.y + (s.art === 'blut' ? 0.35 : 0.8))
      // Truhen und Türen stecken selbst in einem Hindernis: das letzte Stück zählt nicht.
      ziel.lerp(g.auge, Math.min(0.6, 0.9 / Math.max(d, 1)))
      if (d > 1.5 && !welt.kollision.frei(g.auge, ziel, welt.hoehe)) continue
      fund = s
    }
    if (!fund) return
    fund.gesehen.add(g)
    g.verdaechtige(fund.pos, fund.art, { stark: STOERUNG[fund.art].stark, zuFuss: true })
    if (fund.art !== 'leiche') return
    // Eine Leiche geht alle an.
    this.spiel.ton.spiele('alarm', Math.max(0.2, 1 - g.pos.distanceTo(this.spiel.spieler.pos) / 60))
    if (g.duldet) this.spiel.gesucht = Math.max(this.spiel.gesucht, 15)
    this.rufe(g, fund.pos, 24, fund)
  }

  /** Kameraden in Rufweite helfen bei der Suche. */
  rufe(g, ort, weite, fund) {
    for (const k of this.spiel.gegner) {
      if (k === g || !k.lebt || k.wartet || k.zustand === 'kampf' || k.pos.distanceTo(g.pos) > weite || Math.abs(k.pos.y - g.pos.y) > 6) continue
      fund?.gesehen.add(k)
      k.verdaechtige(ort, 'ruf', { stark: true, zuFuss: true })
    }
  }

  /** Nach einem Kampf kennt jeder das Blut und die Toten ringsum schon. */
  kennt(g) {
    for (const s of this.stoerungen) if (s.pos.distanceTo(g.pos) < 16) s.gesehen.add(g)
  }

  // ---------- Suche ----------
  /** Der nächste Schritt eines suchenden Gegners, wenn er sich an einer Stelle umgesehen hat. */
  weiter(g) {
    const { spieler: sp } = this.spiel
    if (g.prueft && sp.versteck === g.prueft && Math.hypot(sp.pos.x - g.pos.x, sp.pos.z - g.pos.z) < 3) {
      this.heraus()
      this.spiel.zeigeRuf('Im Versteck gefunden', true)
      return g.alarmiere()
    }
    g.prueft = null
    g.plan ??= g.fest || g.nurSchauen ? [] : this.#suchplan(g)
    const naechster = g.plan.shift()
    if (naechster) {
      g.geheZu(naechster.pos, 1.7)
      g.prueft = naechster.heu
      if (naechster.heu) this.sprich(g, 'heu')
      return
    }
    g.zustand = 'ruhig'
    g.entdeckt = 0
    g.wachsamBis = this.spiel.zeit + 50
    this.sprich(g, 'nichts')
  }

  /** Stellen rund um den Verdacht. Wer ernsthaft sucht, sieht auch in Verstecken nach, aber nicht in allen. */
  #suchplan(g) {
    const { welt } = this.spiel
    const ort = g.letzterOrt.clone()
    const plan = []
    const n = g.zustand === 'suche' ? (g.wesen.suche ?? 3) : 1
    if (n > 1) {
      const weit = (q) => Math.hypot(q.x - ort.x, q.z - ort.z)
      const nah = welt.verstecke.filter((q) => weit(q) < 13 && Math.abs((q.y ?? g.pos.y) - g.pos.y) < 3).sort((a, b) => weit(a) - weit(b))
      const wahl = nah[Math.random() < 0.7 ? 0 : 1]
      if (wahl && (wahl.verraten || Math.random() < 0.55 * this.spiel.bonus.tarnung ** 2)) plan.push({ pos: V(wahl.x, wahl.y ?? g.pos.y, wahl.z), heu: wahl.heu ? wahl : null })
    }
    for (let i = 0; i < 14 && plan.length < n; i++) {
      const [w, d] = [Math.random() * 6.3, 3 + Math.random() * 6]
      const [x, z] = [ort.x + Math.cos(w) * d, ort.z + Math.sin(w) * d]
      const pos = V(x, welt.hoehe(x, z, g.pos.y), z)
      if (Math.abs(pos.y - g.pos.y) < 2 && (welt.wasserTiefe?.(x, z) ?? 0) < 0.4 && welt.kollision.frei(g.auge, pos.clone().setY(pos.y + 0.9), welt.hoehe)) plan.push({ pos })
    }
    return plan
  }

  sprich(g, grund) {
    const { spiel } = this
    const d = g.pos.distanceTo(spiel.spieler.pos)
    if (STUMM.includes(g.art) || (spiel.zeit < this.stimmeBis - 1.6 && !this.plauderei) || d > 26) return
    const saetze = SAETZE[grund] ?? SAETZE.geraeusch
    this.sage(g, saetze[Math.floor(Math.random() * saetze.length)])
    this.plauderei = false
  }

  /** Ein bestimmter Satz, hörbar bis weit. Ein Ausruf darf ihn unterbrechen. */
  sage(g, satz, weit = 28, dauer = 3) {
    const { spiel } = this
    const d = g.pos.distanceTo(spiel.spieler.pos)
    if (d > weit) return
    this.stimme = `${g.werte.name ?? 'Wache'}|${satz}`
    this.stimmeBis = spiel.zeit + dauer
    this.plauderei = true
    spiel.ton.spiele('stimme', Math.max(0.1, 1 - d / weit))
  }

  // ---------- Ablenken ----------
  pfeife() {
    const { spiel } = this
    if (spiel.zeit < (this.naechsterPfiff ?? 0) || spiel.spieler.klettert) return
    this.naechsterPfiff = spiel.zeit + 1.6
    spiel.ton.spiele('pfiff')
    this.laut = 16
    spiel.laerm(spiel.spieler.pos, 15 * spiel.bonus.ablenken, false, false, 'pfiff')
  }

  #abwurf() {
    const { spieler: sp } = this.spiel
    const dir = this.spiel.zielRichtung()
    const vor = dir.clone().setY(0).normalize()
    const pos = sp.pos.clone().add(V(0, sp.versteck ? 1.7 : lerp(1.6, 1.15, sp.ducken), 0)).addScaledVector(vor, sp.versteck ? 1.2 : 0.4)
    dir.y += 0.22
    return { pos, v: dir.normalize().multiplyScalar(WURF) }
  }

  /** Ein Schritt im Flug. Gibt true zurück, wenn der Stein aufschlägt. */
  #flug(s, dt) {
    const { welt } = this.spiel
    const vorher = s.pos.clone()
    s.v.y -= 9.8 * dt
    s.pos.addScaledVector(s.v, dt)
    if (welt.hoehe(s.pos.x, s.pos.z, vorher.y) <= s.pos.y && !welt.kollision.trifft(s.pos.x, s.pos.y, s.pos.z)) return false
    s.pos.copy(vorher)
    return true
  }

  #zeigeBahn(an) {
    this.bahn.visible = this.ring.visible = an
    if (!an) return
    const s = this.#abwurf()
    const m = new THREE.Matrix4()
    let n = 0
    for (let i = 0; i < 130; i++) {
      if (this.#flug(s, 0.02)) break
      if (i % 5 === 4 && n < 26) this.bahn.setMatrixAt(n++, m.makeTranslation(s.pos.x, s.pos.y, s.pos.z))
    }
    this.bahn.count = n
    this.bahn.instanceMatrix.needsUpdate = true
    this.ring.position.copy(s.pos).setY(s.pos.y + 0.06)
  }

  wirf() {
    const { spiel } = this
    const { spieler: sp } = spiel
    if (spiel.zeit < (this.naechsterWurf ?? 0) || sp.klettert || !sp.lebt) return
    this.naechsterWurf = spiel.zeit + 0.7 / spiel.bonus.ablenken
    const s = { ...this.#abwurf(), bild: new THREE.Mesh(this.kiesel, this.steinMat), alter: 0 }
    spiel.welt.szene.add(s.bild)
    this.steine.push(s)
    if (sp.schlag < 0 && !sp.versteck) Object.assign(sp, { schlag: 0.3, schlagart: 3, traf: true, wirft: true })
    spiel.ton.spiele('hieb', 0.3)
  }

  #steineFliegen(dt) {
    const { spiel } = this
    for (const s of [...this.steine]) {
      s.alter += dt
      if (s.liegt) {
        if (s.alter < 25) continue
        s.bild.removeFromParent()
        this.steine.splice(this.steine.indexOf(s), 1)
        continue
      }
      let auf = s.alter > 6
      for (let i = 0; i < 3 && !auf; i++) {
        auf = this.#flug(s, dt / 3)
        const krug = spiel.zerbrechlich.bei(s.pos)
        if (krug?.art === 'krug') spiel.zerbrechlich.zerbrich(krug)
        const wer = spiel.gegner.find((g) => g.lebt && g.getroffen(s.pos))
        if (!wer) continue
        spiel.zaehle('stein')
        // Getroffen: er sieht dorthin, woher der Stein kam.
        wer.verdaechtige(spiel.spieler.pos, 'kiesel', { zuFuss: true })
        auf = true
      }
      s.bild.position.copy(s.pos)
      if (!auf) continue
      s.liegt = true
      s.bild.position.y = spiel.welt.hoehe(s.pos.x, s.pos.z, s.pos.y) + 0.03
      const nass = (spiel.welt.wasserTiefe?.(s.pos.x, s.pos.z) ?? 0) > 0.05
      spiel.ton.spiele(nass ? 'platsch' : 'kiesel', Math.max(0.15, 1 - s.pos.distanceTo(spiel.spieler.pos) / 45))
      spiel.laerm(s.pos, 14 * spiel.bonus.ablenken, false, false, 'kiesel')
    }
  }

  // ---------- Leichen ----------
  nimmAuf(l) {
    this.traegt = l
    if (!l.weggeschafft) this.spiel.zaehle('leichen')
    l.weggeschafft = true
    this.spiel.geduckt = true
    this.spiel.ton.spiele('rascheln', 0.6)
  }

  legeAb() {
    const l = this.traegt
    if (!l) return
    this.traegt = null
    const { verstecke } = this.spiel.welt
    const s = this.stoerungen.find((q) => q.von === l.wer)
    if (!s) return
    s.verborgen = verstecke.some((v) => Math.hypot(v.x - l.pos.x, v.z - l.pos.z) < v.r + (v.heu ? 1.6 : 0.3))
    s.gesehen.clear()
    this.spiel.nachricht(s.verborgen ? 'Hier findet ihn niemand' : 'Leiche abgelegt')
  }

  #schleife() {
    const { spieler: sp, welt, punkte } = this.spiel
    const { wer, pos } = this.traegt
    const weg = pos.clone().sub(sp.pos).setY(0)
    if (weg.length() > 1.75) {
      weg.setLength(1.75)
      pos.set(sp.pos.x + weg.x, sp.pos.y, sp.pos.z + weg.z)
      pos.y = welt.hoehe(pos.x, pos.z, sp.pos.y)
    }
    wer.blick += winkelDiff(blickZu(sp.pos, pos), wer.blick) * 0.2
    wer.modell.figur.position.copy(pos)
    wer.modell.figur.rotation.y = wer.blick - Math.PI / 2
    for (const p of punkte) if (p.bei === wer.id) p.pos.copy(pos)
  }

  // ---------- Beobachten ----------
  /** Wen Lorian geduckt oder über den Pfeil hinweg kurz ansieht, den behält er eine Minute im Auge, auch durch Wände. */
  #beobachte(dt) {
    const { spieler: sp, gegner, kamera, welt, zeit } = this.spiel
    const schaut = (sp.ducken > 0.5 && sp.tempo < 2.3) || sp.zielen > 0.6
    const dir = this.spiel.zielRichtung()
    for (const g of gegner) {
      if (!g.lebt || g.wartet) continue
      if (zeit > g.beobachtet) g.beobachtet = 0
      const zu = g.auge.sub(kamera.position)
      const d = zu.length()
      const trifft = schaut && d < 70 && zu.normalize().dot(dir) > Math.cos(1.3 / Math.max(d, 4) + 0.03) && welt.kollision.frei(kamera.position, g.auge, welt.hoehe)
      g.blickzeit = trifft ? (g.blickzeit ?? 0) + dt : 0
      if (g.blickzeit < 0.6) continue
      if (!g.beobachtet) {
        this.spiel.ton.spiele('nocke', 0.6)
        if (g.wesen.rat) {
          this.kennung = `${g.werte.name}|${g.wesen.rat}`
          this.kennungBis = zeit + 5.5
        }
      }
      g.beobachtet = zeit + 60
    }
  }

  #art(g) {
    const { spieler: sp, zeit } = this.spiel
    if (!g.lebt || g.wartet) return null
    if (g.zustand === 'kampf') return g.gegenueber === sp && zeit - (g.kampfSeit ?? -9) < 1.6 ? 'ruf' : g.beobachtet ? 'marke' : null
    if (g.zustand !== 'ruhig' || g.entdeckt > 0.15) return 'frage'
    if (g.schlaeft && (g.beobachtet || g.pos.distanceTo(sp.pos) < 16)) return 'schlaf'
    return g.beobachtet ? 'marke' : null
  }

  /** Zeichen über den Köpfen und die Sichtkegel. */
  #zeichen() {
    const { gegner, spieler: sp, welt } = this.spiel
    const kegel = []
    for (const g of gegner) {
      const art = this.#art(g)
      const d = g.pos.distanceTo(sp.pos)
      if (!art || d > 70) {
        if (g.zeichen) g.zeichen.visible = false
        continue
      }
      if (!g.zeichen) {
        g.zeichen = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.bilder[art], transparent: true, depthWrite: false, sizeAttenuation: false, fog: false }))
        g.zeichen.renderOrder = 5
        welt.szene.add(g.zeichen)
      }
      const { material } = g.zeichen
      const liegt = art === 'schlaf'
      material.map = this.bilder[art]
      material.depthTest = !g.beobachtet
      material.opacity = art === 'frage' ? 0.35 + 0.65 * Math.max(g.entdeckt, g.zustand === 'ruhig' ? 0 : 0.6) : art === 'marke' ? 0.8 : liegt ? 0.55 + 0.35 * Math.sin(this.spiel.zeit * 1.7 + g.phase) : 1
      g.zeichen.visible = true
      g.zeichen.scale.setScalar(art === 'marke' ? 0.026 : liegt ? 0.03 : 0.048)
      g.zeichen.position.copy(g.pos).setY(g.pos.y + (liegt ? 1.15 + 0.12 * Math.sin(this.spiel.zeit * 1.7 + g.phase) : 2.25))
      if (g.beobachtet && g.zustand !== 'kampf' && !g.schlaeft && sp.ducken > 0.4 && d < 38) kegel.push([d, g])
    }
    if (this.takt++ % 2) return
    // So weit, wie die Wachen Lorian gerade sehen würden
    kegel.sort((a, b) => a[0] - b[0])
    this.kegel.forEach((m, i) => {
      const g = kegel[i]?.[1]
      m.visible = Boolean(g)
      if (!g) return
      const weit = clamp(g.sichtweite, 1.5, 18)
      const p = m.geometry.attributes.position
      for (let k = 0; k < p.count; k++) {
        const w = g.blick + ((k % 11) / 10 - 0.5) * 2 * (g.wesen.kegel ?? 1.05)
        const l = 0.4 + (Math.floor(k / 11) / 4) * weit
        const [x, z] = [g.pos.x - Math.sin(w) * l, g.pos.z - Math.cos(w) * l]
        p.setXYZ(k, x, welt.hoehe(x, z, g.pos.y + 0.3) + 0.22, z)
      }
      p.needsUpdate = true
      m.material.color.set(g.zustand === 'ruhig' ? 0xffd27a : 0xff6a44)
    })
  }

  // ---------- Sichtbarkeit ----------
  /** Wie hell es an einem Ort ist, 0 bis 1. Bei Tag im Freien überall 1. */
  #licht(pos) {
    const { himmelslauf: h, welt, wirkungen } = this.spiel
    const dach = (welt.decke?.(pos.x, pos.z, pos.y) ?? Infinity) < Infinity
    const dunkel = Math.max(h.nacht, h.innen, dach ? 0.55 : 0)
    if (dunkel < 0.05) return 1
    let feuer = 0
    for (const f of welt.feuer.quellen) {
      const d = Math.hypot(f.x - pos.x, f.z - pos.z)
      if (d < 9 && Math.abs((f.y ?? pos.y) - pos.y) < 6) feuer = Math.max(feuer, 1 - d / 9)
    }
    for (const f of wirkungen.feuer) feuer = Math.max(feuer, 1 - f.ort.distanceTo(pos) / 9)
    return clamp(1 - 0.85 * dunkel + 1.3 * feuer + h.blitz, 0, 1)
  }

  #sichtbarkeit(dt) {
    const { spieler: sp, welt } = this.spiel
    this.hell = damp(this.hell, this.#licht(sp.pos), 5, dt)
    const { x, y, z } = sp.pos
    const geduckt = sp.ducken > 0.5
    this.mauer = geduckt && !sp.versteck && [0, 1, 2, 3, 4, 5, 6, 7].some((i) => welt.kollision.trifft(x + Math.cos(i * 0.785) * 0.8, y + 0.6, z + Math.sin(i * 0.785) * 0.8, 0, 0.35))
    if (sp.versteck) this.weite = sp.versteck.verraten ? 9 : 0
    else if (sp.versteckt) this.weite = 3.2
    else {
      const regt = geduckt ? lerp(0.75, 1.05, Math.min(1, sp.tempo / 2)) : lerp(0.85, 1.2, Math.min(1, sp.tempo / 7))
      this.weite = (geduckt ? 15 : 27) * lerp(0.6, 1.1, this.hell) * regt * (this.mauer ? 0.85 : 1) * (this.traegt ? 1.15 : 1) * this.spiel.bonus.tarnung
    }
  }

  /** Für die Anzeige: "Sichtbarkeit in %|Lautstärke 0-4|Text", oder null, wenn gerade niemand in der Nähe ist. */
  get anzeige() {
    const { spieler: sp, gegner, geduckt } = this.spiel
    if (!sp.lebt || sp.klettert) return null
    if (!geduckt && !sp.versteck && !gegner.some((g) => g.lebt && !g.wartet && g.zustand !== 'kampf' && g.pos.distanceTo(sp.pos) < 32)) return null
    const h = this.spiel.himmelslauf
    const draussen = h.innen < 0.5
    const wetter = !draussen ? null : h.wert.dunst > 0.6 && h.wert.schnee < 0.3 ? 'Im Nebel verborgen' : h.wert.schnee > 0.5 ? 'Im Schneetreiben' : h.wert.regen > 0.5 ? 'Im Regen kaum zu sehen' : null
    const text = sp.versteck ? `Verborgen ${sp.versteck.name}` : sp.versteckt ? 'Verborgen im Gebüsch' : this.mauer ? 'Hinter Deckung' : this.hell < 0.4 ? 'Im Schatten' : wetter ?? (sp.ducken > 0.5 ? 'Geduckt' : 'Gut sichtbar')
    // So weit sehen die Wachen wirklich: Licht, Gebiet und Wetter.
    const weite = this.weite * (this.spiel.kap.KAPITEL.sicht ?? 1) * (draussen ? h.sicht : 1)
    return `${Math.round(Math.min(1, weite / 30) * 20) * 5}|${Math.min(4, Math.ceil(this.laut / 4))}|${text}`
  }

  update(dt) {
    const { spiel } = this
    const { spieler: sp, zeit } = spiel
    this.laut = Math.max(0, this.laut - dt * 16)
    this.#sichtbarkeit(dt)
    if (this.stoerungen.some((s) => s.bis < zeit)) this.stoerungen = this.stoerungen.filter((s) => s.bis >= zeit)
    if (this.traegt) {
      if (spiel.rechtsGedrueckt || sp.schlag >= 0 || sp.ausweichen > 0 || !sp.amBoden || sp.klettert || !sp.lebt) this.legeAb()
      else this.#schleife()
    }
    // Wer schwer verletzt ist, zieht eine Blutspur hinter sich her.
    if (sp.lebt && !sp.versteck && zeit < (this.blutetBis ?? 0) && !(this.letzterTropfen?.distanceTo(sp.pos) < 1.7)) {
      this.letzterTropfen = sp.pos.clone()
      this.flecke(sp.pos, 0.09 + Math.random() * 0.07)
    }
    this.#zeigeBahn(Boolean(this.wurf) && !sp.klettert && sp.lebt)
    this.#steineFliegen(dt)
    this.#beobachte(dt)
    this.#zeichen()
  }
}
