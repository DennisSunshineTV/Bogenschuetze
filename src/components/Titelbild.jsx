import { useMemo, useState } from 'react'
import { leseGrafik, speichereGrafik } from '../spiel/grafik.js'
import { Ton } from '../spiel/ton.js'
import { KontoFormular, KontoLeiste, Mitglieder, NeuesPasswort, PasswortVergessen } from './Konto.jsx'
import Optionen from './Optionen.jsx'
import Speicherplaetze from './Speicherplaetze.jsx'
import Weltkarte from './Weltkarte.jsx'
import { schalteVollbild, useVollbild, vollbildMoeglich } from './vollbild.js'
import './spiel.css'

/** ton: die Musik des Hauptmenüs, damit die Optionen sie gleich lauter oder leiser stellen. */
export default function Titelbild({ stand, ton, konto, onNeu, onWeiter, onCharakter, onReise, onLaden }) {
  // Link aus der Mail „Passwort vergessen“: ?zuruecksetzen=…
  const [token] = useState(() => new URLSearchParams(window.location.search).get('zuruecksetzen'))
  const [menue, setMenue] = useState(token ? 'neupasswort' : null) // null | karte | laden | neu | optionen | einloggen | registrieren | vergessen | neupasswort | mitglieder
  const [grund, setGrund] = useState(null) // warum das Registrieren-Fenster aufging
  const zurueck = () => {
    setGrund(null)
    setMenue(null)
  }
  // Spielen nur mit Konto: sonst erst registrieren oder einloggen
  const mitKonto = (fn) => (...werte) => {
    if (konto.ich) return fn(...werte)
    setGrund('Zum Spielen brauchst du ein Konto. Registriere dich oder logge dich ein, dann wird dein Spielstand auf dem Server gespeichert.')
    setMenue('registrieren')
  }
  const neu = mitKonto(onNeu)
  const linkFertig = () => {
    window.history.replaceState(null, '', window.location.pathname) // der Link gilt nur einmal
    setMenue(null)
  }
  const vollbild = useVollbild()
  // Die Optionen erwarten ein Spiel; hier genügt, was sie davon brauchen. Grafik gilt ab dem nächsten Spielstart.
  const ohneSpiel = useMemo(
    () => menue === 'optionen' && { ton: ton ?? new Ton(), grafik: leseGrafik(), stelleGrafik: speichereGrafik, zustand: 'laeuft' },
    [menue, ton],
  )
  if (menue === 'karte') return <main className="schleier"><Weltkarte stand={stand} onReise={mitKonto(onReise)} onZurueck={zurueck} /></main>
  if (menue === 'laden') return <main><Speicherplaetze onLaden={onLaden} onZurueck={zurueck} /></main>
  if (menue === 'einloggen' || menue === 'registrieren') return <KontoFormular key={menue} art={menue} konto={konto} grund={grund} onFertig={zurueck} onWechsel={setMenue} />
  if (menue === 'vergessen') return <PasswortVergessen konto={konto} onZurueck={() => setMenue('einloggen')} />
  if (menue === 'neupasswort' && token) return <NeuesPasswort token={token} konto={konto} onFertig={linkFertig} />
  if (menue === 'mitglieder' && konto.ich?.admin) return <Mitglieder konto={konto} onZurueck={zurueck} />
  if (menue === 'optionen') {
    return (
      <main className="schleier">
        <div className="fenster schmal optionsfenster" role="dialog" aria-label="Optionen">
          <h2>Optionen</h2>
          <Optionen spiel={ohneSpiel} onZurueck={zurueck} />
        </div>
      </main>
    )
  }
  return (
    <main className="titelbild">
      <KontoLeiste konto={konto} onFenster={setMenue} />
      <h1>
        Bogenschütze
        <span>Die Schatten von Valenfurt</span>
      </h1>
      <p className="leitspruch">Ein Königreich im Schatten. Ein Bogenschütze gegen eine ganze Herrschaft. Eine Legende beginnt.</p>
      {menue === 'neu' ? (
        <nav aria-label="Neues Spiel">
          <p className="warnung">Ein neues Spiel ersetzt deinen laufenden Spielstand. Von Hand gespeicherte Plätze bleiben erhalten.</p>
          <button type="button" className="haupt" onClick={neu}>Neu beginnen</button>
          <button type="button" onClick={zurueck} autoFocus>Zurück</button>
        </nav>
      ) : (
        <nav aria-label="Hauptmenü">
          {/* „Fortsetzen“ gibt es nur mit Spielstand */}
          {onWeiter && (
            <button type="button" className="haupt" onClick={onWeiter} autoFocus>
              Fortsetzen
            </button>
          )}
          <button type="button" className={onWeiter ? '' : 'haupt'} onClick={onWeiter ? () => setMenue('neu') : neu} autoFocus={!onWeiter}>
            Neues Spiel
          </button>
          <button type="button" onClick={() => setMenue('karte')}>Kapitelübersicht</button>
          <button type="button" onClick={() => setMenue('laden')}>Spielstand laden</button>
          <button type="button" onClick={() => setMenue('optionen')}>Optionen</button>
          <button type="button" className="blau" onClick={onCharakter}>
            Lorian Schattenfels
          </button>
        </nav>
      )}
      {vollbildMoeglich() && (
        <button type="button" className="vollbildknopf" onClick={schalteVollbild}>
          <span aria-hidden="true">{vollbild ? '🗗' : '⛶'}</span> {vollbild ? 'Vollbild beenden' : 'Vollbild'}
        </button>
      )}
    </main>
  )
}
