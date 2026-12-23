import { useCallback, useEffect, useState } from 'react'
import { wendeSchadenAn } from '../spiel/schadenswerte.js'
import { wolkeJetzt } from './wolke.js'

const PULS = 30_000 // so oft meldet sich der Browser beim Server, damit man als online gilt

async function frage(pfad, koerper) {
  const antwort = await fetch(pfad, {
    method: koerper ? 'POST' : 'GET',
    headers: koerper ? { 'Content-Type': 'application/json' } : undefined,
    body: koerper ? JSON.stringify(koerper) : undefined,
    credentials: 'same-origin',
  })
  const daten = await antwort.json().catch(() => ({}))
  if (!antwort.ok) throw Object.assign(new Error(daten.fehler ?? 'Der Server antwortet nicht.'), { status: antwort.status })
  return daten
}

/**
 * Wer eingeloggt ist, solange die Seite offen ist, auch im Spiel. ich: { name, rang, sysadmin, admin } oder null (admin: Sysadmin oder Admin).
 * bekannt: der Server hat schon einmal geantwortet (vorher heißt ich === null noch nichts).
 */
export function useKonto() {
  const [ich, setIch] = useState(null)
  const [bekannt, setBekannt] = useState(false)

  useEffect(() => {
    let aus = false
    const puls = () => frage('/api/ich').then((d) => {
        if (aus) return
        // Vom Admin eingestellter Schaden der Gegner und Tiere, auch für Gäste
        if (d.schaden) wendeSchadenAn(d.schaden)
        // gleiches Konto mit gleichem Rang: kein neues Objekt, sonst holt App den Spielstand bei jedem Puls neu
        setIch((alt) => (alt?.name === d.ich?.name && alt?.rang === d.ich?.rang ? alt : d.ich))
        setBekannt(true)
      }).catch((f) => {
        // Gesperrte IP-Adresse: als ausgeloggt behandeln
        if (aus || f.status !== 403) return
        setIch(null)
        setBekannt(true)
      })
    puls()
    const uhr = setInterval(puls, PULS)
    const weg = () => navigator.sendBeacon?.('/api/abwesend')
    const zurueck = () => document.visibilityState === 'visible' && puls()
    window.addEventListener('pagehide', weg)
    window.addEventListener('pageshow', puls)
    document.addEventListener('visibilitychange', zurueck)
    return () => {
      aus = true
      clearInterval(uhr)
      window.removeEventListener('pagehide', weg)
      window.removeEventListener('pageshow', puls)
      document.removeEventListener('visibilitychange', zurueck)
    }
  }, [])

  const registrieren = useCallback(async (felder) => setIch((await frage('/api/registrieren', felder)).ich), [])
  const einloggen = useCallback(async (felder) => setIch((await frage('/api/einloggen', felder)).ich), [])
  const ausloggen = useCallback(async () => {
    await wolkeJetzt().catch(() => {})
    setIch((await frage('/api/ausloggen', {})).ich)
  }, [])
  const vergessen = useCallback((email) => frage('/api/passwort-vergessen', { email }), [])
  const neuesPasswort = useCallback(async (felder) => setIch((await frage('/api/passwort-neu', felder)).ich), [])
  const adminKonto = useCallback((name) => frage(`/api/admin/konto?name=${encodeURIComponent(name)}`), [])
  const adminAendern = useCallback((felder) => frage('/api/admin/konto', felder), [])
  const mitglieder = useCallback(async () => (await frage('/api/mitglieder')).mitglieder, [])
  /** Speichert den Schaden je Art ({ art: wert }, nur Abweichungen) und wendet ihn sofort hier an. */
  const adminSchaden = useCallback(async (schaden) => {
    const d = await frage('/api/admin/schaden', { schaden })
    wendeSchadenAn(d.schaden)
    return d.schaden
  }, [])

  return { ich, bekannt, registrieren, einloggen, ausloggen, vergessen, neuesPasswort, mitglieder, adminKonto, adminAendern, adminSchaden }
}
