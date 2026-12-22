import { MathUtils } from 'three'
import { V } from './mensch.js'

const { clamp, lerp, smoothstep } = MathUtils

/** Feste Posen für Charakterbildschirm, Prolog und Dorfbewohner. */
export const POSEN = {
  stehen: {
    huefte: V(0, 0.94, 0),
    neigung: 0.06,
    wendung: 0,
    fuesse: [V(-0.06, 0.09, 0.33), V(0.09, 0.09, -0.33)],
    fussDrehung: [0.35, -0.35],
    haende: [V(-0.37, 0.96, 0.24), V(-0.29, 1.17, 0.02)],
    ellbogen: [V(0.4, -0.4, 0.9), V(0.4, -0.4, -0.9)],
    bogen: { achse: V(-0.05, 0.24, 0.97), gespannt: true },
  },
  knien: {
    huefte: V(0, 0.5, 0),
    neigung: 0.1,
    wendung: -0.95,
    fuesse: [V(-0.42, 0.09, 0.13), V(0.44, 0.17, -0.12)],
    knie: [V(-0.5, 1, 0.1), V(-0.4, -1, 0)],
    fussDrehung: [0, 0],
    fussNeigung: [0, 1.2],
    haende: [V(-0.72, 1.17, 0), V(-0.12, 1.2, -0.09)],
    ellbogen: [V(0, -1, 0.2), V(0.7, 0.35, -0.7)],
    bogen: { achse: V(0, 1, 0), gespannt: true },
    rockVorn: 1.15,
  },
  liegen: {
    huefte: V(0, 0.93, 0),
    neigung: 0,
    wendung: 0,
    kopfDrehung: 0.5,
    fuesse: [V(-0.1, 0.2, 0.17), V(0.02, 0.09, -0.12)],
    haende: [V(-0.2, 1.16, 0.02), V(0, 0.86, -0.3)],
    ellbogen: [V(0.4, -0.2, 0.9), V(0.4, -0.4, -0.9)],
  },
  doesen: {
    huefte: V(0.12, 0.16, 0),
    neigung: 0.12,
    wendung: 0.1,
    kopfNeigung: 0.75,
    kopfDrehung: 0.25,
    fuesse: [V(-0.72, 0.09, 0.2), V(-0.42, 0.09, -0.2)],
    knie: [V(-0.2, 1, 0.25), V(-0.2, 1, -0.2)],
    haende: [V(-0.24, 0.42, 0.14), V(-0.26, 0.44, -0.12)],
    ellbogen: [V(0.2, -0.5, 1), V(0.2, -0.5, -1)],
  },
  hocken: {
    huefte: V(0.1, 0.3, 0),
    neigung: 0.35,
    wendung: 0,
    kopfNeigung: 0.25,
    fuesse: [V(-0.35, 0.09, 0.14), V(-0.3, 0.09, -0.16)],
    knie: [V(-0.2, 1, 0.1), V(-0.2, 1, -0.1)],
    haende: [V(-0.42, 0.5, 0.06), V(-0.4, 0.46, -0.08)],
    ellbogen: [V(0, -0.5, 1), V(0, -0.5, -1)],
  },
}

// Ausholen und Treffen der rechten Hand: Hieb von rechts, Rückhand, Stich, Hieb von oben
const HIEBE = [
  [[0.16, 0.3, -0.3], [-0.62, -0.12, 0.16]],
  [[-0.24, 0.16, 0.3], [-0.5, -0.06, -0.36]],
  [[0.16, -0.06, -0.32], [-0.7, 0.04, -0.03]],
  [[0.1, 0.52, -0.16], [-0.56, -0.34, 0.06]],
]
const DREHUNG = [[-0.5, 0.5], [0.45, -0.4], [-0.55, 0.3], [-0.25, 0.2]]

/** Schlagbewegung der rechten Hand, relativ zur Schultermitte. f läuft von 0 bis 1. */
function schlagHand(f, ruhe, art) {
  const [ausgeholt, getroffen] = HIEBE[art].map((p) => V(...p))
  if (f < 0.4) return ruhe.clone().lerp(ausgeholt, smoothstep(f, 0, 0.4))
  if (f < 0.6) return ausgeholt.lerp(getroffen, (f - 0.4) / 0.2)
  return getroffen.lerp(ruhe, smoothstep(f, 0.65, 1))
}

/**
 * Errechnet die Pose aus dem Bewegungszustand.
 * schlagart: siehe HIEBE. wehr: Waffe kampfbereit vor dem Körper. deckung: gehobene Waffe, beides 0 bis 1.
 * vor/seit: Laufrichtung relativ zur Blickrichtung. schlag < 0: kein Schlag.
 */
