import { useEffect, useState } from 'react'
import { Ton } from '../spiel/ton.js'

const ANSTOSS = ['pointerdown', 'keydown', 'touchstart']

/**
 * Ruhige Musik für Titelbild, Prolog und Charakter. Sie beginnt gleich beim Öffnen der Seite;
 * lässt der Browser Ton erst nach einer Berührung zu, setzt sie beim ersten Klick oder Tastendruck ein.
 * Das Spiel hat seinen eigenen Ton, deshalb endet diese Musik, sobald es beginnt.
 * Gibt den Ton zurück, damit die Optionen im Menü ihn lauter und leiser stellen können.
 */
export function useMenueMusik(aktiv) {
  const [ton, setTon] = useState(null)
  useEffect(() => {
    if (!aktiv) return
    const ton = new Ton()
    ton.starte()
    if (!ton.ctx) return
    ton.wind.value = 0 // im Menü nur Musik, kein Wind
    ton.stimmung('ruhig')
    setTon(ton)
    const weiter = () => {
      if (ton.ctx?.state === 'suspended') ton.ctx.resume()
    }
    for (const a of ANSTOSS) window.addEventListener(a, weiter)
    weiter()
    const uhr = setInterval(() => ton.musikWeiter(), 100)
    return () => {
      clearInterval(uhr)
      for (const a of ANSTOSS) window.removeEventListener(a, weiter)
      ton.ende()
      setTon(null)
    }
  }, [aktiv])
  return ton
}
