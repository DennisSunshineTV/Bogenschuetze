import { TITEL } from '../quests/plan.js'
import { spielstil } from '../charakter/spielstil.js'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Inventar from './Inventar.jsx'
import { spieldauer, spieluhr, spielzeitVon } from './fortschritt.js'
import { BAEUME, GRUPPEN, HERAUSFORDERUNGEN, MAX_STUFE, SEITEN, zaehlerVon, RAENGE, anteil, epFuer, freiePunkte, kostet, lernbar, stufeFuer, stufeVon } from '../charakter/koennen.js'

/** Symbole der Bäume und Fähigkeiten (24er-Raster, nur Striche) */
const SYMBOL = {
  bogenschuetze: 'M7 3 C17 7 17 17 7 21 M7 3 V21 M3 12 H20 M17 9 L20 12 L17 15',
  assassine: 'M19 3 L21 5 L11 15 L9 13 Z M8 14 L10 16 M6.5 15.5 L8.5 17.5 L5 21 L3 19 Z',
  krieger: 'M12 3 L20 6 V12 C20 16.5 16.5 19.5 12 21 C7.5 19.5 4 16.5 4 12 V6 Z M12 7 V17 M8 11 H16',
  ueberleben: 'M5 19 C5 10 10 5 19 5 C19 14 14 19 5 19 Z M5 19 L13 11',
  praezision: 'M12 2.5 V7 M12 17 V21.5 M2.5 12 H7 M17 12 H21.5 M12 7.5 A4.5 4.5 0 1 1 12 16.5 A4.5 4.5 0 1 1 12 7.5 M12 11.5 V12.5',
  spannung: 'M7 3 C17 7 17 17 7 21 M7 3 V21 M3 12 H20 M17 9 L20 12 L17 15',
  reichweite: 'M3 18 L20 7 M15 6 L20 7 L18.5 12 M3 18 L4.5 14 M3 18 L7 18.5',
  kopfschuss: 'M12 3 A9 9 0 1 1 12 21 A9 9 0 1 1 12 3 M12 7.5 A4.5 4.5 0 1 1 12 16.5 A4.5 4.5 0 1 1 12 7.5 M12 11 V13 M11 12 H13',
  lautlos: 'M8 4 C10 4 11 6 11 9 C11 12 10 14 8 14 C6 14 5 12 5 9 C5 6 6 4 8 4 Z M16 10 C18 10 19 12 19 14.5 C19 17 18 19 16 19 C14 19 13 17 13 14.5 C13 12 14 10 16 10 Z',
  ueberfall: 'M19 3 L21 5 L11 15 L9 13 Z M8 14 L10 16 M6.5 15.5 L8.5 17.5 L5 21 L3 19 Z',
  verstecken: 'M2 12 C4 8 7.5 5 12 5 C16.5 5 20 8 22 12 C20 16 16.5 19 12 19 C7.5 19 4 16 2 12 Z M12 9 A3 3 0 1 1 12 15 A3 3 0 1 1 12 9 M4 4 L20 20',
  ablenken: 'M4 16 A4 3 0 1 0 12 16 A4 3 0 1 0 4 16 M15 8.5 A5 5 0 0 1 15 15.5 M18 5.5 A9 9 0 0 1 18 18.5',
  leben: 'M12 20 C5 15 3 11.5 3 8.5 A4.5 4.5 0 0 1 12 7 A4.5 4.5 0 0 1 21 8.5 C21 11.5 19 15 12 20 Z',
  schwert: 'M20 4 L9 15 M20 4 V8 M20 4 H16 M6.5 12.5 L11.5 17.5 M8.5 15.5 L4 20',
  blocken: 'M12 3 L20 6 V12 C20 16.5 16.5 19.5 12 21 C7.5 19.5 4 16.5 4 12 V6 Z',
  ausweichen: 'M3 17 C8 17 9 7 14 7 H20 M17 4 L20 7 L17 10 M3 7 H8 M3 12 H6',
  jagen: 'M12 12.5 C15 12.5 17 15.5 17 17.5 C17 19.5 15 20 12 20 C9 20 7 19.5 7 17.5 C7 15.5 9 12.5 12 12.5 Z M7.5 7 A1.5 2 0 1 0 10.5 7 A1.5 2 0 1 0 7.5 7 M13.5 7 A1.5 2 0 1 0 16.5 7 A1.5 2 0 1 0 13.5 7 M3.6 11.5 A1.4 1.8 0 1 0 6.4 11.5 A1.4 1.8 0 1 0 3.6 11.5 M17.6 11.5 A1.4 1.8 0 1 0 20.4 11.5 A1.4 1.8 0 1 0 17.6 11.5',
  sammeln: 'M9 3.5 H15 L13 7 C18 9 20 13 19 17 C18 20 15 21 12 21 C9 21 6 20 5 17 C4 13 6 9 11 7 Z M10 13 H14',
  traenke: 'M9.5 3 H14.5 M10.5 3 V9 L5 18 C4.4 19.4 5.4 21 7 21 H17 C18.6 21 19.6 19.4 19 18 L13.5 9 V3 M7.5 15 H16.5',
  regeneration: 'M12 4 A8 8 0 1 0 20 12 M20 4 V9 H15 M12 9 V15 M9 12 H15',
  schloss: 'M6 11 H18 V20 H6 Z M8.5 11 V8 A3.5 3.5 0 0 1 15.5 8 V11 M12 14.5 V16.5',
  haken: 'M5 12.5 L10 17.5 L19 7.5',
  stern: 'M12 3 L14.6 8.8 L21 9.5 L16.2 13.8 L17.6 20.2 L12 16.9 L6.4 20.2 L7.8 13.8 L3 9.5 L9.4 8.8 Z',
}

