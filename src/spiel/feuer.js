import * as THREE from 'three'

const VERTEX = /* glsl */ `
  attribute vec4 zufall;
  attribute vec2 mass; // Radius, Höhe
  uniform float zeit, tempo, groesse, skala, wind, streu;
  varying float vAlter, vZ, vNebel;
  void main() {
    float alter = fract(zeit * tempo * (0.7 + 0.6 * zufall.x) + zufall.y);
    float w = zufall.z * 6.283;
    vec3 p = position;
    float weit = mass.x * sqrt(zufall.w) * mix(1.0, streu, alter);
    p.x += cos(w) * weit + alter * alter * mass.y * wind + sin(zeit * 2.0 + w) * 0.12 * alter * mass.x;
    p.z += sin(w) * weit;
    p.y += alter * mass.y;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlter = alter;
    vZ = zufall.x;
    vNebel = exp(-pow(0.0085 * length(mv.xyz), 2.0));
    gl_PointSize = min(900.0, groesse * mass.x * (0.6 + 0.8 * zufall.w) * skala / max(0.5, -mv.z));
    gl_Position = projectionMatrix * mv;
  }
`

const FLAMME = /* glsl */ `
  varying float vAlter, vZ, vNebel;
  void main() {
    vec2 q = gl_PointCoord - 0.5;
    q.x *= 1.5 + q.y;
    float a = smoothstep(0.5, 0.0, length(q));
    a *= a * smoothstep(0.0, 0.12, vAlter) * (1.0 - vAlter);
    vec3 f = mix(vec3(1.0, 0.72, 0.24), vec3(0.95, 0.2, 0.03), smoothstep(0.05, 0.75, vAlter + vZ * 0.15));
    gl_FragColor = vec4(f * a * 0.85 * vNebel, 1.0);
  }
`

const RAUCH = /* glsl */ `
  varying float vAlter, vZ, vNebel;
  void main() {
    vec2 q = gl_PointCoord - 0.5;
    float l = length(q + 0.05 * vec2(sin(q.y * 14.0 + vZ * 20.0), cos(q.x * 13.0 + vZ * 30.0)));
    float a = smoothstep(0.5, 0.08, l) * smoothstep(0.0, 0.12, vAlter) * pow(1.0 - vAlter, 1.3) * 0.3;
    vec3 f = mix(vec3(0.16, 0.08, 0.04), vec3(0.05, 0.047, 0.045), smoothstep(0.0, 0.25, vAlter));
    gl_FragColor = vec4(f, a * vNebel);
  }
`

// Tageshelligkeit für den Schornsteinrauch (0.2 nachts bis 1 mittags), setzt himmelslauf.js
export const RAUCHLICHT = { value: 1 }

// Heller Rauch aus Schornsteinen; nachts dunkel, sonst leuchtet er
const KAMIN = /* glsl */ `
  uniform float hell;
  varying float vAlter, vZ, vNebel;
  void main() {
    vec2 q = gl_PointCoord - 0.5;
    float l = length(q + 0.05 * vec2(sin(q.y * 14.0 + vZ * 20.0), cos(q.x * 13.0 + vZ * 30.0)));
    float a = smoothstep(0.5, 0.05, l) * smoothstep(0.0, 0.15, vAlter) * pow(1.0 - vAlter, 1.5) * 0.42;
    vec3 f = mix(vec3(0.55, 0.52, 0.48), vec3(0.95, 0.9, 0.82), smoothstep(0.0, 0.5, vAlter)) * hell;
    gl_FragColor = vec4(f, a * mix(0.35, 1.0, vNebel));
  }
`

const FUNKE = /* glsl */ `
  varying float vAlter, vZ, vNebel;
  void main() {
    float a = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)) * (1.0 - vAlter) * step(0.02, vAlter);
    gl_FragColor = vec4(vec3(1.0, 0.45, 0.1) * a * vNebel, 1.0);
  }
`

