import * as THREE from 'three'
import { Burgbauten } from './burgbauten.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const O = Math.PI / 2

/** Bauten des Nebelmoors: Bohlenwege, Pfahlhäuser, Gräber, Gruft, Runensteine und der versunkene Tempel. */
export class Moorbauten extends Burgbauten {
  constructor(kollision, boden) {
    super(kollision, boden)
    const { M } = this
    const abgeleitet = (von, color) => Object.assign(von.clone(), { color: new THREE.Color(color) })
    M.morsch = abgeleitet(M.bretter, 0x4d4538)
    M.moosstein = abgeleitet(M.quader, 0x6d7462)
    M.grab = abgeleitet(M.quader, 0x8a8c84)
    M.reet = abgeleitet(M.stroh, 0x3e413b)
  }

  /** Bohlenweg entlang einer Linie in Weltkoordinaten, auf Stelzen über dem Wasser, begehbar. */
  bohlenweg(punkte, breite = 1.8, y = 0.34) {
    const { M, r, boden } = this
    for (let i = 1; i < punkte.length; i++) {
      const [a, b] = [punkte[i - 1], punkte[i]]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      const d = Math.atan2(b[0] - a[0], b[1] - a[1])
      const [qx, qz] = [Math.cos(d), -Math.sin(d)]
      let nass = false
      for (let f = 0; f < l; f += 0.42) {
        const [x, z] = [a[0] + ((b[0] - a[0]) * f) / l, a[1] + ((b[1] - a[1]) * f) / l]
        const boden0 = boden.gelaende(x, z)
        if (boden0 > y - 0.12) continue
        nass = true
        if (r() < 0.06) continue // fehlende Bohle
        this.add(M.morsch, new THREE.BoxGeometry(breite * (0.9 + r() * 0.2), 0.07, 0.36), x + (r() - 0.5) * 0.1, y - 0.035, z, d + (r() - 0.5) * 0.08)
        if (Math.round(f / 0.42) % 5 === 0) {
          for (const s of [-1, 1]) {
            const [px, pz] = [x + qx * s * (breite / 2 - 0.05), z + qz * s * (breite / 2 - 0.05)]
            this.add(M.balken, new THREE.CylinderGeometry(0.07, 0.08, y - boden0 + 0.6, 6), px, (y + boden0) / 2 - 0.25, pz)
          }
        }
      }
      if (!nass) continue
      const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      boden.flaechen.push({ x: mx, z: mz, cos: Math.cos(d + O), sin: Math.sin(d + O), hx: l / 2 + 0.3, hz: breite / 2, weite: l / 2 + breite, y: () => y })
    }
  }

