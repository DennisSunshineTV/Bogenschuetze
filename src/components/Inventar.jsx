import { useEffect, useState } from 'react'
import { AUSRUESTUNG, PLAETZE, fachVon, zeichenVon } from '../charakter/ausruestung.js'
import { BAUARTEN, GRUND, PFEILARTEN, PFEILE, boegenVon } from '../charakter/bogen.js'
import { FAECHER, NAHRUNG, VORRAETE } from '../charakter/handwerk.js'
import { KLINGEN, klingenVon } from '../charakter/klingen.js'
import { VERBESSERUNGEN } from '../charakter/koennen.js'
import Symbol from './Symbol.jsx'

const FACH = Object.fromEntries(FAECHER.map((f) => [f.id, f.name]))
/** Symbol je Fach für die Reiter. */
const FACHZEICHEN = { waffen: 'schwert', boegen: 'bogen', pfeile: 'pfeil', ruestungen: 'ruestung', kleidung: 'umhang', traenke: 'trank', nahrung: 'apfel', material: 'feder', quest: 'schluessel' }
/** Spalten im Raster: mindestens SPALTEN, auf breiten Bildschirmen mehr, damit die Felder nicht riesig werden.
    Aus der Fensterbreite gerechnet (nicht aus dem Raster), damit sich Spalten und Zoom des Fensters nicht gegenseitig verstellen.
    Leere Felder füllen die letzte Reihe auf, mindestens drei Reihen. */
const SPALTEN = 7
const spaltenFuer = (breite) => Math.max(SPALTEN, Math.floor((breite - 760) / 120))
const QUESTZEICHEN = { schluessel: 'schluessel', dokument: 'dokument', steckbrief: 'steckbrief', lilie: 'lilie' }
const WIRKUNG = [
  ['pfeil', (f) => `Pfeile ${f > 1 ? '+' : ''}${Math.round((f - 1) * 100)} % Schaden`],
  ['hieb', (f) => `Nahkampf ${f > 1 ? '+' : ''}${Math.round((f - 1) * 100)} % Schaden`],
  ['schutz', (f) => `${Math.round((1 - f) * 100)} % weniger Schaden`],
  ['spannen', (f) => `Bogen ${Math.round((f - 1) * 100)} % schneller gespannt`],
  ['tempo', (f) => `Pfeile ${Math.round((f - 1) * 100)} % schneller`],
  ['durchschlag', () => 'Pfeile durchschlagen Rüstung'],
  ['erkennen', (f) => `Wachen erkennen dich ${Math.round((1 - f) * 100)} % langsamer`],
  ['schritte', (f) => `Schritte ${Math.round((1 - f) * 100)} % leiser`],
]

/** Alles, was Lorian bei sich trägt, als Einträge für das Raster. */
function eintraege(spiel) {
  const s = spiel.stand
  const an = spiel.angelegt()
  const stuecke = [...new Set([...boegenVon(s), ...klingenVon(s), ...s.ausruestung])].map((id) => {
    const a = AUSRUESTUNG[id]
    const angelegt = Object.values(an).includes(id)
    return { key: id, id, stueck: true, name: a.name, text: a.text, fach: fachVon(id), zeichen: zeichenVon(id), angelegt, platz: a.art }
  })
  const pfeile = [...PFEILARTEN, 'bolzen'].filter((k) => s[k] > 0).map((k) => ({
    key: k, art: k, name: PFEILE[k].name, text: `${PFEILE[k].text}.`, fach: 'pfeile', zeichen: 'pfeil', farbe: PFEILE[k].farbe, anzahl: s[k], aktiv: k === s.pfeilart,
  }))
  const vorrat = Object.entries(VORRAETE).filter(([k]) => s[k] > 0).map(([k, v]) => ({
    key: k, art: k, name: spiel.menge(k).replace(/^\d+ /, ''), text: v.text + (NAHRUNG[k] ? ` Gibt ${NAHRUNG[k]} Lebensenergie.` : ''), fach: v.fach, zeichen: v.zeichen, farbe: v.farbe, anzahl: s[k],
  }))
  const quest = spiel.questsachen().map((q) => ({ key: `q:${q.id}`, name: q.name, text: 'Gehört zu einer offenen Aufgabe.', fach: 'quest', zeichen: QUESTZEICHEN[q.art] }))
  const ordnung = Object.fromEntries(FAECHER.map((f, i) => [f.id, i]))
  return [...stuecke, ...pfeile, ...vorrat, ...quest].sort((a, b) => ordnung[a.fach] - ordnung[b.fach])
}

