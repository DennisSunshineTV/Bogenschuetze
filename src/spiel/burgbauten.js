import * as THREE from 'three'
import { steinTextur } from '../three/helfer.js'
import { Dorfbauten } from './dorfbauten.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const O = Math.PI / 2

/** Bauten der Festung Eisenklamm und des Gebirges: dunkler Stein, Schiefer, Eisen. */
export class Burgbauten extends Dorfbauten {
  constructor(kollision, boden) {
    super(kollision, boden)
    const { M } = this
    const mat = (color, tex, rauh = 0.92) => new THREE.MeshStandardMaterial({ color, map: tex, bumpMap: tex, bumpScale: 3, roughness: rauh, side: THREE.DoubleSide })
    M.stein.color.set(0x7a7a7c)
    M.burg = mat(0x77787b, steinTextur(11, 6, 3, 4))
    M.quader = mat(0x8d8b86, steinTextur(12, 3, 2, 4))
    M.platten = mat(0x6a6966, steinTextur(13, 5, 5, 6))
    M.schiefer.color.set(0x3c434b)
    M.statue = new THREE.MeshStandardMaterial({ color: 0x8c8a84, roughness: 0.85, flatShading: true })
    M.holz = mat(0x4a3a2c, steinTextur(9, 12, 1, 3))
    M.licht = new THREE.MeshBasicMaterial({ color: 0xffa24a })
    M.licht.userData.nachtglanz = true // leuchtet nachts kräftig (himmelslauf.js)
  }

  /** Wie an(), aber auf fester Höhe statt auf dem Gelände. */
  auf(x, z, y, drehung, fn) {
    const [ort, basis] = [this.ort, this.basis]
    this.ort = { x, y, z, drehung, cos: Math.cos(drehung), sin: Math.sin(drehung) }
    this.basis = new THREE.Matrix4().makeRotationY(drehung).setPosition(x, y, z)
    fn(this)
    ;[this.ort, this.basis] = [ort, basis]
  }

  /** Baut fn an einer Stelle innerhalb des aktuellen Orts: lokal x, z, zusätzlich gedreht. */
  teil(x, z, drehung, fn) {
    const [ort, basis] = [this.ort, this.basis]
    const [wx, wz] = this.welt(x, z)
    const d = ort.drehung + drehung
    this.ort = { x: wx, y: ort.y, z: wz, drehung: d, cos: Math.cos(d), sin: Math.sin(d) }
    this.basis = new THREE.Matrix4().makeRotationY(d).setPosition(wx, ort.y, wz)
    fn(this)
    ;[this.ort, this.basis] = [ort, basis]
  }

  /** Zinnen auf einer Mauerkrone von a nach b (lokal), auf Höhe y. */
  zinnen(a, b, y, dicke = 0.5) {
    const l = a.distanceTo(b)
    const n = Math.max(1, Math.floor(l / 1.6))
    const d = Math.atan2(b.x - a.x, b.z - a.z) + O
    for (let i = 0; i < n; i++) {
      const p = a.clone().lerp(b, (i + 0.5) / n)
      this.add(this.M.burg, new THREE.BoxGeometry(0.9, 1.1, dicke), p.x, y + 0.55, p.z, d)
    }
  }

  /** Gerades Mauerstück in lokalen Koordinaten mit Zinnen. unten: Fundament unter dem Boden. */
  mauerStueck(x1, z1, x2, z2, { h = 9, dicke = 2.4, unten = 12, zinnen = true, sperren = true } = {}) {
    const l = Math.hypot(x2 - x1, z2 - z1)
    const d = Math.atan2(x2 - x1, z2 - z1) + O
    const geo = new THREE.BoxGeometry(l, h + unten, dicke)
    const uv = geo.attributes.uv
    const masse = [[dicke, h + unten], [dicke, h + unten], [l, dicke], [l, dicke], [l, h + unten], [l, h + unten]]
    for (let i = 0; i < uv.count; i++) {
      const [u, v] = masse[Math.floor(i / 4)]
      uv.setXY(i, (uv.getX(i) * u) / 4, (uv.getY(i) * v) / 4)
    }
    const [mx, mz] = [(x1 + x2) / 2, (z1 + z2) / 2]
    this.add(this.M.burg, geo, mx, (h - unten) / 2, mz, d)
    if (zinnen) {
      const q = V(-(z2 - z1) / l, 0, (x2 - x1) / l).multiplyScalar(dicke / 2 - 0.25)
      for (const s of [-1, 1]) this.zinnen(V(x1, 0, z1).addScaledVector(q, s), V(x2, 0, z2).addScaledVector(q, s), h)
    }
    if (sperren) {
      const [wx, wz] = this.welt(mx, mz)
      this.kollision.kasten(wx, wz, l, dicke, this.ort.drehung + d, this.ort.y - 1, this.ort.y + h)
    }
  }

