import { useCallback, useEffect, useState } from 'react'

const PULS = 30_000 // so oft meldet sich der Browser beim Server, damit man als online gilt

async function frage(pfad, koerper) {
  const antwort = await fetch(pfad, {
    method: koerper ? 'POST' : 'GET',
    headers: koerper ? { 'Content-Type': 'application/json' } : undefined,
    body: koerper ? JSON.stringify(koerper) : undefined,
    credentials: 'same-origin',
  })
  const daten = await antwort.json().catch(() => ({}))
  if (!antwort.ok) throw new Error(daten.fehler ?? 'Der Server antwortet nicht.')
  return daten
}

/** Wer eingeloggt ist, solange die Seite offen ist, auch im Spiel. ich: { name, sysadmin } oder null. */
export function useKonto() {
  const [ich, setIch] = useState(null)

  useEffect(() => {
    let aus = false
    const puls = () => frage('/api/ich').then((d) => !aus && setIch(d.ich)).catch(() => {})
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
  const ausloggen = useCallback(async () => setIch((await frage('/api/ausloggen', {})).ich), [])
  const vergessen = useCallback((email) => frage('/api/passwort-vergessen', { email }), [])
  const neuesPasswort = useCallback(async (felder) => setIch((await frage('/api/passwort-neu', felder)).ich), [])
  const mitglieder = useCallback(async () => (await frage('/api/mitglieder')).mitglieder, [])

  return { ich, registrieren, einloggen, ausloggen, vergessen, neuesPasswort, mitglieder }
}
