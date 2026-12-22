const ZELLE = 8
const RAND = 1.2 // größter Radius, mit dem abgefragt wird

/** Feste Hindernisse (Kreise und gedrehte Kästen) in einem Suchgitter. */
export class Kollision {
  zellen = new Map()

  /** Gibt das Hindernis zurück; aus = true schaltet es ab, zum Beispiel für Türen. */
  kreis(x, z, r, unten, oben) {
    return this.#eintragen({ x, z, r, unten, oben, weite: r })
  }

  kasten(x, z, b, t, drehung, unten, oben) {
    return this.#eintragen({ x, z, hx: b / 2, hz: t / 2, cos: Math.cos(drehung), sin: Math.sin(drehung), unten, oben, weite: Math.hypot(b, t) / 2 })
  }

  #eintragen(k) {
    const w = k.weite + RAND
    for (let i = Math.floor((k.x - w) / ZELLE); i <= Math.floor((k.x + w) / ZELLE); i++) {
      for (let j = Math.floor((k.z - w) / ZELLE); j <= Math.floor((k.z + w) / ZELLE); j++) {
        const s = i * 1000 + j
        if (!this.zellen.has(s)) this.zellen.set(s, [])
        this.zellen.get(s).push(k)
      }
    }
    return k
  }

  nahe(x, z) {
    return this.zellen.get(Math.floor(x / ZELLE) * 1000 + Math.floor(z / ZELLE)) ?? []
  }

  /** Schiebt einen stehenden Zylinder (Radius r, Füße auf pos.y) aus allen Hindernissen. */
  schiebe(pos, r) {
    let beruehrt = false
    for (const k of this.nahe(pos.x, pos.z)) {
      if (k.aus || pos.y > k.oben - 0.35 || pos.y + 1.6 < k.unten) continue
      const dx = pos.x - k.x
      const dz = pos.z - k.z
      if (k.r !== undefined) {
        const d = Math.hypot(dx, dz)
        const soll = k.r + r
        if (d >= soll || d === 0) continue
        pos.x = k.x + (dx / d) * soll
        pos.z = k.z + (dz / d) * soll
        beruehrt = true
        continue
      }
      let lx = dx * k.cos - dz * k.sin
      let lz = dx * k.sin + dz * k.cos
      const nx = Math.max(-k.hx, Math.min(k.hx, lx))
      const nz = Math.max(-k.hz, Math.min(k.hz, lz))
      const ax = lx - nx
      const az = lz - nz
      const d = Math.hypot(ax, az)
      if (d >= r) continue
      if (d > 0) {
        lx = nx + (ax / d) * r
        lz = nz + (az / d) * r
      } else if (k.hx - Math.abs(lx) < k.hz - Math.abs(lz)) {
        lx = Math.sign(lx || 1) * (k.hx + r)
      } else {
        lz = Math.sign(lz || 1) * (k.hz + r)
      }
      pos.x = k.x + lx * k.cos + lz * k.sin
      pos.z = k.z - lx * k.sin + lz * k.cos
      beruehrt = true
    }
    return beruehrt
  }

  /** Liegt der Punkt in einem Hindernis? mindest blendet dünne Stämme für die Kamera aus. */
  trifft(x, y, z, puffer = 0, mindest = 0) {
    for (const k of this.nahe(x, z)) {
      if (k.aus || y > k.oben + puffer || y < k.unten - puffer) continue
      const dx = x - k.x
      const dz = z - k.z
      if (k.r !== undefined) {
        if (k.r >= mindest && Math.hypot(dx, dz) < k.r + puffer) return true
      } else if (Math.abs(dx * k.cos - dz * k.sin) < k.hx + puffer && Math.abs(dx * k.sin + dz * k.cos) < k.hz + puffer) {
        return true
      }
    }
    return false
  }

  /** Freie Sicht zwischen zwei Punkten? */
  frei(a, b, boden) {
    const d = a.distanceTo(b)
    const n = Math.ceil(d / 0.6)
    for (let i = 1; i < n; i++) {
      const f = i / n
      const x = a.x + (b.x - a.x) * f
      const y = a.y + (b.y - a.y) * f
      const z = a.z + (b.z - a.z) * f
      if (this.trifft(x, y, z) || boden(x, z, y) > y) return false
    }
    return true
  }
}
