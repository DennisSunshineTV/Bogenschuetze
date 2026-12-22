import { useEffect, useRef } from 'react'
import { maleGelaende, pergament } from './kartenmaler.js'

/** Sichtbarer Ausschnitt in Metern [x0, z0, Breite, Höhe]: Grundriss, Versteck oder ganzes Gebiet. */
const ansichtVon = (plan, nah) => (plan ? [-126, -120, 252, 252] : nah ? [-92, -92, 184, 184] : [-165, -165, 330, 330])

// Zum Messen der Namen: gleiche Schrift wie auf der Karte
const messer = document.createElement('canvas').getContext('2d')
const breiteVon = (text, groesse, fett) => {
  messer.font = `${fett ? 600 : 400} ${groesse}px 'EB Garamond', Georgia, serif`
  return messer.measureText(text).width
}
// Kasten gegen Kasten oder gegen Kreis ({ kreis: { x, z, r } })
const ueberlappt = (a, b) => {
  if (!b.kreis) return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0
  const { x, z, r } = b.kreis
  return Math.hypot(Math.max(a.x0 - x, 0, x - a.x1), Math.max(a.y0 - z, 0, z - a.y1)) < r
}
// Überdeckte Fläche (bei Kreisen genähert über den umgebenden Kasten)
const flaeche = (a, b) => {
  const k = b.kreis ? { x0: b.kreis.x - b.kreis.r, x1: b.kreis.x + b.kreis.r, y0: b.kreis.z - b.kreis.r, y1: b.kreis.z + b.kreis.r } : b
  return Math.max(0.01, (Math.min(a.x1, k.x1) - Math.max(a.x0, k.x0)) * (Math.min(a.y1, k.y1) - Math.max(a.y0, k.y0)))
}

/**
 * Wo die Namen der Orte stehen, ohne sich zu überdecken. Jeder Name probiert Plätze dicht an seinem Kreis
 * (unten, rechts, links, oben, schräg), erst dann etwas weiter weg; dann zeigt ein feiner Strich zum Kreis.
 * Ist nirgends Platz, nimmt er den Platz mit der kleinsten Überdeckung. Kreise der Orte sind ebenfalls Hindernisse.
 * groesse: Schriftgröße in Metern. Gibt je Ort { x, y, anker, strich } zurück (y ist die Grundlinie, strich: [x0, y0, x1, y1] oder null).
 */
function legeNamen(orte, groesse, radius, besucht, [ax, ay, ab]) {
  const hoch = groesse * 0.95
  const belegt = orte.map((o) => ({ kreis: { x: o.x, z: o.z, r: radius(o) + groesse * 0.15 } }))
  const plaetze = new Map()
  // Große Orte zuerst, sie haben den Vorrang auf ihren Platz unter dem Kreis
  const folge = [...orte].sort((a, b) => radius(b) - radius(a))
  for (const o of folge) {
    const rr = radius(o)
    const b = breiteVon(o.name, groesse, besucht(o)) + groesse * 0.3
    const l = groesse * 0.3 // Luft zum Kreis
    const kandidaten = []
    for (const weit of [0, 1.3, 2.6]) {
      const d = rr + l + weit * hoch
      const s = d * 0.72
      kandidaten.push(
        [o.x, o.z + d + hoch * 0.8, 'middle', weit], // unten
        [o.x + d, o.z + hoch * 0.3, 'start', weit], // rechts
        [o.x - d, o.z + hoch * 0.3, 'end', weit], // links
        [o.x, o.z - d - hoch * 0.25, 'middle', weit], // oben
        [o.x + s, o.z + s + hoch * 0.8, 'start', weit + 0.5], // rechts unten
        [o.x - s, o.z + s + hoch * 0.8, 'end', weit + 0.5], // links unten
        [o.x + s, o.z - s, 'start', weit + 0.5], // rechts oben
        [o.x - s, o.z - s, 'end', weit + 0.5], // links oben
      )
    }
    const kasten = ([x, y, anker]) => {
      const x0 = anker === 'middle' ? x - b / 2 : anker === 'start' ? x : x - b
      return { x0, x1: x0 + b, y0: y - hoch * 0.8, y1: y + hoch * 0.25 }
    }
    const eigener = belegt[orte.indexOf(o)]
    const deckung = (k) => {
      const kk = kasten(k)
      let summe = 0
      for (const x of belegt) if (x !== eigener && ueberlappt(kk, x)) summe += flaeche(kk, x)
      return summe
    }
    // Eindeutig: Der eigene Kreis muss dem Namen näher sein als jeder andere Kreis (Abstand Kreisrand zu Namenskasten)
    const abstand = (kk, p) => Math.hypot(Math.max(kk.x0 - p.x, 0, p.x - kk.x1), Math.max(kk.y0 - p.z, 0, p.z - kk.y1)) - radius(p)
    const eindeutig = (k) => {
      const kk = kasten(k)
      const eigen = abstand(kk, o)
      return orte.every((p) => p === o || abstand(kk, p) > eigen + groesse * 0.4)
    }
    // Innerhalb der Karte bleiben
    const rand = groesse * 0.6
    const drin = (k) => { const kk = kasten(k); return kk.x0 > ax + rand && kk.x1 < ax + ab - rand && kk.y0 > ay + rand && kk.y1 < ay + ab - rand }
    const gut = (k) => deckung(k) === 0 && drin(k)
    // Bevorzugt eindeutig; sonst ein freier Platz mit Strich zum eigenen Kreis
    const frei = kandidaten.find((k) => gut(k) && eindeutig(k)) ?? kandidaten.find((k) => gut(k) && k[3] >= 1) ?? kandidaten.find(gut) ?? kandidaten.filter(drin).reduce((a, k) => (deckung(k) < deckung(a) ? k : a), kandidaten[0])
    const kk = kasten(frei)
    belegt.push(kk)
    // Steht der Name schräg oder abseits, führt ein feiner Strich vom Kreisrand zur nächsten Stelle des Namens
    let strich = null
    if (frei[3] >= 0.5 || !eindeutig(frei)) {
      const nx = Math.min(Math.max(o.x, kk.x0), kk.x1)
      const ny = Math.min(Math.max(o.z, kk.y0), kk.y1)
      const d = Math.hypot(nx - o.x, ny - o.z) || 1
      strich = [o.x + ((nx - o.x) / d) * rr, o.z + ((ny - o.z) / d) * rr, nx, ny]
    }
    plaetze.set(o.id, { x: frei[0], y: frei[1], anker: frei[2], strich })
  }
  return plaetze
}

