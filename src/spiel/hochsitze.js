import * as THREE from 'three'
import { V, glied, mesh, verschmelze } from '../three/figuren/mensch.js'

const HOCH = 5.2
const HALB = 1.35
const AUSLEGER = 2.3 // wie weit der Balken vor die Mitte ragt

/**
 * Verlassene Jägersitze ohne Leiter. Ein Seilpfeil in den Strohballen am Balken spannt ein Kletterseil.
 * [x, z, Richtung des Balkens, Inhalt der Kiste]
 */
export const HOCHSITZE = {
  1: [[47, 86, -2.2, { ausruestung: 'streitaxt', schwerpfeile: 5, brandpfeile: 3, sternpfeile: 1 }], [59, -82, 1.2, { giftpfeile: 4, durchpfeile: 4, pfeile: 10 }]],
  2: [[-46, 44, -0.9, { ausruestung: 'kurzschwert', seilpfeile: 2, giftpfeile: 4, sternpfeile: 1 }], [23, -55, 0.4, { durchpfeile: 5, brandpfeile: 4, muenzen: 15 }]],
  3: [[-46, 38, -0.7, { sternpfeile: 2, schwerpfeile: 5, muenzen: 20 }], [-61, -40, 1.6, { durchpfeile: 5, giftpfeile: 4, muenzen: 20 }]],
  4: [[6, 111, -0.6, { durchpfeile: 6, seilpfeile: 2, sternpfeile: 1 }]],
  5: [[50, 101, -1.8, { brandpfeile: 6, giftpfeile: 4, muenzen: 25 }], [26, -40, -0.6, { sternpfeile: 2, schwerpfeile: 6, muenzen: 25 }]],
  9: [[43, 118, 0.6, { sternpfeile: 2, durchpfeile: 6, seilpfeile: 2 }], [94, 70, -0.5, { sternpfeile: 2, brandpfeile: 6, muenzen: 40 }]],
}

/** Ergänzt ein Kapitel um die Kisten oben auf den Hochsitzen. */
export const mitHochsitzen = (kap) => ({
  ...kap,
  PUNKTE: [
    ...kap.PUNKTE,
    ...(HOCHSITZE[kap.KAPITEL.nummer] ?? []).map(([x, z, blick, gibt], i) => ({
      id: `hochsitz${i}`, hochsitz: true, x: x + Math.sin(blick) * -0.75, z: z + Math.cos(blick) * -0.75, y: 60, truhe: true, blick, radius: 1.8, aktion: 'Jägerkiste öffnen', gibt,
    })),
  ],
})

