import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AUSRUESTUNG, zeichenVon } from '../charakter/ausruestung.js'
import { FPS_GEAENDERT, leseFpsAnzeige, leseVsync } from '../spiel/fpsanzeige.js'
import { PFEILARTEN, PFEILE } from '../charakter/bogen.js'
import { kapitelNummer } from '../kapitel/index.js'
import { STUFEN, belohnungText } from '../quests/plan.js'
import { Spiel } from '../spiel/spiel.js'
import Handel from './Handel.jsx'
import Koennen from './Koennen.jsx'
import Minimap from './Minimap.jsx'
import { wolkeJetzt } from '../konto/wolke.js'
import { Mitglieder } from './Konto.jsx'
import Optionen from './Optionen.jsx'
import Speicherplaetze from './Speicherplaetze.jsx'
import Symbol from './Symbol.jsx'
import Tagebuch from './Tagebuch.jsx'
import Tipps from './Tipps.jsx'
import { schalteVollbild, useVollbild, vollbildMoeglich } from './vollbild.js'
import { wendeHudAn } from './hudgroesse.js'
import Versteck from './Versteck.jsx'
import Weltkarte from './Weltkarte.jsx'
import Gebietskarte from './Gebietskarte.jsx'
import './spiel.css'

// Steuerung nach Themen, im Raster zeilenweise: oben Bewegung, Bogen, Vorräte, unten Schleichen, Nahkampf, Menüs. tasten: Liste von Alternativen (dazwischen steht „oder“), jede eine Folge von Tasten.
// ML, MR, MM, RAD: linke, rechte, mittlere Maustaste, Mausrad. „halten“ steht klein hinter der Taste.
const STEUERUNG = [
  {
    titel: 'Bewegung', zeichen: '➶',
    zeilen: [
      [[['W', 'A', 'S', 'D']], 'Laufen'],
      [[['Umschalt']], 'Rennen'],
      [[['Leertaste']], 'Springen'],
      [[['X']], 'Ausweichen', 'Beim Zielen auch Leertaste'],
    ],
  },
  {
    titel: 'Bogen', zeichen: '➹',
    zeilen: [
      [[['MR', 'halten']], 'Bogen anlegen'],
      [[['ML', 'halten']], 'Bogen spannen und schießen', 'Je länger gehalten, desto stärker. Der Pfeil fliegt beim Loslassen'],
      [[['RAD']], 'Zielzoom', 'Mausrad beim Zielen'],
      [[['R']], 'Pfeil nachlegen'],
      [[['Q'], ['RAD']], 'Pfeiltyp wechseln', 'Mausrad: vor und zurück'],
      [[['Tab']], 'Waffe wechseln', 'B: Bogen/Armbrust, G: Nahkampf'],
    ],
  },
  {
    titel: 'Vorräte und Welt', zeichen: '✚',
    zeilen: [
      [[['E']], 'Benutzen, sprechen, aufheben'],
      [[['H']], 'Heilkraut nehmen'],
      [[['U']], 'Heiltrank trinken'],
      [[['O']], 'Nebeltrank', 'Kurze Zeit kaum zu sehen'],
      [[['K']], 'Essen'],
      [[['L']], 'Falle auslegen', 'Mit E wieder aufheben'],
    ],
  },
  {
    titel: 'Schleichen', zeichen: '◐',
    zeilen: [
      [[['Strg', 'halten'], ['C']], 'Schleichen', 'C: bleibt an bis zum nächsten C'],
      [[['E']], 'Verstecken, lautlos ausschalten'],
      [[['T', 'halten']], 'Stein werfen', 'Beim Loslassen, lenkt Wachen ab'],
      [[['N']], 'Pfeifen', 'Lockt Wachen an'],
    ],
  },
  {
    titel: 'Nahkampf', zeichen: '⚔',
    zeilen: [
      [[['ML']], 'Leichter Angriff', 'Ohne angelegten Bogen'],
      [[['ML', 'halten'], ['F']], 'Schwerer Angriff'],
      [[['V'], ['MM', 'halten']], 'Blocken', 'Im letzten Moment: kontern'],
      [[['G']], 'Nahkampfwaffe wechseln'],
    ],
  },
  {
    titel: 'Menüs', zeichen: '☰',
    zeilen: [
      [[['Esc']], 'Pause'],
      [[['I']], 'Inventar / Ausrüstung', 'Mit Fähigkeiten und Herausforderungen'],
      [[['J']], 'Questtagebuch'],
      [[['M']], 'Karte'],
    ],
  },
]

