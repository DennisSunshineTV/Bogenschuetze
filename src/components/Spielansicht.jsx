import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AUSRUESTUNG } from '../charakter/ausruestung.js'
import { PFEILARTEN, PFEILE } from '../charakter/bogen.js'
import { kapitelNummer } from '../kapitel/index.js'
import { STUFEN, belohnungText } from '../quests/plan.js'
import { Spiel } from '../spiel/spiel.js'
import Handel from './Handel.jsx'
import Koennen from './Koennen.jsx'
import Optionen from './Optionen.jsx'
import Speicherplaetze from './Speicherplaetze.jsx'
import Tagebuch from './Tagebuch.jsx'
import Tipps from './Tipps.jsx'
import Weltkarte from './Weltkarte.jsx'
import './spiel.css'

const STEUERUNG = [
  ['W A S D', 'Laufen'],
  ['Umschalt', 'Rennen'],
  ['C', 'Schleichen: lautlos und schwerer zu sehen'],
  ['T halten, dann loslassen', 'Stein werfen, lenkt Wachen ab'],
  ['N', 'Pfeifen, lockt Wachen an'],
  ['Leertaste', 'Springen'],
  ['Rechte Maustaste halten', 'Bogen anlegen und spannen'],
  ['Linke Maustaste', 'Pfeil abschießen'],
  ['Mausrad beim Zielen', 'Zielzoom'],
  ['R', 'Pfeil nachlegen'],
  ['Q', 'Pfeiltyp wechseln'],
  ['B', 'Bogen oder Armbrust wechseln'],
  ['Linke Maustaste ohne Bogen', 'Leichter Angriff'],
  ['Linke Maustaste halten oder F', 'Schwerer Angriff'],
  ['V oder mittlere Maustaste halten', 'Blocken, im letzten Moment: kontern'],
  ['X', 'Ausweichen, beim Zielen auch Leertaste'],
  ['G oder Mausrad', 'Nahkampfwaffe wechseln'],
  ['E', 'Benutzen, verstecken, lautlos ausschalten'],
  ['H', 'Heilkraut nehmen'],
  ['U', 'Heiltrank trinken'],
  ['O', 'Nebeltrank: kurze Zeit kaum zu sehen'],
  ['K', 'Essen'],
  ['L', 'Falle auslegen, mit E wieder aufheben'],
  ['Tab', 'Inventar'],
  ['J', 'Questtagebuch'],
  ['M', 'Karte'],
  ['I', 'Fähigkeiten, Inventar und Herausforderungen'],
  ['Esc', 'Pause'],
]

const HEIMKEHR = { kapitel: 7, ort: { x: 0, z: 126, y: undefined, blick: 0 } }

export default function Spielansicht({ stand, onNeuladen, onReise, onLaden, onTitel }) {
  const flaeche = useRef(null)
  const [spiel, setSpiel] = useState(null)
  const [fehler, setFehler] = useState(false)

  useEffect(() => {
    let laufend = null
    // Erst den Ladebildschirm zeichnen lassen, dann die Welt bauen.
    const uhr = setTimeout(() => {
      try {
        laufend = new Spiel(flaeche.current, stand)
        if (import.meta.env.DEV) window.__spiel = laufend
        setSpiel(laufend)
      } catch (e) {
        console.error(e)
        setFehler(true)
      }
    }, 80)
    return () => {
      clearTimeout(uhr)
      laufend?.ende()
      setSpiel(null)
    }
  }, [stand])

  return (
    <main className="spiel">
      <div className="spielflaeche" ref={flaeche} />
      {fehler && (
        <div className="schleier">
          <h2>Das Spiel konnte nicht starten</h2>
          <p>Dein Browser braucht WebGL. Prüfe, ob die Hardwarebeschleunigung eingeschaltet ist.</p>
          <button type="button" className="haupt" onClick={onTitel}>Zum Titelbild</button>
        </div>
      )}
      {!spiel && !fehler && (
        <div className="schleier voll">
          <p>{kapitelNummer(stand?.kapitel ?? 1).KAPITEL.titel} wird geladen …</p>
        </div>
      )}
      {spiel && <Anzeige spiel={spiel} fortgesetzt={Boolean(stand?.erledigt)} onNeuladen={onNeuladen} onReise={onReise} onLaden={onLaden} onTitel={onTitel} />}
    </main>
  )
}