export class Hochsitze {
  constructor(spiel) {
    this.spiel = spiel
    const { welt, kap } = spiel
    const daten = HOCHSITZE[kap.KAPITEL.nummer] ?? []
    if (!daten.length) {
      this.liste = []
      return
    }
    const boden = welt.hoehe
    const M = {
      balken: new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.9 }),
      brett: new THREE.MeshStandardMaterial({ color: 0x6b5136, roughness: 0.95 }),
      stroh: new THREE.MeshStandardMaterial({ color: 0xc0a25a, roughness: 1 }),
      rot: new THREE.MeshStandardMaterial({ color: 0xa8362a, roughness: 0.9 }),
    }
    this.seil = new THREE.MeshStandardMaterial({ color: 0xb59a63, roughness: 1 })
    welt.leitern ??= []
    this.liste = daten.map(([x, z, blick], nr) => {
      const y = boden(x, z)
      const [sin, cos] = [Math.sin(blick), Math.cos(blick)]
      const g = new THREE.Group()
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        glied(g, M.balken, V(sx * (HALB + 0.25), -0.8, sz * (HALB + 0.25)), V(sx * HALB * 0.9, HOCH + 2.1, sz * HALB * 0.9), 0.1, 0.075, false, 8)
        const [px, pz] = [x + sx * (HALB + 0.15) * cos + sz * (HALB + 0.15) * sin, z - sx * (HALB + 0.15) * sin + sz * (HALB + 0.15) * cos]
        welt.kollision.kreis(px, pz, 0.16, y - 1, y + HOCH + 1.9)
      }
      for (const s of [-1, 1]) {
        glied(g, M.balken, V(s * 1.5, 0.9, -1.5), V(s * 1.3, HOCH - 0.3, 1.3), 0.05, 0.05, false, 6)
        glied(g, M.balken, V(-1.5, 0.9, s * 1.5), V(1.3, HOCH - 0.3, s * 1.3), 0.05, 0.05, false, 6)
      }
      for (let i = 0; i < 9; i++) {
        const b = mesh(g, new THREE.BoxGeometry(0.29, 0.07, 2 * HALB + 0.1), M.brett)
        b.position.set((i - 4) * 0.3, HOCH - 0.035, (i % 3) * 0.03)
      }
      // Geländer auf drei Seiten, vorn bleibt der Einstieg offen
      for (const h of [0.45, 0.95]) {
        glied(g, M.balken, V(-HALB, HOCH + h, -HALB), V(HALB, HOCH + h, -HALB), 0.04, 0.04, false, 6)
        for (const s of [-1, 1]) glied(g, M.balken, V(s * HALB, HOCH + h, -HALB), V(s * HALB, HOCH + h, HALB), 0.04, 0.04, false, 6)
      }
      // Schräges Dach aus Brettern
      for (let i = 0; i < 7; i++) {
        const b = mesh(g, new THREE.BoxGeometry(3.3, 0.05, 0.5), M.brett)
        b.position.set((i % 2) * 0.08, HOCH + 2.02 + i * 0.09, -1.45 + i * 0.47)
        b.rotation.x = -0.19
      }
      // Balken mit Strohballen: hier greift der Haken
      glied(g, M.balken, V(0, HOCH + 1.75, -1.3), V(0, HOCH + 2.25, AUSLEGER + 0.2), 0.085, 0.07, false, 8)
      for (const s of [-1, 1]) glied(g, M.balken, V(s * 1.2, HOCH + 1.85, HALB * 0.9), V(0, HOCH + 2.05, HALB), 0.05, 0.05, false, 6)
      mesh(g, new THREE.CylinderGeometry(0.3, 0.3, 0.42, 16).rotateX(Math.PI / 2), M.stroh).position.set(0, HOCH + 2.2, AUSLEGER)
      for (const r of [0.12, 0.27]) mesh(g, new THREE.TorusGeometry(r, 0.02, 6, 20), M.rot).position.set(0, HOCH + 2.2, AUSLEGER + 0.22)
      verschmelze(g)
      g.position.set(x, y, z)
      g.rotation.y = blick
      welt.szene.add(g)
      const nach = (l) => ({ x: x + sin * l, z: z + cos * l })
      const anker = nach(AUSLEGER)
      return {
        id: `seil${nr}`, x, z, y, oben: y + HOCH, sin, cos,
        anker: new THREE.Vector3(anker.x, y + HOCH + 2.2, anker.z), unten: nach(AUSLEGER - 0.15), hinauf: nach(0.55), gespannt: false,
      }
    })
    // Die Plattformen gelten nur für den, der schon oben steht.
    welt.hoehe = (x, z, y) => {
      if (y !== undefined) for (const h of this.liste) {
        if (y < h.oben - 0.5) continue
        const [dx, dz] = [x - h.x, z - h.z]
        if (Math.abs(dx * h.cos - dz * h.sin) <= HALB && Math.abs(dx * h.sin + dz * h.cos) <= HALB) return h.oben
      }
      return boden(x, z, y)
    }
    for (const h of this.liste) if (spiel.stand.erledigt.has(h.id)) this.#spanne(h)
  }

  /** Hat ein Seilpfeil einen Balken erwischt? Dann hängt jetzt ein Seil daran. */
  trifft(p) {
    const h = this.liste.find((q) => !q.gespannt && q.anker.distanceTo(p) < 0.62)
    if (!h) return false
    this.spiel.stand.erledigt.add(h.id)
    this.#spanne(h)
    this.spiel.ton.spiele('holz')
    this.spiel.nachricht('Das Seil hält. Du kannst hinaufklettern')
    this.spiel.erfahre(15)
    this.spiel.zaehle('seil')
    return true
  }

  #spanne(h) {
    h.gespannt = true
    const { welt } = this.spiel
    const g = new THREE.Group()
    const lang = h.anker.y - h.y
    const kurve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.02, -lang * 0.4, 0.01), V(-0.02, -lang * 0.8, 0), V(0.05, -lang + 0.02, 0.05), V(0.35, -lang + 0.03, 0.2)])
    mesh(g, new THREE.TubeGeometry(kurve, 24, 0.017, 6), this.seil)
    for (let i = 1; i < 11; i++) mesh(g, new THREE.SphereGeometry(0.034, 8, 6), this.seil).position.copy(kurve.getPoint(i / 13))
    mesh(g, new THREE.TorusGeometry(0.1, 0.02, 6, 14), this.seil)
    verschmelze(g)
    g.position.copy(h.anker)
    welt.szene.add(g)
    welt.leitern.push({ unten: h.unten, oben: h.hinauf, y0: h.y, y1: h.oben, hinauf: 'Am Seil hinaufklettern', hinab: 'Am Seil hinunterklettern' })
  }

  /** Der Hochsitz ohne Seil, unter dem Lorian gerade steht. */
  bei(pos) {
    return this.liste.find((h) => !h.gespannt && Math.abs(pos.y - h.y) < 2 && Math.hypot(pos.x - h.x, pos.z - h.z) < 3.4)
  }
}