const HEIMKEHR = { kapitel: 7, ort: { x: 0, z: 126, y: undefined, blick: 0 } }

/** konto: wer eingeloggt ist; Sysadmin und Admins bekommen im Pausenmenü das Admin-Menu. */
export default function Spielansicht({ stand, konto, anleitung, onNeuladen, onReise, onLaden, onTitel }) {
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
      {spiel && <Anzeige spiel={spiel} konto={konto} anleitung={anleitung} onNeuladen={onNeuladen} onReise={onReise} onLaden={onLaden} onTitel={onTitel} />}
    </main>
  )
}

function Anzeige({ spiel, konto, anleitung, onNeuladen, onReise, onLaden, onTitel }) {
  const [seite, setSeite] = useState('menue') // Pause: menue | optionen | tipps | plaetze
  const hud = useSyncExternalStore(spiel.abonniere, spiel.leseHud)
  const { zustand } = hud
  const { KAPITEL, ORTE } = spiel.kap
  const folgt = kapitelNummer(KAPITEL.nummer + 1)?.KAPITEL
  const weiter = () => spiel.spiele()
  // Kapiteltitel und Steuerungsübersicht nur nach „Neues Spiel“; sonst geht es direkt los (bei neuem Kapitel mit dem Anfangsfilm).
  const direkt = !anleitung
  useEffect(() => {
    if (direkt && spiel.zustand === 'einleitung') spiel.spiele()
  }, [spiel, direkt])
  const zurueck = () => spiel.schliesseMenue() // ins Pausenmenü, wenn es von dort geöffnet wurde
  const zumMenue = () => setSeite('menue')
  const vollbild = useVollbild()

  // Esc führt aus den Unterseiten der Pause zurück ins Menü.
  useEffect(() => {
    if (zustand !== 'pause' || seite === 'menue') return
    const taste = (e) => e.code === 'Escape' && setSeite('menue')
    window.addEventListener('keydown', taste)
    return () => window.removeEventListener('keydown', taste)
  }, [zustand, seite])

  // Im Spiel lädt F5 (auch Strg+R, Strg+F5) die Seite nicht neu; das geht nur im Hauptmenü.
  useEffect(() => {
    const sperre = (e) => {
      if (e.code === 'F5' || e.key === 'F5') {
        e.preventDefault()
        e.stopPropagation()
      }
      // Tab wechselt im Spiel die Waffe und springt nie in die Adressleiste des Browsers.
      if (e.code === 'Tab') e.preventDefault()
      // Strg hält Lorian geduckt: Browser-Kürzel wie Strg+R, Strg+F oder Strg+D dürfen dann nichts auslösen.
      // Strg+W lässt sich nur im Vollbild abfangen (siehe vollbild.js), im Fenster fragt der Browser vorher nach.
      if (e.ctrlKey || e.metaKey) e.preventDefault()
    }
    // Strg und Mausrad: kein Zoomen der Seite, das Rad wechselt die Pfeile
    const rad = (e) => e.ctrlKey && e.preventDefault()
    // Schließen oder Neuladen im Spiel: der Browser fragt nach, damit Strg+W das Spiel nicht einfach beendet
    const verlassen = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    // Rechtsklick öffnet nirgends das Menü des Browsers, auch nicht über Film, Dialog oder Anzeigen. Nur Eingabefelder behalten es (Kopieren, Einfügen).
    const kontext = (e) => !e.target.closest?.('input, textarea') && e.preventDefault()
    wendeHudAn() // gespeicherte Größen der HUD-Teile
    window.addEventListener('contextmenu', kontext, { capture: true })
    window.addEventListener('keydown', sperre, { capture: true })
    window.addEventListener('wheel', rad, { capture: true, passive: false })
    window.addEventListener('beforeunload', verlassen)
    return () => {
      window.removeEventListener('contextmenu', kontext, { capture: true })
      window.removeEventListener('keydown', sperre, { capture: true })
      window.removeEventListener('wheel', rad, { capture: true })
      window.removeEventListener('beforeunload', verlassen)
    }
  }, [])

  return (
    <>
      <div className={`blut ${hud.verletzt ? 'an' : ''} ${hud.leben <= 30 ? 'schwach' : ''}`} />
      {['laeuft', 'dialog'].includes(zustand) && (
        <>
          <Kompass spiel={spiel} />
          <Aufgaben spiel={spiel} />
          <div className="werte">
            <div className="lebenszeile">
              <p className="stufe" style={{ '--ep': hud.erfahrung }} aria-label={`Stufe ${hud.stufe}`}>
                <small>Stufe</small>
                <b>{hud.stufe}</b>
              </p>
              <div className="lebensbalken">
                <div className={`leben ${hud.leben <= 30 ? 'knapp' : ''}`} role="meter" aria-label="Lebensenergie" aria-valuenow={hud.lebenZahl} aria-valuemin={0} aria-valuemax={hud.maxLeben}>
                  <i style={{ width: `${hud.leben}%` }} />
                  <span><em>Lebensenergie</em>{hud.lebenZahl} / {hud.maxLeben}</span>
                </div>
                <div className={`ausdauer ${hud.ausdauer < 25 ? 'knapp' : ''}`} role="meter" aria-label="Ausdauer" aria-valuenow={hud.ausdauer} aria-valuemin={0} aria-valuemax={100}>
                  <i style={{ width: `${hud.ausdauer}%` }} />
                  <span>Ausdauer</span>
                </div>
              </div>
            </div>
            <Erfahrung hud={hud} />
            <div className="waffen">
              <p className="waffe">
                <Symbol art={zeichenVon(hud.bogen)} />
                <span title={AUSRUESTUNG[hud.bogen].name}><small>Fernkampf</small><b>{AUSRUESTUNG[hud.bogen].name}</b></span>
              </p>
              <p className="waffe">
                <Symbol art={zeichenVon(hud.klinge)} />
                <span title={hud.waffe}><small>Nahkampf <kbd>G</kbd></small><b>{hud.waffe}</b></span>
              </p>
            </div>
            <Koecher hud={hud} />
            <p className="vorrat">
              <span><Zeichen art="kraut" /><b>{hud.kraeuter}</b> {hud.kraeuter === 1 ? 'Heilkraut' : 'Heilkräuter'}</span>
              {hud.traenke > 0 && <span><Zeichen art="trank" /><b>{hud.traenke}</b> {hud.traenke === 1 ? 'Heiltrank' : 'Heiltränke'}</span>}
              {hud.nebeltraenke > 0 && <span><Zeichen art="trank" /><b>{hud.nebeltraenke}</b> {hud.nebeltraenke === 1 ? 'Nebeltrank' : 'Nebeltränke'}</span>}
              {hud.essen > 0 && <span><Zeichen art="apfel" /><b>{hud.essen}</b> Nahrung</span>}
              {hud.fallen > 0 && <span><Zeichen art="falle" /><b>{hud.fallen}</b> {hud.fallen === 1 ? 'Falle' : 'Fallen'}</span>}
            </p>
            {hud.nachwirkung && <p className="nachwirkung">{hud.nachwirkung}</p>}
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
          {hud.zielen && !hud.aufgelegt && hud.pfeile > 0 && <p className="nachlegen"><kbd>R</kbd> {hud.pfeilart === 'bolzen' ? 'Armbrust spannen' : 'Pfeil nachlegen'}</p>}
          {hud.kopftreffer > 0 && <p className="kopftreffer">Kopftreffer <small>{hud.kopftreffer} m</small></p>}
          {hud.zoom > 1 && <p className="zoom">{hud.zoom.toLocaleString('de')}×</p>}
          {hud.hinweis && (
            <p className="hinweis">
              <kbd>E</kbd> {hud.hinweis}
            </p>
          )}
          <div className="rechtsoben">
            <InfoSpalte spiel={spiel}>
              {hud.tageszeit && <p className="tageszeit" role="timer" aria-label="Uhrzeit im Spiel"><small>Uhrzeit im Spiel</small>{hud.tageszeit}</p>}
              <p className="geldbeutel" aria-label="Geld"><small>Geld</small><span><b>{hud.muenzen}</b> {hud.muenzen === 1 ? 'Münze' : 'Münzen'}</span></p>
              {hud.wetter && <Wetter wert={hud.wetter} />}
              <p className="spielzeit" role="timer" aria-label="Aktuelle Spielzeit"><small>Aktuelle Spielzeit</small>{uhrzeit(hud.zeit)}</p>
            </InfoSpalte>
            <Minimap spiel={spiel} />
          </div>
          {hud.gespeichert && <p className="gespeichert">Gespeichert</p>}
          {hud.aufstieg && <Aufstieg wert={hud.aufstieg} />}
          <div className="meldungen" aria-live="polite">
            {/* Jede Meldung ganz ausgeschrieben; nach einem Punkt geht es in der nächsten Zeile weiter. */}
            {hud.meldungen && hud.meldungen.split('\n').map((m, i) => (
              <p key={m + i}>{m.split(/(?<=[.!?])\s+/).map((satz, j) => <span key={j}>{satz}</span>)}</p>
            ))}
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

      {zustand === 'einleitung' && !direkt && (
        <Einpassen>
          <h2>
            <small>{KAPITEL.versteck ? 'Rückzugsort' : `Kapitel ${KAPITEL.nummer}`}</small>
            {KAPITEL.titel}
          </h2>
          <Steuerung />
          <button type="button" className="haupt" onClick={weiter} autoFocus>
            {KAPITEL.versteck ? 'Zum Versteck' : 'Kapitel beginnen'}
          </button>
        </Einpassen>
      )}

      {zustand === 'pause' && (seite === 'speichern' || seite === 'laden') && <Speicherplaetze spiel={spiel} modus={seite} onLaden={onLaden} onZurueck={zumMenue} />}

      {zustand === 'pause' && seite === 'optionen' && (
        <div className="schleier">
          <div className="fenster schmal optionsfenster" role="dialog" aria-label="Optionen">
            <h2>Optionen</h2>
            <Optionen spiel={spiel} onZurueck={zumMenue} />
          </div>
        </div>
      )}

      {zustand === 'pause' && seite === 'admin' && konto?.ich?.admin && <Mitglieder konto={konto} onZurueck={zumMenue} />}

      {zustand === 'pause' && seite === 'tipps' && (
        <div className="schleier">
          <div className="fenster" role="dialog" aria-label="Tipps">
            <h2>Tipps</h2>
            <Tipps onZurueck={zumMenue} />
          </div>
        </div>
      )}

      {zustand === 'pause' && seite === 'menue' && (
        <Eingepasst>
            <header>
              <div className="pausetitel">
                <h2>Pause</h2>
                {konto?.ich?.admin && (
                  <button type="button" className="adminmenue" onClick={() => {
                    // Den Stand dieses Augenblicks auf den Server, damit das Admin-Menu ihn schon zeigt
                    spiel.speichere()
                    wolkeJetzt().catch(() => {}).finally(() => setSeite('admin'))
                  }}>
                    Admin-Menu
                  </button>
                )}
              </div>
              <PauseLage kapitel={KAPITEL} hud={hud} />
            </header>
            <nav>
              <button type="button" className="haupt" onClick={weiter} autoFocus>Weiterspielen</button>
              <button type="button" onClick={() => spiel.pausiere('tagebuch')}>Tagebuch</button>
              <button type="button" onClick={() => spiel.pausiere('karte')}>Karte</button>
              <button type="button" onClick={() => spiel.oeffneKoennen('Fähigkeiten', true)}>Fähigkeiten</button>
              <button type="button" onClick={() => spiel.oeffneKoennen('Inventar', true)}>Inventar / Ausrüstung</button>
              <button type="button" onClick={() => spiel.pausiere('reise')}>Reisen</button>
              <button type="button" onClick={() => spiel.oeffneKoennen('Herausforderungen', true)}>Herausforderungen</button>
              <button type="button" onClick={() => setSeite('tipps')}>Tipps</button>
              <button type="button" onClick={() => setSeite('speichern')}>Spielstand speichern</button>
              <button type="button" onClick={() => setSeite('laden')}>Spielstand laden</button>
              <button type="button" onClick={() => setSeite('optionen')}>Optionen</button>
              {/* Speichert vorher von selbst. */}
              <button type="button" onClick={() => { spiel.speichere(); onTitel() }}>Hauptmenü</button>
              {vollbildMoeglich() && <button type="button" className="vollbildwechsel" onClick={schalteVollbild}>{vollbild ? 'Vollbild beenden' : 'Vollbild aktivieren'}</button>}
            </nav>
            <section>
              <h3>Steuerung</h3>
              <Steuerung />
            </section>
        </Eingepasst>
      )}

      {zustand === 'karte' && <Gebietskarte spiel={spiel} onZu={zurueck} onReisen={() => spiel.pausiere('reise')} />}

      {zustand === 'tagebuch' && <Tagebuch spiel={spiel} onZu={zurueck} />}

      {zustand === 'koennen' && <Koennen spiel={spiel} onZu={zurueck} />}

      {zustand === 'reise' && (
        <div className="schleier">
          <Weltkarte stand={spiel.abbild()} hier={KAPITEL.nummer} gesperrt={spiel.imKampf && 'Mitten im Kampf kannst du nicht aufbrechen.'} onReise={(n, neu) => { spiel.speichere(); onReise(n, neu) }} onZurueck={zurueck} />
        </div>
      )}

      {zustand === 'handel' && spiel.handel && <Handel spiel={spiel} />}

      {zustand === 'versteck' && spiel.station && <Versteck spiel={spiel} onReise={(n) => onReise(n)} />}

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

const MAUS = { ML: 'Linke Maustaste', MR: 'Rechte Maustaste', MM: 'Mittlere Maustaste', RAD: 'Mausrad' }

/** Kleine Maus, die gedrückte Taste leuchtet. */
function Maus({ taste }) {
  const an = (t) => (taste === t ? 'an' : undefined)
  return (
    <kbd className="maus" title={MAUS[taste]} aria-label={MAUS[taste]}>
      <svg viewBox="0 0 20 28" aria-hidden="true">
        <path className={an('ML')} d="M10 2 H9 A7 7 0 0 0 2 9 V11 H10 Z" />
        <path className={an('MR')} d="M10 2 H11 A7 7 0 0 1 18 9 V11 H10 Z" />
        <path d="M2 11 H18 V19 A8 8 0 0 1 2 19 Z" />
        <rect className={an('MM') ?? an('RAD')} x="8.4" y="4.5" width="3.2" height="5" rx="1.6" />
      </svg>
      {taste === 'RAD' && <span className="rad" aria-hidden="true">↕</span>}
    </kbd>
  )
}

function Taste({ t }) {
  if (t === 'halten') return <small className="halten">halten</small>
  if (MAUS[t]) return <Maus taste={t} />
  return <kbd className={t.length > 3 ? 'lang' : undefined}>{t}</kbd>
}

/** Kapitelanfang: verkleinert den Inhalt so weit, dass er ohne Scrollen ins Fenster passt. */
function Einpassen({ children }) {
  const rahmen = useRef(null)
  const inhalt = useRef(null)
  useLayoutEffect(() => {
    const passe = () => {
      const r = rahmen.current
      const i = inhalt.current
      if (!r || !i) return
      i.style.zoom = 1
      const stil = getComputedStyle(r)
      const platz = r.clientHeight - parseFloat(stil.paddingTop) - parseFloat(stil.paddingBottom)
      const breite = r.clientWidth - parseFloat(stil.paddingLeft) - parseFloat(stil.paddingRight)
      const f = Math.min(1, platz / i.scrollHeight, breite / i.scrollWidth)
      i.style.zoom = f < 1 ? f.toFixed(3) : 1
    }
    passe()
    document.fonts?.ready.then(passe)
    const beobachter = new ResizeObserver(passe)
    beobachter.observe(rahmen.current)
    return () => beobachter.disconnect()
  }, [])
  return (
    <div className="schleier einleitung" ref={rahmen}>
      <div className="einleitunginhalt" ref={inhalt}>{children}</div>
    </div>
  )
}

/** Die Kästchen oben rechts; ist „FPS anzeigen“ an, steht links neben der Uhrzeit ein Kästchen mit den Bildern pro Sekunde. */
function InfoSpalte({ spiel, children }) {
  const [an, setAn] = useState(leseFpsAnzeige)
  useEffect(() => {
    const neu = () => setAn(leseFpsAnzeige())
    window.addEventListener(FPS_GEAENDERT, neu)
    window.addEventListener('storage', neu)
    return () => {
      window.removeEventListener(FPS_GEAENDERT, neu)
      window.removeEventListener('storage', neu)
    }
  }, [])
  return (
    <div className={`infospalte ${an ? 'mitfps' : ''}`}>
      {an && <Fps spiel={spiel} />}
      {children}
    </div>
  )
}

/** Bilder pro Sekunde: zählt die Bilder, die das Spiel wirklich zeichnet (mit VSYNC also höchstens 60), zweimal in der Sekunde. */
function Fps({ spiel }) {
  const [fps, setFps] = useState(null)
  useEffect(() => {
    // Zählt das Spiel seine Bilder nicht (z. B. eine ältere, noch laufende Spielrunde), zählt die Anzeige die Bildwechsel selbst.
    let eigene = 0
    let id = requestAnimationFrame(function zaehle() {
      eigene++
      id = requestAnimationFrame(zaehle)
    })
    const zaehler = () => spiel.gezeichnet ?? eigene
    let bilder = zaehler()
    let seit = performance.now()
    const uhr = setInterval(() => {
      const jetzt = performance.now()
      const n = zaehler()
      setFps(Math.max(0, Math.round(((n - bilder) * 1000) / (jetzt - seit))))
      bilder = n
      seit = jetzt
    }, 500)
    return () => {
      clearInterval(uhr)
      cancelAnimationFrame(id)
    }
  }, [spiel])
  const vsync = leseVsync()
  return <p className="fps" aria-label={`Bilder pro Sekunde: ${fps ?? '–'}${vsync ? ', VSYNC an' : ''}`}><small>Bilder pro Sekunde</small>{fps ?? '–'} FPS{vsync && <em className="vsync">VSYNC</em>}</p>
}

/** Das Pausenmenü passt immer ganz auf den Bildschirm: wenn nötig etwas kleiner gezeichnet, nie gescrollt. */
/** „Stufe X erreicht!“ groß und golden in der Bildmitte. Der Schlüssel startet die Animation bei jedem Aufstieg neu. */
function Aufstieg({ wert }) {
  const [nr, stufe, hoechst] = wert.split(':')
  const text = `${hoechst === '1' ? 'Höchststufe' : 'Stufe'} ${stufe} erreicht!`
  return (
    <div className="aufstieg" key={nr} role="status" aria-live="assertive">
      <span className="strahlen" aria-hidden="true" />
      <p data-text={text}>{text}</p>
    </div>
  )
}

function Eingepasst({ children }) {
  const fenster = useRef(null)
  useLayoutEffect(() => {
    const f = fenster.current
    const huelle = f?.parentElement
    if (!f || !huelle) return
    const passe = () => {
      f.style.zoom = 1
      const stil = getComputedStyle(huelle)
      const hoehe = huelle.clientHeight - parseFloat(stil.paddingTop) - parseFloat(stil.paddingBottom)
      const breite = huelle.clientWidth - parseFloat(stil.paddingLeft) - parseFloat(stil.paddingRight)
      const z = Math.min(1, hoehe / f.offsetHeight, breite / f.offsetWidth)
      f.style.zoom = z < 1 ? Math.max(0.6, z).toFixed(3) : 1
    }
    passe()
    document.fonts?.ready.then(passe)
    const beobachter = new ResizeObserver(passe)
    beobachter.observe(huelle)
    return () => beobachter.disconnect()
  }, [])
  return (
    <div className="schleier eingepasst">
      <div className="fenster pause" role="dialog" aria-label="Pause" ref={fenster}>{children}</div>
    </div>
  )
}

function Steuerung() {
  return (
    <div className="steuerung">
      {STEUERUNG.map(({ titel, zeichen, zeilen }) => (
        <section key={titel} className="steuergruppe">
          <h4><span aria-hidden="true">{zeichen}</span> {titel}</h4>
          <dl>
            {zeilen.map(([tasten, was, wie]) => (
              <div key={was}>
                <dt>
                  {tasten.map((folge, i) => (
                    <span key={i} className="folge">
                      {i > 0 && <em><span className="wort">oder</span><span className="strich">/</span></em>}
                      {folge.map((t) => <Taste key={t} t={t} />)}
                    </span>
                  ))}
                </dt>
                <dd>{was}{wie && <small>{wie}</small>}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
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
  trank: 'M10 3 H14 M10.5 3 V8 L6 15 C5 18 7 21 10 21 H14 C17 21 19 18 18 15 L13.5 8 V3',
  apfel: 'M12 7 C8 4 4 7 5 12 C6 18 9 21 12 19 C15 21 18 18 19 12 C20 7 16 4 12 7 Z M12 7 C12 5 13 3 15 2',
  falle: 'M3 17 H21 M3 20 H21 M5 17 L7 10 L9 17 L11 10 L13 17 L15 10 L17 17 L19 10 L20 17',
}
const Zeichen = ({ art }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ZEICHEN[art]} /></svg>

/** Erfahrungsleiste: Fortschritt bis zur nächsten Stufe. */
function Erfahrung({ hud }) {
  const [hat, braucht] = hud.ep ? hud.ep.split('/') : []
  return (
    <div className="erfahrung" role="progressbar" aria-label="Erfahrung bis zur nächsten Stufe" aria-valuemin={0} aria-valuemax={1} aria-valuenow={hud.erfahrung}>
      <i style={{ width: `${hud.erfahrung * 100}%` }} />
      <span><em>Erfahrung</em>{hud.ep ? `${hat} / ${braucht} bis Stufe ${hud.stufe + 1}` : 'Höchststufe erreicht'}</span>
    </div>
  )
}

/** Der gewählte Pfeiltyp mit seiner Anzahl und alle Pfeilarten, die aktive hervorgehoben. */
function Koecher({ hud }) {
  const mengen = hud.koecher.split(',')
  // Bolzen erscheinen erst, wenn Lorian welche hat.
  const arten = mengen.at(-1) !== '0' || hud.pfeilart === 'bolzen' ? [...PFEILARTEN, 'bolzen'] : PFEILARTEN
  return (
    <div className="koecher">
      <p className="gewaehlt">
        <span><small>Pfeiltyp <kbd>Q</kbd> / Mausrad</small><b>{PFEILE[hud.pfeilart].name}</b></span>
        <strong className={hud.pfeile ? '' : 'leer'} aria-label={`${hud.pfeile} übrig`}>{hud.pfeile}<small>übrig</small></strong>
      </p>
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
      if (k.className !== klasse) k.className = klasse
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
      // Die verfolgte Quest: ihr nächstes Ziel zeigt immer die Entfernung
      const weit = (x) => Math.round(Math.hypot(x.m.x - p.x, x.m.z - p.z))
      const ziel = marken.filter((x) => x.m.verfolgt).reduce((a, b) => (!a || weit(b) < weit(a) ? b : a), null)
      for (const x of marken) setze(x.m.id, x === ziel || (x === vorn && !flucht && !ziel) ? `${weit(x)} m` : '', `marke ${x.m.art ?? ''}${x.m.verfolgt ? ' verfolgt' : ''}`, x.winkel)
      // Liegt das Ziel außer Sicht, zeigt ein Pfeil am Rand, wohin Lorian sich drehen muss
      if (ziel) {
        const d = Math.atan2(Math.sin(spiel.gier - ziel.winkel), Math.cos(spiel.gier - ziel.winkel))
        if (Math.abs(d) > 1.05) {
          const rechts = d > 0
          setze('randziel', rechts ? `${weit(ziel)} m ▶` : `◀ ${weit(ziel)} m`, `randziel ${rechts ? 'rechts' : 'links'}`, ziel.winkel)
          const k = knoten.get('randziel')
          k.style.opacity = 1
          k.style.transform = `translateX(${(rechts ? 0.5 : -0.5) * band.current.clientWidth}px) translateX(${rechts ? '-100%' : '0%'})`
        }
      }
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

const WETTERZEICHEN = { klar: '☀', wolkig: '☁', nebel: '≋', regen: '☂', gewitter: 'ϟ', schnee: '❄', sturm: '༄' }

/** Tageszeit und Wetter unter der Uhr, bei starkem Wind mit einem Pfeil, wohin er weht. */
function Wetter({ wert }) {
  const [zeit, name, lage, wind] = wert.split('|')
  const zeichen = name === 'Sternklar' ? '☾' : WETTERZEICHEN[lage]
  return (
    <p className={`wetter ${lage}`} aria-label={`Tageszeit und Wetter: ${zeit}, ${name}`}>
      <small>{zeit}</small>
      <span>
        <i aria-hidden="true">{zeichen}</i> {name}
        {wind !== '' && <b className="windpfeil" title="Windrichtung: Pfeile treiben ab" style={{ transform: `rotate(${wind}deg)` }} aria-hidden="true">↑</b>}
      </span>
    </p>
  )
}

// Zeichen für die Tageszeit in der Pause
const TAGESZEICHEN = { Nacht: '☾', Morgendämmerung: '◐', 'Früher Morgen': '◐', Abend: '◑' }

/** Oben rechts in der Pause: Kapitel, Uhrzeit mit Tageszeit und Wetter als drei Kacheln. */
function PauseLage({ kapitel, hud }) {
  const [zeit, name, lage] = (hud.wetter || '||').split('|')
  const wetterzeichen = name === 'Sternklar' ? '✦' : WETTERZEICHEN[lage]
  return (
    <div className="pauselage">
      <div className="lagekachel kapitelkachel">
        <small>{kapitel.versteck ? 'Zuflucht' : `Kapitel ${kapitel.nummer}`}</small>
        <b>{kapitel.titel}</b>
      </div>
      {hud.tageszeit && (
        <div className="lagekachel uhrkachel" role="timer" aria-label={`Uhrzeit im Spiel: ${hud.tageszeit}, ${zeit}`}>
          <i aria-hidden="true">{TAGESZEICHEN[zeit] ?? '☀'}</i>
          <span>
            <b>{hud.tageszeit}</b>
            <small>{zeit}</small>
          </span>
        </div>
      )}
      {name && (
        <div className="lagekachel wetterkachel" aria-label={`Wetter: ${name}`}>
          <i aria-hidden="true">{wetterzeichen}</i>
          <span>
            <small>Wetter</small>
            <b>{name}</b>
          </span>
        </div>
      )}
    </div>
  )
}
