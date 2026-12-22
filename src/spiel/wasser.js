import * as THREE from 'three'
import { scheinTextur } from '../three/helfer.js'

const RAUSCHEN = /* glsl */ `
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
  }
`
const VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vWeit;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vWeit = length(mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const KOPF = /* glsl */ `
  uniform float zeit, dichte;
  uniform vec3 tief, hell, nebel;
  varying vec2 vUv;
  varying float vWeit;
  ${RAUSCHEN}
`
const FUSS = /* glsl */ `
    f = mix(f, nebel, 1.0 - exp(-dichte * dichte * vWeit * vWeit));
    gl_FragColor = vec4(f, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
// vUv.x: quer in Metern ab der Mitte, vUv.y: Strecke in Metern
const FLUSS = /* glsl */ `
  ${KOPF}
  void main() {
    vec2 p = vec2(vUv.x * 3.4, vUv.y * 1.3 - zeit * 1.5);
    float w = n(p) * 0.6 + n(p * 2.7 + vec2(zeit * 0.3, -zeit * 0.9)) * 0.4;
    float glanz = smoothstep(0.6, 0.86, w);
    vec3 f = mix(tief, hell, glanz * 0.42 + w * 0.16);
    float a = 0.8 + glanz * 0.15;
  ${FUSS}
`
// vUv.x: 0..1 quer, vUv.y: Höhe in Metern
const FALL = /* glsl */ `
  ${KOPF}
  void main() {
    float s = n(vec2(vUv.x * 22.0, vUv.y * 0.5 + zeit * 3.2)) * 0.6 + n(vec2(vUv.x * 55.0, vUv.y * 1.1 + zeit * 4.6)) * 0.4;
    float rand = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
    float a = smoothstep(0.22, 0.62, s + rand * 0.22) * rand * 0.92;
    vec3 f = mix(tief, hell * 1.25, smoothstep(0.3, 0.8, s));
  ${FUSS}
`

const stoff = (fragmentShader, nebel, { tief = 0x10232b, hell = 0x9db8c4 } = {}) =>
  new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader,
    uniforms: {
      zeit: { value: 0 },
      dichte: { value: nebel.density },
      nebel: { value: nebel.color },
      tief: { value: new THREE.Color(tief) },
      hell: { value: new THREE.Color(hell) },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  })

/** Wasserband entlang des Flusses. farben: { tief, hell }. Gibt eine Update-Funktion zurück. */
export function fluss(szene, boden, farben) {
  const { punkte } = boden.fluss.linie
  const pos = []
  const uv = []
  const index = []
  punkte.forEach((p, i) => {
    const a = punkte[Math.max(0, i - 1)]
    const b = punkte[Math.min(punkte.length - 1, i + 1)]
    const l = Math.hypot(b.x - a.x, b.z - a.z)
    const [dx, dz] = [(b.x - a.x) / l, (b.z - a.z) / l]
    // Am Anfang reicht das Band bis ans hintere Ufer des Beckens.
    const vor = i === 0 ? p.breite / 2 + 1.5 : 0
    const halb = p.breite / 2 + 1.4
    for (const s of [-1, 1]) {
      pos.push(p.x - dx * vor - dz * halb * s, boden.spiegel(p.s), p.z - dz * vor + dx * halb * s)
      uv.push(halb * s, p.s - vor)
    }
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
  })
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  const mat = stoff(FLUSS, szene.fog, farben)
  szene.add(new THREE.Mesh(geo, mat))
  return (t) => (mat.uniforms.zeit.value = t)
}

/** Wasserfall, der in Richtung drehung herabfällt, mit Gischt am Fuß. Gibt eine Update-Funktion zurück. */
export function wasserfall(szene, { x, y, z, drehung, breite, hoehe }) {
  const gruppe = new THREE.Group()
  gruppe.position.set(x, y, z)
  gruppe.rotation.y = drehung
  szene.add(gruppe)
  const mat = stoff(FALL, szene.fog)
  for (const [versatz, b] of [[0, breite], [-0.25, breite * 0.8]]) {
    const geo = new THREE.PlaneGeometry(b, hoehe, 10, 14).translate(0, hoehe / 2, 0)
    const p = geo.attributes.position
    const uv = geo.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const f = Math.max(0, 1 - p.getY(i) / hoehe)
      p.setZ(i, versatz + Math.sqrt(f) * 1.3 - 0.35 * (p.getX(i) / b) ** 2)
      uv.setY(i, p.getY(i) + versatz * 9)
    }
    gruppe.add(new THREE.Mesh(geo, mat))
  }
  const map = scheinTextur()
  const gischt = Array.from({ length: 14 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0x9fb6c0, transparent: true, depthWrite: false }))
    s.userData = { f: i / 14, x: (((i * 5) % 14) / 13 - 0.5) * breite * 1.2 }
    gruppe.add(s)
    return s
  })
  return (t) => {
    mat.uniforms.zeit.value = t
    for (const s of gischt) {
      const f = (t * 0.22 + s.userData.f) % 1
      s.position.set(s.userData.x * (1 + f * 0.5), 0.3 + f * 1.9, 1.5 + f * 1.8)
      s.scale.setScalar(1.6 + f * 3)
      s.material.opacity = 0.2 * Math.sin(f * Math.PI)
    }
  }
}

// vUv in Metern. Stehendes Moorwasser mit Algenflecken und mattem Glanz.
const SEE = /* glsl */ `
  ${KOPF}
  void main() {
    vec2 p = vUv * 0.32 + vec2(zeit * 0.04, zeit * 0.025);
    float w = n(p) * 0.6 + n(p * 3.1 - vec2(zeit * 0.12, 0.0)) * 0.4;
    float glanz = smoothstep(0.64, 0.92, w);
    vec3 f = mix(tief, hell, glanz * 0.32 + w * 0.1);
    float algen = smoothstep(0.58, 0.78, n(vUv * 0.09 + 3.7)) * 0.65;
    f = mix(f, vec3(0.11, 0.14, 0.07), algen);
    float a = 0.9;
  ${FUSS}
`
// Treibender Bodennebel: dicht im Rauschen, löst sich nah an der Kamera auf.
const DUNST = /* glsl */ `
  ${KOPF}
  void main() {
    vec2 p = vUv * 0.05 + vec2(zeit * 0.012, -zeit * 0.008);
    float w = n(p) * 0.55 + n(p * 2.6 + vec2(-zeit * 0.02, zeit * 0.015)) * 0.3 + n(p * 7.0) * 0.15;
    vec3 f = hell;
    float a = smoothstep(0.25, 0.75, w) * tief.r * smoothstep(1.2, 9.0, vWeit);
  ${FUSS}
`

const flaeche = (groesse, y, mat) => {
  const geo = new THREE.PlaneGeometry(groesse, groesse, 1, 1).rotateX(-Math.PI / 2).translate(0, y, 0)
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * groesse, uv.getY(i) * groesse)
  return new THREE.Mesh(geo, mat)
}

/** Wasser über die ganze Karte auf Höhe y; wo das Gelände höher ist, verschwindet es darunter. Gibt eine Update-Funktion zurück. */
export function see(szene, { groesse = 380, y = 0, tief = 0x141a14, hell = 0x8c9a88 } = {}) {
  const mat = stoff(SEE, szene.fog, { tief, hell })
  const m = flaeche(groesse, y, mat)
  m.renderOrder = 1
  szene.add(m)
  return (t) => {
    mat.uniforms.zeit.value = t
    mat.uniforms.dichte.value = szene.fog.density
  }
}

/** Schichten aus Bodennebel. schichten: [[Höhe, Deckkraft]]. Gibt eine Update-Funktion zurück. */
export function bodennebel(szene, { groesse = 380, schichten = [[0.6, 0.55], [1.3, 0.35]], farbe = 0xb4c0bc } = {}) {
  const mats = schichten.map(([y, deckkraft], i) => {
    // tief.r trägt die Deckkraft, hell die Farbe
    const mat = stoff(DUNST, szene.fog, { tief: new THREE.Color(deckkraft, 0, 0), hell: farbe })
    const m = flaeche(groesse, y, mat)
    m.renderOrder = 3 + i
    szene.add(m)
    return { mat, deckkraft }
  })
  return (t, staerke = 1) => {
    for (const { mat, deckkraft } of mats) {
      mat.uniforms.zeit.value = t
      mat.uniforms.dichte.value = szene.fog.density
      mat.uniforms.tief.value.r = deckkraft * staerke
    }
  }
}
