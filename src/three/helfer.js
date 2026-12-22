import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

/** Zufallsgenerator mit festem Startwert, damit die Welt immer gleich aussieht. */
export function zufall(startwert) {
  let a = startwert
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Sammelt Geometrien je Material und fasst sie zu wenigen Meshes zusammen. */
export class Bau {
  teile = new Map()

  add(material, geometrie, x = 0, y = 0, z = 0, drehungY = 0) {
    const geo = geometrie.index ? geometrie.toNonIndexed() : geometrie
    if (drehungY) geo.rotateY(drehungY)
    geo.translate(x, y, z)
    if (!this.teile.has(material)) this.teile.set(material, [])
    this.teile.get(material).push(geo)
  }

  /** Quader mit Unterkante auf y; die Textur behält überall denselben Maßstab. */
  quader(material, b, h, t, x, y, z, textur = 4) {
    const geo = new THREE.BoxGeometry(b, h, t)
    const uv = geo.attributes.uv
    const masse = [[t, h], [t, h], [b, t], [b, t], [b, h], [b, h]]
    for (let i = 0; i < uv.count; i++) {
      const [u, v] = masse[Math.floor(i / 4)]
      uv.setXY(i, (uv.getX(i) * u) / textur, (uv.getY(i) * v) / textur)
    }
    this.add(material, geo, x, y + h / 2, z)
  }

  fertig(ziel) {
    for (const [material, geos] of this.teile) {
      const mesh = new THREE.Mesh(mergeGeometries(geos), material)
      mesh.castShadow = true
      mesh.receiveShadow = true
      ziel.add(mesh)
      geos.forEach((g) => g.dispose())
    }
    this.teile.clear()
  }
}

/** Satteldach, First entlang der z-Achse. Material muss DoubleSide sein. */
export function satteldach(breite, hoehe, tiefe) {
  const b = breite / 2
  const t = tiefe / 2
  const s = Math.hypot(b, hoehe) / 4
  const l = tiefe / 4
  const geo = new THREE.BufferGeometry()
  const pos = [
    b, 0, t, b, 0, -t, 0, hoehe, -t, b, 0, t, 0, hoehe, -t, 0, hoehe, t,
    -b, 0, -t, -b, 0, t, 0, hoehe, t, -b, 0, -t, 0, hoehe, t, 0, hoehe, -t,
    -b, 0, t, b, 0, t, 0, hoehe, t,
    b, 0, -t, -b, 0, -t, 0, hoehe, -t,
  ]
  const uv = [
    0, 0, l, 0, l, s, 0, 0, l, s, 0, s,
    0, 0, l, 0, l, s, 0, 0, l, s, 0, s,
    0, 0, breite / 4, 0, breite / 8, hoehe / 4,
    0, 0, breite / 4, 0, breite / 8, hoehe / 4,
  ]
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  return geo
}

/** Gotisches Spitzbogenfenster als Fläche, Unterkante bei y = 0. */
export function spitzbogen(breite, hoehe) {
  const b = breite / 2
  const knick = hoehe - breite
  const form = new THREE.Shape()
  form.moveTo(-b, 0)
  form.lineTo(b, 0)
  form.lineTo(b, knick)
  form.quadraticCurveTo(b, knick + breite * 0.6, 0, hoehe)
  form.quadraticCurveTo(-b, knick + breite * 0.6, -b, knick)
  return new THREE.ShapeGeometry(form, 6)
}

function leinwand(b, h, zeichnen, wiederholen = true) {
  const c = document.createElement('canvas')
  c.width = b
  c.height = h
  zeichnen(c.getContext('2d'), b, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  if (wiederholen) tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

/** Versetztes Mauerwerk, mit mehr Reihen auch für Dachschindeln geeignet. */
export function steinTextur(startwert, reihen = 8, spalten = 4, fuge = 4) {
  const r = zufall(startwert)
  return leinwand(512, 512, (g, b, h) => {
    g.fillStyle = '#3a3a3a'
    g.fillRect(0, 0, b, h)
    const rh = h / reihen
    const sb = b / spalten
    for (let y = 0; y < reihen; y++) {
      for (let x = -1; x < spalten; x++) {
        const ton = 120 + Math.floor(r() * 90)
        g.fillStyle = `rgb(${ton},${ton},${ton})`
        g.fillRect(x * sb + (y % 2) * (sb / 2) + fuge / 2, y * rh + fuge / 2, sb - fuge, rh - fuge)
      }
    }
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.14)'
      g.fillRect(r() * b, r() * h, 1 + r() * 4, 1 + r() * 4)
    }
  })
}

/** Abgenutztes Leder: helle Grundfläche mit Narben und Flecken. */
export function lederTextur(startwert) {
  const r = zufall(startwert)
  return leinwand(256, 256, (g, b, h) => {
    g.fillStyle = '#c4c4c4'
    g.fillRect(0, 0, b, h)
    for (let i = 0; i < 260; i++) {
      g.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'
      g.beginPath()
      g.arc(r() * b, r() * h, 4 + r() * 22, 0, 7)
      g.fill()
    }
    for (let i = 0; i < 320; i++) {
      g.strokeStyle = r() > 0.6 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.25)'
      g.lineWidth = 0.5 + r()
      const x = r() * b
      const y = r() * h
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + (r() - 0.5) * 26, y + (r() - 0.5) * 26)
      g.stroke()
    }
  })
}

