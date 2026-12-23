import { useLayoutEffect, useRef, useState } from 'react'
import { stufeVon } from '../charakter/koennen.js'
import { kapitelNummer } from '../kapitel/index.js'
import { leseAutospeichern } from '../spiel/autospeichern.js'
import { ladePlaetze, ladeStand, loescheAuto, loeschePlatz } from '../spiel/spielstand.js'
import { gesamtProzent, spieldauer, spielzeitVon } from './fortschritt.js'

const TAG = new Intl.DateTimeFormat('de', { dateStyle: 'medium' })
const ZEIT = new Intl.DateTimeFormat('de', { timeStyle: 'short' })

/** Kleine Zeichen für die Werte einer Karte. */
const ZEICHEN = {
  uhr: <><circle cx="8" cy="8" r="6.2" /><path d="M8 4.3V8l2.6 1.6" /></>,
  stufe: <path d="M8 2.2l1.7 3.6 3.9.5-2.9 2.7.8 3.9L8 11l-3.5 1.9.8-3.9-2.9-2.7 3.9-.5z" />,
  tag: <><rect x="2.3" y="3.4" width="11.4" height="10.3" rx="1.6" /><path d="M2.3 6.8h11.4M5.3 2v2.6M10.7 2v2.6" /></>,
  plus: <path d="M8 3.5v9M3.5 8h9" />,
  diskette: <><path d="M3 2.5h8l2.5 2.5v8.5H3z" /><path d="M5.5 2.5v3h5v-3M5 13.5v-4h6v4" /></>,
  pfeil: <path d="M8 2.5v8M4.5 7.5L8 11l3.5-3.5M3 13.5h10" />,
  auto: <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.8v2.6h-2.6" />,
  eimer: <path d="M2.8 4.3h10.4M6.2 4.3V2.6h3.6v1.7M4.1 4.3l.7 9.1h6.4l.7-9.1M6.7 6.8v4.3M9.3 6.8v4.3" />,
}
const Zeichen = ({ art }) => <svg className="zeichen" viewBox="0 0 16 16" aria-hidden="true">{ZEICHEN[art]}</svg>

/** Gesamtfortschritt mit Ring und Balken. */
function Fortschritt({ prozent }) {
  return (
    <span className="kartenfortschritt" role="meter" aria-label="Gesamtfortschritt" aria-valuenow={prozent} aria-valuemin={0} aria-valuemax={100}>
      <i className="miniring" style={{ '--p': prozent }} aria-hidden="true" />
      <span>Gesamtfortschritt</span>
      <b>{prozent} %</b>
      <u aria-hidden="true"><s style={{ width: `${prozent}%` }} /></u>
    </span>
  )
}

/** Der automatisch gespeicherte Stand, über Platz 1. Laden kann man ihn, speichern tut das Spiel selbst. */
function AutoKarte({ p, an, speichern, gefragt, onLaden, onLoeschen }) {
  const zustand = <em className={`autostatus ${an ? 'an' : 'aus'}`}>{an ? 'An' : 'Aus'}</em>
  if (!p) {
    return (
      <li className="spielkarte auto leer">
        <span className="kartennummer" aria-hidden="true"><small>Auto</small><b><Zeichen art="auto" /></b></span>
        <div className="karteninhalt">
          <strong>Autospeichern {zustand}</strong>
          <small>{an ? 'Noch kein automatisch gespeicherter Spielstand.' : 'Autospeichern ist aus. Einschalten unter Optionen → Spiel.'}</small>
        </div>
      </li>
    )
  }
  const versteck = !p.kapitel
  return (
    <li className={`spielkarte auto ${gefragt ? 'gefragt loeschen' : ''}`}>
      <span className="kartennummer" aria-hidden="true"><small>Auto</small><b><Zeichen art="auto" /></b></span>
      <div className="karteninhalt">
        <span className="kartenkopf">
          <b className="kartenkapitel">Autospeichern {zustand}</b>
        </span>
        <strong>{versteck ? 'Lorians Versteck' : `Kapitel ${p.kapitel}: ${kapitelNummer(p.kapitel).KAPITEL.titel}`}</strong>
        <span className="kartenwerte">
          <em title="Stufe"><Zeichen art="stufe" />Stufe {stufeVon(p.ep ?? 0)}</em>
          <em title="Gesamte Spielzeit"><Zeichen art="uhr" />{spieldauer(spielzeitVon(p))} gespielt</em>
          <em title="Gespeichert am"><Zeichen art="tag" />{p.gesichert ? `${TAG.format(p.gesichert)}, ${ZEIT.format(p.gesichert)} Uhr` : 'Datum unbekannt'}</em>
        </span>
        <Fortschritt prozent={gesamtProzent(p)} />
      </div>
      <div className="kartenknoepfe">
        {speichern
          ? <small className="autohinweis">{an ? 'Speichert von selbst' : 'Unter Optionen → Spiel einschalten'}</small>
          : <button type="button" className="kartenknopf neu" onClick={onLaden} aria-label="Automatisch gespeicherten Spielstand laden"><Zeichen art="pfeil" />Laden</button>}
        <button type="button" className="kartenknopf loeschen" onClick={onLoeschen} aria-label="Automatisch gespeicherten Spielstand löschen"><Zeichen art="eimer" />Spielstand löschen</button>
      </div>
    </li>
  )
}

