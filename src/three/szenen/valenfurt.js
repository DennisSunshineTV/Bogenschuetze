import * as THREE from 'three'
import { Bau, himmel, nebel, regen, satteldach, scheinTextur, spitzbogen, steinTextur, wolkenTextur, zufall } from '../helfer.js'

/** Valenfurt bei Nacht: Kanal, Brücken, gotische Türme, Laternen und Regen. */
export function valenfurt() {
  const szene = new THREE.Scene()
  szene.fog = new THREE.FogExp2(0x1d3350, 0.0078)
  const kuppel = himmel(0x070d18, 0x3d628c, 3)
  szene.add(kuppel)
  szene.add(new THREE.HemisphereLight(0x6d95c8, 0x0a0d14, 1.1))
  const mond = new THREE.DirectionalLight(0x8fb8ec, 1.5)
  mond.position.set(-20, 40, -50)
  szene.add(mond)

  const stein = steinTextur(1)
  const schindel = steinTextur(2, 16, 10, 3)
  const mauer = new THREE.MeshStandardMaterial({ map: stein, bumpMap: stein, bumpScale: 2, color: 0x59606c, roughness: 0.75 })
  const dach = new THREE.MeshStandardMaterial({ map: schindel, bumpMap: schindel, bumpScale: 3, color: 0x4d6079, roughness: 0.34, metalness: 0.25, side: THREE.DoubleSide })
  // Die Türme stehen im Gegenlicht des Mondes. Ein schwaches Eigenlicht lässt ihre Steine und Dächer trotzdem erkennen.
  const turmMauer = Object.assign(mauer.clone(), { color: new THREE.Color(0x7d8798), emissive: new THREE.Color(0x44566e), emissiveMap: stein, emissiveIntensity: 0.55 })
  const turmDach = Object.assign(dach.clone(), { emissive: new THREE.Color(0x2c4668), emissiveMap: schindel, emissiveIntensity: 0.6 })
  const pflaster = new THREE.MeshStandardMaterial({ map: stein, bumpMap: stein, bumpScale: 2, color: 0x3c424c, roughness: 0.28, metalness: 0.2 })
  const dunkel = new THREE.MeshStandardMaterial({ color: 0x05070b, roughness: 0.25, metalness: 0.4 })
  const licht = new THREE.MeshBasicMaterial({ color: 0xffa04a })
  const turmLicht = new THREE.MeshBasicMaterial({ color: 0xd98a42 })
  const eisen = new THREE.MeshStandardMaterial({ color: 0x11141a, roughness: 0.5, metalness: 0.7 })

  const r = zufall(21)
  const bau = new Bau()

  // Ufer, Straßen und Kanal
  for (const s of [-1, 1]) {
    bau.quader(mauer, 24, 8, 130, s * 17, -8, -50)
    bau.quader(pflaster, 5.4, 0.12, 130, s * 7.7, 0, -50, 3)
    bau.quader(mauer, 0.35, 0.22, 110, s * 5.2, 0.95, -42)
    for (let z = 12; z > -96; z -= 1.2) bau.quader(mauer, 0.2, 0.95, 0.24, s * 5.2, 0, z)
  }
  const wellen = wolkenTextur(0, 0xffffff, 8)
  wellen.repeat.set(2, 14)
  const wasser = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 130),
    new THREE.MeshStandardMaterial({ color: 0x0b1a2a, roughness: 0.16, metalness: 0.6, bumpMap: wellen, bumpScale: 3 }),
  )
  wasser.rotation.x = -Math.PI / 2
  wasser.position.set(0, -5, -50)
  szene.add(wasser)

  const fenster = (mat, b, h, x, y, z, drehung) => bau.add(mat, spitzbogen(b, h), x, y, z, drehung)

  function haus(seite, z, tiefe) {
    const h = 4 + r() * 2.2
    const b = 7
    const x = seite * (10.4 + b / 2)
    const front = seite * 10.36
    const blick = -seite * (Math.PI / 2)
    bau.quader(mauer, b, h, tiefe, x, 0, z)
    const first = 3 + r() * 1.6
    if (r() < 0.45) {
      // Giebel zur Straße, mit kleiner Turmspitze
      bau.add(dach, satteldach(tiefe + 0.7, first + 1, b + 0.8), x, h, z, Math.PI / 2)
      bau.add(mauer, new THREE.ConeGeometry(0.28, 1.8, 4), seite * 10.2, h + first + 1.7, z)
    } else {
      bau.add(dach, satteldach(b + 1.2, first, tiefe + 0.3), x, h, z)
      bau.quader(mauer, 0.8, 2, 0.8, x + seite, h + first - 1.1, z + tiefe * 0.25)
    }
    for (const dz of [-0.28, 0.28]) {
      fenster(r() < 0.3 ? licht : dunkel, 0.75, 1.7, front, h - 2.2, z + dz * tiefe, blick)
    }
    fenster(dunkel, 1.3, 2.5, front, 0.1, z, blick)
  }

  function turm(x, z, b, h, spitze) {
    const [mauer, dach] = [turmMauer, turmDach]
    const oben = h * 0.42
    bau.quader(mauer, b, h - oben, b, x, 0, z)
    bau.quader(mauer, b * 1.08, 0.5, b * 1.08, x, h - oben, z)
    bau.quader(mauer, b * 0.82, oben, b * 0.82, x, h - oben, z)
    bau.quader(mauer, b * 0.92, 0.5, b * 0.92, x, h, z)
    bau.add(dach, new THREE.ConeGeometry(b * 0.46, spitze, 8), x, h + spitze / 2, z)
    const p = b * 0.12
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        bau.quader(mauer, p * 1.8, h - oben + 1.5, p * 1.8, x + sx * b * 0.5, 0, z + sz * b * 0.5)
        bau.add(dach, new THREE.ConeGeometry(p * 1.2, b * 0.7, 4), x + sx * b * 0.5, h - oben + 1.5 + b * 0.35, z + sz * b * 0.5)
        bau.add(dach, new THREE.ConeGeometry(p, b * 0.75, 4), x + sx * b * 0.4, h + b * 0.37, z + sz * b * 0.4)
      }
    }
    for (let i = 0; i < 4; i++) {
      const w = (i * Math.PI) / 2
      const aussen = (d, seitlich) => [x + Math.sin(w) * d + Math.cos(w) * seitlich, z + Math.cos(w) * d - Math.sin(w) * seitlich]
      const [ux, uz] = aussen(b * 0.5 + 0.04, 0)
      fenster(dunkel, b * 0.36, (h - oben) * 0.6, ux, (h - oben) * 0.28, uz, w)
      for (const s of [-1, 1]) {
        const [ox, oz] = aussen(b * 0.41 + 0.04, s * b * 0.18)
        fenster(r() < 0.1 || (z < -40 && (i + s + Math.round(x)) % 3 === 0) ? turmLicht : dunkel, b * 0.2, oben * 0.72, ox, h - oben * 0.88, oz, w)
      }
    }
  }

  for (const s of [-1, 1]) {
    for (let z = 4; z > -84; ) {
      const tiefe = 6 + r() * 3
      haus(s, z - tiefe / 2, tiefe)
      z -= tiefe + (r() < 0.3 ? 2 : 0.1)
    }
  }
  turm(-20, -16, 7, 22, 15)
  turm(21, -20, 8, 21, 14)
  turm(-19, -46, 6, 23, 16)
  turm(16, -72, 11, 36, 25)
  turm(-15, -84, 7, 25, 17)
  turm(2, -108, 8, 27, 20)
  for (let i = 0; i < 16; i++) turm((r() - 0.5) * 130, -95 - r() * 45, 4 + r() * 3, 14 + r() * 18, 10 + r() * 8)

  // Bogenbrücken über den Kanal
  for (const z of [-13, -38, -66]) {
    const form = new THREE.Shape()
    form.moveTo(-5.6, -6)
    form.lineTo(-5.6, 0.1)
    form.quadraticCurveTo(0, 1.5, 5.6, 0.1)
    form.lineTo(5.6, -6)
    form.lineTo(4, -6)
    form.lineTo(4, -4)
    form.absarc(0, -4, 4, 0, Math.PI, false)
    form.lineTo(-4, -6)
    const geo = new THREE.ExtrudeGeometry(form, { depth: 3.6, bevelEnabled: false, curveSegments: 20 })
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4)
    bau.add(mauer, geo, 0, 0, z - 1.8)
    for (const dz of [-1.7, 1.7]) {
      for (let x = -5.2; x <= 5.21; x += 0.65) {
        const y = 0.1 + 0.7 * (1 - (x / 5.6) ** 2)
        bau.quader(mauer, 0.18, 0.9, 0.2, x, y, z + dz)
        bau.quader(mauer, 0.7, 0.18, 0.34, x, y + 0.85, z + dz)
      }
    }
  }

  // Laternen: alle leuchten, nur die vorderen werfen echtes Licht
  const schein = scheinTextur()
  const flammen = []
  for (let z = 0; z > -88; z -= 11) {
    for (const s of [-1, 1]) {
      const lx = s * 9.3
      const lz = z - (s > 0 ? 3 : 0)
      bau.quader(eisen, 0.12, 2.4, 0.12, lx, 0, lz)
      bau.quader(eisen, 0.4, 0.2, 0.4, lx, 0, lz)
      bau.add(licht, new THREE.SphereGeometry(0.11, 10, 8).scale(1, 1.5, 1), lx, 2.6, lz)
      const glanz = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: schein, color: 0xff8a34, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      )
      glanz.position.set(lx, 2.6, lz)
      glanz.scale.setScalar(2.6)
      szene.add(glanz)
      let lampe = null
      if (flammen.length < 10) {
        lampe = new THREE.PointLight(0xff8836, 34, 17, 1.8)
        lampe.position.set(lx - s * 0.4, 2.7, lz)
        szene.add(lampe)
      }
      flammen.push({ glanz, lampe, phase: r() * 20 })
    }
  }

  bau.fertig(szene)
  const schwaden = nebel(szene, { anzahl: 26, farbe: 0x3f638c, deckkraft: 0.07, groesse: 16, bereich: [[-22, -3, -95], [22, 9, -28]] })
  const tropfen = regen(szene)

  return {
    szene,
    kuppel,
    umgebungStaerke: 0.7,
    update(t, kamera) {
      schwaden(t)
      tropfen(t, kamera)
      wellen.offset.y = t * 0.012
      for (const { glanz, lampe, phase } of flammen) {
        const f = 0.88 + 0.08 * Math.sin(t * 9 + phase) + 0.06 * Math.sin(t * 23 + phase * 2)
        glanz.material.opacity = 0.8 * f
        if (lampe) lampe.intensity = 34 * f
      }
    },
  }
}