/** quellen: { x, y, z, r, h }. Alle Teilchen bewegen sich allein auf der Grafikkarte. */
function wolke(quellen, jeQuelle, fragment, werte, additiv) {
  const n = quellen.length * jeQuelle
  const pos = new Float32Array(n * 3)
  const mass = new Float32Array(n * 2)
  const zufall = new Float32Array(n * 4).map(() => Math.random())
  quellen.forEach((q, i) => {
    for (let k = 0; k < jeQuelle; k++) {
      pos.set([q.x, q.y, q.z], (i * jeQuelle + k) * 3)
      mass.set([q.r * (werte.weite ?? 1), q.h * werte.hoch], (i * jeQuelle + k) * 2)
    }
  })
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('mass', new THREE.BufferAttribute(mass, 2))
  geo.setAttribute('zufall', new THREE.BufferAttribute(zufall, 4))
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: fragment,
    uniforms: {
      zeit: { value: 0 },
      skala: { value: 800 },
      tempo: { value: werte.tempo },
      groesse: { value: werte.groesse },
      wind: { value: werte.wind },
      streu: { value: werte.streu },
      hell: RAUCHLICHT,
    },
    transparent: true,
    depthWrite: false,
    blending: additiv ? THREE.AdditiveBlending : THREE.NormalBlending,
  })
  const punkte = new THREE.Points(geo, mat)
  punkte.frustumCulled = false
  return punkte
}

/** Flammen, Rauch, Funken und flackerndes Licht. Nur die nächsten Feuer beleuchten die Umgebung. kamin: nur heller Rauch. */
export class Feuer {
  constructor(szene, alle, lichter = 5) {
    const quellen = (this.quellen = alle.filter((q) => !q.kamin))
    const rauchend = quellen.filter((q) => q.rauch)
    this.wolken = [
      wolke(alle.filter((q) => q.kamin), 26, KAMIN, { tempo: 0.05, groesse: 5, wind: 0.6, streu: 3.4, hoch: 9, weite: 1.3 }, false),
      wolke(rauchend, 34, RAUCH, { tempo: 0.085, groesse: 4.2, wind: 0.35, streu: 2.6, hoch: 7, weite: 1.2 }, false),
      wolke(quellen, 46, FLAMME, { tempo: 0.95, groesse: 1.5, wind: 0.12, streu: 0.25, hoch: 1 }, true),
      wolke(quellen, 10, FUNKE, { tempo: 0.28, groesse: 0.07, wind: 0.5, streu: 3, hoch: 3.4 }, true),
    ]
    this.wolken.forEach((w, i) => {
      w.renderOrder = i + 1
      szene.add(w)
    })
    this.lichter = Array.from({ length: lichter }, (_, i) => {
      const l = new THREE.PointLight(0xff7a2a, 0, 26, 1.6)
      l.userData.phase = i * 2.3
      szene.add(l)
      return l
    })
  }

  update(t, pos, bildhoehe) {
    for (const w of this.wolken) {
      w.material.uniforms.zeit.value = t
      w.material.uniforms.skala.value = bildhoehe
    }
    // etagen: Feuer auf einer anderen Ebene (Straße, Kanalisation) zählen erst zuletzt.
    const abstand = (q) => (q.x - pos.x) ** 2 + (q.z - pos.z) ** 2 + (Math.abs(q.y - pos.y) > 8 ? 1e6 : 0) + (this.etagen && q.y < -1 !== pos.y < -1.5 ? 1e6 : 0)
    // Licht nur gelegentlich neu verteilen, damit es nicht springt
    // Nach einem Sprung, etwa beim Wiederbeleben, sofort
    const gesprungen = this.ort && (this.ort.x - pos.x) ** 2 + (this.ort.z - pos.z) ** 2 + (this.ort.y - pos.y) ** 2 > 64
    if (!this.naechste || t - this.zuletzt > 0.7 || gesprungen) {
      this.zuletzt = t
      this.ort = { x: pos.x, y: pos.y, z: pos.z }
      this.naechste = this.quellen.filter((q) => q.licht).sort((a, b) => abstand(a) - abstand(b)).slice(0, this.lichter.length)
    }
    this.lichter.forEach((l, i) => {
      const q = this.naechste[i]
      if (!q) return
      const p = l.userData.phase
      l.position.set(q.x + (q.lx ?? 0), q.y + 0.8, q.z + (q.lz ?? 0))
      l.intensity = q.licht * (0.8 + 0.14 * Math.sin(t * 11 + p) + 0.1 * Math.sin(t * 23 + p * 2))
    })
  }
}
