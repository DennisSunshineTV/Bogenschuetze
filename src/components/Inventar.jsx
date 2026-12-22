import { useState } from 'react'
import { AUSRUESTUNG, PLAETZE, fachVon, zeichenVon } from '../charakter/ausruestung.js'
import { BAUARTEN, GRUND, PFEILARTEN, PFEILE, boegenVon } from '../charakter/bogen.js'
import { FAECHER, NAHRUNG, VORRAETE } from '../charakter/handwerk.js'
import { KLINGEN, klingenVon } from '../charakter/klingen.js'
import { VERBESSERUNGEN } from '../charakter/koennen.js'
import Symbol from './Symbol.jsx'

const FACH = Object.fromEntries(FAECHER.map((f) => [f.id, f.name]))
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

/** Ein Feld im Raster. */
function Feld({ e, gewaehlt, waehle }) {
  return (
    <li>
      <button
        type="button"
        className={`feld fach-${e.fach} ${gewaehlt ? 'gewaehlt' : ''} ${e.angelegt || e.aktiv ? 'an' : ''}`}
        style={e.farbe ? { '--farbe': e.farbe } : undefined}
        aria-pressed={gewaehlt}
        aria-label={`${e.name}${e.anzahl ? `: ${e.anzahl}` : ''}${e.angelegt ? ', angelegt' : ''}`}
        title={e.name}
        onClick={waehle}
      >
        <Symbol art={e.zeichen} farbe={e.farbe} />
        {e.anzahl > 0 && <b>{e.anzahl}</b>}
      </button>
    </li>
  )
}

/** Das Inventar: links das Angelegte und Lorians Werte, rechts die Tasche nach Fächern. */
// Die Ausrüstung zeigt nur, was Lorian anlegen kann.
const AUSRUESTUNGSFAECHER = ['waffen', 'boegen', 'pfeile', 'ruestungen', 'kleidung']

export default function Inventar({ spiel, neu, ausruestung = false }) {
  const s = spiel.stand
  const [fach, setFach] = useState(null)
  const [wahl, setWahl] = useState(s.bogen)
  const alle = eintraege(spiel).filter((x) => !ausruestung || AUSRUESTUNGSFAECHER.includes(x.fach))
  const faecher = ausruestung ? FAECHER.filter((f) => AUSRUESTUNGSFAECHER.includes(f.id)) : FAECHER
  const sichtbar = fach ? alle.filter((e) => e.fach === fach) : alle
  const e = sichtbar.find((x) => x.key === wahl) ?? sichtbar[0]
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
    <div className={`inventar ${ausruestung ? 'nur-ausruestung' : ''}`} role="tabpanel" aria-label={ausruestung ? 'Ausrüstung' : 'Inventar'}>
      <section className="angelegt">
        <h3>Angelegt</h3>
        <ul className="plaetze">
          {plaetze.map(([art, name, id]) => {
            const eintrag = alle.find((x) => x.key === id)
            return (
              <li key={art}>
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
          <button type="button" aria-pressed={!fach} onClick={() => setFach(null)}>Alle <small>{alle.length}</small></button>
          {faecher.map((f) => {
            const n = alle.filter((x) => x.fach === f.id).length
            return (
              <button key={f.id} type="button" className={`fach-${f.id}`} aria-pressed={fach === f.id} disabled={!n} onClick={() => setFach(f.id)}>
                {f.name} <small>{n}</small>
              </button>
            )
          })}
        </div>
        <div className="tasche-innen">
          <ul className="raster" aria-label={fach ? FACH[fach] : ausruestung ? 'Alle Ausrüstung' : 'Alle Gegenstände'}>
            {sichtbar.map((x) => <Feld key={x.key} e={x} gewaehlt={x.key === e?.key} waehle={() => setWahl(x.key)} />)}
            {Array.from({ length: Math.max(40, Math.ceil(sichtbar.length / 10) * 10) - sichtbar.length }, (_, i) => <li key={`leer${i}`} className="frei" aria-hidden="true" />)}
          </ul>
          {e && <Beschreibung e={e} spiel={spiel} tu={tu} />}
        </div>
        <p className="geld">
          <span className="muenzchip"><i aria-hidden="true" /><b className="muenzen">{s.muenzen}</b> Münzen</span>
          <span className="tasten">{ausruestung ? 'Gegenstand wählen und „Anlegen“ drücken' : <><kbd>I</kbd> öffnet Inventar / Ausrüstung · <kbd>K</kbd> isst · <kbd>L</kbd> legt eine Falle aus</>}</span>
        </p>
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
          <small>{FACH[e.fach]}{e.anzahl > 0 && ` · ${e.anzahl} dabei`}</small>
          <h4>{e.name}</h4>
        </div>
      </div>
      <p>{e.text}</p>
      {zeilen.length > 0 && <ul className="wirkung">{zeilen.map((z) => <li key={z}>{z}</li>)}</ul>}
      {AUSRUESTUNG[e.id]?.selbst && <p className="leise">Am Lagerfeuer selbst hergestellt.</p>}
      <div className="taten">
        {anlegbar && (e.angelegt ? <span className="marke">Angelegt</span> : <button type="button" onClick={() => tu(() => spiel.legeAn(e.id))}>Anlegen</button>)}
        {e.fach === 'pfeile' && !e.stueck && e.art !== 'bolzen' && (e.aktiv ? <span className="marke">Im Köcher vorn</span> : <button type="button" onClick={() => tu(() => spiel.wechslePfeil(e.art))}>Auflegen</button>)}
        {benutzbar && (
          <button type="button" disabled={s.leben >= spiel.maxLeben && e.art !== 'nebeltraenke'} onClick={() => tu(() => spiel.benutze(e.art))}>
            {NAHRUNG[e.art] ? 'Essen' : e.art === 'kraeuter' ? 'Benutzen' : 'Trinken'}
          </button>
        )}
      </div>
    </article>
  )
}
