import { useEffect, useRef, useState } from 'react'

// Schlüssel wie LAUT in ton.js. probe: das Geräusch, das nach dem Einstellen erklingt.
const REGLER = [
  { id: 'musik', name: 'Musiklautstärke' },
  { id: 'umgebung', name: 'Umgebungslautstärke' },
  { id: 'schritte', name: 'Schritte', probe: 'schritt' },
  { id: 'bogen', name: 'Bogenschießen', probe: 'schuss' },
]

/** Lautstärken einstellen. Solange das Fenster offen ist, sind Musik und Umgebung zu hören. */
export default function Optionen({ spiel, onZurueck }) {
  const { ton } = spiel
  const [laut, setLaut] = useState({ ...ton.laut })
  const [an, setAn] = useState(ton.an)
  const probe = useRef(0)

  useEffect(() => {
    ton.starte()
    const uhr = setInterval(() => ton.musikWeiter(), 100)
    return () => {
      clearInterval(uhr)
      clearTimeout(probe.current)
      // Geht das Spiel weiter, läuft der Ton schon wieder.
      if (spiel.zustand !== 'laeuft') ton.stumm()
    }
  }, [spiel, ton])

  const stelle = ({ id, probe: geraeusch }, prozent) => {
    ton.stelle(id, prozent / 100)
    setLaut({ ...ton.laut })
    if (!geraeusch) return
    clearTimeout(probe.current)
    probe.current = setTimeout(() => ton.spiele(geraeusch), 140)
  }

  return (
    <div className="optionen">
      {REGLER.map((r) => {
        const prozent = Math.round(laut[r.id] * 100)
        return (
          <div className="regler" key={r.id}>
            <label htmlFor={`laut-${r.id}`}>{r.name}</label>
            <output htmlFor={`laut-${r.id}`}>{prozent} %</output>
            <input id={`laut-${r.id}`} type="range" min="0" max="100" value={prozent} aria-valuetext={`${prozent} Prozent`} style={{ '--wert': `${prozent}%` }} onChange={(e) => stelle(r, Number(e.target.value))} />
          </div>
        )
      })}
      <nav>
        <button type="button" aria-pressed={!an} onClick={() => { ton.schalte(!an); setAn(!an) }}>{an ? 'Alles stumm schalten' : 'Ton wieder einschalten'}</button>
        <button type="button" className="haupt" onClick={onZurueck} autoFocus>Zurück</button>
      </nav>
    </div>
  )
}
