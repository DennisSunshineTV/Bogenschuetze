import { useState } from 'react'
import { KAPITEL_LISTE } from '../kapitel/index.js'
import { STATUS } from '../quests/plan.js'
import { gebietStand } from '../spiel/aufgaben.js'

// Mit ?alle in der Adresse sind zum Testen alle Gebiete offen.
const ALLE = new URLSearchParams(location.search).has('alle')

/** Kapitelübersicht: Fortschritt aller Gebiete und Reise dorthin. */
export default function Weltkarte({ stand, hier, gesperrt, onReise, onZurueck }) {
  const gebiete = KAPITEL_LISTE.map((kap) => ({ kap, n: kap.KAPITEL.nummer, ...gebietStand(kap, stand) }))
  const [wahl, setWahl] = useState(hier ?? stand?.kapitel ?? 1)
  const [neu, setNeu] = useState(false)
  const g = gebiete[wahl - 1]
  const offen = g.frei || ALLE
  const seiten = gebiete.filter((q) => q.chronik).length
  const waehle = (n) => {
    setWahl(n)
    setNeu(false)
  }
  return (
    <div className="weltkarte">
      <h2>Avaron</h2>
      <ol>
        {gebiete.map((q) => (
          <li key={q.n}>
            <button type="button" aria-pressed={q.n === wahl} disabled={!q.frei && !ALLE} onClick={() => waehle(q.n)}>
              <b>{q.n}</b>
              <span>
                {q.frei || ALLE ? q.kap.KAPITEL.titel : 'Noch verschlossen'}
                {q.n === hier && <small>Du bist hier</small>}
              </span>
              <i role="meter" aria-label="Fortschritt" aria-valuenow={q.prozent} aria-valuemin={0} aria-valuemax={100}><u style={{ width: `${q.prozent}%` }} /></i>
              <em>{q.frei ? `${q.prozent} %` : ''}</em>
            </button>
          </li>
        ))}
      </ol>
      <section>
        <h3>Kapitel {g.n}: {g.kap.KAPITEL.titel}</h3>
        <p>
          {g.besucht
            ? <>Aufgaben: {g.haupt[0]} von {g.haupt[1]}<br />Nebenquests: {g.questzahl[0]} von {g.questzahl[1]}<br />Orte: {g.orte[0]} von {g.orte[1]}{g.laeden && <><br />Hier gibt es Händler.</>}</>
            : g.fertig ? 'Hier warst du schon, doch dieser Spielstand kennt keine Einzelheiten. Eine Reise beginnt das Gebiet von vorn.' : 'Hier warst du noch nicht.'}
        </p>
        {g.besucht && [['Hauptaufgaben', g.aufgaben.filter((a) => !a.freiwillig)], ['Nebenaufgaben', g.aufgaben.filter((a) => a.freiwillig)]].map(([titel, liste]) => liste.length > 0 && (
          <div key={titel}>
            <p>{titel}:</p>
            <ul className="ziele">
              {liste.map((a) => (
                <li key={a.id} className={a.fertig ? 'fertig' : ''}>
                  {a.text}{a.ziel > 1 && ` (${a.stand}/${a.ziel})`}{a.fertig && <em>erledigt</em>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {g.besucht && g.quests.length > 0 && (
          <div>
            <p>Nebenquests:</p>
            <ul className="ziele">
              {g.quests.map((q) => <li key={q.id} className={q.s === 'fertig' ? 'fertig' : ''}>{q.name}<em>{STATUS[q.s].name}</em></li>)}
            </ul>
          </div>
        )}
        <p>Seiten der Chronik: {seiten} von {KAPITEL_LISTE.length}</p>
        {gesperrt && <p className="gesperrt">{gesperrt}</p>}
        <nav>
          {neu ? (
            <>
              <p className="warnung">Der Fortschritt dieses Gebiets geht verloren. Ausrüstung, Stufe und Münzen behältst du.</p>
              <button type="button" className="haupt" onClick={() => onReise(g.n, true)}>Von vorn beginnen</button>
              <button type="button" onClick={() => setNeu(false)}>Abbrechen</button>
            </>
          ) : (
            <>
              {g.n !== hier && <button type="button" className="haupt" disabled={!offen || Boolean(gesperrt)} onClick={() => onReise(g.n)}>Hierher reisen</button>}
              {g.besucht && <button type="button" disabled={Boolean(gesperrt)} onClick={() => setNeu(true)}>Kapitel neu beginnen</button>}
              <button type="button" onClick={onZurueck} autoFocus>Zurück</button>
            </>
          )}
        </nav>
      </section>
    </div>
  )
}
