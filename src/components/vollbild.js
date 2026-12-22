import { useSyncExternalStore } from 'react'

const abonniere = (melde) => {
  document.addEventListener('fullscreenchange', melde)
  return () => document.removeEventListener('fullscreenchange', melde)
}
const lese = () => Boolean(document.fullscreenElement)

/** true, solange das Spiel im Vollbild läuft. */
export const useVollbild = () => useSyncExternalStore(abonniere, lese)

/** Kann dieser Browser überhaupt ins Vollbild? */
export const vollbildMoeglich = () => Boolean(document.fullscreenEnabled)

/** Wechselt ins Vollbild (Adressleiste und Tabs verschwinden) oder wieder zurück. */
export function schalteVollbild() {
  if (document.fullscreenElement) {
    navigator.keyboard?.unlock?.()
    return document.exitFullscreen().catch(() => {})
  }
  return document.documentElement
    .requestFullscreen({ navigationUI: 'hide' })
    // Esc soll im Vollbild das Pausenmenü öffnen und nicht das Vollbild beenden (Chrome, Edge).
    // Esc lange gedrückt halten beendet es trotzdem.
    .then(() => navigator.keyboard?.lock?.()) // alle Tasten: Esc und Kürzel wie Strg+W gehen ans Spiel
    .catch(() => {})
}