  /** Ringmauer als Rechteck in Weltkoordinaten auf fester Höhe. luecken: [{ seite, von, bis, nurOben }] */
  ringmauer(x0, x1, z0, z1, y, { h = 9, luecken = [] } = {}) {
    const seiten = { s: [[x0, z1], [x1, z1]], n: [[x0, z0], [x1, z0]], w: [[x0, z0], [x0, z1]], o: [[x1, z0], [x1, z1]] }
    this.auf(0, 0, y, 0, () => {
      for (const [name, [[ax, az], [bx, bz]]] of Object.entries(seiten)) {
        const quer = az === bz
        const [a, b] = quer ? [ax, bx] : [az, bz]
        const teile = luecken.filter((l) => l.seite === name).sort((p, q) => p.von - q.von)
        let von = a
        const stueck = (s, e, opt) => {
          if (e - s < 0.3) return
          if (quer) this.mauerStueck(s, az, e, az, { h, ...opt })
          else this.mauerStueck(ax, s, ax, e, { h, ...opt })
        }
        for (const l of teile) {
          stueck(von, l.von)
          if (l.nurOben) stueck(l.von, l.bis, { unten: 0.3 })
          von = l.bis
        }
        stueck(von, b)
      }
    })
  }

  /** Torhaus mit zwei Türmen und Durchfahrt entlang z, Außenseite bei +z. */
  torhaus() {
    const { M } = this
    const [b, t, h] = [5, 8, 15]
    for (const s of [-1, 1]) {
      const x = s * (3 + b / 2)
      this.quader(M.burg, b, h + 18, t, x, -18, 0, 4)
      this.zinnen(V(x - b / 2 + 0.25, 0, t / 2 - 0.25), V(x + b / 2 - 0.25, 0, t / 2 - 0.25), h)
      this.zinnen(V(x - b / 2 + 0.25, 0, -t / 2 + 0.25), V(x + b / 2 - 0.25, 0, -t / 2 + 0.25), h)
      this.zinnen(V(x + s * (b / 2 - 0.25), 0, -t / 2), V(x + s * (b / 2 - 0.25), 0, t / 2), h)
      this.add(M.schiefer, new THREE.ConeGeometry(b * 0.62, 7, 4, 1, true).rotateY(Math.PI / 4), x, h + 4.6, 0)
      this.add(M.eisen, new THREE.ConeGeometry(0.08, 1.6, 6), x, h + 8.8, 0)
      this.sperre(x, 0, b, t, h)
      // Schießscharten mit Licht dahinter
      for (const y of [5, 9.5]) this.add(y > 6 ? M.licht : M.dunkel, new THREE.PlaneGeometry(0.28, 1.3), x, y, t / 2 + 0.02)
      this.brand(x - s * (b / 2 + 0.05) + s * 0.1, 3.2, t / 2 + 0.35, 0.16, 0.8, { rauch: false, licht: 18 })
      this.quader(M.eisen, 0.12, 0.6, 0.12, x - s * (b / 2 - 0.4), 2.6, t / 2 + 0.3)
    }
    // Torbogen über der Durchfahrt
    this.quader(M.burg, 6.2, h - 6.4, t, 0, 6.4, 0, 4)
    const bogen = new THREE.Shape()
    bogen.moveTo(-3, 0)
    bogen.lineTo(-3, 5)
    bogen.quadraticCurveTo(-3, 6.6, 0, 7.2)
    bogen.quadraticCurveTo(3, 6.6, 3, 5)
    bogen.lineTo(3, 0)
    for (const z of [t / 2 + 0.05, -t / 2 - 0.05]) {
      const rahmen = new THREE.Shape()
      rahmen.moveTo(-3.6, 0)
      rahmen.lineTo(3.6, 0)
      rahmen.lineTo(3.6, 7.8)
      rahmen.lineTo(-3.6, 7.8)
      rahmen.holes.push(bogen)
      this.add(M.quader, new THREE.ExtrudeGeometry(rahmen, { depth: 0.4, bevelEnabled: false }).translate(0, 0, -0.2), 0, 0, z)
    }
    this.zinnen(V(-3, 0, t / 2 - 0.25), V(3, 0, t / 2 - 0.25), h)
    // Hochgezogenes Fallgitter
    for (let i = 0; i <= 8; i++) this.stab(M.eisen, V(-2.8 + i * 0.7, 5.2, t / 2 - 1.2), V(-2.8 + i * 0.7, 6.3, t / 2 - 1.2), 0.08)
    // Durchfahrt begehbar, auch über der Felskante
    this.flaeche(6, t + 1, 0)
    this.quader(M.platten, 6, 0.3, t + 1, 0, -0.28, 0, 2)
    this.raeume.push({ ...this.ort, hx: 3, hz: t / 2, hoch: this.ort.y + 5.2 })
  }

