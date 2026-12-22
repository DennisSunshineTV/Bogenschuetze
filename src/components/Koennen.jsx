import { TITEL } from '../quests/plan.js'
import { useState } from 'react'
import Inventar from './Inventar.jsx'
import { BAEUME, GRUPPEN, HERAUSFORDERUNGEN, MAX_STUFE, SEITEN, zaehlerVon, RAENGE, anteil, epFuer, freiePunkte, kostet, lernbar, stufeFuer, stufeVon } from '../charakter/koennen.js'

/** Ein Fähigkeitsbaum: vier Fähigkeiten untereinander, jede mit drei Rängen. */
function Baum({ baum, stand, lerne, stufe }) {
  return (
    <section className={`baum ${baum.id}`}>
      <h3>{baum.name}<small>{baum.text}</small></h3>
      <ol>
        {baum.faehigkeiten.map((f) => {
          const t = { ...f, raenge: RAENGE }
          const rang = stand.talente[f.id] ?? 0
          const geht = lernbar(stand, t)
          const zu = rang === 0 && stufe < f.stufe
          return (
            <li key={f.id} className={`${zu ? 'zu' : ''} ${rang ? 'hat' : ''} ${rang >= RAENGE ? 'voll' : ''}`}>
              <strong>{f.name}</strong>
              <small>{f.text}</small>
              <span className="fuss">
                <span className="raenge" role="meter" aria-label={`${f.name}: Rang ${rang} von ${RAENGE}`} aria-valuemin={0} aria-valuemax={RAENGE} aria-valuenow={rang}>
                  {Array.from({ length: RAENGE }, (_, i) => <i key={i} className={i < rang ? 'an' : stufe >= stufeFuer(f, i + 1) ? 'frei' : ''} />)}
                </span>
                <button type="button" disabled={!geht.ok} aria-label={`${f.name} lernen`} onClick={() => lerne(f.id)}>
                {geht.ok ? (rang ? `Rang ${rang + 1} lernen · ${kostet(rang + 1)} Punkte` : 'Lernen · 1 Punkt') : geht.ab ? `Rang ${rang + 1} ab Stufe ${geht.ab}` : rang >= RAENGE ? 'Gemeistert' : geht.grund}
                </button>
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

const REITER = ['Fähigkeiten', 'Inventar', 'Herausforderungen']

/** Stufe, Fähigkeiten, Inventar und Herausforderungen. I öffnet die Fähigkeiten, Tab das Inventar. */
export default function Koennen({ spiel, onZu }) {
  const [reiter, setReiter] = useState(spiel.koennenReiter ?? REITER[0])
  const [, neu] = useState(0)
  const [seite, setSeite] = useState(0)
  const [gruppe, setGruppe] = useState(null) // null: alle, nach Seiten
  const geschafft = (h) => (stand.zaehler?.[zaehlerVon(h)] ?? 0) >= h.ziel
  const sichtbar = HERAUSFORDERUNGEN.filter((h) => (gruppe ? h.gruppe === gruppe : SEITEN[seite].includes(h.gruppe)))
  const seiten = SEITEN.length
  const { stand } = spiel
  const stufe = stufeVon(stand.ep)
  const punkte = freiePunkte(stand)
  const von = epFuer(stufe)
  const bis = epFuer(stufe + 1)
  const lerne = (id) => {
    spiel.lerne(id)
    neu((n) => n + 1)
  }
  const blaettere = (e) => {
    const i = REITER.indexOf(reiter)
    if (e.key === 'ArrowRight') setReiter(REITER[(i + 1) % REITER.length])
    if (e.key === 'ArrowLeft') setReiter(REITER[(i + REITER.length - 1) % REITER.length])
  }
  return (
    <div className="schleier koennen">
      <div className="kopfzeile">
        <span />
        <h2>Lorian Schattenfels{stand.titelAktiv && <small>{TITEL[stand.titelAktiv]}</small>}</h2>
        <p className={`punktekasten ${punkte > 0 ? 'frei' : ''}`} aria-label={`${punkte} Fähigkeitspunkte frei`}>
          <small>Fähigkeitspunkte</small>
          <b>{punkte}</b>
          <small>{punkte === 1 ? 'frei' : punkte ? 'frei' : 'keiner frei'}</small>
        </p>
      </div>
      <div className="reiter" role="tablist" aria-label="Bereiche" onKeyDown={blaettere}>
        {REITER.map((r) => (
          <button key={r} type="button" role="tab" aria-selected={r === reiter} tabIndex={r === reiter ? 0 : -1} onClick={() => setReiter(r)}>{r}</button>
        ))}
      </div>
      {reiter === 'Fähigkeiten' && (
        <div className="baeume" role="tabpanel" aria-label="Fähigkeiten">
          {BAEUME.map((b) => <Baum key={b.id} baum={b} stand={stand} lerne={lerne} stufe={stufe} />)}
        </div>
      )}
      {reiter === 'Herausforderungen' && (
        <div className="tafeln zwei" role="tabpanel" aria-label="Herausforderungen">
          <div className="gruppen" role="group" aria-label="Gruppen der Herausforderungen">
            {[{ id: null, name: 'Alle' }, ...GRUPPEN].map((g) => {
              const teil = g.id ? HERAUSFORDERUNGEN.filter((h) => h.gruppe === g.id) : HERAUSFORDERUNGEN
              return (
                <button key={g.name} type="button" className={`gruppe-${g.id ?? 'alle'}`} aria-pressed={gruppe === g.id} onClick={() => setGruppe(g.id)}>
                  {g.name}
                  <small>{teil.filter(geschafft).length}/{teil.length}</small>
                </button>
              )
            })}
          </div>
          {!gruppe && (
            <nav className="seiten" aria-label="Seiten der Herausforderungen">
              <button type="button" disabled={seite === 0} aria-label="Vorherige Seite" onClick={() => setSeite(seite - 1)}>‹</button>
              <span>Seite {seite + 1} von {seiten}</span>
              <button type="button" disabled={seite >= seiten - 1} aria-label="Nächste Seite" onClick={() => setSeite(seite + 1)}>›</button>
            </nav>
          )}
          <ul className={`karten herausforderungen ${gruppe && sichtbar.length === 20 ? "fuenf" : ""}`}>
            {sichtbar.map((h) => {
              const n = Math.min(h.ziel, Math.floor(stand.zaehler?.[zaehlerVon(h)] ?? 0))
              const fertig = n >= h.ziel
              return (
                <li key={h.id} className={`gruppe-${h.gruppe} ${fertig ? 'geschafft' : ''}`}>
                  <span className="gruppe">{GRUPPEN.find((g) => g.id === h.gruppe).name}</span>
                  <strong>{h.name}</strong>
                  <small>{h.text}</small>
                  <span className="fortschritt" role="progressbar" aria-label={`${h.name}: ${n} von ${h.ziel}`} aria-valuemin={0} aria-valuemax={h.ziel} aria-valuenow={n}>
                    <i style={{ '--f': n / h.ziel }} />
                  </span>
                  <span className="fuss">
                    <span className="zahl">{n} / {h.ziel}</span>
                    <span className="lohn">{fertig ? `Geschafft · +${h.ep}` : `${h.ep} Erfahrung`}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
      {reiter === 'Inventar' && <Inventar spiel={spiel} neu={neu} />}
      <div className="fusszeile">
        <span />
        <button type="button" className="haupt" onClick={onZu} autoFocus>Weiterspielen</button>
        <div className="stufenkasten">
          <b>Stufe {stufe}{stufe >= MAX_STUFE && <small> (Höchststufe)</small>}</b>
          <span className="leiste" role="progressbar" aria-label="Erfahrung bis zur nächsten Stufe" aria-valuemin={0} aria-valuemax={1} aria-valuenow={anteil(stand.ep)}>
            <i style={{ '--f': anteil(stand.ep) }} />
          </span>
          <small>{stufe >= MAX_STUFE ? `${stand.ep} Erfahrung gesammelt` : `${stand.ep - von} / ${bis - von} Erfahrung`}</small>
        </div>
      </div>
    </div>
  )
}
