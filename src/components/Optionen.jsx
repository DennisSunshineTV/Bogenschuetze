import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AUFLOESUNGEN, BELEUCHTUNG, EFFEKTE, SCHATTEN, grafikStandard } from '../spiel/grafik.js'
import { LAUT } from '../spiel/ton.js'
import { leseAutospeichern, speichereAutospeichern } from '../spiel/autospeichern.js'
import { leseFpsAnzeige, leseVsync, speichereFpsAnzeige, speichereVsync } from '../spiel/fpsanzeige.js'
import { MELDEDAUER_MAX, MELDEDAUER_MIN, MELDEDAUER_STANDARD, leseMeldedauer, speichereMeldedauer } from '../spiel/meldedauer.js'
import { HELL_MAX, HELL_MIN, leseHelligkeit, speichereHelligkeit } from '../spiel/helligkeit.js'
import { BEREICHE, MAX, MIN, hudStandard, leseHud, speichereHud } from './hudgroesse.js'

// Schlüssel wie LAUT in ton.js. probe: das Geräusch, das nach dem Einstellen erklingt.
const REGLER = [
  { id: 'musik', name: 'Musik', unter: 'Lieder und Stimmung' },
  { id: 'umgebung', name: 'Umgebung', unter: 'Wind, Regen, Tiere' },
  { id: 'schritte', name: 'Schritte', unter: 'Laufen und Schleichen', probe: 'schritt' },
  { id: 'bogen', name: 'Bogenschießen', unter: 'Spannen und Schuss', probe: 'schuss' },
]

const REITER = [
  { id: 'ton', name: 'Sounds' },
  { id: 'grafik', name: 'Grafik' },
  { id: 'hud', name: 'HUD' },
  { id: 'spiel', name: 'Spiel' },
]

const AUTOSPEICHERN = [
  { id: 'ja', name: 'Ja', text: 'Speichert bei Aufgaben, Funden und jede Minute', standard: true },
  { id: 'nein', name: 'Nein', text: 'Nur von Hand auf den Speicherplätzen' },
]

const FPS_ANZEIGE = [
  { id: 'ja', name: 'Ja', text: 'Bilder pro Sekunde oben rechts anzeigen' },
  { id: 'nein', name: 'Nein', text: 'Keine Anzeige', standard: true },
]

const VSYNC = [
  { id: 'an', name: 'Anschalten', text: 'Begrenzt das Spiel auf 60 Bilder pro Sekunde' },
  { id: 'aus', name: 'Ausschalten', text: 'So viele Bilder, wie der Bildschirm schafft', standard: true },
]

// Kleine Liniensymbole, 24 × 24
const ZEICHEN = {
  meldung: 'M4 5 H20 V15 H10 L6 19 V15 H4 Z M8 9 H16 M8 12 H13',
  hell: 'M12 7 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10 M12 2 V4 M12 20 V22 M2 12 H4 M20 12 H22 M4.9 4.9 L6.3 6.3 M17.7 17.7 L19.1 19.1 M4.9 19.1 L6.3 17.7 M17.7 6.3 L19.1 4.9',
  musik: 'M9 18 V5 L20 3 V16 M9 18 a3 3 0 1 1 -6 0 a3 3 0 1 1 6 0 M20 16 a3 3 0 1 1 -6 0 a3 3 0 1 1 6 0',
  umgebung: 'M3 9 H14 a3 3 0 1 0 -3 -3 M3 14 H18 a3 3 0 1 1 -3 3 M3 19 H9',
  schritte: 'M8 3 C5 3 4 7 5 10 C6 12 9 12 9 9 C10 6 10 3 8 3 Z M6 14 H9 V17 a1.5 1.5 0 0 1 -3 0 Z M16 8 C13 8 13 12 14 15 C15 17 18 17 18 14 C19 11 18 8 16 8 Z M14 19 H17 V21 a1.5 1.5 0 0 1 -3 0 Z',
  bogen: 'M7 3 C18 6 18 18 7 21 M7 3 L7 21 M5 12 H20 M17 10 L20 12 L17 14',
  minimap: 'M12 3 a9 9 0 1 1 0 18 a9 9 0 1 1 0 -18 M12 7 L15 15 L12 13 L9 15 Z',
  info: 'M4 4 H11 V11 H4 Z M13 4 H20 V11 H13 Z M4 13 H11 V20 H4 Z M13 13 H20 V20 H13 Z',
  werte: 'M12 20 C5 15 3 11 3 8 a4.5 4.5 0 0 1 9 -1 a4.5 4.5 0 0 1 9 1 C21 11 19 15 12 20 Z',
  aufgaben: 'M9 6 H20 M9 12 H20 M9 18 H20 M4 6 L5 7 L7 5 M4 12 L5 13 L7 11 M4 18 h0.01',
  kompass: 'M3 12 H21 M12 3 V21 M12 7 L14 12 L12 17 L10 12 Z',
  heimlich: 'M2 12 C6 6 18 6 22 12 C18 18 6 18 2 12 Z M12 9.5 a2.5 2.5 0 1 1 0 5 a2.5 2.5 0 1 1 0 -5',
}