function Symbol({ art }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={SYMBOL[art] ?? SYMBOL.stern} />
    </svg>
  )
}

/** Ein Fähigkeitsbaum: vier Fähigkeiten untereinander, jede mit drei Rängen. */
function Baum({ baum, stand, lerne, stufe }) {
  const gelernt = baum.faehigkeiten.reduce((n, f) => n + (stand.talente[f.id] ?? 0), 0)
  const moeglich = baum.faehigkeiten.length * RAENGE
  return (
    <section className={`baum ${baum.id}`}>
      <h3>
        <span className="wappen"><Symbol art={baum.id} /></span>
        <span className="titel">{baum.name}<small>{baum.text}</small></span>
        <span className="stand" title="Gelernte Ränge in diesem Baum"><b>{gelernt}</b>/{moeglich}</span>
        <span className="balken" style={{ '--anteil': gelernt / moeglich }} aria-hidden="true" />
      </h3>
      <ol>
        {baum.faehigkeiten.map((f) => {
          const t = { ...f, raenge: RAENGE }
          const rang = stand.talente[f.id] ?? 0
          const geht = lernbar(stand, t)
          const zu = rang === 0 && stufe < f.stufe
          const voll = rang >= RAENGE
          const zustand = voll ? 'voll' : geht.ok ? 'kann' : zu ? 'zu' : ''
          return (
            <li key={f.id} className={`${zustand} ${rang ? 'hat' : ''}`}>
              <span className="symbol"><Symbol art={zu ? 'schloss' : f.id} /></span>
              <span className="text">
                <strong>{f.name}</strong>
                <small>{f.text}</small>
              </span>
              <span className="fuss">
                <span className="raenge" role="meter" aria-label={`${f.name}: Rang ${rang} von ${RAENGE}`} aria-valuemin={0} aria-valuemax={RAENGE} aria-valuenow={rang}>
                  {Array.from({ length: RAENGE }, (_, i) => <i key={i} className={i < rang ? 'an' : stufe >= stufeFuer(f, i + 1) ? 'frei' : ''} />)}
                  <em>Rang {rang}/{RAENGE}</em>
                </span>
                <button type="button" disabled={!geht.ok} aria-label={`${f.name} lernen`} onClick={() => lerne(f.id)}>
                  {voll ? <><Symbol art="haken" />Gemeistert</> : geht.ok ? <><Symbol art="stern" />{rang ? `Rang ${rang + 1} lernen · ${kostet(rang + 1)} Punkte` : 'Lernen · 1 Punkt'}</> : geht.ab ? <><Symbol art="schloss" />{`Rang ${rang + 1} ab Stufe ${geht.ab}`}</> : geht.grund}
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

/** Stufe, Fähigkeiten, Inventar und Herausforderungen. I öffnet das Inventar, daneben Fähigkeiten und Herausforderungen. */
/** Gesamte Spielzeit, die sichtbar Sekunde für Sekunde weiterläuft. */
function Spieluhr({ spiel }) {
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 250)
    return () => clearInterval(t)
  }, [])
  return <b className="spieluhr">{spieluhr(spielzeitVon(spiel.stand))}</b>
}

export default function Koennen({ spiel, onZu }) {
  const [reiter, setReiter] = useState(spiel.koennenReiter ?? REITER[0])
  // Aus dem Pausenmenü geöffnet: nur dieser eine Bereich.
  const reiterListe = spiel.koennenAllein ? [reiter] : REITER
  const fenster = useRef(null)
  const knopf = useRef(null)
  // Jeder Bereich beginnt oben; der Knopf unten bekommt den Fokus, ohne dass die Seite dorthin springt.
  useLayoutEffect(() => {
    if (fenster.current) fenster.current.scrollTop = 0
    knopf.current?.focus({ preventScroll: true })
  }, [reiter])
  const [aenderung, neu] = useState(0)
  const [seite, setSeite] = useState(0)
  const [gruppe, setGruppe] = useState(null) // null: alle, nach Seiten
  // Alles so groß wie möglich (80 bis 125 %), solange nichts scrollen muss.
  // Nur neu rechnen, wenn sich der Inhalt ändert (nicht bei jedem Neuzeichnen), und die Scroll-Stelle behalten.
  useLayoutEffect(() => {
    const f = fenster.current
    if (!f) return
    // Die Reihe der Reiter reicht mindestens bis unter die Kästchen in den oberen Ecken, damit nichts darunter rutscht.
    const freiUnterEcken = () => {
      const zeile = f.querySelector('.reiterzeile')
      if (!zeile) return
      zeile.style.minHeight = ''
      const ecken = [...zeile.querySelectorAll('.wegkasten, .kopfrechts')]
      const unten = Math.max(0, ...ecken.map((e) => e.offsetTop + e.offsetHeight))
      const noetig = unten - zeile.offsetTop + 12
      if (noetig > zeile.offsetHeight) zeile.style.minHeight = `${noetig}px`
    }
    const passe = () => {
      const stelle = f.scrollTop
      let z = 1.25
      f.style.zoom = z
      freiUnterEcken()
      // Die Fähigkeiten passen immer auf eine Seite und dürfen dafür kleiner werden als Listen.
      const kleinst = reiter === 'Fähigkeiten' ? 0.65 : 0.8
      while (z > kleinst && f.scrollHeight > f.clientHeight + 1) {
        z = Math.round((z - 0.05) * 100) / 100
        f.style.zoom = z
        freiUnterEcken()
      }
      // Passt es auch verkleinert nicht (z. B. lange Listen), lieber normal groß lassen und scrollen.
      if (f.scrollHeight > f.clientHeight + 1) {
        f.style.zoom = 1
        freiUnterEcken()
      }
      f.scrollTop = stelle
    }
    passe()
    document.fonts?.ready.then(passe)
    window.addEventListener('resize', passe)
    return () => window.removeEventListener('resize', passe)
  }, [reiter, seite, gruppe, aenderung])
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
    const i = reiterListe.indexOf(reiter)
    if (e.key === 'ArrowRight') setReiter(reiterListe[(i + 1) % reiterListe.length])
    if (e.key === 'ArrowLeft') setReiter(reiterListe[(i + reiterListe.length - 1) % reiterListe.length])
  }
  // Die Stufe steht oben rechts unter der Gesamten Spielzeit.
  const stufenkasten = (
    <div className="stufenkasten">
      <b>Stufe {stufe}{stufe >= MAX_STUFE && <small> (Höchststufe)</small>}</b>
      <span className="leiste" role="progressbar" aria-label="Erfahrung bis zur nächsten Stufe" aria-valuemin={0} aria-valuemax={1} aria-valuenow={anteil(stand.ep)}>
        <i style={{ '--f': anteil(stand.ep) }} />
      </span>
      <small>{stufe >= MAX_STUFE ? `${stand.ep} Erfahrung gesammelt` : `${stand.ep - von} / ${bis - von} Erfahrung`}</small>
    </div>
  )
  return (
    <div className="schleier koennen" ref={fenster}>
      <div className="kopfzeile">
        <h2>Lorian Schattenfels{stand.titelAktiv && <small>{TITEL[stand.titelAktiv]}</small>}</h2>
      </div>
      {/* Direkt über dem Inhalt: links Dein Weg, in der Mitte die Reiter, rechts Fähigkeitspunkte und Spielzeit */}
      <div className="reiterzeile">
        <Weg zaehler={stand.zaehler} />
        <div className="reiter" role="tablist" aria-label="Bereiche" onKeyDown={blaettere}>
          {reiterListe.map((r) => (
            <button key={r} type="button" role="tab" aria-selected={r === reiter} tabIndex={r === reiter ? 0 : -1} onClick={() => setReiter(r)}>{r === 'Inventar' ? 'Inventar / Ausrüstung' : r}</button>
          ))}
        </div>
        <div className="kopfrechts">
          <p className={`punktekasten ${punkte > 0 ? 'frei' : ''}`} aria-label={`${punkte} Fähigkeitspunkte frei`}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6l1.9 4 4.4.5-3.3 3 .9 4.3L8 11.2l-3.9 2.2.9-4.3-3.3-3 4.4-.5z" /></svg>
            <small>Fähigkeitspunkte frei</small>
            <b>{punkte}</b>
          </p>
          <p className="spielzeitkasten" aria-label={`Gesamte Spielzeit: ${spieldauer(spielzeitVon(stand))}`}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" /><path d="M8 4.3V8l2.6 1.6" /></svg>
            <small>Gesamte Spielzeit</small>
            <Spieluhr spiel={spiel} />
          </p>
          {stufenkasten}
        </div>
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
      {reiter === 'Ausrüstung' && <Inventar spiel={spiel} neu={neu} ausruestung />}
      <div className="fusszeile">
        <span />
        <button type="button" className="haupt" onClick={onZu} ref={knopf}>{spiel.ausPause ? 'Zurück' : 'Weiterspielen'}</button>
      </div>
    </div>
  )
}

/** Dein Weg: welcher Spielweise Lorian bisher folgt, mit den vier Anteilen als Balken. */
function Weg({ zaehler }) {
  const { anteile, fuehrend } = spielstil(zaehler)
  const liste = anteile.map((s) => `${s.name} ${s.prozent} %`).join(', ')
  return (
    <div className={`wegkasten ${fuehrend?.id ?? ''}`} title={`Bisher: ${liste}`} aria-label={`Dein Weg: ${fuehrend ? fuehrend.titel : 'noch offen'}. ${liste}`}>
      <small>Dein Weg</small>
      <b>{fuehrend ? fuehrend.titel : 'Noch offen'}</b>
      <span className="wegbalken" aria-hidden="true">
        {anteile.map((s) => <i key={s.id} className={s.id} style={{ flexGrow: Math.max(s.prozent, 2) }} />)}
      </span>
      <span className="weglegende" aria-hidden="true">
        {anteile.map((s) => <em key={s.id} className={s.id}>{s.name} {s.prozent} %</em>)}
      </span>
    </div>
  )
}