export function bewegungsPose({ phase = 0, tempo = 0, vor = 1, seit = 0, ducken = 0, zielen = 0, zug = 0, lege = 0, pitch = 0, schlag = -1, schlagart = 0, wehr = 0, deckung = 0, beidhaendig = false, armbrust = false, luft = 0, rede = 0, horn = 0, t = 0 }) {
  const lauf = clamp(tempo / 6.5, 0, 1)
  const geht = clamp(tempo / 1.2, 0, 1)
  const schritt = (0.2 + 0.36 * lauf) * geht
  const hub = (0.07 + 0.18 * lauf) * geht
  // Beim Zielen steht er tief und breit, das hintere Bein gestreckt.
  const breit = zielen * (1 - geht) * (1 - 0.6 * ducken)
  const huefte = V(0.02 + 0.03 * breit, 0.93 - 0.1 * breit - 0.27 * ducken - 0.035 * geht + 0.025 * geht * Math.cos(phase * 2) + Math.sin(t * 1.6) * 0.004, 0)

  const fuesse = [1, -1].map((s, i) => {
    const w = phase + i * Math.PI
    const stand = zielen > 0.1 ? -s * (s > 0 ? 0.2 + 0.1 * breit : 0.17 + 0.27 * breit) * zielen : -s * 0.04
    const weit = Math.sin(w) * schritt
    return V(
      stand * (1 - geht * 0.6) - vor * weit + 0.12 * luft * s,
      0.09 + Math.max(0, Math.cos(w)) * hub + luft * (0.16 + 0.08 * s),
      s * (0.11 + 0.05 * ducken) - seit * weit,
    )
  })
  const neigung = lerp(0.05 + 0.2 * lauf + 0.5 * ducken, 0.05 + 0.15 * ducken, zielen)
  const mitte = V(huefte.x - Math.sin(neigung) * 0.53, huefte.y + Math.cos(neigung) * 0.53, 0)

  const schwung = Math.sin(phase) * (0.08 + 0.26 * lauf) * geht
  const hoch = -0.49 + 0.2 * lauf + 0.08 * ducken
  const links = V(-0.1 + schwung, hoch, 0.3)
  const ruheRechts = V(-0.1 - schwung, hoch, -0.3)
  if (wehr > 0) {
    const ruhig = 1 - 0.6 * lauf
    links.lerp(V(-0.34 + schwung * 0.4, -0.16, 0.24), wehr * ruhig)
    ruheRechts.lerp(V(-0.36 - schwung * 0.4, -0.12, -0.2), wehr * ruhig)
  }
  if (deckung > 0) {
    links.lerp(V(-0.4, 0, 0.2), deckung)
    ruheRechts.lerp(V(-0.44, 0.1, -0.12), deckung)
  }
  if (rede > 0) ruheRechts.lerp(V(-0.34, -0.14 + Math.sin(t * 3.1) * 0.07, -0.2 + Math.sin(t * 2.3) * 0.06), rede)
  // Horn oder hohle Hand am Mund
  if (horn > 0) ruheRechts.lerp(V(-0.24, 0.2, -0.05), horn)
  let rechts = ruheRechts
  let wendung = schwung * 0.4 - 0.25 * deckung
  if (schlag >= 0) {
    rechts = schlagHand(schlag, ruheRechts, schlagart)
    const [ab, an] = DREHUNG[schlagart]
    wendung = schlag < 0.4 ? ab * smoothstep(schlag, 0, 0.4) : lerp(ab, an, smoothstep(schlag, 0.4, 0.6)) * (1 - smoothstep(schlag, 0.65, 1))
  }
  // Die zweite Hand sitzt tiefer am langen Griff.
  if (beidhaendig && zielen < 0.3) links.lerp(rechts.clone().add(V(0.05, -0.11, 0.05)), Math.max(wehr, schlag >= 0 ? 1 : 0))
  if (zielen > 0) {
    // Der Bogenarm ist gestreckt, die Sehne kommt an den Mundwinkel, der Ellbogen steht hoch auf der Linie des Pfeils.
    const hin = V(-Math.cos(pitch), Math.sin(pitch), 0)
    const griff = V(-0.167, 0.13, -0.01).addScaledVector(hin, 0.54)
    const anlegen = griff.clone().addScaledVector(hin, -0.2).add(V(0, 0.02, -0.03))
    const gespannt = griff.clone().addScaledVector(hin, -0.6).add(V(0, 0.02, -0.07))
    links.lerp(griff, zielen)
    // Nachlegen: die Hand greift über die Schulter in den Köcher.
    const hand = anlegen.lerp(gespannt, zug).lerp(V(0.13, 0.3, -0.26), Math.sin(Math.PI * Math.min(1, lege)))
    rechts = rechts.clone().lerp(hand, zielen)
    if (armbrust) {
      // Der Kolben sitzt an der Schulter, die linke Hand stützt die Säule, die rechte liegt am Abzug.
      const vorn = hin.clone().multiplyScalar(0.44).add(V(-0.02, 0.1, -0.06))
      const abzug = hin.clone().multiplyScalar(0.21).add(V(-0.02, 0.1, -0.08))
      const laden = Math.sin(Math.PI * Math.min(1, lege))
      links.lerp(vorn.add(V(0, -0.3 * laden, 0)), zielen)
      rechts = rechts.clone().lerp(abzug.add(V(0.05 * Math.sin(lege * 25) * laden, -0.26 * laden, 0)), zielen)
    }
    wendung = lerp(wendung, armbrust ? -0.45 : -0.95, zielen)
  }
  return {
    laufwind: lauf * vor,
    huefte,
    neigung,
    wendung,
    kopfNeigung: lerp(-neigung * 0.1, -pitch * 0.5, zielen) + rede * Math.sin(t * 4.3) * 0.07 - horn * 0.2,
    fuesse,
    haende: [links.add(mitte), rechts.add(mitte)],
    ellbogen: [V(0.9, -0.4, 0.5).lerp(V(0, -1, 0.2), zielen), V(0.9, -0.4, -0.5).lerp(V(0.75, 0.55, -0.6), zielen)],
    bogen: { achse: V(-0.5, 0.86, 0.12).lerp(V(Math.sin(pitch), Math.cos(pitch), 0), zielen), gespannt: zielen > 0.75 },
  }
}

