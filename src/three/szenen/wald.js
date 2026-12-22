import * as THREE from 'three'
import { Bau, himmel, nebel, regen, steinTextur, zufall } from '../helfer.js'

const hoehe = (x, z) =>
  Math.sin(x * 0.16 + 1) * 0.55 + Math.sin(z * 0.21) * 0.45 + Math.sin(x * 0.5 + z * 0.4) * 0.14 + Math.max(0, -z - 4) * 0.07

const abstandZumWeg = (x, z) => Math.abs(x - 1.5 - Math.sin(z * 0.16) * 2.4)

/** Nebelwald mit Burg. duester = true: Nacht, Regen und die Burg liegt in Trümmern. */
export function wald(duester) {
  const szene = new THREE.Scene()
  szene.fog = new THREE.FogExp2(duester ? 0x4a616e : 0xc9d8da, duester ? 0.036 : 0.03)
  const kuppel = himmel(duester ? 0x2a3a46 : 0xaac2c8, duester ? 0x6f8894 : 0xf7faf5, 12)
  szene.add(kuppel)
  szene.add(new THREE.HemisphereLight(duester ? 0x7c98ac : 0xe8f4f5, duester ? 0x1c241c : 0x4d5538, duester ? 2.2 : 1.8))
  const sonne = new THREE.DirectionalLight(duester ? 0x9db9cc : 0xfff0cf, duester ? 2.4 : 2.6)
  sonne.position.set(9, 20, -16)
  sonne.castShadow = true
  sonne.shadow.mapSize.set(2048, 2048)
  Object.assign(sonne.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, far: 70 })
  sonne.shadow.bias = -0.001
  sonne.shadow.normalBias = 0.05
  szene.add(sonne)

  const r = zufall(44)

  // Boden mit Pfad
  const boden = new THREE.PlaneGeometry(120, 120, 150, 150).rotateX(-Math.PI / 2).translate(0, 0, -25)
  const p = boden.attributes.position
  const farben = []
  const gras = new THREE.Color(duester ? 0x2d3a22 : 0x62792f)
  const erde = new THREE.Color(duester ? 0x2a2723 : 0x5c5444)
  const c = new THREE.Color()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    p.setY(i, hoehe(x, z) + r() * 0.05)
    c.copy(erde).lerp(gras, THREE.MathUtils.smoothstep(abstandZumWeg(x, z) + r() * 0.8, 1.1, 2.6)).multiplyScalar(0.8 + r() * 0.3)
    farben.push(c.r, c.g, c.b)
  }
  boden.setAttribute('color', new THREE.Float32BufferAttribute(farben, 3))
  boden.computeVertexNormals()
  const bodenMesh = new THREE.Mesh(boden, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))
  bodenMesh.receiveShadow = true
  szene.add(bodenMesh)

  const o = new THREE.Object3D()
  const instanzen = (geo, mat, orte, schatten = true) => {
    const m = new THREE.InstancedMesh(geo, mat, orte.length)
    orte.forEach(([x, y, z, sx, sy, drehung, neigung = 0], i) => {
      o.position.set(x, y, z)
      o.rotation.set(neigung, drehung, 0)
      o.scale.set(sx, sy, sx)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.castShadow = schatten
    m.receiveShadow = true
    m.frustumCulled = false
    szene.add(m)
  }

  // Gras
  const halme = []
  while (halme.length < 16000) {
    const x = (r() - 0.5) * 46
    const z = 14 - r() * 40
    if (abstandZumWeg(x, z) < 1.5 + r()) continue
    halme.push([x, hoehe(x, z), z, 0.8 + r() * 0.6, 0.5 + r() * 0.9, r() * 6.3, (r() - 0.5) * 0.6])
  }
  instanzen(
    new THREE.ConeGeometry(0.022, 0.5, 3).translate(0, 0.25, 0),
    new THREE.MeshStandardMaterial({ color: duester ? 0x3c4c2a : 0x8fa53c, roughness: 1 }),
    halme,
    false,
  )

  // Nadelbäume: Stamm und viele kurze, hängende Astkränze
  const staemme = []
  const kraenze = []
  const baum = (x, z, h) => {
    const y = hoehe(x, z) - 0.2
    staemme.push([x, y, z, h * 0.02, h, 0])
    for (let i = 0; i < 13; i++) {
      const f = i / 12
      const radius = h * 0.2 * (1 - f * 0.92) * (0.8 + r() * 0.35)
      kraenze.push([x + (r() - 0.5) * 0.15, y + h * (0.2 + f * 0.76), z, radius, h * 0.13, r() * 6, (r() - 0.5) * 0.12])
    }
  }
  for (const [x, z, h] of [[-8, 3, 12], [-11, -3, 14], [11.5, 2, 13], [13, -5, 15], [-6.5, -9, 11], [15, 6, 14], [-13, 7, 13]]) baum(x, z, h)
  for (let i = 0; i < 90; i++) {
    const x = (r() - 0.5) * 80
    const z = -8 - r() * 45
    if (Math.abs(x - 3) < 8 && z > -30) continue
    baum(x, z, 9 + r() * 8)
  }
  instanzen(
    new THREE.CylinderGeometry(0.4, 1, 1, 7).translate(0, 0.5, 0),
    new THREE.MeshStandardMaterial({ color: duester ? 0x1c1714 : 0x493a2d, roughness: 1 }),
    staemme,
  )
  instanzen(
    new THREE.ConeGeometry(1, 1, 9, 1, true),
    new THREE.MeshStandardMaterial({ color: duester ? 0x15221d : 0x2c4a36, roughness: 1, flatShading: true, side: THREE.DoubleSide }),
    kraenze,
  )

  // Felsen
  const felsen = []
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 34
    const z = 8 - r() * 28
    if (abstandZumWeg(x, z) < 1.6) continue
    const s = 0.15 + r() ** 3 * 1.1
    felsen.push([x, hoehe(x, z), z, s, s * 0.7, r() * 6, r()])
  }
  instanzen(
    new THREE.DodecahedronGeometry(1, 1),
    new THREE.MeshStandardMaterial({ color: duester ? 0x3d4446 : 0x7d8480, roughness: 0.95, flatShading: true }),
    felsen,
  )

  // Burg: in friedlicher Zeit unversehrt, später nur noch Mauerreste
  const bau = new Bau()
  const stein = steinTextur(7, 8, 5, 5)
  const mauer = new THREE.MeshStandardMaterial({ map: stein, bumpMap: stein, bumpScale: 3, color: duester ? 0x596164 : 0x9a9d94, roughness: 0.95 })
  const mauerzug = (x1, z1, x2, z2, h) => {
    const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.7)
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n
      const z = z1 + ((z2 - z1) * i) / n
      const hh = duester ? h * (0.45 + 0.35 * Math.sin(i * 0.8 + x1) + r() * 0.3) : h * 0.8 + (i % 2) * 0.35
      if (hh > 0.25) bau.quader(mauer, 0.78, hh + 0.6, 0.78, x, hoehe(x, z) - 0.6, z, 2.4)
    }
  }
  mauerzug(5, 2, 10, 1, 1.5)
  mauerzug(-1, -16, 4, -17, 3)
  mauerzug(9, -14, 14, -10, 3.4)
  const tx = 6.5
  const tz = -17
  for (let i = 0; i < 30; i++) {
    const w = (i / 30) * Math.PI * 2
    const h = duester ? 5.5 + 4 * Math.sin(w * 0.5 + 0.5) + r() * 1.3 : 9
    const stueck = new THREE.BoxGeometry(0.72, h, 0.8)
    const uv = stueck.attributes.uv
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.3 + i * 0.3, (uv.getY(k) * h) / 2.4)
    bau.add(mauer, stueck, tx + Math.sin(w) * 2.9, hoehe(tx, tz) - 0.6 + h / 2, tz + Math.cos(w) * 2.9, w)
  }
  if (!duester) {
    const ziegel = new THREE.MeshStandardMaterial({ color: 0x5d4a44, roughness: 0.9 })
    bau.add(ziegel, new THREE.ConeGeometry(3.9, 4.6, 24), tx, hoehe(tx, tz) + 10.7, tz)
  }
  bau.fertig(szene)

  if (!duester) hirsch(szene, -2.2, -3.5)

  const schwaden = nebel(szene, {
    anzahl: 24,
    farbe: duester ? 0x5b707c : 0xffffff,
    deckkraft: duester ? 0.1 : 0.16,
    groesse: 9,
    bereich: [[-20, 0.5, -32], [20, 5, -6]],
  })
  const tropfen = duester ? regen(szene, { anzahl: 1300, farbe: 0xa9bcc8, deckkraft: 0.18 }) : null

  return {
    szene,
    kuppel,
    umgebungStaerke: 0.35,
    update(t, kamera) {
      schwaden(t)
      tropfen?.(t, kamera)
    },
  }
}