/** Ein belegter oder leerer Platz als Karte. */
function Platz({ n, p, speichern, gefragt, onSpeichern, onLaden, onLoeschen }) {
  if (!p) {
    return (
      <li className="spielkarte leer">
        <span className="kartennummer" aria-hidden="true"><small>Platz</small><b>{n}</b></span>
        <div className="karteninhalt">
          <strong>Leerer Platz</strong>
          <small>{speichern ? 'Hier ist noch Raum für einen Spielstand.' : 'Hier liegt noch kein Spielstand.'}</small>
        </div>
        {speichern
          ? <button type="button" className="kartenknopf neu" onClick={onSpeichern} aria-label={`Auf Platz ${n} speichern`}><Zeichen art="diskette" />Speichern</button>
          : <button type="button" className="kartenknopf neu" disabled aria-label={`Platz ${n} laden`}><Zeichen art="pfeil" />Laden</button>}
      </li>
    )
  }
  const prozent = gesamtProzent(p)
  const versteck = !p.kapitel
  return (
    <li className={`spielkarte ${gefragt ? `gefragt ${gefragt}` : ''}`}>
      <span className="kartennummer" aria-hidden="true"><small>Platz</small><b>{n}</b></span>
      <div className="karteninhalt">
        <span className="kartenkopf">
          <b className="kartenkapitel">{versteck ? 'Lorians Versteck' : `Kapitel ${p.kapitel}`}</b>
        </span>
        <strong>{kapitelNummer(p.kapitel).KAPITEL.titel}</strong>
        <span className="kartenwerte">
          <em title="Stufe"><Zeichen art="stufe" />Stufe {stufeVon(p.ep ?? 0)}</em>
          <em title="Gesamte Spielzeit"><Zeichen art="uhr" />{spieldauer(spielzeitVon(p))} gespielt</em>
          <em title="Gespeichert am"><Zeichen art="tag" />{TAG.format(p.gesichert)}, {ZEIT.format(p.gesichert)} Uhr</em>
        </span>
        <Fortschritt prozent={prozent} />
      </div>
      <div className="kartenknoepfe">
        {speichern
          ? <button type="button" className="kartenknopf ueber" onClick={onSpeichern} aria-label={`Auf Platz ${n} speichern`}><Zeichen art="diskette" />Überschreiben</button>
          : <button type="button" className="kartenknopf neu" onClick={onLaden} aria-label={`Platz ${n} laden`}><Zeichen art="pfeil" />Laden</button>}
        <button type="button" className="kartenknopf loeschen" onClick={onLoeschen} aria-label={`Spielstand auf Platz ${n} löschen`}><Zeichen art="eimer" />Spielstand löschen</button>
      </div>
    </li>
  )
}

