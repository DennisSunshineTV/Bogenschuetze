import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

/**
 * Düstere Farbstimmung nach dem Tonemapping: etwas weniger Farbe, mehr Kontrast,
 * kühle Schatten und warmes Licht, dunkle Bildränder und ein feines Filmkorn.
 */
const STIMMUNG = {
  uniforms: {
    tDiffuse: { value: null },
    saettigung: { value: 0.82 },
    kontrast: { value: 1.08 },
    schatten: { value: new THREE.Color(0.86, 0.94, 1.08) }, // kühl
    licht: { value: new THREE.Color(1.04, 1.0, 0.93) }, // warm
    rand: { value: 0.42 },
    korn: { value: 0.03 },
    zeit: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float saettigung, kontrast, rand, korn, zeit;
    uniform vec3 schatten, licht;
    varying vec2 vUv;
    float zufall(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec4 bild = texture2D(tDiffuse, vUv);
      vec3 c = bild.rgb;
      float hell = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(hell), c, saettigung);
      c = (c - 0.5) * kontrast + 0.5;
      // Sehr helle Flächen wie der Himmel bleiben fast neutral
      vec3 ton = mix(schatten, licht, smoothstep(0.1, 0.75, hell));
      c *= mix(ton, vec3(1.0), smoothstep(0.82, 1.0, hell) * 0.7);
      vec2 m = vUv - 0.5;
      c *= 1.0 - rand * smoothstep(0.25, 0.85, dot(m, m) * 2.2);
      c += (zufall(vUv * 913.0 + zeit) - 0.5) * korn;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), bild.a);
    }`,
}

/** Nachbearbeitung: Leuchten um helle Lichter (Fenster, Fackeln, Feuer) und die Farbstimmung. */
export class Nachbild {
  constructor(renderer, szene, kamera) {
    this.renderer = renderer
    // Eigenes Ziel mit Kantenglättung, sonst würden die Kanten ohne Nachbearbeitung schärfer aussehen als mit.
    const ziel = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
    this.komponist = new EffectComposer(renderer, ziel)
    this.komponist.addPass(new RenderPass(szene, kamera))
    // Nur, was heller als die Schwelle ist, leuchtet: Feuer, Fackeln, Fenster, Laternen, Blitze.
    this.leuchten = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.55, 0.92)
    this.komponist.addPass(this.leuchten)
    this.komponist.addPass(new OutputPass())
    this.stimmung = new ShaderPass(STIMMUNG)
    this.komponist.addPass(this.stimmung)
  }

  setSize(b, h) {
    this.komponist.setPixelRatio(this.renderer.getPixelRatio())
    this.komponist.setSize(b, h)
  }

  render(zeit) {
    this.stimmung.uniforms.zeit.value = zeit % 100
    this.komponist.render()
  }

  dispose() {
    this.komponist.dispose()
  }
}
