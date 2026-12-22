import * as THREE from 'three'
import { dach } from './szenen/dach.js'
import { lichtung } from './szenen/lichtung.js'
import { valenfurt } from './szenen/valenfurt.js'
import { wald } from './szenen/wald.js'

const SZENEN = {
  valenfurt,
  dach,
  lichtung,
  wald: () => wald(false),
  'wald-duester': () => wald(true),
}
const BLENDE = 0.6 // Sekunden

/** Zeigt die 3D-Szenen und fährt die Kamera durch die Einstellungen. */
export class Buehne {
  szenen = new Map()
  aktuell = null
  wartend = null
  deckkraft = 0
  zeit = 0
  start = 0
  ziel = new THREE.Vector3()
  blick = new THREE.Vector3()

  constructor(container) {
    this.container = container
    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.15
    this.renderer.shadowMap.enabled = true
    this.pmrem = new THREE.PMREMGenerator(this.renderer)
    this.kamera = new THREE.PerspectiveCamera(45, 1, 0.1, 900)
    this.ruhig = matchMedia('(prefers-reduced-motion: reduce)')
    this.renderer.domElement.style.opacity = 0
    container.append(this.renderer.domElement)

    this.beobachter = new ResizeObserver(() => this.groesse())
    this.beobachter.observe(container)
    this.groesse()
    this.uhr = performance.now()
    this.renderer.setAnimationLoop(() => this.bild())
  }

  groesse() {
    const { clientWidth: b, clientHeight: h } = this.container
    if (!b || !h) return
    this.renderer.setSize(b, h)
    this.kamera.aspect = b / h
    this.kamera.fov = b < h ? 62 : 45
    if (this.aktuell?.versatz) {
      // Motiv aus der Mitte rücken, damit der Text Platz hat: rechts, im Hochformat oben
      const [x, y] = b < h ? [0, 0.24] : [-0.2, 0]
      this.kamera.setViewOffset(b, h, x * b, y * h, b, h)
    } else {
      this.kamera.clearViewOffset()
    }
    this.kamera.updateProjectionMatrix()
  }

  zeige(einstellung) {
    this.wartend = einstellung
  }

  /** Dreht die Figur im Charakterbildschirm. */
  drehe(betrag) {
    if (this.aktuell) this.holeSzene(this.aktuell.szene).drehe?.(betrag)
  }

  wechsle(einstellung) {
    this.aktuell = einstellung
    this.wartend = null
    this.start = this.zeit
    this.holeSzene(einstellung.szene).setze?.(einstellung)
    this.groesse()
  }

  holeSzene(name) {
    if (!this.szenen.has(name)) {
      const s = SZENEN[name]()
      const nurHimmel = new THREE.Scene()
      nurHimmel.add(s.kuppel.clone())
      s.umgebung = this.pmrem.fromScene(nurHimmel, 0, 0.1, 900)
      s.szene.environment = s.umgebung.texture
      s.szene.environmentIntensity = s.umgebungStaerke
      this.szenen.set(name, s)
    }
    return this.szenen.get(name)
  }

  bild() {
    const jetzt = performance.now()
    const dt = Math.min((jetzt - this.uhr) / 1000, 0.1)
    this.uhr = jetzt
    if (!this.ruhig.matches) this.zeit += dt

    if (this.wartend?.gleiten && this.wartend.szene === this.aktuell?.szene) {
      // gleiche Szene: ohne Blende von der jetzigen Kameraposition weiterfahren
      this.wechsle({ ...this.wartend, von: this.kamera.position.toArray(), blickVon: this.blick.toArray() })
    } else if (this.wartend) {
      this.deckkraft = this.aktuell ? Math.max(0, this.deckkraft - dt / BLENDE) : 0
      if (this.deckkraft === 0) {
        this.wechsle(this.wartend)
        this.uhr = performance.now() // Ladezeit nicht mitzählen
      }
    } else {
      this.deckkraft = Math.min(1, this.deckkraft + dt / BLENDE)
    }
    this.renderer.domElement.style.opacity = this.deckkraft
    if (!this.aktuell) return

    const { von, nach, blick, blickVon = blick, dauer, szene: name } = this.aktuell
    // Bei reduzierter Bewegung steht die Zeit still: gleitende Ansichten springen dann ans Ziel.
    const f = this.ruhig.matches && this.aktuell.gleiten ? 1 : Math.min((this.zeit - this.start) / dauer, 1)
    const weich = 1 - (1 - f) ** 2
    this.kamera.position.set(...von).lerp(this.ziel.set(...nach), weich)
    this.blick.set(...blickVon).lerp(this.ziel.set(...blick), weich)
    this.kamera.lookAt(this.blick)
    const s = this.holeSzene(name)
    s.update(this.zeit, this.kamera)
    this.renderer.render(s.szene, this.kamera)
  }

  ende() {
    this.renderer.setAnimationLoop(null)
    this.beobachter.disconnect()
    for (const s of this.szenen.values()) {
      s.umgebung.dispose()
      s.szene.traverse((o) => {
        o.geometry?.dispose()
        o.shadow?.dispose?.()
        o.material?.map?.dispose()
        o.material?.bumpMap?.dispose()
        o.material?.dispose()
      })
    }
    this.pmrem.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
