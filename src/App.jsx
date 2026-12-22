import { useCallback, useRef, useState } from 'react'
import { GESAMTANSICHT, charakterEinstellung } from './charakter/lorian.js'
import Charakter from './components/Charakter.jsx'
import Hintergrund from './components/Hintergrund.jsx'
import { useMenueMusik } from './components/menuemusik.js'
import { useKonto } from './konto/konto.js'
import Prolog from './components/Prolog.jsx'
import Spielansicht from './components/Spielansicht.jsx'
import Titelbild from './components/Titelbild.jsx'
import { kapitelStart, ladeStand, neuStand, reiseStand, sichereStand } from './spiel/spielstand.js'
import { PROLOG, TITEL_EINSTELLUNG } from './story/prolog.js'

export default function App() {
  const [bildschirm, setBildschirm] = useState('titel') // titel | prolog | charakter | spiel
  const [einstellung, setEinstellung] = useState(TITEL_EINSTELLUNG)
  const [seite, setSeite] = useState(0)
  const [stand, setStand] = useState(ladeStand)
  const steuerung = useRef(null)
  const menueTon = useMenueMusik(bildschirm !== 'spiel')
  const konto = useKonto() // läuft auch im Spiel weiter, damit man online bleibt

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
  const spiele = useCallback((neu) => {
    sichereStand(neu)
    setStand({ ...neu, versuch: Date.now() })
    setBildschirm('spiel')
  }, [])
  const neuesSpiel = () => spiele(kapitelStart(1))
  /** neu: das Gebiet von vorn beginnen. Alles andere bleibt, wie es ist. ort: { x, z, blick } statt der letzten Stelle. */
  const reise = (nummer, neu, ort) => {
    const bisher = ladeStand() ?? kapitelStart(1)
    spiele(neu ? neuStand(bisher, nummer) : { ...reiseStand(bisher, nummer), ...ort })
  }
  const neuLaden = () => setStand({ ...ladeStand(), versuch: Date.now() })

  if (bildschirm === 'spiel') {
    // Das Spiel hat eine eigene 3D-Fläche, deshalb läuft der Hintergrund hier nicht mit.
    return <Spielansicht key={stand?.versuch} stand={stand} onNeuladen={neuLaden} onReise={reise} onLaden={spiele} onTitel={zumTitel} />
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
          onWeiter={stand ? () => setBildschirm('spiel') : null}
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