  /** Pfahlhaus mit Veranda und Rampe, Tür bei +z. verfall: 0 heil bis 1 eingestürzt. */
  pfahlhaus({ b = 5, t = 4.4, h = 2.4, stelze = 0.55, verfall = 0.2, licht = false } = {}) {
    const { M, r } = this
    const s = stelze
    const veranda = 1.5
    const vorn = t / 2 + veranda
    // Pfähle und Boden
    for (const x of [-b / 2, 0, b / 2]) for (const z of [-t / 2, 0, t / 2, vorn]) this.stab(M.balken, V(x, -0.6, z), V(x + (r() - 0.5) * 0.1, s, z), 0.16)
    this.quader(M.morsch, b + 0.3, 0.16, t + veranda + 0.2, 0, s - 0.16, veranda / 2, 1.5)
    this.flaeche(b + 0.3, t + veranda + 0.2, s)
    this.teil(0, veranda / 2, 0, () => this.sperre(0, 0, b + 0.3, t + veranda + 0.2, s - 0.05))
    // Rampe vor der Veranda
    const rampe = Math.max(1.6, s * 2.9)
    this.teil(0, vorn + rampe / 2, 0, () => {
      this.add(M.morsch, new THREE.BoxGeometry(1.6, 0.1, rampe + 0.1).rotateX(Math.atan2(s, rampe)), 0, s / 2 - 0.04, 0)
      this.flaeche(1.6, rampe, (lx, lz) => s * (0.5 - lz / rampe))
    })
    // Wände aus Brettern, Tür in der Mitte vorn
    const wand = (x, z, wb, wt, oben = h) => {
      this.quader(M.morsch, wb, oben, wt, x, s, z, 1.5)
      this.sperre(x, z, wb, wt, s + oben, s - 0.3)
    }
    const d = 0.12
    const fehlt = verfall > 0.5
    wand(-b / 2 + d / 2, 0, d, t)
    if (!fehlt) wand(b / 2 - d / 2, 0, d, t)
    else wand(b / 2 - d / 2, -t / 4, d, t / 2, h * 0.5)
    wand(0, -t / 2 + d / 2, b, d)
    for (const q of [-1, 1]) wand(q * (b / 4 + 0.35), t / 2 - d / 2, b / 2 - 0.7, d)
    this.quader(M.morsch, 1.4, h - 2, d, 0, s + 2, t / 2 - d / 2)
    for (const x of [-b / 2, b / 2]) for (const z of [-t / 2, t / 2]) this.stab(M.balken, V(x, s, z), V(x, s + h, z), 0.14)
    // Fensterläden, Geländer
    this.add(M.dunkel, new THREE.PlaneGeometry(0.7, 0.6), -b / 2 - 0.01, s + 1.5, -0.6, -O)
    for (const x of [-b / 2 - 0.1, b / 2 + 0.1]) this.stab(M.balken, V(x, s + 0.95, t / 2), V(x, s + 0.95, vorn), 0.07)
    // Reetdach, verfallen
    const form = this.dach(b + 0.2, t + 0.2, s + h, 2.3, verfall * 0.7, M.reet, 0.7)
    for (const q of [-1, 1]) {
      if (fehlt && q > 0) continue
      this.add(M.morsch, new THREE.ShapeGeometry(form), (q * (b + 0.2)) / 2, s + h, 0, O)
    }
    // Innen: Bett, Tisch, Kram
    this.quader(M.balken, 1.9, 0.45, 0.9, -b / 2 + 1.1, s, -t / 2 + 0.6)
    this.quader(M.plane, 1.7, 0.1, 0.8, -b / 2 + 1.1, s + 0.45, -t / 2 + 0.6)
    this.sperre(-b / 2 + 1.1, -t / 2 + 0.6, 1.9, 0.9, s + 0.6, s - 0.2)
    this.quader(M.balken, 1.2, 0.08, 0.7, b / 2 - 1, s + 0.75, -t / 2 + 0.8)
    for (const q of [-1, 1]) this.quader(M.balken, 0.08, 0.75, 0.6, b / 2 - 1 + q * 0.5, s, -t / 2 + 0.8)
    this.sperre(b / 2 - 1, -t / 2 + 0.8, 1.2, 0.7, s + 0.85, s - 0.2)
    // Herdfeuer, dessen Schein durch die Tür fällt
    if (licht) {
      this.quader(M.stein, 0.9, 0.3, 0.7, 0, s, -t / 2 + 0.55)
      this.brand(0, s + 0.32, -t / 2 + 0.55, 0.18, 0.45, { rauch: false, licht: 7, lz: 1.2 })
    }
    if (verfall > 0.3) for (let i = 0; i < 6; i++) this.add(M.reet, new THREE.BoxGeometry(0.8 + r(), 0.05, 0.4), (r() - 0.5) * b, s + 0.05, (r() - 0.5) * t, r() * 3)
    this.raeume.push({ ...this.ort, hx: b / 2, hz: t / 2, hoch: this.ort.y + s + h })
  }