/** Was ein Stück bewirkt, Zeile für Zeile. */
function wirkungen(id) {
  const a = AUSRUESTUNG[id]
  const zeilen = WIRKUNG.filter(([k]) => a[k] && a[k] !== 1).map(([k, f]) => f(a[k]))
  if (a.art === 'bogen') zeilen.unshift(`${BAUARTEN[a.bauart].name}: ${BAUARTEN[a.bauart].text}`)
  if (a.art === 'schwert') zeilen.unshift(`${KLINGEN[a.bauart].name}: ${KLINGEN[a.bauart].text}`)
  return zeilen
}

/** Ein Feld im Raster; man kann es mit der Maus auf ein anderes Feld ziehen. */
function Feld({ e, gewaehlt, waehle, ziel }) {
  return (
    <li {...ziel}>
      <button
        type="button"
        draggable
        onDragStart={(ev) => {
          ev.dataTransfer.setData('text/plain', e.key)
          ev.dataTransfer.effectAllowed = 'move'
          waehle()
        }}
        className={`feld fach-${e.fach} ${gewaehlt ? 'gewaehlt' : ''} ${e.angelegt || e.aktiv ? 'an' : ''}`}
        style={e.farbe ? { '--farbe': e.farbe } : undefined}
        aria-pressed={gewaehlt}
        aria-label={`${e.name}${e.anzahl ? `: ${e.anzahl}` : ''}${e.angelegt ? ', angelegt' : ''}`}
        title={e.name}
        onClick={waehle}
      >
        <span className="bild"><Symbol art={e.zeichen} farbe={e.farbe} /></span>
        <span className="name"><span>{trenne(e.name)}</span></span>
        {e.anzahl > 0 && <b className="anzahl">{e.anzahl}</b>}
        {(e.angelegt || e.aktiv) && <i className="haken" aria-hidden="true">✓</i>}
      </button>
    </li>
  )
}

/** Das Inventar: links das Angelegte und Lorians Werte, rechts die Tasche nach Fächern. */
// Die Ausrüstung zeigt nur, was Lorian anlegen kann.
const AUSRUESTUNGSFAECHER = ['waffen', 'boegen', 'pfeile', 'ruestungen', 'kleidung']

/** Namen brechen zwischen Wörtern um, ohne Bindestrich. Nur sehr lange Einzelwörter („Soldatenschwert“) dürfen an der Wortfuge umbrechen, ebenfalls ohne Strich. */
const FUGEN = /(\p{Ll})(schwert|bogen|dolch|pfeile|pfeil|kräuter|kraut|trank|tränke|felle|fell|steine|stein|falle|messer|armbrust|bolzen|beeren|rüstung|umhang|stiefel|leder|holz|erz|köcher)/gu
/**
 * Felder in der vom Spieler gewählten Ordnung: gemerkte Gegenstände an ihrem Platz,
 * neue in die ersten freien Felder. Ergebnis: Liste von Einträgen oder null (leeres Feld).
 */
function ordne(eintraege, gemerkt = [], spalten = SPALTEN) {
  const felder = []
  const da = new Map(eintraege.map((x) => [x.key, x]))
  gemerkt.forEach((key, i) => { if (key && da.has(key)) { felder[i] = da.get(key); da.delete(key) } })
  let i = 0
  for (const x of da.values()) {
    while (felder[i]) i++
    felder[i] = x
  }
  const laenge = Math.max(spalten * 3, Math.ceil(felder.length / spalten) * spalten)
  return Array.from({ length: laenge }, (_, n) => felder[n] ?? null)
}

