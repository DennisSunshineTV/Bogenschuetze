import { KAPITEL_LISTE } from '../kapitel/index.js'
import { gebietStand } from '../spiel/aufgaben.js'

/** Fortschritt des ganzen Spiels in Prozent: der Schnitt aller Kapitel. */
export function gesamtProzent(stand) {
  if (!stand) return 0
  const summe = KAPITEL_LISTE.reduce((s, kap) => s + Math.min(100, gebietStand(kap, stand).prozent || 0), 0)
  return Math.round(summe / KAPITEL_LISTE.length)
}

/** Bisherige Spielzeit in Sekunden. Ältere Spielstände kennen nur die Zeit des einzelnen Kapitels. */
export const spielzeitVon = (stand) => Math.max(stand?.gesamtzeit || 0, stand?.spielzeit || 0)

/** Spielzeit lesbar: „47 Min.“ oder „3 Std. 05 Min.“ */
export function spieldauer(sekunden = 0) {
  const minuten = Math.floor(sekunden / 60)
  const stunden = Math.floor(minuten / 60)
  return stunden ? `${stunden} Std. ${String(minuten % 60).padStart(2, '0')} Min.` : `${minuten} Min.`
}