// Sitzen auf einer Bank: Oberschenkel waagerecht, Füße am Boden
const BANK = {
  huefte: V(0.06, 0.52, 0),
  neigung: 0.05,
  wendung: 0,
  fuesse: [V(-0.42, 0.09, 0.14), V(-0.4, 0.09, -0.14)],
  knie: [V(-1, 0.3, 0.1), V(-1, 0.3, -0.1)],
  fussDrehung: [0, 0],
  haende: [V(-0.3, 0.66, 0.16), V(-0.3, 0.66, -0.16)],
  ellbogen: [V(0.3, -0.5, 1), V(0.3, -0.5, -1)],
  rockVorn: 1.15,
}
const BODEN = { ...POSEN.doesen, kopfNeigung: 0.08, kopfDrehung: 0, rockVorn: 1.15 }
const kopie = (p) => ({ ...p, haende: p.haende.map((h) => h.clone()) })

/**
 * Posen der Bewohner im Alltag. was: bank, boden, essen, bodenEssen, stehEssen, betteln, beten, fegen, angeln, tragen.
 * t: Zeit in Sekunden, für ruhige Bewegungen. basis: Bewegungspose, auf die das Tragen oder Fegen gesetzt wird.
 */
export function alltagsPose(was, t, basis) {
  if (was === 'bank' || was === 'boden') return was === 'bank' ? BANK : BODEN
  if (was === 'essen' || was === 'bodenEssen') {
    const bank = was === 'essen'
    const p = kopie(bank ? BANK : BODEN)
    const y = p.huefte.y
    // Löffel zum Mund und zurück, dazwischen kauen
    const f = smoothstep(Math.sin(t * 1.7), -0.2, 0.9)
    p.haende[0].set(-0.32, y + (bank ? 0.22 : 0.3), 0.06)
    p.haende[1] = V(-0.33, y + (bank ? 0.26 : 0.34), -0.02).lerp(V(-0.15, y + (bank ? 0.66 : 0.7), -0.03), f)
    p.kopfNeigung = 0.12 - 0.1 * f
    return p
  }
  if (was === 'betteln') {
    const p = kopie(BODEN)
    p.haende[1].set(-0.52, 0.5 + Math.sin(t * 0.8) * 0.02, -0.12)
    p.kopfNeigung = 0.25
    return p
  }
  const p = basis ?? bewegungsPose({ t })
  if (was === 'beten') {
    p.haende = [V(-0.27, 1.24, 0.025), V(-0.27, 1.24, -0.025)]
    p.ellbogen = [V(0.2, -1, 0.8), V(0.2, -1, -0.8)]
    p.kopfNeigung = 0.38
  } else if (was === 'stehEssen') {
    // Im Stehen: Napf vor dem Bauch, Löffel zum Mund
    const f = smoothstep(Math.sin(t * 1.7), -0.2, 0.9)
    p.haende[0] = V(-0.3, 1.05, 0.05)
    p.haende[1] = V(-0.32, 1.1, -0.03).lerp(V(-0.15, 1.6, -0.03), f)
    p.ellbogen = [V(0.4, -0.6, 0.8), V(0.4, -0.6, -0.8)]
    p.kopfNeigung = 0.15 - 0.1 * f
  } else if (was === 'fegen') {
    const s = Math.sin(t * 2.6)
    p.haende = [V(-0.16, 1.12, -0.02 + s * 0.06), V(-0.32, 0.86, -0.1 + s * 0.16)]
    p.neigung = 0.22
    p.wendung = s * 0.15
  } else if (was === 'angeln') {
    p.haende = [V(-0.34, 1.02, 0.05), V(-0.28, 0.98, -0.06)]
    p.kopfNeigung = 0.15
  } else if (was === 'tragen') {
    p.haende[1] = V(-0.02, 1.62, -0.24)
    p.ellbogen[1] = V(0.2, -0.6, -1)
  }
  return p
}
