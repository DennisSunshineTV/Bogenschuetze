import { useState } from 'react'
import { stufeVon } from '../charakter/koennen.js'
import { kapitelNummer } from '../kapitel/index.js'
import { ladePlaetze } from '../spiel/spielstand.js'

const WANN = new Intl.DateTimeFormat('de', { dateStyle: 'medium', timeStyle: 'short' })

/** Drei Plätze zum Speichern von Hand. Ohne spiel, also vom Titelbild aus, kann man nur laden. */
export default function Speicherplaetze({ spiel, onLaden, onZurueck }) {
  const [plaetze, setPlaetze] = useState(ladePlaetze)
  const [meldung, setMeldung] = useState('')
  const sichere = (n) => {
    setMeldung(spiel.sichereAuf(n) ? `Auf Platz ${n} gespeichert.` : spiel.imKampf ? 'Mitten im Kampf kannst du nicht speichern.' : 'Der Browser erlaubt hier kein Speichern.')
    setPlaetze(ladePlaetze())
  }
  return (
    <div className="schleier">
      <div className="fenster schmal">
        <h2>{spiel ? 'Speichern und laden' : 'Spielstand laden'}</h2>
        <ul className="plaetze">
          {plaetze.map((p, i) => (
            <li key={i}>
              <span>
                Platz {i + 1}
                <small>
                  {p
                    ? `Kapitel ${p.kapitel}: ${kapitelNummer(p.kapitel).KAPITEL.titel}, Stufe ${stufeVon(p.ep ?? 0)}, ${WANN.format(p.gesichert)}`
                    : 'Leer'}
                </small>
              </span>
              {spiel && <button type="button" onClick={() => sichere(i + 1)} aria-label={`Auf Platz ${i + 1} speichern`}>{p ? 'Überschreiben' : 'Speichern'}</button>}
              <button type="button" disabled={!p} onClick={() => onLaden(p)} aria-label={`Platz ${i + 1} laden`}>Laden</button>
            </li>
          ))}
        </ul>
        <p aria-live="polite">{meldung || 'Das Spiel speichert außerdem von selbst: bei jeder Aufgabe, jedem Fund und einmal in der Minute.'}</p>
        <button type="button" className="haupt" onClick={onZurueck} autoFocus>Zurück</button>
      </div>
    </div>
  )
}
