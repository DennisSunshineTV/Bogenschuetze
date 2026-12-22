import { useEffect } from 'react'
import { PROLOG } from '../story/prolog.js'

export default function Prolog({ seite, onSeite, onEnde, onTitel }) {
  const { absaetze, name } = PROLOG[seite]
  const letzte = seite === PROLOG.length - 1

  // Enter und Leertaste übernimmt der fokussierte "Weiter"-Knopf.
  useEffect(() => {
    const taste = (e) => {
      if (e.key === 'ArrowRight' && !letzte) onSeite(seite + 1)
      if (e.key === 'ArrowLeft' && seite > 0) onSeite(seite - 1)
      if (e.key === 'Escape') onTitel()
    }
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [seite, letzte, onSeite, onTitel])

  return (
    <main className="prolog">
      {!letzte && (
        <button type="button" className="ecke" onClick={onEnde}>
          Überspringen
        </button>
      )}
      <div aria-live="polite">
        <div className="erzaehlung" key={seite}>
          {absaetze.map((text) => (
            <p key={text}>{text}</p>
          ))}
          {name && <h2>{name}</h2>}
        </div>
      </div>
      <nav aria-label="Geschichte">
        <button type="button" onClick={() => onSeite(seite - 1)} disabled={seite === 0}>
          Zurück
        </button>
        <button type="button" className="haupt" onClick={() => (letzte ? onEnde() : onSeite(seite + 1))} autoFocus>
          {letzte ? 'Kapitel 1 beginnen' : 'Weiter'}
        </button>
        <span className="zaehler">
          {seite + 1} / {PROLOG.length}
        </span>
      </nav>
    </main>
  )
}
