import * as THREE from 'three'
import { Linie } from './natur.js'

const VERTEX = /* glsl */ `
  varying vec3 vWelt;
  void main() {
    vec4 w = instanceMatrix * vec4(position, 1.0);
    vWelt = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const FRAGMENT = /* glsl */ `
  uniform vec3 ort;
  uniform float weite, zeit;
  varying vec3 vWelt;
  void main() {
    float d = distance(vWelt.xz, ort.xz);
    float a = smoothstep(weite, weite * 0.45, d) * (0.5 + 0.12 * sin(zeit * 2.0 - d * 0.9));
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(1.0, 0.72, 0.38), a);
  }
`

/** Stiefelabdruck von oben, Spitze entlang -z. */
function abdruck() {
  const form = new THREE.Shape()
  form.absellipse(0, 0.05, 0.05, 0.1, 0, Math.PI * 2)
  const ferse = new THREE.Shape()
  ferse.absellipse(0, -0.12, 0.04, 0.045, 0, Math.PI * 2)
  return new THREE.ShapeGeometry([form, ferse], 8).rotateX(-Math.PI / 2)
}

/** Die Fährte: Abdrücke auf dem Boden, die Lorian nur in seiner Nähe erkennt, geduckt deutlich weiter. */
export class Spur {
  constructor(szene, hoehe, wege) {
    const uniforms = { ort: { value: new THREE.Vector3() }, weite: { value: 9 }, zeit: { value: 0 } }
    this.uniforms = uniforms
    const mat = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    const geo = abdruck()
    const o = new THREE.Object3D()
    const oben = new THREE.Vector3(0, 1, 0)
    this.abschnitte = wege.map((weg) => {
      const { punkte } = new Linie(weg, 0.62)
      const m = new THREE.InstancedMesh(geo, mat, (punkte.length - 1) * 2)
      let n = 0
      for (let i = 1; i < punkte.length; i++) {
        const a = punkte[i - 1]
        const b = punkte[i]
        const blick = Math.atan2(a.x - b.x, a.z - b.z)
        // Zwei Leute nebeneinander, jeder Schritt abwechselnd links und rechts
        for (const reihe of [-0.42, 0.42]) {
          const quer = reihe + (i % 2 ? 0.11 : -0.11)
          const x = b.x + Math.cos(blick) * quer
          const z = b.z - Math.sin(blick) * quer + (reihe > 0 ? 0.2 : 0)
          const y = hoehe(x, z)
          const normale = new THREE.Vector3(hoehe(x - 0.2, z) - hoehe(x + 0.2, z), 0.4, hoehe(x, z - 0.2) - hoehe(x, z + 0.2)).normalize()
          o.position.set(x, y, z).addScaledVector(normale, 0.035)
          o.quaternion.setFromUnitVectors(oben, normale).multiply(new THREE.Quaternion().setFromAxisAngle(oben, blick))
          o.scale.setScalar(1.35)
          o.updateMatrix()
          m.setMatrixAt(n++, o.matrix)
        }
      }
      m.frustumCulled = false
      m.visible = false
      szene.add(m)
      return m
    })
  }

  /** aktiv: Nummer des Abschnitts, dem Lorian gerade folgt. */
  update(aktiv, pos, geduckt, zeit) {
    this.abschnitte.forEach((m, i) => (m.visible = i === aktiv))
    this.uniforms.ort.value.copy(pos)
    this.uniforms.zeit.value = zeit
    this.uniforms.weite.value += ((geduckt ? 24 : 12) - this.uniforms.weite.value) * 0.06
  }
}