  /** Grab mit Grabstein und Einfassung, Kopf bei -z. */
  grab(art = 0) {
    const { M, r } = this
    const n = (r() - 0.5) * 0.25
    if (art === 0) {
      this.add(M.grab, new THREE.BoxGeometry(0.75, 1.1, 0.18).rotateZ(n).rotateX(n * 0.5), 0, 0.45, -1)
      this.add(M.grab, new THREE.CylinderGeometry(0.375, 0.375, 0.18, 10, 1, false, 0, Math.PI).rotateX(O).rotateZ(O + n), 0, 1, -1)
    } else {
      this.stab(M.morsch, V(0, -0.2, -1), V(n, 1.4, -1), 0.1)
      this.stab(M.morsch, V(-0.4, 1, -1), V(0.4, 1, -1), 0.08)
    }
    this.quader(M.moosstein, 0.9, 0.18, 2, 0, -0.05, 0, 1.5)
    this.sperre(0, -1, 0.8, 0.3, 1.2)
  }

  /** Eisenzaun um einen Kreis, offen bei offen(w). */
  eisenzaun(radius, offen) {
    const { M } = this
    const n = Math.round((2 * Math.PI * radius) / 0.22)
    for (let i = 0; i < n; i++) {
      const w = (i / n) * Math.PI * 2
      if (offen(Math.atan2(Math.sin(w), Math.cos(w)))) continue
      const [x, z] = [Math.sin(w) * radius, Math.cos(w) * radius]
      const [wx, wz] = this.welt(x, z)
      const y = this.hoehe(wx, wz) - this.ort.y
      if (i % 4 === 0) this.stab(M.eisen, V(x, y - 0.3, z), V(x, y + 1.6, z), 0.035)
      this.add(M.eisen, new THREE.ConeGeometry(0.035, 0.14, 4), x, y + 1.66, z)
      if (i % 2 === 0) this.kollision.kreis(wx, wz, 0.14, this.ort.y + y - 1, this.ort.y + y + 1.6)
      const w2 = ((i + 1) / n) * Math.PI * 2
      if (offen(Math.atan2(Math.sin(w2), Math.cos(w2)))) continue
      for (const q of [0.2, 1.3]) this.stab(M.eisen, V(x, y + q, z), V(Math.sin(w2) * radius, y + q, Math.cos(w2) * radius), 0.03)
    }
  }

  /** Steinerne Gruft mit Spitzdach und offener Tür bei +z. */
  gruft() {
    const { M } = this
    this.halle({ b: 5, t: 6, h: 3.2, first: 0.1, dach: false, oeffnungen: [{ seite: 's', mitte: 0, breite: 1.6, hoehe: 2.3 }] })
    this.add(M.moosstein, new THREE.ConeGeometry(4.2, 2.2, 4, 1).rotateY(Math.PI / 4).scale(0.85, 1, 1), 0, 4.3, 0)
    this.quader(M.grab, 2, 0.8, 1, 0, 0, -1.8)
    this.quader(M.grab, 2.2, 0.15, 1.2, 0, 0.8, -1.8)
    this.sperre(0, -1.8, 2.2, 1.2, 1)
    this.teil(0, 2.2, 0, () => this.statue(0.32, 0.4))
  }