/** Welcher Angelegt-Platz ein Stück aufnimmt. */
const PLATZ_FUER = { schwert: 'klinge' }

const trenne = (name) => name.split(' ').map((w) => (w.length > 11 ? w.replace(FUGEN, '$1\u200B$2') : w)).join(' ')

export default function Inventar({ spiel, neu, ausruestung = false, stufe = null }) {
  const s = spiel.stand
  const [fach, setFach] = useState(null)
  const [wahl, setWahl] = useState(s.bogen)
  const alle = eintraege(spiel).filter((x) => !ausruestung || AUSRUESTUNGSFAECHER.includes(x.fach))
  const faecher = ausruestung ? FAECHER.filter((f) => AUSRUESTUNGSFAECHER.includes(f.id)) : FAECHER
  const sichtbar = fach ? alle.filter((e) => e.fach === fach) : alle
  const e = sichtbar.find((x) => x.key === wahl) ?? sichtbar[0]
  // Ordnung je Ansicht (Alle oder ein Fach, Inventar und Ausrüstung getrennt), im Spielstand gemerkt.
  const ansicht = `${ausruestung ? 'aus' : 'inv'}:${fach ?? 'alle'}`
  const [spalten, setSpalten] = useState(() => spaltenFuer(window.innerWidth))
  useEffect(() => {
    // Auch das ganze Fenster neu zeichnen, damit es seinen Zoom an die neue Höhe anpasst.
    const miss = () => {
      setSpalten(spaltenFuer(window.innerWidth))
      neu((z) => z + 1)
    }
    window.addEventListener('resize', miss)
    return () => window.removeEventListener('resize', miss)
  }, [neu])
  const felder = ordne(sichtbar, s.fachordnung?.[ansicht], spalten)
  const [ueber, setUeber] = useState(null)
  const legeAb = (key, nach) => {
    const von = felder.findIndex((x) => x?.key === key)
    if (von < 0 || von === nach) return
    const neueFelder = felder.map((x) => x?.key ?? null)
    ;[neueFelder[von], neueFelder[nach]] = [neueFelder[nach], neueFelder[von]]
    s.fachordnung = { ...s.fachordnung, [ansicht]: neueFelder }
    neu((n) => n + 1)
  }
  const ziel = (i) => ({
    className: ueber === i ? 'ziel' : undefined,
    onDragOver: (ev) => { ev.preventDefault(); ev.dataTransfer.dropEffect = 'move'; if (ueber !== i) setUeber(i) },
    onDragLeave: () => setUeber((u) => (u === i ? null : u)),
    onDrop: (ev) => { ev.preventDefault(); setUeber(null); legeAb(ev.dataTransfer.getData('text/plain'), i) },
  })
  // Auf einen Platz bei „Angelegt“ gezogen: anlegen, wenn das Stück dorthin passt.
  const passt = (x, art) => x && ((x.stueck && (PLATZ_FUER[x.platz] ?? x.platz) === art) || (art === 'pfeile' && x.fach === 'pfeile' && !x.stueck && x.art !== 'bolzen'))
  const legeAnPlatz = (key, art) => {
    const x = alle.find((y) => y.key === key)
    if (!passt(x, art)) return
    if (x.stueck) { if (!x.angelegt) spiel.legeAn(x.id) } else if (!x.aktiv) spiel.wechslePfeil(x.art)
    neu((n) => n + 1)
  }
  const an = spiel.angelegt()
  const b = spiel.bonus
  const klinge = KLINGEN[AUSRUESTUNG[s.klinge].bauart]
  const tu = (fn) => {
    fn()
    neu((n) => n + 1)
  }
  const plaetze = [
    ['bogen', 'Bogen', an.bogen],
    ['klinge', 'Klinge', an.klinge],
    ['pfeile', 'Pfeile', s.pfeilart],
    ...Object.entries(PLAETZE).map(([art, name]) => [art, name, an[art]]),
  ]
  const geschmiedet = VERBESSERUNGEN.filter((v) => s.verbessert[v.id])
  const zubehoer = s.ausruestung.filter((id) => !AUSRUESTUNG[id].art)
  return (
    <div className={`inventar modern ${ausruestung ? 'nur-ausruestung' : ''}`} role="tabpanel" aria-label={ausruestung ? 'Ausrüstung' : 'Inventar'}>
      <section className="angelegt">
        <h3>Angelegt</h3>
        <ul className="plaetze">
          {plaetze.map(([art, name, id]) => {
            const eintrag = alle.find((x) => x.key === id)
            return (
              <li
                key={art}
                className={ueber === `platz:${art}` ? 'ziel' : undefined}
                onDragOver={(ev) => { ev.preventDefault(); if (ueber !== `platz:${art}`) setUeber(`platz:${art}`) }}
                onDragLeave={() => setUeber((u) => (u === `platz:${art}` ? null : u))}
                onDrop={(ev) => { ev.preventDefault(); setUeber(null); legeAnPlatz(ev.dataTransfer.getData('text/plain'), art) }}
              >
                <button type="button" className={`feld ${eintrag ? `fach-${eintrag.fach}` : 'leer'} ${eintrag && eintrag.key === e?.key ? 'gewaehlt' : ''}`} style={eintrag?.farbe ? { '--farbe': eintrag.farbe } : undefined} disabled={!eintrag} aria-label={`${name}: ${eintrag?.name ?? 'nichts'}`} onClick={() => { setFach(null); setWahl(id) }}>
                  {eintrag ? <Symbol art={eintrag.zeichen} farbe={eintrag.farbe} /> : <Symbol art={art === 'klinge' ? 'schwert' : art === 'pfeile' ? 'pfeil' : art} />}
                </button>
                <span>
                  <small>{name}</small>
                  {eintrag?.name ?? 'Nichts'}
                </span>
              </li>
            )
          })}
        </ul>
        <h3>Werte</h3>
        <dl className="kennwerte">
          <div><dt>Lebensenergie</dt><dd>{spiel.maxLeben}</dd></div>
          <div><dt>Pfeilschaden</dt><dd>{Math.round(GRUND.schaden * b.pfeil)}</dd></div>
          <div><dt>Schwertschaden</dt><dd>{Math.round(klinge.schaden * b.hieb)}</dd></div>
          <div><dt>Schutz</dt><dd>{Math.round((1 - b.schutz) * 100)} %</dd></div>
          <div><dt>Gesehen werden</dt><dd>{Math.round(b.erkennen * 100)} %</dd></div>
          <div><dt>Lautstärke</dt><dd>{Math.round(b.schritte * 100)} %</dd></div>
        </dl>
        {(geschmiedet.length > 0 || zubehoer.length > 0) && (
          <p className="zubehoer">
            {geschmiedet.map((v) => <span key={v.id}>{v.name} +{s.verbessert[v.id]}</span>)}
            {zubehoer.map((id) => <span key={id}>{AUSRUESTUNG[id].name}</span>)}
          </p>
        )}
      </section>
      <section className="tasche">
        <div className="faecher" role="group" aria-label="Fächer">
          <button type="button" className="fach-alle" aria-pressed={!fach} onClick={() => setFach(null)}>
            <svg className="symbol" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" /><rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" /></svg>
            Alle <small>{alle.length}</small>
          </button>
          {/* Leere Fächer bleiben weg, damit die Leiste ruhig bleibt */}
          {faecher.map((f) => {
            const n = alle.filter((x) => x.fach === f.id).length
            if (!n && fach !== f.id) return null
            return (
              <button key={f.id} type="button" className={`fach-${f.id}`} aria-pressed={fach === f.id} onClick={() => setFach(f.id)}>
                <Symbol art={FACHZEICHEN[f.id]} />
                {f.name} <small>{n}</small>
              </button>
            )
          })}
        </div>
        <div className="tasche-innen">
          <ul className="raster" style={{ gridTemplateColumns: `repeat(${spalten}, minmax(0, 1fr))` }} aria-label={fach ? FACH[fach] : ausruestung ? 'Alle Ausrüstung' : 'Alle Gegenstände'}>
            {felder.map((x, i) => x
              ? <Feld key={x.key} e={x} gewaehlt={x.key === e?.key} waehle={() => setWahl(x.key)} ziel={ziel(i)} />
              : <li key={`leer${i}`} aria-hidden="true" {...ziel(i)} className={`frei ${ueber === i ? 'ziel' : ''}`} />)}
          </ul>
          {e && <Beschreibung e={e} spiel={spiel} tu={tu} />}
        </div>
        <div className="geld">
          <span className="tasten">{ausruestung ? 'Gegenstand wählen und „Anlegen“ drücken' : <>
            <span className="taste"><kbd>I</kbd>Inventar / Ausrüstung</span>
            <span className="taste"><kbd>K</kbd>Essen</span>
            <span className="taste"><kbd>L</kbd>Falle auslegen</span>
            <span className="taste ziehen">Gegenstände mit der Maus verschieben</span>
          </>}</span>
          <span className="muenzchip"><i aria-hidden="true" /><b className="muenzen">{s.muenzen}</b> Münzen</span>
          {stufe}
        </div>
      </section>
    </div>
  )
}

