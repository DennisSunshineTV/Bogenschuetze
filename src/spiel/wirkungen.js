import * as THREE from 'three'
import { flamme } from '../three/figuren/waffen.js'

/** Was ein besonderer Pfeil nach dem Treffer anrichtet. je: Schaden in der Sekunde. */
export const NACHWIRKUNG = {
  brand: { dauer: 4.5, je: 9 },
  gift: { dauer: 11, je: 5.5 },
}
const FESSEL = 6 // Sekunden
const SPRENGWEITE = 4.5

/**
 * Brand, Gift und Fesseln an Gegnern und Tieren, dazu Feuer am Boden und zerspringende Spezialpfeile.
 * wirkt liegt am Getroffenen: { brand: { bis, je, bild }, gift, fessel }.
 */
export class Wirkungen {
  feuer = []
  blitze = []

  constructor(spiel) {
    this.spiel = spiel
    this.szene = spiel.welt.szene
  }

  #bild(wer, art) {
    if (art === 'fessel') {
      const g = new THREE.Group()
      const mat = new THREE.MeshStandardMaterial({ color: 0xb59a63, roughness: 1 })
      for (let i = 0; i < 5; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3 - Math.abs(i - 2) * 0.015, 0.016, 6, 20).rotateX(Math.PI / 2).rotateZ((i % 2 ? 1 : -1) * 0.12), mat)
        ring.position.y = 0.85 + i * 0.1
        g.add(ring)
      }
      this.szene.add(g)
      return g
    }
    const g = new THREE.Group()
    const n = art === 'brand' ? 4 : 2
    for (let i = 0; i < n; i++) {
      const f = flamme(art === 'brand' ? 0.75 : 0.9, art === 'brand' ? 0xff7a28 : 0x3f8a2a)
      f.userData = { x: Math.cos(i * 2.4) * 0.16, z: Math.sin(i * 2.4) * 0.16, y: 0.6 + (i / n) * 0.9, phase: i * 1.7 }
      g.add(f)
    }
    g.userData.hoch = (wer.werte.hoch ?? 1.8) / 1.8
    this.szene.add(g)
    return g
  }

  /** Setzt eine Wirkung oder verlängert sie. */
  gib(wer, art, kraft = 1) {
    if (!wer.lebt) return
    const { spiel } = this
    wer.wirkt ??= {}
    if (art === 'fessel') {
      if (wer.werte.boss || wer.werte.schaden === undefined || wer.modell.mensch === undefined) return spiel.nachricht('Das Seil hält hier nicht')
      if (!wer.wirkt.fessel) spiel.nachricht('Gefesselt: jetzt lautlos ausschalten (E)')
    }
    const { dauer, je } = NACHWIRKUNG[art] ?? { dauer: FESSEL, je: 0 }
    const alt = wer.wirkt[art]
    wer.wirkt[art] = { bis: spiel.zeit + dauer * (wer.werte.boss ? 0.6 : 1), je: je * kraft, bild: alt?.bild ?? this.#bild(wer, art) }
    if (art === 'brand') spiel.ton.spiele('brennt', Math.max(0.15, 1 - wer.pos.distanceTo(spiel.spieler.pos) / 50))
  }

  /** Feuer am Boden oder an einer Wand: wer hineinläuft, brennt. */
  entzuende(ort) {
    const boden = this.spiel.welt.wasserTiefe?.(ort.x, ort.z) ?? 0
    if (boden > 0.1 && ort.y < this.spiel.welt.hoehe(ort.x, ort.z, ort.y) + boden + 0.2) return // erlischt im Wasser
    const bild = new THREE.Group()
    for (let i = 0; i < 5; i++) {
      const f = flamme(0.7, i % 2 ? 0xff7a28 : 0xffa03a)
      f.userData = { x: Math.cos(i * 2.4) * 0.12 * i, z: Math.sin(i * 2.4) * 0.12 * i, y: 0.25, phase: i * 1.3 }
      bild.add(f)
    }
    bild.position.copy(ort)
    this.szene.add(bild)
    const nass = this.spiel.himmelslauf.wert.regen * (1 - this.spiel.himmelslauf.innen)
    this.feuer.push({ ort: ort.clone(), bis: this.spiel.zeit + 7 * (1 - 0.6 * nass), bild })
    this.spiel.schleichen.stoere('feuer', ort.clone())
    if (this.feuer.length > 6) this.feuer[0].bis = 0
    this.spiel.ton.spiele('brennt', Math.max(0.15, 1 - ort.distanceTo(this.spiel.spieler.pos) / 50))
  }

  /** Ein Spezialpfeil zerspringt und trifft alles im Umkreis. */
  zerspringe(ort, schaden) {
    const { spiel } = this
    const bild = new THREE.Group()
    for (let i = 0; i < 9; i++) {
      const f = flamme(1, i % 3 ? 0x6f8dff : 0xe6ecff)
      f.userData.weg = i ? new THREE.Vector3(Math.cos(i * 0.8), 0.3 + (i % 3) * 0.35, Math.sin(i * 0.8)) : new THREE.Vector3()
      bild.add(f)
    }
    bild.position.copy(ort)
    this.szene.add(bild)
    this.blitze.push({ bild, alter: 0, dauer: 0.7, weite: SPRENGWEITE * 0.75, gross: 1.4, kern: 7 })
    spiel.ton.spiele('knall', Math.max(0.2, 1 - ort.distanceTo(spiel.spieler.pos) / 70))
    spiel.laerm(ort, 26)
    for (const g of [...spiel.gegner, ...spiel.tiere]) {
      if (!g.lebt || g.werte.zahm) continue
      const mitte = g.pos.clone().setY(g.pos.y + 1)
      const d = mitte.distanceTo(ort)
      if (d > SPRENGWEITE || !this.#offen(ort, mitte)) continue
      g.leide(schaden * (1 - 0.6 * (d / SPRENGWEITE)), { flaeche: true })
    }
    for (const q of [...spiel.zerbrechlich.liste]) if (q.heil && q.pos.distanceTo(ort) < SPRENGWEITE - 0.8) spiel.zerbrechlich.zerbrich(q)
    const selbst = spiel.spieler.pos.clone().setY(spiel.spieler.pos.y + 1).distanceTo(ort)
    if (selbst < 3) spiel.verletze(30 * (1 - selbst / 3.6), ort)
  }

  /** Stahl auf Stahl. */
  funken(ort, farbe = 0xffe2b0) {
    const bild = new THREE.Group()
    for (let i = 0; i < 8; i++) {
      const f = flamme(0.1, i % 2 ? 0xffa040 : farbe)
      f.userData.weg = i ? new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.25, Math.random() - 0.5).normalize() : new THREE.Vector3()
      bild.add(f)
    }
    bild.position.copy(ort)
    this.szene.add(bild)
    this.blitze.push({ bild, alter: 0, dauer: 0.26, weite: 0.55, gross: 0.09, kern: 0.55 })
  }

  #offen(ort, ziel) {
    // Der Aufschlagpunkt steckt in der Wand: ein Stück zum Ziel hin beginnen.
    const von = ort.clone().addScaledVector(ziel.clone().sub(ort).normalize(), 0.7)
    return this.spiel.welt.kollision.frei(von, ziel, this.spiel.welt.hoehe)
  }

  #flackere(bild) {
    const t = this.spiel.zeit
    for (const f of bild.children) {
      const { x, y, z, phase } = f.userData
      const k = (t * 1.1 + phase) % 1
      f.position.set(x + Math.sin(t * 5 + phase) * 0.05, y + k * 0.45, z)
      f.material.opacity = Math.sin(Math.PI * k) * 0.95
    }
  }

  #weg(bild) {
    bild.removeFromParent()
    bild.traverse((o) => {
      o.material?.dispose()
      if (o.isMesh) o.geometry.dispose()
    })
  }

  update(dt) {
    const { spiel } = this
    const { zeit } = spiel
    for (const g of [...spiel.gegner, ...spiel.tiere]) {
      if (!g.wirkt) continue
      for (const [art, w] of Object.entries(g.wirkt)) {
        if (!g.lebt || zeit > w.bis) {
          this.#weg(w.bild)
          delete g.wirkt[art]
          continue
        }
        w.bild.position.copy(g.pos)
        if (art === 'fessel') continue
        w.bild.scale.y = w.bild.userData.hoch
        this.#flackere(w.bild)
        w.rest = (w.rest ?? 0) + dt
        // Im Halbsekundentakt, damit die Treffer zählbar bleiben.
        if (w.rest > 0.5) {
          w.rest -= 0.5
          g.leide(w.je * 0.5, { dauernd: true })
        }
      }
    }
    for (const f of [...this.feuer]) {
      if (zeit > f.bis) {
        this.#weg(f.bild)
        this.feuer.splice(this.feuer.indexOf(f), 1)
        continue
      }
      this.#flackere(f.bild)
      for (const g of [...spiel.gegner, ...spiel.tiere]) {
        if (g.lebt && !g.werte.zahm && !g.wirkt?.brand && Math.hypot(g.pos.x - f.ort.x, g.pos.z - f.ort.z) < 1.1 && Math.abs(g.pos.y - f.ort.y) < 1.6) this.gib(g, 'brand')
      }
    }
    for (const b of [...this.blitze]) {
      b.alter += dt
      const a = b.alter / b.dauer
      for (const f of b.bild.children) {
        f.position.copy(f.userData.weg).multiplyScalar(b.weite * Math.sqrt(a))
        f.scale.setScalar(f.userData.weg.lengthSq() ? b.gross * (1 - a) + 0.02 : b.kern * (1 - a) + 0.02)
        f.material.opacity = 1 - a
      }
      if (a < 1) continue
      this.#weg(b.bild)
      this.blitze.splice(this.blitze.indexOf(b), 1)
    }
  }
}
