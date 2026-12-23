import { useLayoutEffect, useRef, useState } from 'react'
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
  // Passt immer ganz auf den Bildschirm: wenn nötig etwas kleiner gezeichnet, statt zu scrollen.
  const wurzel = useRef(null)
  useLayoutEffect(() => {
    const f = wurzel.current
    const huelle = f?.parentElement
    if (!f || !huelle) return
    const passe = () => {
      f.style.zoom = 1
      const stil = getComputedStyle(huelle)
      const hoehe = huelle.clientHeight - parseFloat(stil.paddingTop) - parseFloat(stil.paddingBottom)
      const z = Math.min(1, hoehe / f.offsetHeight)
      f.style.zoom = z < 1 ? Math.max(0.55, z - 0.005).toFixed(3) : 1
    }
    passe()
    document.fonts?.ready.then(passe)
    const beobachter = new ResizeObserver(passe)
    beobachter.observe(huelle)
    return () => beobachter.disconnect()
  })
  if (wahl === 0) {
    return (
      <div className="weltkarte" ref={wurzel}>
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
    <div className="weltkarte" ref={wurzel}>
      <h2>Avaron</h2>
      <Liste gebiete={gebiete} wahl={wahl} hier={hier} versteckFrei={versteckFrei} onWahl={waehle} />
      <section className="gebietsdetails">
        <div className="detailkopf">
          <div>
            <p className="kapitelmarke">
              Kapitel {g.n}
              {g.n === hier && <span className="hierplakette">Du bist hier</span>}
              {g.besucht && g.laeden && <span className="haendler">Händler</span>}
            </p>
            <h3>{g.kap.KAPITEL.titel}</h3>
          </div>
          <span className={`kapitelring ${g.prozent >= 100 ? 'voll' : ''}`} style={{ '--p': offen ? g.prozent : 0 }} role="meter" aria-label="Fortschritt des Kapitels" aria-valuenow={g.prozent} aria-valuemin={0} aria-valuemax={100}>
            <b>{offen ? g.prozent : 0}<small>%</small></b>
          </span>
        </div>
        {g.besucht ? (
          <div className="kennzahlen">
            <Kennzahl art="aufgaben" name="Aufgaben" wert={g.haupt[0]} von={g.haupt[1]} />
            <Kennzahl art="quests" name="Nebenquests" wert={g.questzahl[0]} von={g.questzahl[1]} />
            <Kennzahl art="orte" name="Orte" wert={g.orte[0]} von={g.orte[1]} />
          </div>
        ) : (
          <p className="beschreibung">{g.fertig ? 'Hier warst du schon, doch dieser Spielstand kennt keine Einzelheiten. Eine Reise beginnt das Gebiet von vorn.' : 'Hier warst du noch nicht.'}</p>
        )}
        {g.besucht && [['Hauptaufgaben', g.aufgaben.filter((a) => !a.freiwillig)], ['Nebenaufgaben', g.aufgaben.filter((a) => a.freiwillig)]].map(([titel, liste]) => liste.length > 0 && (
          <div key={titel} className="zielgruppe">
            <h4><Zeichen art={titel === 'Hauptaufgaben' ? 'aufgaben' : 'quests'} />{titel}<span className="gruppenzahl">{liste.filter((a) => a.fertig).length}/{liste.length}</span></h4>
            <ul className="ziele">
              {liste.map((a) => (
                <li key={a.id} className={a.fertig ? 'fertig' : ''}>
                  <span>{a.text}</span>{a.fertig ? <em>erledigt</em> : a.ziel > 1 && <em className="zaehler">{a.stand}/{a.ziel}</em>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {g.besucht && g.questzahl[1] > 0 && (
          <div className="zielgruppe">
            <h4><Zeichen art="quests" />Nebenquests<span className="gruppenzahl">{g.questzahl[0]}/{g.questzahl[1]}</span></h4>
            <ul className="ziele">
              {g.quests.map((q) => <li key={q.id} className={`quest-${q.s} ${q.s === 'fertig' ? 'fertig' : ''}`}><span>{q.name}</span><em>{STATUS[q.s].name}</em></li>)}
              {/* Noch nicht entdeckte Nebenquests: nur als Platzhalter, damit nichts verraten wird */}
              {g.questzahl[1] > g.quests.length && <li className="quest-verborgen">{g.questzahl[1] - g.quests.length === 1 ? 'Eine' : g.questzahl[1] - g.quests.length}{g.quests.length ? ' weitere' : ''} noch nicht entdeckt</li>}
            </ul>
          </div>
        )}
        {g.besucht && g.orte[1] > 0 && (
          <div className="zielgruppe">
            <h4><Zeichen art="orte" />Orte<span className="gruppenzahl">{g.orte[0]}/{g.orte[1]}</span></h4>
            <p className="ortliste">
              {g.ortNamen.map((name) => <span key={name}>{name}</span>)}
              {g.orte[1] > g.orte[0] && <span className="unentdeckt">{g.orte[1] - g.orte[0]} noch nicht entdeckt</span>}
            </p>
          </div>
        )}
        <div className="chronikzeile">
          <span><Zeichen art="chronik" />Seiten der Chronik</span>
          <span className="seitenmarken" aria-hidden="true">{gebiete.map((q) => <i key={q.n} className={q.chronik ? 'an' : ''} />)}</span>
          <b>{seiten} / {KAPITEL_LISTE.length}</b>
        </div>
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
              {g.n !== hier && <button type="button" className="haupt" disabled={!offen || Boolean(gesperrt)} onClick={() => onReise(g.n)}><Zeichen art="reise" />Hierher reisen</button>}
              {g.besucht && <button type="button" disabled={Boolean(gesperrt)} onClick={() => setNeu(true)}><Zeichen art="neu" />Kapitel neu beginnen</button>}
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
      <Gesamt gebiete={gebiete} />
    </ol>
  )
}

/** Unter den Kapiteln: Fortschritt des ganzen Spiels, der Schnitt aller zehn Kapitel (alle auf 100 % = 100 %). */
function Gesamt({ gebiete }) {
  const prozent = Math.round(gebiete.reduce((summe, q) => summe + Math.min(100, q.prozent || 0), 0) / gebiete.length)
  return (
    <li className="gesamtzeile">
      <div className={prozent >= 100 ? 'voll' : ''} role="meter" aria-label={`Gesamtfortschritt aller ${gebiete.length} Kapitel`} aria-valuenow={prozent} aria-valuemin={0} aria-valuemax={100}>
        <b className="nummer" style={{ '--p': prozent }} aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 3 L14.6 8.8 L21 9.5 L16.2 13.8 L17.6 20.2 L12 16.9 L6.4 20.2 L7.8 13.8 L3 9.5 L9.4 8.8 Z" /></svg>
        </b>
        <span>Gesamtfortschritt<small>Alle {gebiete.length} Kapitel zusammen</small></span>
        <i aria-hidden="true"><u style={{ width: `${prozent}%` }} /></i>
        <em>{prozent} %</em>
      </div>
    </li>
  )
}

/** Kennzahl als Kachel: Name, Wert (und Ziel mit Balken). */
function Kennzahl({ name, wert, von, art }) {
  return (
    <div className={`kennzahl ${art ? `art-${art}` : ''} ${von && wert >= von ? 'voll' : ''}`}>
      <small>{art && <Zeichen art={art} />}{name}</small>
      <b>{wert}{von !== undefined && <span> / {von}</span>}</b>
      {von !== undefined && <i aria-hidden="true"><u style={{ width: `${von ? (wert / von) * 100 : 0}%` }} /></i>}
    </div>
  )
}

/** Kleine Strich-Symbole der Kapitelübersicht */
const ZEICHEN = {
  aufgaben: 'M9 6 H20 M9 12 H20 M9 18 H20 M4 5.5 L5.2 6.7 L7 4.5 M4 11.5 L5.2 12.7 L7 10.5 M4 17.5 L5.2 18.7 L7 16.5',
  quests: 'M7 3 H17 A2 2 0 0 1 19 5 V19 A2 2 0 0 1 17 21 H7 A2 2 0 0 1 5 19 V5 A2 2 0 0 1 7 3 Z M12 7 V13 M12 16.5 V17',
  orte: 'M12 21 C12 21 5 14.5 5 9.5 A7 7 0 0 1 19 9.5 C19 14.5 12 21 12 21 Z M12 7 A2.5 2.5 0 1 1 12 12 A2.5 2.5 0 1 1 12 7',
  chronik: 'M4 5 C7 4 10 4.5 12 6 C14 4.5 17 4 20 5 V19 C17 18 14 18.5 12 20 C10 18.5 7 18 4 19 Z M12 6 V20',
  reise: 'M4 12 H19 M14 7 L19 12 L14 17',
  neu: 'M4 12 A8 8 0 1 0 6.5 6.2 M4 4 V9 H9',
}

function Zeichen({ art }) {
  return (
    <svg className="zeichen" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={ZEICHEN[art]} />
    </svg>
  )
}

/** Kleines Schloss für noch verschlossene Kapitel. */
function Schloss() {
  return (
    <svg viewBox="0 0 24 24" aria-label="verschlossen"><path d="M7 11 V8 a5 5 0 0 1 10 0 V11 M5.5 11 H18.5 V20 H5.5 Z" /></svg>
  )
}