function Anzeige({ spiel, fortgesetzt, onNeuladen, onReise, onLaden, onTitel }) {
  const [seite, setSeite] = useState('menue') // Pause: menue | optionen | tipps | plaetze
  const hud = useSyncExternalStore(spiel.abonniere, spiel.leseHud)
  const { zustand } = hud
  const { KAPITEL, ORTE } = spiel.kap
  const folgt = kapitelNummer(KAPITEL.nummer + 1)?.KAPITEL
  const weiter = () => spiel.spiele()
  const zumMenue = () => setSeite('menue')

  // Esc führt aus den Unterseiten der Pause zurück ins Menü.
  useEffect(() => {
    if (zustand !== 'pause' || seite === 'menue') return
    const taste = (e) => e.code === 'Escape' && setSeite('menue')
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [zustand, seite])

  return (
    <>
      <div className={`blut ${hud.verletzt ? 'an' : ''} ${hud.leben <= 30 ? 'schwach' : ''}`} />
      {['laeuft', 'dialog'].includes(zustand) && (
        <>
          <Kompass spiel={spiel} />
          <Aufgaben spiel={spiel} />
          <div className="werte">
            <p className="stufe" style={{ '--ep': hud.erfahrung }}>
              <b>{hud.stufe}</b>
              <small>Stufe</small>
            </p>
            <div>
              <div className="leben" role="meter" aria-label="Leben" aria-valuenow={hud.lebenZahl} aria-valuemin={0} aria-valuemax={hud.maxLeben}>
                <i style={{ width: `${hud.leben}%` }} />
                <span>{hud.lebenZahl} / {hud.maxLeben}</span>
              </div>
              <div className={`ausdauer ${hud.ausdauer < 25 ? 'knapp' : ''}`} role="meter" aria-label="Ausdauer" aria-valuenow={hud.ausdauer} aria-valuemin={0} aria-valuemax={100}>
                <i style={{ width: `${hud.ausdauer}%` }} />
              </div>
              <p className="vorrat">
                <span><Zeichen art="kraut" /><b>{hud.kraeuter}</b> {hud.kraeuter === 1 ? 'Heilkraut' : 'Heilkräuter'}</span>
                {hud.traenke > 0 && <span><b>{hud.traenke}</b> {hud.traenke === 1 ? 'Heiltrank' : 'Heiltränke'}</span>}
                {hud.nebeltraenke > 0 && <span><b>{hud.nebeltraenke}</b> {hud.nebeltraenke === 1 ? 'Nebeltrank' : 'Nebeltränke'}</span>}
                {hud.essen > 0 && <span><b>{hud.essen}</b> Nahrung</span>}
                {hud.fallen > 0 && <span><b>{hud.fallen}</b> {hud.fallen === 1 ? 'Falle' : 'Fallen'}</span>}
                {hud.waffe && <span><Zeichen art="schwert" />{hud.waffe}</span>}
              </p>
            </div>
            <Koecher hud={hud} />
            {hud.material && <p className="material">{hud.material}</p>}
            {hud.punkte > 0 && <p className="talente">{hud.punkte === 1 ? '1 Fähigkeitspunkt' : `${hud.punkte} Fähigkeitspunkte`} frei (Taste I)</p>}
          </div>
          {hud.ort && <p className="ortsname" key={hud.ort}>{hud.ort}</p>}
          {hud.boss && (
            <div className="boss" role="meter" aria-label={hud.boss.split(':')[0]} aria-valuenow={Math.round(hud.boss.split(':')[1] * 100)} aria-valuemin={0} aria-valuemax={100}>
              <span>{hud.boss.split(':')[0]}</span>
              <i style={{ width: `${hud.boss.split(':')[1] * 100}%` }} />
            </div>
          )}
          {(hud.gefahr > 0 || hud.lage || hud.kampf) && (
            <div className={`wachsam ${hud.alarm ? 'alarm' : ''} ${hud.lage === 'Unauffällig' && !hud.gefahr ? 'ruhig' : ''}`}>
              <span>{hud.kampf ? hud.kampf : hud.alarm ? 'Entdeckt' : hud.gefahr > 0 ? 'Jemand wird aufmerksam' : hud.lage}</span>
              {!hud.alarm && !hud.kampf && hud.gefahr > 0 && <i style={{ width: `${hud.gefahr * 100}%` }} />}
            </div>
          )}
          {hud.stimme && (
            <p className="stimme" key={hud.stimme} aria-live="polite">
              <b>{hud.stimme.split('|')[0]}</b> „{hud.stimme.split('|')[1]}“
            </p>
          )}
          {hud.kennung && zustand === 'laeuft' && (
            <p className="kennung" key={hud.kennung}>
              <b>{hud.kennung.split('|')[0]}</b> {hud.kennung.split('|')[1]}
            </p>
          )}
          {hud.heimlich && zustand === 'laeuft' && <Heimlich wert={hud.heimlich} />}
          {zustand === 'laeuft' && (
            <div className={`fadenkreuz ${hud.zielen ? 'zielt' : ''} ${hud.zug >= 1 ? 'voll' : ''} ${hud.treffer ?? ''}`} style={{ '--zug': 1 - hud.zug }} />
          )}
          {hud.angriff && <i className={`angriff ${hud.angriff.endsWith('!') ? 'wucht' : ''}`} style={{ rotate: `${parseInt(hud.angriff)}deg` }} aria-hidden="true" />}
          {hud.ruf && <p className={`ruf ${hud.ruf[0] === '!' ? 'schlecht' : ''}`} key={hud.ruf}>{hud.ruf.replace(/^!/, '')}</p>}
          {hud.laedt > 0 && <i className={`ladung ${hud.laedt >= 1 ? 'voll' : ''}`} style={{ '--f': hud.laedt }} aria-hidden="true" />}
          {hud.deckt && <p className="deckung">Deckung</p>}
          {hud.zielen && <Zielmarken spiel={spiel} />}
          {hud.zielen && !hud.aufgelegt && hud.pfeile > 0 && <p className="nachlegen"><kbd>R</kbd> {hud.pfeilart === 'bolzen' ? 'Armbrust spannen' : 'Pfeil nachlegen'}</p>}
          {hud.kopftreffer > 0 && <p className="kopftreffer">Kopftreffer <small>{hud.kopftreffer} m</small></p>}
          {hud.zoom > 1 && <p className="zoom">{hud.zoom.toLocaleString('de')}×</p>}
          {hud.hinweis && (
            <p className="hinweis">
              <kbd>E</kbd> {hud.hinweis}
            </p>
          )}
          <div className="geldzeile">
            {hud.tageszeit && <p className="tageszeit" role="timer" aria-label="Uhrzeit im Spiel"><small>Uhrzeit im Spiel</small>{hud.tageszeit}</p>}
            <p className="geldbeutel" aria-label="Geld"><small>Geld</small><span><b>{hud.muenzen}</b> {hud.muenzen === 1 ? 'Münze' : 'Münzen'}</span></p>
          </div>
          <p className="spielzeit" role="timer" aria-label="Aktuelle Spielzeit"><small>Aktuelle Spielzeit</small>{uhrzeit(hud.zeit)}</p>
          {hud.gespeichert && <p className="gespeichert">Gespeichert</p>}
          <div className="meldungen" aria-live="polite">
            {hud.meldungen && hud.meldungen.split('\n').map((m, i) => <p key={m + i}>{m}</p>)}
          </div>
        </>
      )}

      {zustand === 'laeuft' && hud.lauscht && (
        <p className="dialog lauscht" aria-live="polite">
          {hud.lauscht.split('|')[0] && <strong>{hud.lauscht.split('|')[0]}</strong>}
          <span>{hud.lauscht.split('|')[1]}</span>
        </p>
      )}

      {zustand === 'dialog' && spiel.dialog?.waehlt && (
        <div className="dialog wahl" role="group" aria-label="Antwort wählen">
          <strong>{spiel.dialog.punkt.wer}</strong>
          <span>{spiel.dialog.text.at(-1)}</span>
          {spiel.dialog.punkt.geber && <Auftrag q={spiel.quests.von(spiel.dialog.punkt.quest)} />}
          {spiel.dialog.punkt.wahl.map((o, i) => {
            const gesperrt = spiel.wahlGesperrt(o)
            return (
              <button type="button" key={o.text} disabled={Boolean(gesperrt)} onClick={() => spiel.waehle(i)}>
                <kbd>{i + 1}</kbd> {o.text}{gesperrt && <small>{gesperrt}</small>}
              </button>
            )
          })}
        </div>
      )}

      {zustand === 'dialog' && spiel.dialog && !spiel.dialog.waehlt && (
        <button type="button" className="dialog" onClick={() => spiel.dialogWeiter()} autoFocus>
          <strong>{spiel.dialog.punkt.wer}</strong>
          <span>{spiel.dialog.text[spiel.dialog.seite]}</span>
          <small>
            <kbd>E</kbd> Weiter
          </small>
        </button>
      )}

      {zustand === 'film' && (
        <div className="film">
          <p aria-live="polite" key={hud.film}>{hud.film?.slice(hud.film.indexOf(':') + 1)}</p>
          <button type="button" onClick={() => spiel.filmWeiter(true)}>Überspringen (Esc)</button>
        </div>
      )}

      {zustand === 'einleitung' && (
        <div className="schleier">
          <h2>
            <small>Kapitel {KAPITEL.nummer}</small>
            {KAPITEL.titel}
          </h2>
          <Steuerung />
          <button type="button" className="haupt" onClick={weiter} autoFocus>
            {fortgesetzt ? 'Weiterspielen' : 'Kapitel beginnen'}
          </button>
        </div>
      )}

      {zustand === 'pause' && seite === 'plaetze' && <Speicherplaetze spiel={spiel} onLaden={onLaden} onZurueck={zumMenue} />}

      {zustand === 'pause' && seite === 'optionen' && (
        <div className="schleier">
          <div className="fenster schmal" role="dialog" aria-label="Optionen">
            <h2>Optionen</h2>
            <Optionen spiel={spiel} onZurueck={zumMenue} />
          </div>
        </div>
      )}

      {zustand === 'pause' && seite === 'tipps' && (
        <div className="schleier">
          <div className="fenster" role="dialog" aria-label="Tipps">
            <h2>Tipps</h2>
            <Tipps onZurueck={zumMenue} />
          </div>
        </div>
      )}

      {zustand === 'pause' && seite === 'menue' && (
        <div className="schleier">
          <div className="fenster pause" role="dialog" aria-label="Pause">
            <header>
              <h2>Pause</h2>
              <p>Kapitel {KAPITEL.nummer}: {KAPITEL.titel}<br />{hud.himmel}</p>
            </header>
            <nav>
              <button type="button" className="haupt" onClick={weiter} autoFocus>Weiterspielen</button>
              <button type="button" onClick={() => spiel.pausiere('tagebuch')}>Tagebuch</button>
              <button type="button" onClick={() => spiel.oeffneKoennen()}>Können</button>
              <button type="button" onClick={() => spiel.oeffneKoennen('Inventar')}>Inventar</button>
              <button type="button" onClick={() => spiel.pausiere('reise')}>Reisen</button>
              <button type="button" onClick={() => setSeite('plaetze')}>Speichern und laden</button>
              <button type="button" onClick={() => setSeite('tipps')}>Tipps</button>
              <button type="button" onClick={() => setSeite('optionen')}>Optionen</button>
              <button type="button" onClick={() => { spiel.speichere(); onTitel() }}>Speichern und beenden</button>
            </nav>
            <section>
              <h3>Steuerung</h3>
              <Steuerung />
            </section>
          </div>
        </div>
      )}

      {zustand === 'karte' && <Karte spiel={spiel} onZu={weiter} onReisen={() => spiel.pausiere('reise')} />}

      {zustand === 'tagebuch' && <Tagebuch spiel={spiel} onZu={weiter} />}

      {zustand === 'koennen' && <Koennen spiel={spiel} onZu={weiter} />}

      {zustand === 'reise' && (
        <div className="schleier">
          <Weltkarte stand={spiel.abbild()} hier={KAPITEL.nummer} gesperrt={spiel.imKampf && 'Mitten im Kampf kannst du nicht aufbrechen.'} onReise={(n, neu) => { spiel.speichere(); onReise(n, neu) }} onZurueck={weiter} />
        </div>
      )}

      {zustand === 'handel' && spiel.handel && <Handel spiel={spiel} />}

      {zustand === 'tot' && (
        <div className="schleier">
          <h2>Lorian ist gefallen</h2>
          <p>Es geht am letzten gespeicherten Punkt weiter.</p>
          <nav>
            <button type="button" className="haupt" onClick={onNeuladen} autoFocus>Noch einmal versuchen</button>
            <button type="button" onClick={onTitel}>Zum Titelbild</button>
          </nav>
        </div>
      )}

      {zustand === 'ende' && (
        <div className="schleier">
          <h2>
            <small>Ende von Kapitel {KAPITEL.nummer}</small>
            {KAPITEL.titel}
          </h2>
          <p>{typeof KAPITEL.ende === 'function' ? KAPITEL.ende(spiel.stand.wahl) : KAPITEL.ende}</p>
          <p>
            Spielzeit: {Math.max(1, Math.round(spiel.stand.spielzeit / 60))} min. Entdeckte Orte: {spiel.stand.orte.size} von {ORTE.length}.
          </p>
          <nav>
            {folgt && <button type="button" className="haupt" onClick={onNeuladen} autoFocus>Weiter mit Kapitel {folgt.nummer}</button>}
            {/* Nach dem Sieg führt die letzte Hauptquest nach Valenfurt. */}
            {!folgt && !spiel.stand.wahl.rolle && <button type="button" className="haupt" onClick={() => onReise(HEIMKEHR.kapitel, false, HEIMKEHR.ort)} autoFocus>Nach Valenfurt zurückkehren</button>}
            <button type="button" onClick={() => spiel.bleibe()}>{folgt ? 'Hier weiter erkunden' : 'Avaron frei erkunden'}</button>
            <button type="button" onClick={onTitel}>Zum Titelbild</button>
          </nav>
        </div>
      )}
    </>
  )
}

/** Auge und Schallwellen: wie gut Lorian gerade zu sehen und zu hören ist. */
function Heimlich({ wert }) {
  const [sicht, laut, text] = wert.split('|')
  return (
    <div className={`heimlich ${sicht > 60 ? 'offen' : sicht < 30 ? 'dunkel' : ''}`}>
      <svg viewBox="0 0 48 24" role="img" aria-label={`Sichtbarkeit ${sicht} Prozent`} style={{ '--auf': 0.12 + (sicht / 100) * 0.88 }}>
        <g>
          <path d="M2 12 C12 0 36 0 46 12 C36 24 12 24 2 12 Z" />
          <circle cx="24" cy="12" r="6" />
        </g>
      </svg>
      <span>{text}</span>
      <i role="img" aria-label={`Lautstärke ${laut} von 4`}>{[1, 2, 3, 4].map((n) => <b key={n} className={n <= laut ? 'an' : ''} />)}</i>
    </div>
  )
}

function Steuerung() {
  return (
    <dl className="steuerung">
      {STEUERUNG.map(([taste, was]) => (
        <div key={taste}>
          <dt>{taste}</dt>
          <dd>{was}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Sekunden als mm:ss, ab einer Stunde als h:mm:ss. */
function uhrzeit(s) {
  const zwei = (n) => String(n).padStart(2, '0')
  const rest = `${zwei(Math.floor(s / 60) % 60)}:${zwei(s % 60)}`
  return s < 3600 ? rest : `${Math.floor(s / 3600)}:${rest}`
}

const ZEICHEN = {
  pfeil: 'M4 20 L18 6 M13 5 H19 V11 M4 16 V20 H8 M7 13 V17 H11',
  kraut: 'M12 21 V10 M12 14 C6 14 4 10 4 6 C9 6 12 9 12 14 M12 11 C12 6 15 3 20 3 C20 8 17 11 12 11',
  schwert: 'M20 4 L9 15 M20 4 L15 5 L7 13 M20 4 L19 9 L11 17 M6 12 L12 18 M8 16 L4 20',
}
const Zeichen = ({ art }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ZEICHEN[art]} /></svg>

/** Der angelegte Bogen und alle Pfeilarten, die aktive hervorgehoben. */
function Koecher({ hud }) {
  const mengen = hud.koecher.split(',')
  // Bolzen erscheinen erst, wenn Lorian welche hat.
  const arten = mengen.at(-1) !== '0' || hud.pfeilart === 'bolzen' ? [...PFEILARTEN, 'bolzen'] : PFEILARTEN
  return (
    <div className="koecher">
      <p><b>{PFEILE[hud.pfeilart].name}</b><small>{AUSRUESTUNG[hud.bogen].name}</small></p>
      <ul style={{ '--n': arten.length }}>
        {arten.map((k, i) => (
          <li key={k} className={`${k === hud.pfeilart ? 'aktiv' : ''} ${mengen[i] === '0' ? 'leer' : ''}`} style={{ '--farbe': PFEILE[k].farbe }} aria-current={k === hud.pfeilart} aria-label={`${PFEILE[k].name}: ${mengen[i]}`}>
            <Zeichen art="pfeil" />
            {mengen[i]}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Striche unter dem Fadenkreuz: dort trifft der Pfeil in 20, 40 und 60 m. Läuft unabhängig von React in jedem Bild mit. */
function Zielmarken({ spiel }) {
  const feld = useRef(null)
  useEffect(() => {
    let bild
    const lauf = () => {
      const marken = spiel.zielmarken()
      for (const [i, k] of [...feld.current.children].entries()) {
        k.hidden = !marken[i] || marken[i].px > innerHeight * 0.42
        if (!k.hidden) k.style.transform = `translate(-50%, ${marken[i].px}px)`
      }
      bild = requestAnimationFrame(lauf)
    }
    lauf()
    return () => cancelAnimationFrame(bild)
  }, [spiel])
  return <div className="zielmarken" ref={feld} aria-hidden="true">{[20, 40, 60].map((m) => <i key={m} hidden><span>{m}</span></i>)}</div>
}

function Aufgaben({ spiel }) {
  const kasten = useRef(null)
  // Reicht der Platz über den Werten nicht, wird die Liste kleiner statt etwas wegzulassen.
  useLayoutEffect(() => {
    const k = kasten.current
    const passe = () => {
      const werte = document.querySelector('.werte')
      if (!k || !werte) return
      k.style.zoom = ''
      const platz = werte.getBoundingClientRect().top - k.getBoundingClientRect().top - 10
      for (let z = Number(getComputedStyle(k).zoom); z > 0.5 && k.getBoundingClientRect().height > platz; ) k.style.zoom = z -= 0.05
    }
    passe()
    window.addEventListener('resize', passe)
    return () => window.removeEventListener('resize', passe)
  })
  // Erledigtes bleibt durchgestrichen stehen. Wird die Liste lang, rückt sie enger zusammen.
  const liste = spiel.aufgaben().filter((a) => a.sichtbar)
  const quests = spiel.quests.zeilen()
  const eng = liste.length + quests.length > 7
  if (!liste.length && !quests.length) return null
  return (
    <div ref={kasten} className={`aufgaben ${eng ? 'eng' : ''}`}>
      {[['Hauptaufgaben', liste.filter((a) => !a.freiwillig)], ['Nebenaufgaben', liste.filter((a) => a.freiwillig)]].map(([titel, teil]) => teil.length > 0 && (
        <section key={titel}>
          <h3>{titel}</h3>
          <ul>
            {teil.map((a) => (
              <li key={a.id} className={`${a.fertig ? 'fertig' : ''} ${a.quest ? 'quest' : ''}`}>
                {a.quest ? <strong>{a.text}</strong> : a.text}
                {a.schritt}
                {a.quest ? a.teil.ziel > 1 && <b>{a.teil.stand}/{a.teil.ziel}</b> : a.ziel > 1 && <b>{a.stand}/{a.ziel}</b>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {quests.length > 0 && (
        <section>
          <h3>Nebenquests</h3>
          <ul>
            {quests.map((q) => (
              <li key={q.id} className={`quest ${q.s} ${q.verfolgt ? 'verfolgt' : ''}`}>
                <strong>{q.name}</strong>
                {(!eng || q.verfolgt || q.s === 'fehl') && q.text}
                {q.s === 'aktiv' && q.ziel > 1 && <b>{q.stand}/{q.ziel}</b>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

/** Was ein Auftraggeber verlangt und verspricht. */
function Auftrag({ q }) {
  return (
    <span className="auftrag">
      <b>{q.name}</b> ({STUFEN[q.stufe]})<br />
      Belohnung: {belohnungText(q.belohnung, AUSRUESTUNG).join(', ')}
    </span>
  )
}

const RICHTUNGEN = [['N', 0], ['NO', -45], ['O', -90], ['SO', -135], ['S', 180], ['SW', 135], ['W', 90], ['NW', 45]]

/** Läuft unabhängig von React in jedem Bild mit. */
function Kompass({ spiel }) {
  const band = useRef(null)
  useEffect(() => {
    const knoten = new Map()
    const setze = (id, text, klasse, winkel) => {
      let k = knoten.get(id)
      if (!k) {
        k = document.createElement('span')
        k.className = klasse
        band.current.append(k)
        knoten.set(id, k)
      }
      if (k.textContent !== text) k.textContent = text
      const d = Math.atan2(Math.sin(spiel.gier - winkel), Math.cos(spiel.gier - winkel))
      k.style.opacity = Math.max(0, 1 - Math.abs(d) / 1.15)
      k.style.transform = `translateX(${(d / 1.2) * band.current.clientWidth * 0.5}px) translateX(-50%)`
      k.dataset.da = '1'
    }
    let bild
    const lauf = () => {
      knoten.forEach((k) => (k.dataset.da = ''))
      for (const [n, grad] of RICHTUNGEN) setze(n, n, '', (grad * Math.PI) / 180)
      const p = spiel.spieler.pos
      const marken = spiel.marken().map((m) => {
        const winkel = Math.atan2(p.x - m.x, p.z - m.z)
        return { m, winkel, mitte: Math.abs(Math.atan2(Math.sin(spiel.gier - winkel), Math.cos(spiel.gier - winkel))) }
      })
      // Nur die Marke nahe der Blickmitte zeigt ihre Entfernung, sonst überlappen die Zahlen.
      const vorn = marken.reduce((a, b) => (b.mitte < (a?.mitte ?? 0.5) ? b : a), null)
      const flucht = spiel.schleichen.fluchtweg()
      if (flucht) setze('flucht', `${flucht.text} ${Math.round(Math.hypot(flucht.x - p.x, flucht.z - p.z))} m`, 'marke flucht', Math.atan2(p.x - flucht.x, p.z - flucht.z))
      spiel.gegner.forEach((g, i) => {
        if (g.lebt && !g.wartet && g.pos.distanceTo(p) < 60 && (g.beobachtet || g.zustand !== 'ruhig')) setze(`g${i}${g.zustand}`, '', `wache ${g.zustand}`, Math.atan2(p.x - g.pos.x, p.z - g.pos.z))
      })
      for (const x of marken) setze(x.m.id, x === vorn && !flucht ? `${Math.round(Math.hypot(x.m.x - p.x, x.m.z - p.z))} m` : '', `marke ${x.m.art ?? ''}`, x.winkel)
      knoten.forEach((k, id) => {
        if (!k.dataset.da) {
          k.remove()
          knoten.delete(id)
        }
      })
      bild = requestAnimationFrame(lauf)
    }
    lauf()
    return () => {
      cancelAnimationFrame(bild)
      knoten.forEach((k) => k.remove())
    }
  }, [spiel])
  return <div className="kompass" ref={band} aria-hidden="true" />
}

function Karte({ spiel, onZu, onReisen }) {
  const { pos } = spiel.spieler
  const { ORTE, WEGE, FLUSS, UMRISS, PLAN } = spiel.kap
  const unten = pos.y < -1.5
  const besucht = (o) => spiel.stand.orte.has(o.id)
  const bekannt = ORTE.filter((o) => (spiel.stand.orte.has(o.id) || !o.geheim) && (!PLAN || Boolean(o.unten) === unten))
  return (
    <div className="schleier">
      <svg className={PLAN ? 'karte plan' : 'karte'} viewBox={PLAN ? '-126 -120 252 252' : '-165 -165 330 330'} role="img" aria-label="Karte der Umgebung">
        <circle r="156" className="land" />
        {FLUSS && <polyline className="fluss" points={FLUSS.punkte.filter(([x, z]) => Math.hypot(x, z) < 156).map(([x, z]) => `${x},${z}`).join(' ')} />}
        {UMRISS && <polygon className="umriss" points={UMRISS.map((p) => p.join()).join(' ')} />}
        {PLAN?.[unten ? 'unten' : 'oben'].map(([x0, z0, x1, z1]) => <rect className={bekannt.some((o) => besucht(o) && o.x > x0 && o.x < x1 && o.z > z0 && o.z < z1) ? 'raum besucht' : 'raum'} key={`${x0},${z0}`} x={x0} y={z0} width={x1 - x0} height={z1 - z0} />)}
        {WEGE.map((w, i) => (
          <polyline key={i} points={w.map((p) => p.join()).join(' ')} />
        ))}
        {bekannt.map((o) => (
          <g key={o.id} className={besucht(o) ? 'besucht' : ''}>
            {!PLAN && <circle cx={o.x} cy={o.z} r={o.gross ? 24 : 7} />}
            {PLAN
              ? o.name.split(' ').map((wort, i) => <text key={wort} x={o.x} y={o.z + i * 5}>{wort}</text>)
              : <text x={o.x} y={o.z + (o.gross ? 33 : 17)}>{o.name}</text>}
          </g>
        ))}
        {spiel.marken().map((m) => m.art === 'neu' ? <text key={m.id} className="neu" x={m.x} y={m.z + 5}>!</text> : (
          <rect className={`marke ${m.art ?? ''}`} key={m.id} x={m.x - 3} y={m.z - 3} width="6" height="6" transform={`rotate(45 ${m.x} ${m.z})`} />
        ))}
        <path d="M0 -9 L6 7 L0 3 L-6 7 Z" transform={`translate(${pos.x} ${pos.z}) rotate(${(-spiel.gier * 180) / Math.PI})`} />
        <text x={PLAN ? -108 : 0} y={PLAN ? -100 : -146} className="nord">N</text>
      </svg>
      <p className="legende"><span><b>◆</b> Aufgabe</span><span className="quest">◆ Verfolgte Quest</span><span className="neu">! Verfügbare Quest</span></p>
      <nav>
        <button type="button" className="haupt" onClick={onZu} autoFocus>Karte schließen</button>
        <button type="button" onClick={onReisen}>In ein anderes Gebiet reisen</button>
      </nav>
    </div>
  )
}
