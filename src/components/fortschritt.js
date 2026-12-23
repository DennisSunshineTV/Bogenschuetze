import { KAPITEL_LISTE } from '../kapitel/index.js'
import { gebietStand } from '../spiel/aufgaben.js'

/** Fortschritt des ganzen Spiels in Prozent: der Schnitt aller Kapitel. */
export function gesamtProzent(stand) {
  if (!stand) return 0
  const summe = KAPITEL_LISTE.reduce((s, kap) => s + Math.min(100, gebietStand(kap, stand).prozent || 0), 0)
  return Math.round(summe / KAPITEL_LISTE.length)
}

export { spielzeitVon } from '../spiel/spielstand.js'

/** Spielzeit als laufende Uhr: „20:05“, ab einer Stunde „1:20:05“ */
export function spieluhr(sekunden = 0) {
  const g = Math.floor(sekunden)
  const z = (n) => String(n).padStart(2, '0')
  const h = Math.floor(g / 3600)
  const m = Math.floor(g / 60) % 60
  return h ? `${h}:${z(m)}:${z(g % 60)}` : `${z(m)}:${z(g % 60)}`
}

/** Spielzeit lesbar: „47 Min.“ oder „3 Std. 05 Min.“ */
export function spieldauer(sekunden = 0) {
  const minuten = Math.floor(sekunden / 60)
  const stunden = Math.floor(minuten / 60)
  return stunden ? `${stunden} Std. ${String(minuten % 60).padStart(2, '0')} Min.` : `${minuten} Min.`
}