/** Der gewählte Gegenstand mit Wirkung und dem, was man damit tun kann. */
function Beschreibung({ e, spiel, tu }) {
  const s = spiel.stand
  const zeilen = e.stueck ? wirkungen(e.id) : []
  const anlegbar = e.stueck && (['bogen', 'schwert'].includes(e.platz) || PLAETZE[e.platz])
  const benutzbar = ['kraeuter', 'traenke', 'nebeltraenke'].includes(e.art) || NAHRUNG[e.art]
  return (
    <article className={`beschreibung fach-${e.fach}`} style={e.farbe ? { '--farbe': e.farbe } : undefined}>
      <div className="kopf">
        <span className="gross"><Symbol art={e.zeichen} farbe={e.farbe} /></span>
        <div>
          <small className="fachchip">{FACH[e.fach]}</small>
          <h4>{e.name}</h4>
          {(e.anzahl > 0 || e.angelegt || e.aktiv) && (
            <span className="status">
              {e.anzahl > 0 && <em>{e.anzahl} dabei</em>}
              {e.angelegt && <em className="gruen">Angelegt</em>}
              {e.aktiv && <em className="gruen">Im Köcher vorn</em>}
            </span>
          )}
        </div>
      </div>
      <p>{e.text}</p>
      {zeilen.length > 0 && <ul className="wirkung">{zeilen.map((z) => <li key={z}>{z}</li>)}</ul>}
      {AUSRUESTUNG[e.id]?.selbst && <p className="leise">Am Lagerfeuer selbst hergestellt.</p>}
      <div className="taten">
        {anlegbar && !e.angelegt && <button type="button" className="haupt" onClick={() => tu(() => spiel.legeAn(e.id))}>Anlegen</button>}
        {e.fach === 'pfeile' && !e.stueck && e.art !== 'bolzen' && !e.aktiv && <button type="button" className="haupt" onClick={() => tu(() => spiel.wechslePfeil(e.art))}>Auflegen</button>}
        {benutzbar && (
          <button type="button" className="haupt" disabled={s.leben >= spiel.maxLeben && e.art !== 'nebeltraenke'} onClick={() => tu(() => spiel.benutze(e.art))}>
            {NAHRUNG[e.art] ? 'Essen' : e.art === 'kraeuter' ? 'Benutzen' : 'Trinken'}
          </button>
        )}
      </div>
    </article>
  )
}
