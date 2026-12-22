import { useState } from 'react'
import { AUSRUESTUNG } from '../charakter/ausruestung.js'
import { KAPITEL_LISTE } from '../kapitel/index.js'
import { AUSBAU, STATUS, STUFEN, TITEL, VERBUENDET, belohnungText, questStand } from '../quests/plan.js'
import { PERSONEN } from '../story/personen.js'

const ZAHLEN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

/** Lorians Tagebuch: links die Quests eines Kapitels, rechts die aufgeschlagene. */
export default function Tagebuch({ spiel, onZu }) {
  const hier = spiel.kap.KAPITEL.nummer
  const { stand } = spiel
  const { welten } = spiel.abbild()
  const eintraege = KAPITEL_LISTE.flatMap(({ KAPITEL: { nummer }, QUESTS = [] }) => {
    const staende = nummer === hier ? spiel.quests.stand() : questStand(QUESTS, welten[nummer]?.quests, new Set(welten[nummer]?.erledigt))
    // welt: wo die Quest spielt, n: unter welchem Kapitel sie im Buch steht
    return QUESTS.map((q) => ({ ...(staende.find((x) => x.q === q) ?? { q, s: 'verborgen', schritt: 0, stand: 0, ziel: 1, anteil: 0 }), welt: nummer, n: q.heim ?? nummer }))
  })
  const kapitel = KAPITEL_LISTE.map(({ KAPITEL }) => {
    const n = KAPITEL.nummer
    const quests = eintraege.filter((x) => x.n === n)
    return { n, titel: KAPITEL.titel, frei: stand.frei >= n, quests }
  })
  const [seite, setSeite] = useState(hier) // Kapitel, 'ruhm' oder 'personen'
  // Was Lorian über die Personen weiß, aus allen Kapiteln
  const w = {
    hat: (n, id) => (n === hier ? stand.erledigt.has(id) : Boolean(welten[n]?.erledigt?.includes(id))),
    fertig: (n) => (n === hier ? Boolean(stand.fertig) : Boolean(welten[n]?.fertig)),
    frei: (n) => stand.frei >= n,
    quest: (id) => { const s = eintraege.find((x) => x.q.id === id)?.s; return s === 'verborgen' || s === 'offen' ? null : s },
    wahl: stand.wahl ?? {},
  }
  const [person, setPerson] = useState('lorian')
  const erste = (n) => {
    const liste = kapitel[n - 1].quests
    return (liste.find((x) => x.q.id === stand.verfolgt) ?? liste.find((x) => x.s === 'aktiv') ?? liste.find((x) => x.s !== 'verborgen') ?? liste[0])?.q.id
  }
  const [wahl, setWahl] = useState(() => erste(hier))
  const [, neu] = useState(0)
  const blaettere = (n) => {
    setSeite(n)
    if (typeof n === 'number') setWahl(erste(n))
  }
  const zahl = (liste) => [true, false].map((haupt) => liste.filter((x) => Boolean(x.q.haupt) === haupt)).map((l) => `${l.filter((x) => x.s === 'fertig').length} von ${l.length}`)
  const [haupt, neben] = zahl(eintraege)
  const summe = `Insgesamt ${haupt} Hauptquests und ${neben} Nebenquests abgeschlossen`
  const k = kapitel[seite - 1]
  const offen = k?.quests.find((x) => x.q.id === wahl)

  return (
    <div className="schleier">
      <div className="tagebuch" role="dialog" aria-label="Questtagebuch">
        <nav className="lesezeichen" aria-label="Kapitel">
          {kapitel.map((x) => (
            <button key={x.n} type="button" disabled={!x.frei} aria-pressed={seite === x.n} aria-label={`Kapitel ${x.n}: ${x.frei ? x.titel : 'noch verschlossen'}`} title={x.frei ? x.titel : 'Noch verschlossen'} onClick={() => blaettere(x.n)}>
              {ZAHLEN[x.n - 1]}
            </button>
          ))}
          <button type="button" className="ruhm" aria-pressed={seite === 'ruhm'} onClick={() => blaettere('ruhm')}>Ruhm</button>
          <button type="button" className="ruhm" aria-pressed={seite === 'personen'} onClick={() => blaettere('personen')}>Personen</button>
        </nav>
        <section className="blatt links">
          {seite === 'personen' ? (
            <>
              <h2>Personen</h2>
              <ul>
                {PERSONEN.map((p) => (
                  <li key={p.id}>
                    <button type="button" className={p.kennt(w) ? 'aktiv' : 'verborgen'} aria-pressed={person === p.id} disabled={!p.kennt(w)} onClick={() => setPerson(p.id)}>
                      <span>{p.kennt(w) ? p.name : 'Noch nicht begegnet'}</span>
                      {p.kennt(w) && <small>{p.rolle}</small>}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="summe">Was Lorian über die Menschen weiß, denen er begegnet ist</p>
            </>
          ) : k ? (
            <>
              <h2><small>Kapitel {k.n}</small>{k.titel}</h2>
              {[['Hauptquests', k.quests.filter((x) => x.q.haupt)], ['Nebenquests', k.quests.filter((x) => !x.q.haupt)]].map(([titel, liste]) => (
                <div key={titel}>
                  <h3>{titel}</h3>
                  <ul>
                    {liste.map(({ q, s, anteil, welt }) => (
                      <li key={q.id}>
                        <button type="button" className={s} aria-pressed={q.id === wahl} onClick={() => setWahl(q.id)}>
                          <span>{s === 'verborgen' ? 'Noch nicht entdeckt' : q.name}</span>
                          {s !== 'verborgen' && <small>{STATUS[s].name}{s === 'aktiv' && `, ${Math.round(anteil * 100)} %`}{q.id === stand.verfolgt && welt === hier && ', wird verfolgt'}</small>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className="summe">{summe}</p>
            </>
          ) : (
            <>
              <h2>Ruhm</h2>
              <h3>Titel</h3>
              {stand.titel?.length ? (
                <ul>
                  {[null, ...stand.titel].map((t) => (
                    <li key={t ?? 'ohne'}>
                      <button type="button" aria-pressed={(stand.titelAktiv ?? null) === t} onClick={() => { stand.titelAktiv = t; neu((x) => x + 1) }}>
                        <span>{t ? TITEL[t] : 'Ohne Titel'}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <p>Noch trägt Lorian keinen Titel. Manche Quests verleihen einen.</p>}
              <p className="summe">{summe}</p>
            </>
          )}
        </section>
        <section className="blatt rechts">
          {seite === 'personen' ? <Person p={PERSONEN.find((p) => p.id === person)} w={w} /> : !k ? <Ruhm stand={stand} /> : offen && <Eintrag eintrag={offen} verfolgt={offen.welt === hier && stand.verfolgt === offen.q.id} onVerfolge={offen.welt === hier && !offen.q.haupt && offen.s === 'aktiv' ? () => { spiel.quests.verfolge(offen.q.id); neu((x) => x + 1) } : null} />}
          <button type="button" className="zu" onClick={onZu} autoFocus>Buch schließen</button>
        </section>
      </div>
    </div>
  )
}

/** Steckbrief einer Person: wer sie ist, wie sie ist und was Lorian über sie erfahren hat. */
function Person({ p, w }) {
  const teile = p.geschichte.filter((g) => g.wenn(w))
  return (
    <article key={p.id}>
      <h3>{p.name}</h3>
      <p className="rolle">{p.rolle}</p>
      <h4>Wesen</h4>
      <p>{p.wesen}</p>
      <h4>Geschichte</h4>
      {teile.map((g, i) => <p key={i}>{typeof g.text === 'function' ? g.text(w) : g.text}</p>)}
      {teile.length < p.geschichte.length && <p className="offen">Manches über {p.id === 'lorian' ? 'sich selbst' : p.name} weiß Lorian noch nicht.</p>}
      {p.ort && <p className="rolle">{p.ort}</p>}
    </article>
  )
}

function Eintrag({ eintrag: { q, s, schritt, stand, ziel, anteil }, verfolgt, onVerfolge }) {
  if (s === 'verborgen') {
    return (
      <article key={q.id}>
        <h3>Eine leere Seite</h3>
        <p>Von dieser Quest hat Lorian noch nichts gehört.</p>
        <p><b>Wo er suchen könnte:</b> {q.hinweis}</p>
      </article>
    )
  }
  const sichtbar = q.schritte.slice(0, s === 'offen' ? 0 : s === 'fertig' ? undefined : schritt + 1)
  return (
    <article key={q.id}>
      <h3>{q.name}</h3>
      <p className="merkmale">
        {q.haupt && <span>Hauptquest</span>}
        <span className={`siegel ${s}`}>{STATUS[s].name}</span>
        <span>Schwierigkeit: {STUFEN[q.stufe]}</span>
      </p>
      <p>{q.text}</p>
      <p><b>Ziel:</b> {q.ziel}</p>
      {s === 'offen' && <p><b>Auftraggeber:</b> {q.geber.wer}. {q.hinweis}.</p>}
      {s === 'fehl' && <p><b>Neuer Versuch:</b> {q.geber.wer}. {q.hinweis}.</p>}
      {s !== 'offen' && (
        <div className="fortschritt" role="meter" aria-label="Fortschritt" aria-valuenow={Math.round(anteil * 100)} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${anteil * 100}%` }} />
          <span>{Math.round(anteil * 100)} %</span>
        </div>
      )}
      {sichtbar.length > 0 && (
        <ol>
          {sichtbar.map((x, i) => {
            const fertig = s === 'fertig' || i < schritt
            return <li key={x.text} className={fertig ? 'fertig' : ''}>{x.text}{!fertig && ziel > 1 && <b> {stand}/{ziel}</b>}</li>
          })}
        </ol>
      )}
      <h4>{s === 'fertig' ? 'Erhalten' : 'Belohnung'}</h4>
      <ul className="lohn">{belohnungText(q.belohnung, AUSRUESTUNG).map((z) => <li key={z}>{z}</li>)}</ul>
      {q.haupt && ['offen', 'aktiv', 'fehl'].includes(s) && <p>Hauptquests zeigen Kompass und Karte immer an.</p>}
      {onVerfolge && <button type="button" className="verfolgen" aria-pressed={verfolgt} onClick={onVerfolge}>{verfolgt ? 'Nicht mehr verfolgen' : 'Auf Kompass und Karte verfolgen'}</button>}
    </article>
  )
}

function Ruhm({ stand }) {
  const verbuendete = Object.keys(VERBUENDET).filter((v) => stand.wahl[`quest_${v}`])
  return (
    <article>
      <h3>Für das geheime Versteck</h3>
      {stand.versteck?.length
        ? <ul>{stand.versteck.map((v) => <li key={v}><b>{AUSBAU[v].name}.</b> {AUSBAU[v].text}</li>)}</ul>
        : <p>Noch hat niemand Hilfe für ein Versteck versprochen.</p>}
      <h3>Verbündete</h3>
      {verbuendete.length ? <ul>{verbuendete.map((v) => <li key={v}>{VERBUENDET[v]}</li>)}</ul> : <p>Noch hat sich keine Gruppe durch eine Quest angeschlossen.</p>}
      <h3>Ruf bei Händlern</h3>
      <p>{stand.rabatt > 0 ? `Lorian zahlt überall ${stand.rabatt} % weniger.` : 'Lorian zahlt den vollen Preis.'}</p>
    </article>
  )
}