  /** Ritterstatue auf einem Sockel, Blick nach +z. */
  statue(s = 1, sockel = 1.6) {
    const { M } = this
    this.quader(M.quader, 2.4 * s, sockel, 2.4 * s, 0, -0.4, 0, 2)
    this.quader(M.quader, 2.8 * s, 0.3, 2.8 * s, 0, sockel - 0.4, 0, 2)
    const y = sockel - 0.1
    const teil = (geo, x, yy, z, rx = 0) => this.add(M.statue, geo.rotateX(rx).scale(s, s, s), x * s, y + yy * s, z * s)
    teil(new THREE.CylinderGeometry(0.75, 1.05, 2.4, 9), 0, 1.2, 0)
    teil(new THREE.CylinderGeometry(0.85, 0.72, 1.6, 9), 0, 3.2, 0)
    teil(new THREE.SphereGeometry(0.62, 10, 6), 0, 4, 0)
    for (const q of [-1, 1]) teil(new THREE.SphereGeometry(0.4, 8, 6), q * 0.85, 3.85, 0)
    teil(new THREE.CylinderGeometry(0.36, 0.4, 0.75, 9), 0, 4.55, 0)
    teil(new THREE.ConeGeometry(0.38, 0.4, 9), 0, 5.1, 0)
    for (const q of [-1, 1]) teil(new THREE.CylinderGeometry(0.17, 0.2, 1.4, 6), q * 0.55, 3.1, 0.55, 0.9)
    // Schwert senkrecht vor dem Körper, Hände auf dem Knauf
    teil(new THREE.BoxGeometry(0.22, 3.2, 0.08), 0, 1.55, 1.05)
    teil(new THREE.BoxGeometry(1.1, 0.16, 0.16), 0, 3.2, 1.05)
    teil(new THREE.SphereGeometry(0.2, 8, 6), 0, 3.55, 1.05)
    // Umhang
    teil(new THREE.CylinderGeometry(0.9, 1.3, 3.4, 10, 1, true, Math.PI * 0.6, Math.PI * 0.8), 0, 2.2, -0.05)
    this.sperre(0, 0, 2.4 * s, 2.4 * s, sockel + 2)
  }

  /** Feuerschale auf einem Steinpfeiler. */
  feuerschale(hoch = 1.2, licht = 14) {
    const { M } = this
    this.quader(M.quader, 0.55, hoch, 0.55, 0, -0.3, 0, 1.5)
    this.add(M.eisen, new THREE.CylinderGeometry(0.55, 0.28, 0.42, 12, 1, true), 0, hoch + 0.05, 0)
    this.add(M.kohle, new THREE.CylinderGeometry(0.5, 0.5, 0.06, 12), 0, hoch + 0.15, 0)
    this.brand(0, hoch + 0.18, 0, 0.42, 1.25, { rauch: true, licht })
    this.sperre(0, 0, 0.8, 0.8, hoch + 0.3)
  }

