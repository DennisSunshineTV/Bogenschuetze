import * as THREE from 'three'
import { lorian } from '../figuren/lorian.js'
import { Bau, himmel, nebel, zufall } from '../helfer.js'

/** Lichtung im alten Wald: Bühne für den Charakterbildschirm. */
export function lichtung() {
  const szene = new THREE.Scene()
  szene.fog = new THREE.FogExp2(0x8f9984, 0.075)
  const kuppel = himmel(0x7d8974, 0xb9bfa6, 12)
  szene.add(kuppel)
  szene.add(new THREE.HemisphereLight(0xd9dec8, 0x3a3a2c, 1.3))
  const haupt = new THREE.DirectionalLight(0xfff2d8, 2.8)
  haupt.position.set(-3.5, 5, 5)
  haupt.castShadow = true
  haupt.shadow.mapSize.set(2048, 2048)
  Object.assign(haupt.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, far: 16 })
  haupt.shadow.normalBias = 0.03
  haupt.shadow.bias = -0.002
  szene.add(haupt)
  const gegen = new THREE.DirectionalLight(0xeef2da, 3)
  gegen.position.set(3, 5, -7)
  szene.add(gegen)

  const r = zufall(61)
  const bau = new Bau()
  const rinde = new THREE.MeshStandardMaterial({ color: 0x3b372d, roughness: 1, flatShading: true })
  const erde = new THREE.MeshStandardMaterial({ color: 0x4e4b3a, roughness: 1 })

  const hoehe = (x, z) => Math.max(0, Math.hypot(x, z) - 2) * 0.05 * (1 + Math.sin(x * 0.9) * Math.cos(z * 0.7))
  const boden = new THREE.PlaneGeometry(70, 70, 120, 120).rotateX(-Math.PI / 2)
  const bp = boden.attributes.position
  for (let i = 0; i < bp.count; i++) bp.setY(i, hoehe(bp.getX(i), bp.getZ(i)) + (Math.hypot(bp.getX(i), bp.getZ(i)) > 1.5 ? r() * 0.05 : 0))
  boden.computeVertexNormals()
  const bodenMesh = new THREE.Mesh(boden, erde)
  bodenMesh.receiveShadow = true
  szene.add(bodenMesh)

  // Knorrige Laubbäume: Äste verzweigen sich und enden in Blättern
  const blaetter = []
  const oben = new THREE.Vector3(0, 1, 0)
  const ast = (von, dir, laenge, radius, tiefe) => {
    const stuecke = tiefe === 0 ? 7 : 4
    let p = von.clone()
    let d = dir.clone()
    let rad = radius
    for (let i = 0; i < stuecke; i++) {
      d = d.clone().add(new THREE.Vector3(r() - 0.5, (r() - 0.35) * 0.5, r() - 0.5).multiplyScalar(0.36)).normalize()
      const ziel = p.clone().addScaledVector(d, laenge / stuecke)
      const rad2 = rad * 0.87
      const geo = new THREE.CylinderGeometry(rad2, rad, p.distanceTo(ziel) * 1.08, tiefe ? 6 : 10)
      geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(oben, d))
      const mitte = p.clone().lerp(ziel, 0.5)
      bau.add(rinde, geo, mitte.x, mitte.y, mitte.z)
      p = ziel
      rad = rad2
      if (tiefe < 2 && i >= (tiefe ? 1 : 3)) {
        const seite = new THREE.Vector3(r() - 0.5, 0.25 + r() * 0.3, r() - 0.5).normalize()
        ast(p, d.clone().lerp(seite, 0.7).normalize(), laenge * 0.5, rad * 0.55, tiefe + 1)
      }
      if (tiefe === 2) for (let k = 0; k < 7; k++) blaetter.push([p.x + (r() - 0.5) * 0.9, p.y + (r() - 0.5) * 0.6, p.z + (r() - 0.5) * 0.9])
    }
  }
  const baum = (x, z, dicke) => {
    const y = hoehe(x, z)
    ast(new THREE.Vector3(x, y - 0.1, z), new THREE.Vector3((r() - 0.5) * 0.2, 1, 0).normalize(), 7 + r() * 2, dicke, 0)
    for (let i = 0; i < 6; i++) {
      const w = i + r()
      const geo = new THREE.ConeGeometry(dicke * 0.5, dicke * 4.5, 6).rotateZ(-Math.PI / 2 - 0.2)
      geo.translate(dicke * 1.7, 0.1, 0)
      bau.add(rinde, geo, x, y, z, w)
    }
  }
  for (const [x, z, d] of [[-3.6, -2.2, 0.42], [3.9, -1.6, 0.46], [-2.4, -6, 0.34], [2.6, -6.8, 0.36], [6.5, -4.5, 0.4], [-6.8, -4.6, 0.42]]) baum(x, z, d)
  for (let i = 0; i < 16; i++) {
    const x = (r() - 0.5) * 30
    const z = -9 - r() * 11
    if (Math.abs(x) > 1.3) baum(x, z, 0.25 + r() * 0.2)
  }
  bau.fertig(szene)

  const o = new THREE.Object3D()
  const instanzen = (geo, color, orte, stelle) => {
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }), orte.length)
    orte.forEach((ort, i) => {
      stelle(ort)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.frustumCulled = false
    szene.add(m)
  }
  instanzen(new THREE.CircleGeometry(0.075, 5).scale(1, 0.6, 1), 0x4c563a, blaetter, (ort) => {
    o.position.set(...ort)
    o.rotation.set(r() * 6, r() * 6, r() * 6)
    o.scale.setScalar(0.7 + r() * 0.9)
  })
  const halme = []
  while (halme.length < 7000) {
    const x = (r() - 0.5) * 20
    const z = 3 - r() * 15
    const d = Math.hypot(x, z)
    if (d > 1.3 + r() * 2) halme.push([x, hoehe(x, z), z])
  }
  instanzen(new THREE.ConeGeometry(0.009, 0.24, 3).translate(0, 0.12, 0), 0x68704a, halme, (ort) => {
    o.position.set(...ort)
    o.rotation.set((r() - 0.5) * 0.7, r() * 6, 0)
    o.scale.setScalar(0.5 + r())
  })

  const held = lorian('stehen')
  szene.add(held.figur)
  const schwaden = nebel(szene, { anzahl: 18, farbe: 0xd3d8bf, deckkraft: 0.2, groesse: 5, bereich: [[-9, 0.2, -13], [9, 3, -3.5]] })

  // Die Figur blickt entlang -x; eine Vierteldrehung wendet sie zur Kamera.
  let ziel = 0
  let winkel = 0
  let letzte = 0
  return {
    szene,
    kuppel,
    umgebungStaerke: 0.45,
    setze(einstellung) {
      // auf dem kürzesten Weg zur neuen Ansicht drehen
      const voll = Math.PI * 2
      ziel = einstellung.drehung + Math.round((winkel - einstellung.drehung) / voll) * voll
    },
    drehe(betrag) {
      ziel += betrag
    },
    update(t) {
      const dt = Math.max(0, t - letzte)
      letzte = t
      // Bei reduzierter Bewegung steht die Zeit still, dann direkt umschalten.
      winkel = dt === 0 ? ziel : THREE.MathUtils.damp(winkel, ziel, 6, Math.min(dt, 0.1))
      held.figur.rotation.y = Math.PI / 2 + winkel
      schwaden(t)
      held.update(t)
    },
  }
}