/** Weicher runder Fleck für Nebel und Lichtschein. */
export function scheinTextur() {
  return leinwand(128, 128, (g) => {
    const v = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    v.addColorStop(0, 'rgba(255,255,255,1)')
    v.addColorStop(0.35, 'rgba(255,255,255,.38)')
    v.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = v
    g.fillRect(0, 0, 128, 128)
  }, false)
}

/** Wolkige Textur zwischen zwei Farben, waagerecht nahtlos. */
export function wolkenTextur(dunkel, hell, startwert) {
  const r = zufall(startwert)
  const N = 64
  const gitter = Array.from({ length: N * N }, r)
  const { lerp, smoothstep } = THREE.MathUtils
  const rausch = (x, y, periode) => {
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const fx = smoothstep(x - x0, 0, 1)
    const fy = smoothstep(y - y0, 0, 1)
    const p = (i, j) => gitter[(j % periode) * N + (i % periode)]
    return lerp(lerp(p(x0, y0), p(x0 + 1, y0), fx), lerp(p(x0, y0 + 1), p(x0 + 1, y0 + 1), fx), fy)
  }
  const a = new THREE.Color(dunkel)
  const b = new THREE.Color(hell)
  const f = new THREE.Color()
  return leinwand(512, 256, (g, w, h) => {
    const bild = g.createImageData(w, h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let n = 0
        for (let o = 0, s = 8, k = 0.5; o < 4; o++, s *= 2, k /= 2) n += rausch((x / w) * s, (y / h) * s, s) * k
        f.copy(a).lerp(b, smoothstep(n, 0.3, 0.72)).convertLinearToSRGB()
        bild.data.set([f.r * 255, f.g * 255, f.b * 255, 255], (y * w + x) * 4)
      }
    }
    g.putImageData(bild, 0, 0)
  })
}

/** Himmelskugel mit Wolken. */
export function himmel(dunkel, hell, startwert) {
  const kugel = new THREE.Mesh(
    new THREE.SphereGeometry(400, 32, 16),
    new THREE.MeshBasicMaterial({ map: wolkenTextur(dunkel, hell, startwert), side: THREE.BackSide, fog: false, depthWrite: false }),
  )
  kugel.name = 'himmel'
  return kugel
}