/** Ein Regler als Karte: Symbol, Name mit Unterzeile, Wert als Plakette, darunter die Spur. standard: Stelle der Standardmarke. */
function Regler({ id, art, name, unter, wert, min = 0, max = 100, standard, onWert, anzeige = (w) => `${w} %`, sprache = (w) => `${w} Prozent`, children }) {
  const anteil = (w) => ((w - min) / (max - min)) * 100
  return (
    <div className={`regler ${standard !== undefined && wert !== standard ? 'geaendert' : ''}`}>
      <svg className="zeichen" viewBox="0 0 24 24" aria-hidden="true"><path d={ZEICHEN[art]} /></svg>
      <label htmlFor={id}>
        {name}
        {unter && <small>{unter}</small>}
      </label>
      <output htmlFor={id}>{anzeige(wert)}</output>
      <div className="spur" style={standard !== undefined ? { '--standard': anteil(standard) / 100 } : undefined}>
        <input id={id} type="range" min={min} max={max} value={wert} aria-valuetext={sprache(wert)} style={{ '--wert': `${anteil(wert)}%` }} onChange={(e) => onWert(Number(e.target.value))} />
        {standard !== undefined && <i className="standardmarke" title="Standard" aria-hidden="true" />}
      </div>
      {children}
    </div>
  )
}

/** Eine Auswahl als Reihe von Karten; genau eine ist gewählt. */
function Auswahl({ titel, liste, wert, onWert, zeile, children }) {
  const waehle = (e) => {
    const schritt = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!schritt) return
    e.preventDefault()
    const i = (liste.findIndex((x) => x.id === wert) + schritt + liste.length) % liste.length
    onWert(liste[i].id)
    e.currentTarget.children[i].focus()
  }
  return (
    <section className="wahlgruppe">
      <h4>{titel}</h4>
      <div role="radiogroup" aria-label={titel} onKeyDown={waehle} style={{ '--n': liste.length }}>
        {liste.map((x) => (
          <button key={x.id} type="button" role="radio" className="wahl" title={zeile(x)} aria-checked={x.id === wert} tabIndex={x.id === wert ? 0 : -1} onClick={() => onWert(x.id)}>
            <b>{x.name}</b>
            <small>{zeile(x)}</small>
            {x.standard && <em>Standard</em>}
          </button>
        ))}
      </div>
      {children}
    </section>
  )
}

/** Zeigt, in welcher Auflösung das Spiel gerade wirklich zeichnet und wie groß das Fenster ist. */
function Gezeichnet({ spiel }) {
  const [, neu] = useState(0)
  useEffect(() => {
    const anders = () => neu((n) => n + 1)
    window.addEventListener('resize', anders)
    return () => window.removeEventListener('resize', anders)
  }, [])
  const c = spiel.renderer.domElement
  const fenster = spiel.container
  const schaerfer = c.width > fenster.clientWidth + 1
  const weicher = c.width < fenster.clientWidth - 1
  return (
    <p className="gezeichnet" aria-live="polite">
      Gezeichnet wird in <b>{c.width} × {c.height} Pixel</b>, angezeigt im Fenster mit {fenster.clientWidth} × {fenster.clientHeight}.
      <span>{schaerfer ? ' Mehr Pixel als das Fenster: besonders scharf, braucht mehr Leistung.' : weicher ? ' Weniger Pixel als das Fenster: etwas weicher, dafür schneller.' : ' Genau so viele Pixel wie das Fenster.'}</span>
    </p>
  )
}