function hirsch(szene, x, z) {
  const fell = new THREE.MeshStandardMaterial({ color: 0x6d4325, roughness: 1 })
  const horn = new THREE.MeshStandardMaterial({ color: 0x4a3c2c, roughness: 1 })
  const g = new THREE.Group()
  const glied = (mat, a, b, r1, r2) => {
    const von = new THREE.Vector3(...a)
    const nach = new THREE.Vector3(...b)
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, von.distanceTo(nach), 8), mat)
    m.position.lerpVectors(von, nach, 0.5)
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), nach.sub(von).normalize())
    m.castShadow = true
    g.add(m)
  }
  const rumpf = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.75, 6, 14).rotateZ(Math.PI / 2), fell)
  rumpf.position.y = 1.05
  rumpf.castShadow = true
  g.add(rumpf)
  for (const s of [-1, 1]) {
    glied(fell, [0.42, 1, s * 0.12], [0.44, 0, s * 0.12], 0.085, 0.035)
    glied(fell, [-0.45, 1, s * 0.12], [-0.5, 0, s * 0.12], 0.11, 0.035)
    glied(horn, [0.8, 1.78, s * 0.05], [0.66, 2.1, s * 0.28], 0.022, 0.018)
    glied(horn, [0.66, 2.1, s * 0.28], [0.8, 2.45, s * 0.36], 0.018, 0.008)
    glied(horn, [0.7, 2, s * 0.2], [0.95, 2.18, s * 0.24], 0.015, 0.006)
    glied(horn, [0.66, 2.1, s * 0.28], [0.5, 2.38, s * 0.32], 0.015, 0.006)
  }
  glied(fell, [0.45, 1.15, 0], [0.78, 1.7, 0], 0.19, 0.1)
  glied(fell, [0.74, 1.72, 0], [1.1, 1.6, 0], 0.11, 0.05)
  g.position.set(x, hoehe(x, z) - 0.03, z)
  g.rotation.y = 0.35
  szene.add(g)
}
