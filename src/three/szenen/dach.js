import * as THREE from 'three'
import { Bau, himmel, nebel, satteldach, spitzbogen, steinTextur, zufall } from '../helfer.js'
import { lorian } from '../figuren/lorian.js'

/** Lorian auf dem Dachfirst über Valenfurt, im violetten Nebel. */
export function dach() {
  const szene = new THREE.Scene()
  szene.fog = new THREE.FogExp2(0x3a2a72, 0.026)
  const kuppel = himmel(0x10142e, 0x6a4cc0, 31)
  szene.add(kuppel)
  szene.add(new THREE.HemisphereLight(0x9a8cf0, 0x1a1430, 1.5))
  const mond = new THREE.DirectionalLight(0xd5dcff, 3)
  mond.position.set(-5, 8, 5)
  mond.castShadow = true
  mond.shadow.mapSize.set(2048, 2048)
  Object.assign(mond.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 25 })
  mond.shadow.normalBias = 0.02
  szene.add(mond)
  const kante = new THREE.DirectionalLight(0xa070ff, 4)
  kante.position.set(5, 4, -7)
  szene.add(kante)

  const schindel = steinTextur(2, 16, 10, 3)
  const stein = steinTextur(1)
  const ziegel = new THREE.MeshStandardMaterial({ map: schindel, bumpMap: schindel, bumpScale: 3, color: 0x5a5880, roughness: 0.5, metalness: 0.15, side: THREE.DoubleSide })
  const mauer = new THREE.MeshStandardMaterial({ map: stein, bumpMap: stein, bumpScale: 2, color: 0x56507a, roughness: 0.85 })
  const licht = new THREE.MeshBasicMaterial({ color: 0xffc98a })
  const r = zufall(8)
  const bau = new Bau()

  // Das Dach, auf dem Lorian kniet (First entlang x)
  bau.add(ziegel, satteldach(9, 5, 11), 1.6, -5.02, 0, Math.PI / 2)
  bau.quader(mauer, 11, 0.12, 0.44, 1.6, -0.12, 0, 1.5)
  const zinne = (x, y, z, s) => {
    bau.quader(mauer, 0.45 * s, 1.1 * s, 0.45 * s, x, y, z, 2)
    bau.quader(mauer, 0.6 * s, 0.12 * s, 0.6 * s, x, y + 1.1 * s, z, 2)
    bau.add(mauer, new THREE.ConeGeometry(0.34 * s, 0.9 * s, 4).rotateY(Math.PI / 4), x, y + 1.67 * s, z)
  }
  zinne(-3.8, -0.9, 0, 0.8)
  zinne(6.6, -0.5, 0, 1)

  // Dächer und Türme im Nebel
  for (let i = 0; i < 34; i++) {
    const x = (r() - 0.5) * 70
    const z = -13 - r() * 40
    const b = 4 + r() * 4
    if (Math.abs(x) < 9 && z > -26) continue // freie Sicht hinter Lorian
    const y = -6 + r() * 3.5
    bau.quader(mauer, b, 20, b, x, y - 20, z)
    if (i % 3 === 0) {
      const h = 4 + r() * 7
      bau.quader(mauer, b * 0.5, h, b * 0.5, x, y, z)
      bau.add(ziegel, new THREE.ConeGeometry(b * 0.4, b * 1.5, 8), x, y + h + b * 0.75, z)
      bau.add(licht, spitzbogen(0.4, 1.2), x, y + h - 2, z + b * 0.25 + 0.03)
    } else {
      bau.add(ziegel, satteldach(b + 0.6, 3 + r() * 2, b + 0.6), x, y, z, r() < 0.5 ? Math.PI / 2 : 0)
      bau.add(licht, spitzbogen(0.45, 1.1), x - 0.6, y - 1.8, z + b / 2 + 0.03)
    }
  }
  bau.fertig(szene)

  const held = lorian('knien')
  held.figur.rotation.y = Math.PI // blickt nach rechts, Brust zur Kamera
  szene.add(held.figur)

  const schwaden = nebel(szene, { anzahl: 34, farbe: 0x7a50e0, deckkraft: 0.17, groesse: 9, bereich: [[-26, -7, -34], [26, 2, -5]] })

  return {
    szene,
    kuppel,
    umgebungStaerke: 0.5,
    update(t) {
      schwaden(t)
      held.update(t)
    },
  }
}
