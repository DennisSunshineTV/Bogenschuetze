import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const OBEN = V(0, 1, 0)
export const ARM = [0.29, 0.28]
export const BEIN = [0.46, 0.43]

export function mesh(ziel, geo, mat) {
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = true
  m.receiveShadow = true
  ziel.add(m)
  return m
}

export function glied(ziel, mat, a, b, r1, r2 = r1, offen = false, seiten = 16) {
  const m = mesh(ziel, new THREE.CylinderGeometry(r2, r1, a.distanceTo(b), seiten, 1, offen), mat)
  m.position.lerpVectors(a, b, 0.5)
  m.quaternion.setFromUnitVectors(OBEN, b.clone().sub(a).normalize())
  return m
}

export function kugel(ziel, mat, p, r, sx = 1, sy = 1, sz = 1) {
  const m = mesh(ziel, new THREE.SphereGeometry(r, 18, 14), mat)
  m.position.copy(p)
  m.scale.set(sx, sy, sz)
  return m
}

/** Fasst alle Meshes einer Gruppe je Material zusammen. */
export function verschmelze(gruppe) {
  gruppe.updateWorldMatrix(true, true)
  const zurueck = gruppe.matrixWorld.clone().invert()
  const teile = new Map()
  gruppe.traverse((o) => {
    if (!o.isMesh) return
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    geo.applyMatrix4(zurueck.clone().multiply(o.matrixWorld))
    if (!teile.has(o.material)) teile.set(o.material, [])
    teile.get(o.material).push(geo)
    o.geometry.dispose()
  })
  gruppe.clear()
  for (const [mat, geos] of teile) mesh(gruppe, mergeGeometries(geos), mat)
}

/** Zwei-Knochen-IK: liefert Gelenk und erreichbares Ende. */
function gelenk(a, ziel, [l1, l2], beuge) {
  const achse = ziel.clone().sub(a)
  const d = THREE.MathUtils.clamp(achse.length(), 0.05, l1 + l2 - 0.002)
  achse.normalize()
  const quer = beuge.clone().addScaledVector(achse, -beuge.dot(achse)).normalize()
  const d1 = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  return {
    mitte: a.clone().addScaledVector(achse, d1).addScaledVector(quer, Math.sqrt(Math.max(0, l1 * l1 - d1 * d1))),
    ende: a.clone().addScaledVector(achse, d),
  }
}

/**
 * Bewegliches Grundgerüst aller Menschen. Blickt entlang -x, links ist +z.
 * Kleidung hängt an den Gruppen; Arme und Beine zeigen lokal entlang +y.
 */
export class Mensch {
  constructor() {
    this.figur = new THREE.Group()
    this.koerper = new THREE.Group() // kippt beim Umfallen
    this.figur.add(this.koerper)
    const g = () => {
      const x = new THREE.Group()
      this.koerper.add(x)
      return x
    }
    this.becken = g()
    this.rumpf = g()
    this.kopf = g()
    this.arme = [0, 1].map(() => ({ ober: g(), unter: g() }))
    this.beine = [0, 1].map(() => ({ ober: g(), unter: g(), fuss: g() }))
    this.haende = [V(), V()]
    this.knie = [V(), V()]
    this.schultern = [V(), V()]
  }

  verschmelzen() {
    const teile = [this.becken, this.rumpf, this.kopf]
    for (const a of this.arme) teile.push(a.ober, a.unter)
    for (const b of this.beine) teile.push(b.ober, b.unter, b.fuss)
    teile.forEach(verschmelze)
  }

  setzePose(p) {
    this.pose = p
    this.becken.position.copy(p.huefte)
    this.becken.rotation.y = p.wendung * 0.4
    this.rumpf.position.copy(p.huefte)
    this.rumpf.rotation.set(0, p.wendung, p.neigung, 'ZYX')
    this.rumpf.updateMatrix()
    this.kopf.position.set(0, 0.775, 0).applyMatrix4(this.rumpf.matrix)
    this.kopf.position.x -= 0.02
    this.kopf.rotation.set(0, p.kopfDrehung ?? 0, p.kopfNeigung ?? 0, 'YXZ')

    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1
      const schulter = this.schultern[i].set(0, 0.53, s * 0.205).applyMatrix4(this.rumpf.matrix)
      const arm = gelenk(schulter, p.haende[i], ARM, p.ellbogen[i])
      this.#richte(this.arme[i].ober, schulter, arm.mitte)
      this.#richte(this.arme[i].unter, arm.mitte, arm.ende)
      this.haende[i].copy(arm.ende)

      const huefte = V(p.huefte.x, p.huefte.y - 0.02, p.huefte.z + s * 0.095)
      const bein = gelenk(huefte, p.fuesse[i], BEIN, p.knie?.[i] ?? V(-1, 0, s * 0.25))
      this.#richte(this.beine[i].ober, huefte, bein.mitte)
      this.#richte(this.beine[i].unter, bein.mitte, bein.ende)
      this.knie[i].copy(bein.mitte)
      this.beine[i].fuss.position.copy(bein.ende)
      this.beine[i].fuss.rotation.set(0, p.fussDrehung?.[i] ?? s * 0.12, p.fussNeigung?.[i] ?? 0, 'YXZ')
    }
  }

  #richte(gruppe, a, b) {
    gruppe.position.copy(a)
    gruppe.quaternion.setFromUnitVectors(OBEN, b.clone().sub(a).normalize())
  }
}
