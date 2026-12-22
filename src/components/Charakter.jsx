import { useEffect, useState } from 'react'
import { GESAMTANSICHT, LORIAN, START_AUSRUESTUNG } from '../charakter/lorian.js'

const REITER = ['Steckbrief', 'Stärken', 'Ausrüstung']

export default function Charakter({ onAnsicht, onDrehen, onZurueck }) {
  const [reiter, setReiter] = useState(REITER[0])
  const [gewaehlt, setGewaehlt] = useState(null)

  useEffect(() => {
    const taste = (e) => {
      if (e.key === 'Escape') onZurueck()
      if (e.key === 'ArrowLeft') onDrehen(-0.35)
      if (e.key === 'ArrowRight') onDrehen(0.35)
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [onDrehen, onZurueck])

  const waehle = (gegenstand) => {
    const neu = gegenstand?.id === gewaehlt ? null : gegenstand
    setGewaehlt(neu?.id ?? null)
    onAnsicht(neu?.ansicht ?? GESAMTANSICHT)
  }

  const wechsle = (name) => {
    setReiter(name)
    if (gewaehlt) waehle(null)
  }

  return (
    <main className="charakter">
      <div
        className="drehflaeche"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => e.buttons && onDrehen(e.movementX * 0.01)}
      />
      <button type="button" className="ecke" onClick={onZurueck}>
        Zurück
      </button>
      <section className="bogen">
        <h2>{LORIAN.name}</h2>
        <nav aria-label="Charakter">
          {REITER.map((name) => (
            <button type="button" key={name} aria-pressed={name === reiter} onClick={() => wechsle(name)}>
              {name}
            </button>
          ))}
        </nav>

        <div className="inhalt">
          {reiter === 'Steckbrief' && (
            <>
              <dl>
                {LORIAN.steckbrief.map(([was, wert]) => (
                  <div key={was}>
                    <dt>{was}</dt>
                    <dd>{wert}</dd>
                  </div>
                ))}
              </dl>
              {LORIAN.beschreibung.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </>
          )}

          {reiter === 'Stärken' && (
            <ul>
              {LORIAN.staerken.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}

          {reiter === 'Ausrüstung' && (
            <ul className="ausruestung">
              {START_AUSRUESTUNG.map((g) => (
                <li key={g.id}>
                  <button type="button" aria-pressed={g.id === gewaehlt} onClick={() => waehle(g)}>
                    {g.name}
                    {g.anzahl > 1 && <span>{g.anzahl}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  )
}
