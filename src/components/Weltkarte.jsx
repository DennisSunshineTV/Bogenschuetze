import { useState } from 'react'
import { KAPITEL_LISTE, VERSTECK_AB } from '../kapitel/index.js'
import { STATUS } from '../quests/plan.js'
import { gebietStand } from '../spiel/aufgaben.js'

// Mit ?alle in der Adresse sind zum Testen alle Gebiete offen.
const ALLE = new URLSearchParams(location.search).has('alle')

/** Kapitelübersicht: Fortschritt aller Gebiete und Reise dorthin. */
export default function Weltkarte({ stand, hier, gesperrt, onReise, onZurueck }) {
  const gebiete = KAPITEL_LISTE.map((kap) => ({ kap, n: kap.KAPITEL.nummer, ...gebietStand(kap, stand) }))
  const [wahl, setWahl] = useState(hier ?? stand?.kapitel ?? 1)
  const [neu, setNeu] = useState(false)
  // Lorians Versteck hat die Nummer 0 und steht über den Kapiteln.
  const versteckFrei = (stand?.frei ?? 1) >= VERSTECK_AB || ALLE
  if (wahl === 0) {
    return (
      <div className="weltkarte">
        <h2>Avaron</h2>
        <Liste gebiete={gebiete} wahl={wahl} hier={hier} versteckFrei={versteckFrei} onWahl={(n) => setWahl(n)} />
        <section className="gebietsdetails">
          <p className="kapitelmarke">Gebiet 0</p>
          <h3>Lorians Versteck</h3>
          <p className="beschreibung">
            Eine alte Jagdhütte tief im Wald, die nur Lorian kennt. Hier schläfst du und speicherst, wechselst die Ausrüstung, verbesserst Waffen, stellst Pfeile und Tränke her, studierst Karten, bereitest Missionen vor und lagerst, was du gefunden hast.
          </p>
          <div className="kennzahlen zwei">
            <Kennzahl name="Ausbaustufen" wert={Object.values(stand?.ausbau ?? {}).reduce((a, b) => a + b, 0)} />
            <Kennzahl name="Im Lager" wert={Object.values(stand?.lager ?? {}).reduce((a, b) => a + b, 0)} />
          </div>
          {gesperrt && <p className="gesperrt">{gesperrt}</p>}
          <nav>
            {hier !== 0 && <button type="button" className="haupt" disabled={!versteckFrei || Boolean(gesperrt)} onClick={() => onReise(0)}>Ins Versteck reisen</button>}
            <button type="button" onClick={onZurueck} autoFocus>Zurück</button>
          </nav>
        </section>
      </div>
    )
  }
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
      <Liste gebiete={gebiete} wahl={wahl} hier={hier} versteckFrei={versteckFrei} onWahl={waehle} />
      <section className="gebietsdetails">
        <p className="kapitelmarke">
          Kapitel {g.n}
          {g.n === hier && <span className="hierplakette">Du bist hier</span>}
          {g.besucht && g.laeden && <span className="haendler">Händler</span>}
        </p>
        <h3>{g.kap.KAPITEL.titel}</h3>
        {g.besucht ? (
          <div className="kennzahlen">
            <Kennzahl name="Aufgaben" wert={g.haupt[0]} von={g.haupt[1]} />
            <Kennzahl name="Nebenquests" wert={g.questzahl[0]} von={g.questzahl[1]} />
            <Kennzahl name="Orte" wert={g.orte[0]} von={g.orte[1]} />
          </div>
        ) : (
          <p className="beschreibung">{g.fertig ? 'Hier warst du schon, doch dieser Spielstand kennt keine Einzelheiten. Eine Reise beginnt das Gebiet von vorn.' : 'Hier warst du noch nicht.'}</p>
        )}
        {g.besucht && [['Hauptaufgaben', g.aufgaben.filter((a) => !a.freiwillig)], ['Nebenaufgaben', g.aufgaben.filter((a) => a.freiwillig)]].map(([titel, liste]) => liste.length > 0 && (
          <div key={titel} className="zielgruppe">
            <h4>{titel}</h4>
            <ul className="ziele">
              {liste.map((a) => (
                <li key={a.id} className={a.fertig ? 'fertig' : ''}>
                  {a.text}{a.ziel > 1 && ` (${a.stand}/${a.ziel})`}{a.fertig && <em>erledigt</em>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {g.besucht && g.questzahl[1] > 0 && (
          <div className="zielgruppe">
            <h4>Nebenquests</h4>
            <ul className="ziele">
              {g.quests.map((q) => <li key={q.id} className={`quest-${q.s} ${q.s === 'fertig' ? 'fertig' : ''}`}>{q.name}<em>{STATUS[q.s].name}</em></li>)}
              {/* Noch nicht entdeckte Nebenquests: nur als Platzhalter, damit nichts verraten wird */}
              {g.questzahl[1] > g.quests.length && <li className="quest-verborgen">{g.questzahl[1] - g.quests.length === 1 ? 'Eine' : g.questzahl[1] - g.quests.length}{g.quests.length ? ' weitere' : ''} noch nicht entdeckt</li>}
            </ul>
          </div>
        )}
        {g.besucht && g.orte[1] > 0 && (
          <div className="zielgruppe">
            <h4>Orte</h4>
            <p className="ortliste">
              {g.ortNamen.map((name) => <span key={name}>{name}</span>)}
              {g.orte[1] > g.orte[0] && <span className="unentdeckt">{g.orte[1] - g.orte[0]} noch nicht entdeckt</span>}
            </p>
          </div>
        )}
        <p className="chronikzeile">Seiten der Chronik <b>{seiten} / {KAPITEL_LISTE.length}</b></p>
        {gesperrt && <p className="gesperrt">{gesperrt}</p>}
        {neu && (
          <div className="rueckfrage" role="alertdialog" aria-labelledby="neu-frage" aria-describedby="neu-hinweis">
            <p id="neu-frage"><b>Möchtest du das Kapitel wirklich neu beginnen?</b> Der Kapitel-Fortschritt wird auf 0 % gesetzt.</p>
            <small id="neu-hinweis">Ausrüstung, Stufe und Münzen behältst du.</small>
          </div>
        )}
        <nav>
          {neu ? (
            <>
              <button type="button" className="haupt" onClick={() => onReise(g.n, true)}>Ja</button>
              <button type="button" onClick={() => setNeu(false)} autoFocus>Nein</button>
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

/** Die Gebiete zum Auswählen: oben das Versteck, darunter die zehn Kapitel. */
function Liste({ gebiete, wahl, hier, versteckFrei, onWahl }) {
  return (
    <ol>
      <li className="versteckzeile">
        <button type="button" aria-pressed={wahl === 0} disabled={!versteckFrei} onClick={() => onWahl(0)}>
          <b className="nummer" aria-hidden="true">⌂</b>
          <span>
            {versteckFrei ? 'Lorians Versteck' : `Versteck: frei ab Kapitel ${VERSTECK_AB}`}
            {hier === 0 && <small>Du bist hier</small>}
          </span>
          <i aria-hidden="true" style={{ visibility: 'hidden' }} />
          <em />
        </button>
      </li>
      {gebiete.map((q) => (
        <li key={q.n}>
          <button type="button" className={q.frei && q.prozent >= 100 ? 'voll' : ''} aria-pressed={q.n === wahl} disabled={!q.frei && !ALLE} onClick={() => onWahl(q.n)}>
            <b className="nummer" style={{ '--p': q.frei ? q.prozent : 0 }}>{q.n}</b>
            <span>
              {q.frei || ALLE ? q.kap.KAPITEL.titel : <><Schloss />Noch verschlossen</>}
              {q.n === hier && <small>Du bist hier</small>}
            </span>
            <i role="meter" aria-label="Fortschritt" aria-valuenow={q.prozent} aria-valuemin={0} aria-valuemax={100}><u style={{ width: `${q.prozent}%` }} /></i>
            <em>{q.frei ? `${q.prozent} %` : ''}</em>
          </button>
        </li>
      ))}
    </ol>
  )
}

/** Kennzahl als Kachel: Name, Wert (und Ziel mit Balken). */
function Kennzahl({ name, wert, von }) {
  return (
    <div className={`kennzahl ${von && wert >= von ? 'voll' : ''}`}>
      <small>{name}</small>
      <b>{wert}{von !== undefined && <span> / {von}</span>}</b>
      {von !== undefined && <i aria-hidden="true"><u style={{ width: `${von ? (wert / von) * 100 : 0}%` }} /></i>}
    </div>
  )
}

/** Kleines Schloss für noch verschlossene Kapitel. */
function Schloss() {
  return (
    <svg viewBox="0 0 24 24" aria-label="verschlossen"><path d="M7 11 V8 a5 5 0 0 1 10 0 V11 M5.5 11 H18.5 V20 H5.5 Z" /></svg>
  )
}