/** Treibende Nebelschwaden. Gibt eine Update-Funktion zurück. */
export function nebel(szene, { anzahl, farbe, deckkraft, groesse, bereich, startwert = 5 }) {
  const r = zufall(startwert)
  const map = scheinTextur()
  const [min, max] = bereich
  const schwaden = Array.from({ length: anzahl }, () => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, color: farbe, transparent: true, opacity: deckkraft * (0.5 + r()), depthWrite: false, fog: false }),
    )
    s.name = 'dunst'
    s.position.set(...min.map((m, i) => m + r() * (max[i] - m)))
    const g = groesse * (0.6 + r() * 0.8)
    s.scale.set(g * 1.8, g, 1)
    s.userData = { x: s.position.x, phase: r() * 6, weite: 1 + r() * 2 }
    szene.add(s)
    return s
  })
  return (t) => {
    for (const s of schwaden) s.position.x = s.userData.x + Math.sin(t * 0.08 + s.userData.phase) * s.userData.weite
  }
}

/** Regen, der der Kamera folgt. Gibt eine Update-Funktion zurück. */
export function regen(szene, { anzahl = 2600, farbe = 0x9fc0e0, deckkraft = 0.32 } = {}) {
  const r = zufall(99)
  const B = 36
  const H = 24
  const tropfen = Array.from({ length: anzahl }, () => [r() * B, r() * H, r() * B, 16 + r() * 8])
  const pos = new Float32Array(anzahl * 6)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const linien = new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color: farbe, transparent: true, opacity: deckkraft, depthWrite: false }),
  )
  linien.name = 'regen'
  linien.frustumCulled = false
  szene.add(linien)
  const mod = (a, n) => ((a % n) + n) % n
  return (t, kamera, wind = { x: 0, z: 0 }) => {
    const k = kamera.position
    tropfen.forEach(([x, y, z, v], i) => {
      const px = k.x + mod(x + t * wind.x - k.x, B) - B / 2
      const py = k.y + mod(y - t * v - k.y, H) - H / 2
      const pz = k.z + mod(z + t * wind.z - k.z, B) - B / 2
      const j = i * 6
      pos[j] = px
      pos[j + 1] = py
      pos[j + 2] = pz
      // Der Strich zeigt in Flugrichtung, im Sturm fällt der Regen schräg.
      pos[j + 3] = px + 0.03 - (wind.x / v) * 0.55
      pos[j + 4] = py + 0.55
      pos[j + 5] = pz - (wind.z / v) * 0.55
    })
    geo.attributes.position.needsUpdate = true
  }
}

/**
 * Treibende Flocken um die Kamera: Schnee oder vom Sturm gejagte Blätter.
 * Rückgabe: (t, kamera, wind) => void, wind = { x, z } in m/s.
 */
export function flocken(szene, { anzahl = 1800, farbe = 0xffffff, groesse = 0.09, fall = 1.2, name = 'flocken', bild = null, deckkraft = 0.9 } = {}) {
  const r = zufall(name.length * 31 + 7)
  const B = 34
  const H = 20
  const teile = Array.from({ length: anzahl }, () => [r() * B, r() * H, r() * B, fall * (0.6 + r() * 0.8), r() * 6.28])
  const pos = new Float32Array(anzahl * 3)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const punkte = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: farbe, size: groesse, map: bild, transparent: true, opacity: deckkraft, depthWrite: false, sizeAttenuation: true }),
  )
  punkte.name = name
  punkte.frustumCulled = false
  punkte.visible = false
  szene.add(punkte)
  const mod = (a, n) => ((a % n) + n) % n
  return (t, kamera, wind = { x: 0, z: 0 }) => {
    const k = kamera.position
    teile.forEach(([x, y, z, v, phase], i) => {
      const wackel = Math.sin(t * 1.3 + phase) * 0.6
      const j = i * 3
      pos[j] = k.x + mod(x + t * wind.x * (0.7 + 0.3 * Math.sin(phase)) + wackel - k.x, B) - B / 2
      pos[j + 1] = k.y + mod(y - t * v - k.y, H) - H / 2
      pos[j + 2] = k.z + mod(z + t * wind.z * (0.7 + 0.3 * Math.cos(phase)) + Math.cos(t * 1.1 + phase) * 0.6 - k.z, B) - B / 2
    })
    geo.attributes.position.needsUpdate = true
  }
}
