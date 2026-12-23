import { useCallback, useEffect, useRef, useState } from 'react'
import { GESAMTANSICHT, charakterEinstellung } from './charakter/lorian.js'
import Charakter from './components/Charakter.jsx'
import Hintergrund from './components/Hintergrund.jsx'
import { useMenueMusik } from './components/menuemusik.js'
import { useKonto } from './konto/konto.js'
import { trenneWolke, verbindeWolke } from './konto/wolke.js'
import Prolog from './components/Prolog.jsx'
import Spielansicht from './components/Spielansicht.jsx'
import Titelbild from './components/Titelbild.jsx'
import { kapitelStart, ladePlaetze, ladeStand, neuStand, reiseStand, sichereStand } from './spiel/spielstand.js'
import { PROLOG, TITEL_EINSTELLUNG } from './story/prolog.js'

export default function App() {
  const [bildschirm, setBildschirm] = useState('titel') // titel | prolog | charakter | spiel
  const [einstellung, setEinstellung] = useState(TITEL_EINSTELLUNG)
  const [seite, setSeite] = useState(0)
  const [stand, setStand] = useState(ladeStand)
  const [anleitung, setAnleitung] = useState(false) // Kapiteltitel mit Steuerung: nur nach „Neues Spiel“
  const steuerung = useRef(null)
  const menueTon = useMenueMusik(bildschirm !== 'spiel')
  const konto = useKonto() // läuft auch im Spiel weiter, damit man online bleibt
  const kontoName = konto.ich?.name
  // Der Spielstand gehört zum Konto: nach dem Einloggen vom Server holen, nach dem Abmelden hier löschen.
  useEffect(() => {
    if (!konto.bekannt && !kontoName) return
    if (!kontoName) {
      trenneWolke()
      setStand(null)
      return
    }
    let aus = false
    verbindeWolke(kontoName)
      .then(() => !aus && setStand(ladeStand()))
      .catch(() => {})
    return () => {
      aus = true
    }
  }, [konto.bekannt, kontoName])

  const zumTitel = useCallback(() => {
    setStand(ladeStand())
    setBildschirm('titel')
    setEinstellung(TITEL_EINSTELLUNG)
  }, [])
  const zurSeite = useCallback((nummer) => {
    setBildschirm('prolog')
    setSeite(nummer)
    setEinstellung(PROLOG[nummer].einstellung)
  }, [])
  const zeigeAnsicht = useCallback((ansicht) => setEinstellung(charakterEinstellung(ansicht)), [])
  const zumCharakter = () => {
    setBildschirm('charakter')
    zeigeAnsicht(GESAMTANSICHT)
  }
  const drehen = useCallback((betrag) => steuerung.current?.drehe(betrag), [])
  const spiele = useCallback((neu, mitAnleitung = false) => {
    sichereStand(neu)
    setAnleitung(mitAnleitung === true)
    setStand({ ...neu, versuch: Date.now() })
    setBildschirm('spiel')
  }, [])
  // Ein neues Spiel beginnt um 15:00 Uhr, mit 3 Heilkräutern
  const neuesSpiel = () => spiele({ ...kapitelStart(1), stunde: 15, kraeuter: 3 }, true)
  /** neu: das Gebiet von vorn beginnen. Alles andere bleibt, wie es ist. ort: { x, z, blick } statt der letzten Stelle. */
  const reise = (nummer, neu, ort) => {
    const bisher = ladeStand() ?? kapitelStart(1)
    spiele(neu ? neuStand(bisher, nummer) : { ...reiseStand(bisher, nummer), ...ort })
  }
  /** „Fortsetzen“ nur, wenn mindestens ein Speicherplatz belegt ist. Es geht am laufenden Spiel weiter, sonst am zuletzt gesicherten Platz. */
  const fortsetzen = () => {
    if (!konto.ich) return null
    const plaetze = ladePlaetze().filter(Boolean)
    if (!plaetze.length) return null
    // Beim Klick frisch lesen: der automatische Stand kann inzwischen gelöscht sein.
    return () => {
      const laufend = ladeStand()
      if (laufend?.kapitel != null) {
        if (laufend.gesichert !== stand?.gesichert || stand?.kapitel == null) setStand(laufend)
        setAnleitung(false)
        setBildschirm('spiel')
        return
      }
      const neueste = ladePlaetze().filter(Boolean)
      if (neueste.length) spiele(neueste.reduce((a, b) => ((b.gesichert ?? 0) > (a.gesichert ?? 0) ? b : a)))
    }
  }
  const neuLaden = () => {
    setAnleitung(false)
    setStand({ ...ladeStand(), versuch: Date.now() })
  }

  if (bildschirm === 'spiel') {
    // Das Spiel hat eine eigene 3D-Fläche, deshalb läuft der Hintergrund hier nicht mit.
    return <Spielansicht key={stand?.versuch} stand={stand} anleitung={anleitung} onNeuladen={neuLaden} onReise={reise} onLaden={spiele} onTitel={zumTitel} konto={konto} />
  }
  return (
    <>
      <Hintergrund einstellung={einstellung} steuerung={steuerung} />
      {bildschirm === 'titel' && (
        <Titelbild
          onNeu={() => zurSeite(0)}
          stand={stand}
          onReise={reise}
          onLaden={spiele}
          onWeiter={fortsetzen()}
          onCharakter={zumCharakter}
          ton={menueTon}
          konto={konto}
        />
      )}
      {bildschirm === 'prolog' && <Prolog seite={seite} onSeite={zurSeite} onEnde={neuesSpiel} onTitel={zumTitel} />}
      {bildschirm === 'charakter' && <Charakter onAnsicht={zeigeAnsicht} onDrehen={drehen} onZurueck={zumTitel} />}
    </>
  )
}
