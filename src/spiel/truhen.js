import * as THREE from 'three'
import { scheinTextur } from '../three/helfer.js'

/** Nebenaufgaben, deren Truhen versteckt sind. Einzelne Truhen tragen im Kapitel `versteckt: true`. */
export const VERSTECKT = new Set(['truhen', 'verstecke', 'schaetze', 'dachtruhen', 'legenden', 'ausruestung'])
const FUNKEN = 9
const SICHTWEITE = 70
const vor = new THREE.Vector3()

const mat = (color, roughness, metalness, mehr) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...mehr })

/** Baut alle Truhen eines Kapitels: gewöhnliche aus Holz, versteckte aus Gold, das bis zum Öffnen leuchtet. */
export class Truhen {
  constructor(szene) {
    this.szene = szene
    this.zeit = 0
    this.goldene = []
    this.holz = { korpus: mat(0x5a4028, 0.85, 0), band: mat(0x50545a, 0.5, 0.8) }
    // Leer: mattes Altgold ohne eigenes Licht
    this.leer = { korpus: mat(0x8a6a2c, 0.6, 0.35), band: mat(0x4a3514, 0.6, 0.5) }
    this.voll = {
      korpus: mat(0xd8942a, 0.4, 0.35, { emissive: 0xff9a10 }),
      band: mat(0xf6d680, 0.35, 0.3, { emissive: 0xffd060 }),
    }
    this.schein = scheinTextur()
  }

  /** Baut die Truhe zu Punkt p und hängt ihren Deckel als p.deckel an. */
  stelle(p, offen) {
    const gold = p.versteckt ?? VERSTECKT.has(p.aufgabe)
    const g = new THREE.Group()
    const teil = (art, b, h, t, y, ziel = g, z = 0, x = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), this.holz[art])
      m.position.set(x, y, z)
      m.castShadow = m.receiveShadow = true
      m.userData.art = art
      ziel.add(m)
    }
    teil('korpus', 0.9, 0.42, 0.55, 0.21)
    p.deckel = new THREE.Group()
    p.deckel.position.set(0, 0.42, -0.275)
    teil('korpus', 0.92, 0.16, 0.57, 0.08, p.deckel, 0.285)
    for (const x of [-0.3, 0.3]) teil('band', 0.06, 0.18, 0.6, 0.08, p.deckel, 0.285, x)
    teil('band', 0.1, 0.14, 0.02, 0.36, g, 0.285)
    g.add(p.deckel)
    g.position.copy(p.pos)
    g.rotation.y = p.blick
    this.szene.add(g)
    if (gold) this.#vergolde(p, g)
    if (offen) this.oeffne(p)
  }

  oeffne(p) {
    p.deckel.rotation.x = -1.6
    const t = this.goldene.find((t) => t.p === p)
    if (!t) return
    this.#faerbe(t.g, this.leer)
    t.licht.removeFromParent()
    this.goldene.splice(this.goldene.indexOf(t), 1)
  }

  #faerbe(g, stoffe) {
    g.traverse((m) => {
      if (m.userData.art) m.material = stoffe[m.userData.art]
    })
  }

  #vergolde(p, g) {
    // Beschläge zusätzlich vorn herunter, damit die Truhe auch im Umriss anders ist
    for (const x of [-0.3, 0.3]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.02), this.voll.band)
      m.position.set(x, 0.21, 0.28)
      m.userData.art = 'band'
      g.add(m)
    }
    this.#faerbe(g, this.voll)
    const licht = new THREE.Group()
    const stoff = { map: this.schein, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }
    const hof = new THREE.Sprite(new THREE.SpriteMaterial({ ...stoff, color: 0xffa828 }))
    hof.position.y = 0.62
    hof.scale.set(2.5, 1.7, 1)
    const orte = new Float32Array(FUNKEN * 3)
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(orte, 3))
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 1.5)
    const funken = new THREE.Points(geo, new THREE.PointsMaterial({ ...stoff, color: 0xffd870, size: 0.09 }))
    licht.add(hof, funken)
    g.add(licht)
    this.goldene.push({ p, g, licht, hof, funken, versatz: this.goldene.length * 1.7 })
  }

  bild(dt, kamera) {
    this.zeit += dt
    const puls = 0.5 + 0.5 * Math.sin(this.zeit * 2.2)
    this.voll.korpus.emissiveIntensity = 0.24 + puls * 0.16
    this.voll.band.emissiveIntensity = 0.4 + puls * 0.25
    for (const t of this.goldene) {
      const weit = kamera.position.distanceTo(t.g.position)
      t.licht.visible = weit < SICHTWEITE
      if (!t.licht.visible) continue
      const nah = Math.min(1, (SICHTWEITE - weit) / 25)
      // Der Schein schwebt zwischen Kamera und Truhe, sonst schneidet er schräg durch das Holz
      t.g.worldToLocal(vor.copy(kamera.position)).setY(0).setLength(0.6)
      t.hof.position.set(vor.x, 0.62, vor.z)
      t.hof.material.opacity = (0.5 + puls * 0.18) * nah
      t.funken.material.opacity = nah
      const ort = t.funken.geometry.attributes.position
      for (let i = 0; i < FUNKEN; i++) {
        const f = (this.zeit * 0.28 + i / FUNKEN + t.versatz) % 1
        const w = i * 2.4 + t.versatz + f * 1.5
        ort.setXYZ(i, Math.cos(w) * 0.55, 0.15 + f * 1.25, Math.sin(w) * 0.4)
      }
      ort.needsUpdate = true
    }
  }
}