/** Grundriss: Schrift so klein, dass das längste Wort in den Raum des Orts passt (höchstens 4,6). */
function groesseImRaum(o, raeume) {
  const raum = raeume.find(([x0, z0, x1, z1]) => o.x > x0 && o.x < x1 && o.z > z0 && o.z < z1)
  if (!raum) return 4.6
  const laengstes = Math.max(...o.name.split(' ').map((w) => breiteVon(w, 1, false)))
  return Math.max(2.6, Math.min(4.6, ((raum[2] - raum[0]) * 0.88) / laengstes))
}

/**
 * Große Karte des Gebiets (Taste M) im Stil der Minimap: Gelände gemalt auf einer Leinwand,
 * darüber Orte, Aufgaben und Lorian als SVG. Norden ist oben.
 */
export default function Gebietskarte({ spiel, onZu, onReisen }) {
  const { pos } = spiel.spieler
  const { ORTE, WEGE, PLAN } = spiel.kap
  const unten = pos.y < -1.5
  const besucht = (o) => spiel.stand.orte.has(o.id)
  // Eine im Versteck studierte Karte zeigt die geheimen Orte, mit dem Ausguck auch die versteckten Truhen.
  const wissen = spiel.kartenwissen
  // Das Versteck ist kleiner als ein Kapitel: näher heran.
  const nah = spiel.imVersteck
  const ansicht = ansichtVon(PLAN, nah)
  const land = PLAN ? 0 : nah ? 84 : 156
  const bekannt = ORTE.filter((o) => (spiel.stand.orte.has(o.id) || !o.geheim || wissen.orte) && (!PLAN || Boolean(o.unten) === unten))
  const truhen = wissen.truhen ? spiel.kap.PUNKTE.filter((p) => p.truhe && p.versteckt && !spiel.stand.erledigt.has(p.id) && (!PLAN || (p.y ?? 0) < -1.5 === unten)) : []
  const leinwand = useRef(null)
  const raeume = PLAN?.[unten ? 'unten' : 'oben'] ?? []
  const kreisVon = (o) => (o.gross ? 24 : 7)
  const namen = PLAN ? null : legeNamen(bekannt, nah ? 5.2 : 9, kreisVon, besucht, ansicht)

  // Gelände einmal malen, bei Größenänderung neu
  useEffect(() => {
    const c = leinwand.current
    const g = c.getContext('2d')
    const [x0, y0, b] = ansichtVon(PLAN, nah)
    // Nur was auf Lorians Ebene steht: im Gewölbe das Untergeschoss, sonst alles vom Boden bis zum ersten Stock
    const ebene = (k) => {
      const u = k.unten ?? 0
      if (PLAN && unten) return u < -1.5
      return u > -1.5 && u < 2.5
    }
    const male = () => {
      const groesse = c.clientWidth
      if (!groesse) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      c.width = c.height = Math.round(groesse * dpr)
      const s = c.width / b // Pixel je Meter
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, c.width, c.height)
      const mx = -x0 * s
      const my = -y0 * s
      const r = land ? land * s : c.width
      g.save()
      if (land) {
        g.beginPath()
        g.arc(mx, my, r, 0, Math.PI * 2)
        g.clip()
      }
      // Grundriss: Pergament über die ganze Fläche, Verlauf von der Bildmitte
      g.fillStyle = land ? pergament(g, mx, my, r) : pergament(g, c.width / 2, c.height / 2, c.width * 0.75)
      g.fillRect(0, 0, c.width, c.height)
      // Feines Raster alle 20 Meter
      g.setTransform(s, 0, 0, s, mx, my)
      g.strokeStyle = 'rgb(214 178 110 / 0.06)'
      g.lineWidth = 1 / s
      for (let v = Math.ceil(x0 / 20) * 20; v < x0 + b; v += 20) {
        g.beginPath()
        g.moveTo(v, y0)
        g.lineTo(v, y0 + b)
        g.moveTo(x0, v)
        g.lineTo(x0 + b, v)
        g.stroke()
      }
      maleGelaende(g, spiel, { ausschnitt: [x0, y0, x0 + b, y0 + b], ebene, wege: !PLAN })
      g.restore()
      // Goldener Ring um das Land
      if (land) {
        g.beginPath()
        g.arc(mx, my, r - 1.5 * dpr, 0, Math.PI * 2)
        g.lineWidth = 2.5 * dpr
        g.strokeStyle = 'rgb(214 178 110 / 0.75)'
        g.stroke()
        g.beginPath()
        g.arc(mx, my, r + 3 * dpr, 0, Math.PI * 2)
        g.lineWidth = 1 * dpr
        g.strokeStyle = 'rgb(214 178 110 / 0.3)'
        g.stroke()
      }
    }
    male()
    const beobachter = new ResizeObserver(male)
    beobachter.observe(c)
    return () => beobachter.disconnect()
  }, [spiel, PLAN, nah, unten, land])

  return (
    <div className="schleier">
      <div className={PLAN ? 'kartenbild plan' : 'kartenbild'}>
        <canvas ref={leinwand} aria-hidden="true" />
        <svg className={PLAN ? 'karte plan' : nah ? 'karte nah' : 'karte'} viewBox={ansicht.join(' ')} role="img" aria-label="Karte der Umgebung">
          {PLAN?.[unten ? 'unten' : 'oben'].map(([x0, z0, x1, z1]) => <rect className={bekannt.some((o) => besucht(o) && o.x > x0 && o.x < x1 && o.z > z0 && o.z < z1) ? 'raum besucht' : 'raum'} key={`${x0},${z0}`} x={x0} y={z0} width={x1 - x0} height={z1 - z0} />)}
          {nah && <rect className="huette" x="-7" y="-5" width="14" height="10" />}
          {PLAN && WEGE.map((w, i) => <polyline key={i} points={w.map((p) => p.join()).join(' ')} />)}
          {bekannt.map((o) => (
            <g key={o.id} className={besucht(o) ? 'ort besucht' : 'ort'}>
              {!PLAN && <circle cx={o.x} cy={o.z} r={kreisVon(o)} />}
              {PLAN
                ? (() => {
                    const gr = groesseImRaum(o, raeume)
                    return o.name.split(' ').map((wort, i) => <text key={wort} x={o.x} y={o.z + i * gr * 1.2} style={{ fontSize: gr }}>{wort}</text>)
                  })()
                : (() => {
                    const n = namen.get(o.id)
                    return (
                      <>
                        {n.strich && <line className="zeiger" x1={n.strich[0]} y1={n.strich[1]} x2={n.strich[2]} y2={n.strich[3]} />}
                        <text x={n.x} y={n.y} style={{ textAnchor: n.anker }}>{o.name}</text>
                      </>
                    )
                  })()}
            </g>
          ))}
          {spiel.marken().map((m) => m.art === 'neu' ? <text key={m.id} className="neu" x={m.x} y={m.z + 5}>!</text> : (
            <rect className={`marke ${m.art ?? ''}${m.verfolgt ? ' verfolgt' : ''}`} key={m.id} x={m.x - (m.verfolgt ? 4.5 : 3)} y={m.z - (m.verfolgt ? 4.5 : 3)} width={m.verfolgt ? 9 : 6} height={m.verfolgt ? 9 : 6} transform={`rotate(45 ${m.x} ${m.z})`} />
          ))}
          {truhen.map((p) => <circle key={p.id} className="truhe" cx={p.x} cy={p.z} r="2.6" />)}
          <path className="lorian" d="M0 -9 L6 7 L0 3 L-6 7 Z" transform={`translate(${pos.x} ${pos.z}) rotate(${(-spiel.gier * 180) / Math.PI})${nah ? ' scale(0.6)' : ''}`} />
          <text x={PLAN ? -108 : 0} y={PLAN ? -100 : nah ? -78 : -146} className="nord">N</text>
        </svg>
      </div>
      <p className="legende"><span><b>◆</b> Aufgabe</span><span className="quest">◆ Nebenquest</span><span className="verfolgt">◆ Verfolgt</span><span className="neu">! Verfügbare Quest</span>{truhen.length > 0 && <span className="truhe">● Versteckte Truhe</span>}</p>
      <nav>
        <button type="button" className="haupt" onClick={onZu} autoFocus>Karte schließen</button>
        <button type="button" onClick={onReisen}>In ein anderes Gebiet reisen</button>
      </nav>
    </div>
  )
}