  /** Steinhalle mit Schieferdach und Decke. oeffnungen: [{ seite: s|n|w|o, mitte, breite, hoehe }] */
  halle({ b, t, h, first = 3.2, oeffnungen = [], dach = true }) {
    const { M } = this
    const d = 0.7
    const seiten = { s: [0, t / 2 - d / 2, b, true], n: [0, -t / 2 + d / 2, b, true], w: [-b / 2 + d / 2, 0, t - 2 * d, false], o: [b / 2 - d / 2, 0, t - 2 * d, false] }
    for (const [name, [cx, cz, laenge, quer]] of Object.entries(seiten)) {
      const stueck = (a, e, unten, oben) => {
        if (e - a < 0.05) return
        const m = (a + e) / 2
        const [x, z] = quer ? [m, cz] : [cx, m]
        const [sb, st] = quer ? [e - a, d] : [d, e - a]
        this.quader(M.burg, sb, oben - unten, st, x, unten, z, 3)
        if (unten < 1) this.sperre(x, z, sb, st, oben)
      }
      let von = -laenge / 2
      for (const o of oeffnungen.filter((o) => o.seite === name).sort((p, q) => p.mitte - q.mitte)) {
        stueck(von, o.mitte - o.breite / 2, -0.6, h)
        stueck(o.mitte - o.breite / 2, o.mitte + o.breite / 2, o.hoehe, h)
        von = o.mitte + o.breite / 2
        // Türrahmen aus hellerem Quader
        for (const q of [-1, 1]) {
          const r = o.mitte + q * (o.breite / 2 + 0.15)
          const [x, z] = quer ? [r, cz + Math.sign(cz || 1) * 0.05] : [cx + Math.sign(cx || 1) * 0.05, r]
          this.quader(M.quader, quer ? 0.3 : d + 0.12, o.hoehe + 0.3, quer ? d + 0.12 : 0.3, x, 0, z, 2)
        }
      }
      stueck(von, laenge / 2, -0.6, h)
    }
    // Strebepfeiler an den Ecken
    for (const x of [-1, 1]) for (const z of [-1, 1]) this.quader(M.quader, 0.9, h + 0.6, 0.9, (x * b) / 2, -0.6, (z * t) / 2, 2)
    this.quader(M.platten, b - 0.2, 0.1, t - 0.2, 0, -0.07, 0, 2)
    this.quader(M.kohle, b - 0.4, 0.05, t - 0.4, 0, h - 0.02, 0)
    if (dach) {
      const form = this.dach(b, t, h, first, 0, M.schiefer, 0.4)
      for (const s of [-1, 1]) {
        const geo = new THREE.ShapeGeometry(form)
        const uv = geo.attributes.uv
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4)
        this.add(M.burg, geo, (s * b) / 2, h, 0, O)
      }
    }
    this.raeume.push({ ...this.ort, hx: b / 2, hz: t / 2, hoch: this.ort.y + h })
  }

  /** Wandfackel innen, lokal an der Wand bei x, z, nach innen um drehung. */
  wandfackel(x, y, z, licht = 12) {
    const { M } = this
    this.add(M.eisen, new THREE.CylinderGeometry(0.09, 0.05, 0.4, 8), x, y, z)
    this.brand(x, y + 0.2, z, 0.12, 0.55, { rauch: false, licht })
  }

  /** Stockbett aus Holz, Kopf bei -x. */
  pritsche() {
    const { M } = this
    for (const y of [0.35, 1.45]) {
      this.quader(M.holz, 2, 0.12, 0.9, 0, y, 0, 1.5)
      this.quader(M.tuch, 1.85, 0.12, 0.8, 0, y + 0.12, 0)
      this.quader(M.plane, 0.35, 0.1, 0.6, -0.75, y + 0.24, 0)
    }
    for (const x of [-1, 1]) for (const z of [-1, 1]) this.quader(M.balken, 0.08, 2.1, 0.08, x * 0.95, 0, z * 0.42)
    this.sperre(0, 0, 2, 0.9, 2)
  }

  /** Rüstungsständer mit Helm und Brustpanzer. */
  ruestung() {
    const { M } = this
    this.quader(M.balken, 0.5, 0.08, 0.5, 0, 0, 0)
    this.quader(M.balken, 0.08, 1.4, 0.08, 0, 0, 0)
    this.add(M.eisen, new THREE.SphereGeometry(0.24, 10, 8).scale(0.9, 1.2, 1), 0, 1.15, 0)
    this.add(M.eisen, new THREE.CylinderGeometry(0.14, 0.15, 0.3, 10), 0, 1.65, 0)
    this.add(M.eisen, new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, O), 0, 1.78, 0)
    this.sperre(0, 0, 0.6, 0.6, 1.8)
  }

  /** Bergfried: hoher Turm mit Ecktürmchen und Spitzdach. */
  bergfried(b = 9, t = 8, h = 34) {
    const { M } = this
    this.quader(M.burg, b, h + 2, t, 0, -2, 0, 4)
    for (let y = 6; y < h - 3; y += 6) {
      for (const x of [-b / 4, b / 4]) this.add((y / 6) % 2 ? M.licht : M.dunkel, new THREE.PlaneGeometry(0.4, 1.6), x, y, t / 2 + 0.02)
      this.add(M.dunkel, new THREE.PlaneGeometry(0.4, 1.6), b / 2 + 0.02, y + 2, 0, O)
      this.add(M.dunkel, new THREE.PlaneGeometry(0.4, 1.6), -b / 2 - 0.02, y + 2, 0, O)
    }
    this.quader(M.quader, b + 0.8, 0.6, t + 0.8, 0, h - 0.6, 0, 2)
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        const [px, pz] = [(x * b) / 2, (z * t) / 2]
        this.add(M.burg, new THREE.CylinderGeometry(1.2, 1.2, 8, 10), px, h + 1, pz)
        this.add(M.schiefer, new THREE.ConeGeometry(1.45, 5, 10, 1, true), px, h + 7.5, pz)
        this.add(M.eisen, new THREE.ConeGeometry(0.06, 1.2, 6), px, h + 10.6, pz)
      }
    }
    this.zinnen(V(-b / 2, 0, t / 2), V(b / 2, 0, t / 2), h)
    this.zinnen(V(-b / 2, 0, -t / 2), V(b / 2, 0, -t / 2), h)
    this.add(M.schiefer, new THREE.ConeGeometry(b * 0.6, 12, 4, 1, true).rotateY(Math.PI / 4).scale(1, 1, t / b), 0, h + 6, 0)
    this.add(M.eisen, new THREE.ConeGeometry(0.1, 2.4, 6), 0, h + 13, 0)
    this.sperre(0, 0, b, t, h)
  }

  /** Förderturm über einem Schacht: vier Stempel, Streben und Seilrad. */
  foerderturm(h = 9) {
    const { M } = this
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) this.stab(M.alt, V(x * 2.2, -0.3, z * 2), V(x * 0.9, h, z * 0.8), 0.32)
      for (const y of [2.5, 5.5]) this.stab(M.alt, V(x * (2.2 - y * 0.14), y, -2 + y * 0.13), V(x * (2.2 - y * 0.14), y, 2 - y * 0.13), 0.2)
      this.stab(M.alt, V(x * 2.2, 0, -2), V(x * 1.4, 5.6, 1.3), 0.16)
    }
    this.quader(M.alt, 2.4, 0.3, 2, 0, h, 0)
    this.add(M.eisen, new THREE.TorusGeometry(1.4, 0.09, 6, 22).rotateY(O), 0, h + 1.4, 0)
    for (let i = 0; i < 6; i++) this.stab(M.eisen, V(0, h + 1.4 + Math.sin(i) * 1.35, Math.cos(i) * 1.35), V(0, h + 1.4 - Math.sin(i) * 1.35, -Math.cos(i) * 1.35), 0.05)
    this.stab(M.eisen, V(0, h + 1.4, 1.4), V(0, 0.5, 3.6), 0.03)
    for (const x of [-1, 1]) this.kollision.kreis(...this.welt(x * 2.2, 0), 0.35, this.ort.y - 1, this.ort.y + h)
  }

  /** Umgekippte oder stehende Lore. */
  lore(kippt = false) {
    const { M } = this
    const geo = new THREE.CylinderGeometry(0.72, 0.5, 0.75, 4, 1, true).rotateY(Math.PI / 4).scale(1.35, 1, 0.85)
    if (kippt) geo.rotateZ(1.3).translate(0.2, 0.2, 0)
    this.add(M.eisen, geo, 0, kippt ? 0.35 : 0.72, 0)
    if (!kippt) for (const x of [-0.45, 0.45]) for (const z of [-0.4, 0.4]) this.add(M.eisen, new THREE.CylinderGeometry(0.16, 0.16, 0.08, 10).rotateX(O), x, 0.18, z)
    this.sperre(0, 0, 1.6, 1.1, 1.1)
  }

  /** Grubengleise entlang einer Linie in Weltkoordinaten. */
  gleise(punkte) {
    const { M, hoehe } = this
    for (let i = 1; i < punkte.length; i++) {
      const [a, b] = [punkte[i - 1], punkte[i]]
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      const [qx, qz] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
      for (let f = 0; f < l; f += 0.9) {
        const [x, z] = [a[0] + ((b[0] - a[0]) * f) / l, a[1] + ((b[1] - a[1]) * f) / l]
        this.add(M.alt, new THREE.BoxGeometry(0.22, 0.08, 1.4), x, hoehe(x, z) + 0.03, z, Math.atan2(b[0] - a[0], b[1] - a[1]))
      }
      for (const s of [-0.5, 0.5]) {
        const [ax, az, bx, bz] = [a[0] + qx * s, a[1] + qz * s, b[0] + qx * s, b[1] + qz * s]
        this.stab(M.eisen, V(ax, hoehe(ax, az) + 0.12, az), V(bx, hoehe(bx, bz) + 0.12, bz), 0.06)
      }
    }
  }
}
