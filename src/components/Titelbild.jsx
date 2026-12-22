import { useState } from 'react'
import Speicherplaetze from './Speicherplaetze.jsx'
import Weltkarte from './Weltkarte.jsx'
import './spiel.css'

export default function Titelbild({ stand, onNeu, onWeiter, onCharakter, onReise, onLaden }) {
  const [menue, setMenue] = useState(null) // null | karte | laden | neu
  const zurueck = () => setMenue(null)
  if (menue === 'karte') return <main className="schleier"><Weltkarte stand={stand} onReise={onReise} onZurueck={zurueck} /></main>
  if (menue === 'laden') return <main><Speicherplaetze onLaden={onLaden} onZurueck={zurueck} /></main>
  return (
    <main className="titelbild">
      <h1>
        Bogenschütze
        <span>Die Schatten von Valenfurt</span>
      </h1>
      {menue === 'neu' ? (
        <nav aria-label="Neues Spiel">
          <p className="warnung">Ein neues Spiel ersetzt deinen laufenden Spielstand. Von Hand gespeicherte Plätze bleiben erhalten.</p>
          <button type="button" className="haupt" onClick={onNeu}>Neu beginnen</button>
          <button type="button" onClick={zurueck} autoFocus>Zurück</button>
        </nav>
      ) : (
        <nav aria-label="Hauptmenü">
          {onWeiter && (
            <button type="button" className="haupt" onClick={onWeiter} autoFocus>
              Fortsetzen
            </button>
          )}
          <button type="button" className={onWeiter ? '' : 'haupt'} onClick={onWeiter ? () => setMenue('neu') : onNeu} autoFocus={!onWeiter}>
            Neues Spiel
          </button>
          <button type="button" onClick={() => setMenue('karte')}>Kapitelübersicht</button>
          <button type="button" onClick={() => setMenue('laden')}>Spielstand laden</button>
          <button type="button" onClick={onCharakter}>
            Lorian Schattenfels
          </button>
        </nav>
      )}
    </main>
  )
}