  /** Runenstein, Zeichen nach +z. Gibt das Material des Zeichens zurück, das beim Wecken leuchtet. */
  runenstein(zeichen) {
    const { M } = this
    const geo = new THREE.CylinderGeometry(0.55, 0.85, 3.2, 6, 3).scale(1, 1, 0.55)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + Math.sin(p.getY(i) * 2.3 + i) * 0.06))
    this.add(M.moosstein, geo.toNonIndexed(), 0, 1.4, 0)
    const glanz = new THREE.MeshBasicMaterial({ color: 0x22302e })
    const z = 0.45
    const teil = (g, x, y) => this.add(glanz, g, x, y, z)
    if (zeichen === 'mond') {
      teil(new THREE.TorusGeometry(0.34, 0.05, 6, 20, Math.PI * 1.3).rotateZ(0.9), 0, 1.9)
    } else if (zeichen === 'schlange') {
      for (let i = 0; i < 9; i++) teil(new THREE.BoxGeometry(0.1, 0.1, 0.05).rotateZ(Math.cos(i * 0.9) * 0.8), Math.sin(i * 0.9) * 0.22, 1.45 + i * 0.1)
      teil(new THREE.BoxGeometry(0.18, 0.14, 0.05), Math.sin(8.1) * 0.22 + 0.06, 2.42)
    } else {
      teil(new THREE.BoxGeometry(0.62, 0.09, 0.05), 0, 1.65)
      for (const x of [-0.27, 0, 0.27]) teil(new THREE.ConeGeometry(0.08, x ? 0.36 : 0.48, 4), x, x ? 1.85 : 1.93)
    }
    this.sperre(0, 0, 1.6, 1, 3)
    return glanz
  }

  /** Versunkener Tempel: Sockel, Säulen, Heiligtum mit Tür bei +z. Gibt die Türplatte zurück. */
  tempel() {
    const { M, r } = this
    const [b, t, h] = [9, 11, 5.2]
    this.quader(M.moosstein, 21, 0.9, 21, 0, -0.6, 0, 3)
    this.quader(M.moosstein, 16, 0.3, 16, 0, 0.3, 0, 3)
    this.flaeche(21, 21, 0.3)
    this.flaeche(16, 16, 0.6)
    this.auf(this.ort.x, this.ort.z, this.ort.y + 0.6, this.ort.drehung, () => {
      this.halle({ b, t, h, first: 0.1, dach: false, oeffnungen: [{ seite: 's', mitte: 0, breite: 2.2, hoehe: 3.1 }] })
      this.add(M.moosstein, new THREE.ConeGeometry(8.2, 4.4, 4, 1).rotateY(Math.PI / 4).scale(0.8, 1, 1), 0, h + 2.1, 0)
      // Altar, Kerze, verwitterte Götterbilder
      this.quader(M.grab, 2.4, 1, 1.2, 0, 0, -3.4 - 1.2)
      this.sperre(0, -4.6, 2.4, 1.2, 1.1)
      this.add(M.stroh, new THREE.CylinderGeometry(0.04, 0.05, 0.22, 8), 0.7, 1.11, -4.4)
      this.brand(0.7, 1.22, -4.4, 0.03, 0.12, { rauch: false, licht: 10 })
      for (const x of [-3.2, 3.2]) this.teil(x, -4.6, 0, () => this.statue(0.45, 0.3))
      for (const [x, z] of [[-3.6, 2.5], [3.6, 2.5]]) {
        this.add(M.eisen, new THREE.CylinderGeometry(0.4, 0.2, 0.35, 10, 1, true), x, 1.1, z)
        this.quader(M.grab, 0.4, 0.95, 0.4, x, 0, z)
        this.brand(x, 1.2, z, 0.3, 0.8, { rauch: true, licht: 12 })
        this.sperre(x, z, 0.6, 0.6, 1.3)
      }
    })
    // Säulen rundherum, manche gebrochen
    for (let i = 0; i < 12; i++) {
      const w = (i / 12) * Math.PI * 2 + 0.26
      const [x, z] = [Math.sin(w) * 9.2, Math.cos(w) * 9.2]
      if (Math.abs(x) < 2 && z > 0) continue
      const hh = i % 3 === 1 ? 1.2 + r() * 1.5 : 5.5
      this.add(M.moosstein, new THREE.CylinderGeometry(0.42, 0.5, hh, 8), x, 0.6 + hh / 2, z)
      this.sperreRund(x, z, 0.5, hh + 0.6)
      if (hh < 3) this.add(M.moosstein, new THREE.CylinderGeometry(0.42, 0.42, 2.2, 8).rotateZ(O).rotateY(r() * 3), x + 1.4, 0.9, z + 0.8)
    }
    const platte = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.1, 0.4), M.grab)
    const [px, pz] = this.welt(0, t / 2 - 0.35)
    platte.position.set(px, this.ort.y + 0.6 + 1.55, pz)
    platte.rotation.y = this.ort.drehung
    platte.castShadow = platte.receiveShadow = true
    const sperre = this.kollision.kasten(px, pz, 2.3, 0.7, this.ort.drehung, this.ort.y, this.ort.y + 4)
    return { platte, sperre }
  }
}