/** Fünf Plätze (PLATZ_ZAHL) zum Speichern von Hand. modus: speichern oder laden. Ohne spiel, also vom Titelbild aus, kann man nur laden. */
export default function Speicherplaetze({ spiel, modus = 'laden', onLaden, onZurueck }) {
  const speichern = Boolean(spiel) && modus === 'speichern'
  const [plaetze, setPlaetze] = useState(ladePlaetze)
  const [auto, setAuto] = useState(ladeStand)
  const autoAn = leseAutospeichern()
  const [meldung, setMeldung] = useState('')
  // Rückfrage vor dem Überschreiben oder Löschen: { art, n }
  const [frage, setFrage] = useState(null)
  // Das Fenster passt immer ganz auf den Bildschirm: wenn nötig etwas kleiner gezeichnet, statt zu scrollen.
  const fenster = useRef(null)
  useLayoutEffect(() => {
    const f = fenster.current
    const huelle = f?.parentElement
    if (!f || !huelle) return
    const passe = () => {
      f.style.zoom = 1
      const stil = getComputedStyle(huelle)
      const platz = huelle.clientHeight - parseFloat(stil.paddingTop) - parseFloat(stil.paddingBottom)
      const z = Math.min(1, platz / f.offsetHeight)
      f.style.zoom = z < 1 ? Math.max(0.7, z).toFixed(3) : 1
    }
    passe()
    window.addEventListener('resize', passe)
    return () => window.removeEventListener('resize', passe)
  }, [frage, plaetze, auto, meldung])
  const loesche = (n) => {
    setFrage(null)
    setMeldung(loeschePlatz(n) ? `Spielstand auf Platz ${n} gelöscht.` : 'Der Browser erlaubt hier kein Löschen.')
    setPlaetze(ladePlaetze())
  }
  const loescheAutostand = () => {
    setFrage(null)
    setMeldung(loescheAuto() ? 'Automatisch gespeicherter Spielstand gelöscht.' : 'Der Browser erlaubt hier kein Löschen.')
    setAuto(ladeStand())
  }
  const sichere = (n) => {
    setFrage(null)
    setMeldung(spiel.sichereAuf(n) ? `Auf Platz ${n} gespeichert.` : spiel.imKampf ? 'Mitten im Kampf kannst du nicht speichern.' : 'Der Browser erlaubt hier kein Speichern.')
    setPlaetze(ladePlaetze())
  }
  return (
    <div className="schleier speicherschleier">
      <div className={`fenster speicherfenster ${speichern ? 'speichern' : 'laden'}`} ref={fenster}>
        <header>
          <h2>{speichern ? 'Spielstand speichern' : 'Spielstand laden'}</h2>
          <span className="zierlinie" aria-hidden="true"><i /></span>
        </header>
        <ul className="speicherliste">
          <AutoKarte p={auto} an={autoAn} speichern={speichern} gefragt={frage?.art === 'auto'} onLaden={() => onLaden(auto)} onLoeschen={() => setFrage({ art: 'auto' })} />
          {plaetze.map((p, i) => (
            <Platz key={i} n={i + 1} p={p} speichern={speichern} gefragt={frage?.n === i + 1 && frage.art} onSpeichern={() => (p ? setFrage({ art: 'ueber', n: i + 1 }) : sichere(i + 1))} onLaden={() => onLaden(p)} onLoeschen={() => setFrage({ art: 'loeschen', n: i + 1 })} />
          ))}
        </ul>
        {frage ? (
          <>
            <div className="rueckfrage" role="alertdialog" aria-labelledby="rueck-frage" aria-describedby="rueck-hinweis">
              {frage.art === 'auto' ? (
                <>
                  <p id="rueck-frage"><b>Möchtest du wirklich den automatisch gespeicherten Spielstand löschen?</b></p>
                  <small id="rueck-hinweis">{speichern && autoAn ? 'Solange Autospeichern an ist, speichert das Spiel gleich wieder von selbst. ' : ''}Der Vorgang kann nicht rückgängig gemacht werden.</small>
                </>
              ) : frage.art === 'loeschen' ? (
                <>
                  <p id="rueck-frage"><b>Möchtest du wirklich deinen Spielstand löschen?</b></p>
                  <small id="rueck-hinweis">Platz {frage.n} wird geleert. Der Vorgang kann nicht rückgängig gemacht werden.</small>
                </>
              ) : (
                <>
                  <p id="rueck-frage"><b>Möchtest du deinen Spielstand wirklich überschreiben?</b></p>
                  <small id="rueck-hinweis">Platz {frage.n} wird ersetzt. Das kann nicht mehr rückgängig gemacht werden.</small>
                </>
              )}
            </div>
            <nav className="janein">
              <button type="button" className="haupt" onClick={() => (frage.art === 'auto' ? loescheAutostand() : frage.art === 'loeschen' ? loesche(frage.n) : sichere(frage.n))}>Ja</button>
              <button type="button" onClick={() => setFrage(null)} autoFocus>Nein</button>
            </nav>
          </>
        ) : (
          <>
            <p className={`speicherhinweis ${meldung ? 'meldung' : ''}`} aria-live="polite">{meldung || (autoAn ? 'Das Spiel speichert außerdem von selbst: bei jeder Aufgabe, jedem Fund und einmal in der Minute.' : 'Autospeichern ist aus. Gespeichert wird nur hier auf den Plätzen.')}</p>
            <button type="button" className="haupt" onClick={onZurueck} autoFocus>Zurück</button>
          </>
        )}
      </div>
    </div>
  )
}