/** Einstellungen: Lautstärken, Grafik und die Größe der HUD-Teile. Solange das Fenster offen ist, sind Musik und Umgebung zu hören. */
export default function Optionen({ spiel, onZurueck }) {
  const { ton } = spiel
  const [reiter, setReiter] = useState('ton')
  const [laut, setLaut] = useState({ ...ton.laut })
  const [an, setAn] = useState(ton.an)
  const [hud, setHud] = useState(leseHud)
  const [grafik, setGrafik] = useState(() => ({ ...spiel.grafik }))
  const [auto, setAuto] = useState(leseAutospeichern)
  const [hell, setHell] = useState(leseHelligkeit)
  const [fps, setFps] = useState(leseFpsAnzeige)
  const [vsync, setVsync] = useState(leseVsync)
  const [dauer, setDauer] = useState(leseMeldedauer)
  const stelleDauer = (n) => {
    setDauer(n)
    speichereMeldedauer(n)
  }
  const stelleVsync = (an) => {
    setVsync(an)
    speichereVsync(an)
  }
  const stelleFps = (an) => {
    setFps(an)
    speichereFpsAnzeige(an)
  }
  const stelleHell = (n) => {
    setHell(n)
    if (spiel.stelleHelligkeit) spiel.stelleHelligkeit(n)
    else speichereHelligkeit(n)
  }
  const stelleAuto = (an) => {
    setAuto(an)
    speichereAutospeichern(an)
  }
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

  const groesse = (neu) => {
    setHud(neu)
    speichereHud(neu)
  }

  const stelleGrafik = (neu) => {
    setGrafik(neu)
    spiel.stelleGrafik(neu)
  }

  const blaettere = (e) => {
    const schritt = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!schritt) return
    e.preventDefault()
    const i = (REITER.findIndex((r) => r.id === reiter) + schritt + REITER.length) % REITER.length
    setReiter(REITER[i].id)
    e.currentTarget.children[i].focus()
  }

  const gleich = (a, b) => Object.entries(b).every(([k, v]) => a[k] === v)
  const standard = reiter === 'ton' ? an && gleich(laut, LAUT) : reiter === 'grafik' ? gleich(grafik, grafikStandard()) : reiter === 'spiel' ? auto && hell === 0 && !fps && !vsync && dauer === MELDEDAUER_STANDARD : gleich(hud, hudStandard())
  // Sounds zurück: alle Lautstärken auf Standard und der Ton wieder an
  const tonStandard = () => {
    for (const [id, wert] of Object.entries(LAUT)) ton.stelle(id, wert)
    setLaut({ ...ton.laut })
    if (!an) {
      ton.schalte(true)
      setAn(true)
    }
  }
  const zuruecksetzen = { ton: tonStandard, grafik: () => stelleGrafik(grafikStandard()), hud: () => groesse(hudStandard()), spiel: () => { stelleAuto(true); stelleHell(0); stelleFps(false); stelleVsync(false); stelleDauer(MELDEDAUER_STANDARD) } }[reiter]
  const ERKLAERUNG = {
    ton: 'Lautstärke der Geräusche. Beim Einstellen erklingt eine Probe.',
    grafik: 'Höhere Stufen sehen besser aus, brauchen aber mehr Leistung.',
    hud: 'Größe der Anzeigen im Spiel. 100 % ist die Standardgröße, markiert mit einem Strich.',
    spiel: 'Einstellungen zum Spielablauf.',
  }

  // Passt das umgebende Fenster in den Bildschirm ein (verkleinern statt scrollen)
  const wurzel = useRef(null)
  useLayoutEffect(() => {
    const f = wurzel.current?.closest('.fenster')
    const huelle = f?.parentElement
    if (!f || !huelle) return
    const passe = () => {
      f.style.zoom = 1
      const stil = getComputedStyle(huelle)
      const hoehe = huelle.clientHeight - parseFloat(stil.paddingTop) - parseFloat(stil.paddingBottom)
      const z = Math.min(1, hoehe / f.offsetHeight)
      f.style.zoom = z < 1 ? Math.max(0.6, z - 0.005).toFixed(3) : 1
    }
    passe()
    document.fonts?.ready.then(passe)
    const beobachter = new ResizeObserver(passe)
    beobachter.observe(huelle)
    return () => {
      beobachter.disconnect()
      f.style.zoom = ''
    }
  }, [reiter])

  return (
    <div className="optionen" ref={wurzel}>
      <div className="reiter" role="tablist" aria-label="Einstellungen" onKeyDown={blaettere}>
        {REITER.map((r) => (
          <button key={r.id} id={`option-${r.id}`} type="button" role="tab" aria-selected={r.id === reiter} aria-controls="option-inhalt" tabIndex={r.id === reiter ? 0 : -1} onClick={() => setReiter(r.id)}>
            {r.name}
          </button>
        ))}
      </div>
      <p className="erklaerung">{ERKLAERUNG[reiter]}</p>
      <div className={`einstellungen ${reiter === 'spiel' ? 'ablauf' : reiter}`} id="option-inhalt" role="tabpanel" aria-labelledby={`option-${reiter}`}>
        {reiter === 'ton' && REGLER.map((r) => <Regler key={r.id} id={`laut-${r.id}`} art={r.id} name={r.name} unter={r.unter} wert={Math.round(laut[r.id] * 100)} onWert={(p) => stelle(r, p)} />)}
        {reiter === 'grafik' && (
          <>
            <Auswahl titel="Fensterauflösung" liste={AUFLOESUNGEN} wert={grafik.aufloesung} zeile={(a) => `${a.breite} × ${a.hoehe} Pixel`} onWert={(id) => stelleGrafik({ ...grafik, aufloesung: id })}>
              {spiel.renderer && <Gezeichnet spiel={spiel} />}
            </Auswahl>
            <Auswahl titel="Schatten" liste={SCHATTEN} wert={grafik.schatten} zeile={(s) => s.text} onWert={(id) => stelleGrafik({ ...grafik, schatten: id })} />
            <Auswahl titel="Beleuchtung" liste={BELEUCHTUNG} wert={grafik.beleuchtung} zeile={(s) => s.text} onWert={(id) => stelleGrafik({ ...grafik, beleuchtung: id })} />
            <Auswahl titel="Bildeffekte" liste={EFFEKTE} wert={grafik.effekte} zeile={(s) => s.text} onWert={(id) => stelleGrafik({ ...grafik, effekte: id })} />
          </>
        )}
        {reiter === 'spiel' && (
          <>
            <Auswahl titel="Autospeichern" liste={AUTOSPEICHERN} wert={auto ? 'ja' : 'nein'} zeile={(x) => x.text} onWert={(id) => stelleAuto(id === 'ja')} />
            <Auswahl titel="FPS anzeigen" liste={FPS_ANZEIGE} wert={fps ? 'ja' : 'nein'} zeile={(x) => x.text} onWert={(id) => stelleFps(id === 'ja')} />
            <Auswahl titel="VSYNC" liste={VSYNC} wert={vsync ? 'an' : 'aus'} zeile={(x) => x.text} onWert={(id) => stelleVsync(id === 'an')} />
            <Regler id="meldedauer" art="meldung" name="Informationen im Spiel unten rechts" unter={`Wie lange sie stehen bleiben: ${MELDEDAUER_MIN} bis ${MELDEDAUER_MAX} Sekunden, Standard ${MELDEDAUER_STANDARD}`} wert={dauer} min={MELDEDAUER_MIN} max={MELDEDAUER_MAX} standard={MELDEDAUER_STANDARD} onWert={stelleDauer} anzeige={(w) => `${w} s`} sprache={(w) => `${w} Sekunden`} />
            <Regler id="helligkeit" art="hell" name="Helligkeit" unter="-5 dunkler, 0 Standard, +5 heller" wert={hell} min={HELL_MIN} max={HELL_MAX} standard={0} onWert={stelleHell} anzeige={(w) => (w > 0 ? `+${w}` : String(w))} sprache={(w) => (w === 0 ? 'Standard' : w > 0 ? `${w} heller` : `${-w} dunkler`)}>
              <div className="skala" aria-hidden="true">
                {Array.from({ length: HELL_MAX - HELL_MIN + 1 }, (_, i) => HELL_MIN + i).map((n) => <span key={n} className={n === hell ? 'an' : ''}>{n > 0 ? `+${n}` : n}</span>)}
              </div>
            </Regler>
          </>
        )}
        {reiter === 'hud' && BEREICHE.map((b) => <Regler key={b.id} id={`hud-${b.id}`} art={b.id} name={b.name} unter={b.unter} wert={hud[b.id]} min={MIN} max={MAX} standard={100} onWert={(p) => groesse({ ...hud, [b.id]: p })} />)}
      </div>
      <nav>
        <div className="links">
          {reiter === 'ton' && <button type="button" className="neben" aria-pressed={!an} onClick={() => { ton.schalte(!an); setAn(!an) }}>{an ? 'Alles stumm schalten' : 'Ton wieder einschalten'}</button>}
          <button type="button" className="neben" disabled={standard} onClick={zuruecksetzen}>↺ Standard zurücksetzen</button>
        </div>
        <button type="button" className="haupt" onClick={onZurueck} autoFocus>Zurück</button>
      </nav>
    </div>
  )
}
