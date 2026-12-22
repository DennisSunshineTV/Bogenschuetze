import { useState } from 'react'
import { LAGERPLATZ, MATERIAL, SCHLAF, VORBEREITUNGEN, ausbauStufe } from '../charakter/versteck.js'
import { KAPITEL_LISTE, kapitelNummer } from '../kapitel/index.js'
import { gebietStand } from '../spiel/aufgaben.js'
import { mitRueckkehr } from '../kapitel/rueckkehr.js'
import { LETZTES } from '../spiel/spielstand.js'

const TITEL = {
  bett: 'Schlafplatz',
  lager: 'Vorräte und Lager',
  karten: 'Kartentisch',
  mission: 'Plantisch',
  ausbau: 'Das Versteck ausbauen',
}

/** Kosten als Text; was fehlt, steht mit dem Vorrat in Klammern. */
function kostenText(spiel, kosten) {
  return Object.entries(kosten).map(([k, n]) => {
    const hat = spiel.vorrat(k)
    const text = k === 'muenzen' ? `${n} Münzen` : spiel.menge(k, n)
    return hat < n ? `${text} (${hat})` : text
  }).join(', ')
}

/** Die Fenster der Stationen im Versteck: Bett, Lager, Kartentisch, Plantisch und Ausbau-Tafel. */
export default function Versteck({ spiel, onReise }) {
  const [, neu] = useState(0)
  const tu = (fn) => () => {
    fn()
    neu((n) => n + 1)
  }
  const { station } = spiel
  const Inhalt = { bett: Bett, lager: Lager, karten: Karten, mission: Mission, ausbau: Ausbau }[station]
  return (
    <div className="schleier">
      <div className="fenster versteck" role="dialog" aria-label={TITEL[station]}>
        <h2>{TITEL[station]}</h2>
        <div className="inhalt">
          {Inhalt && <Inhalt spiel={spiel} tu={tu} onReise={(n) => { spiel.speichere(); onReise(n) }} />}
        </div>
        <nav>
          <button type="button" className="haupt" onClick={() => spiel.schliesseStation()} autoFocus>Zurück (Esc)</button>
        </nav>
      </div>
    </div>
  )
}

function Bett({ spiel, tu }) {
  const kammer = ausbauStufe(spiel.stand, 'schlafkammer')
  const bericht = spiel.schlafBericht
  return (
    <>
      <p>
        {kammer ? 'Felle, ein Kissen, Ruhe.' : 'Ein Strohlager neben der Wand.'} Schlafen füllt die Lebensenergie, stellt die Uhr vor, bringt ein, was Garten, Stollen und Küche hergeben, und speichert das Spiel.
        {!kammer && ' Mit der Schlafkammer wachst du ausgeruht auf.'}
      </p>
      {bericht ? (
        <div className="schlaf" key={bericht.join()}>
          {bericht.map((z) => <p key={z}>{z}</p>)}
        </div>
      ) : (
        <ul className="liste">
          {SCHLAF.map((a) => (
            <li key={a.id}>
              <span>{a.name}<small>{a.dauer ? 'Heilt, ohne die Tageszeit groß zu verschieben' : `Aufwachen um ${String(Math.floor(a.bis)).padStart(2, '0')}:${a.bis % 1 ? '30' : '00'} Uhr`}</small></span>
              <button type="button" onClick={tu(() => spiel.schlafe(a.id))}>{a.dauer ? 'Rasten' : 'Schlafen'}</button>
            </li>
          ))}
        </ul>
      )}
      <p className="leise">Uhrzeit: {spiel.hud.tageszeit ?? ''} · Lebensenergie {Math.ceil(spiel.stand.leben)} von {spiel.maxLeben}</p>
    </>
  )
}

function Lager({ spiel, tu }) {
  const liste = spiel.lagerListe()
  const sichtbar = liste.filter((x) => x.dabei > 0 || x.lager > 0)
  const platz = spiel.lagerPlatz
  const stufe = ausbauStufe(spiel.stand, 'lager')
  return (
    <>
      <p>
        Was du hier ablegst, bleibt im Versteck, egal wohin du reist. Platz für {platz} Stück jeder Sorte
        {stufe < LAGERPLATZ.length - 1 && `; mit dem Ausbau „Vorratslager“ für ${LAGERPLATZ[stufe + 1]}`}.
        Ausbauten und Vorbereitungen dürfen sich hier bedienen.
      </p>
      <button type="button" onClick={tu(() => spiel.lagereMaterial(MATERIAL))}>Alles Material einlagern</button>
      <table className="lager">
        <thead>
          <tr><th>Sorte</th><th>Dabei</th><th>Im Lager</th><th /></tr>
        </thead>
        <tbody>
          {sichtbar.map((x) => (
            <tr key={x.art}>
              <th scope="row">{x.name}</th>
              <td>{x.dabei}{x.voll && <small> voll</small>}</td>
              <td>{x.lager} / {platz}</td>
              <td>
                <button type="button" disabled={!x.dabei || x.lager >= platz} aria-label={`1 ${x.name} einlagern`} onClick={tu(() => spiel.lagere(x.art, 1))}>1 ablegen</button>
                <button type="button" disabled={!x.dabei || x.lager >= platz} aria-label={`Alle ${x.name} einlagern`} onClick={tu(() => spiel.lagere(x.art, Infinity))}>Alle</button>
                <button type="button" disabled={!x.lager || x.voll} aria-label={`1 ${x.name} nehmen`} onClick={tu(() => spiel.lagere(x.art, -1))}>1 nehmen</button>
                <button type="button" disabled={!x.lager || x.voll} aria-label={`Alle ${x.name} nehmen`} onClick={tu(() => spiel.lagere(x.art, -Infinity))}>Alle</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!sichtbar.length && <p className="leise">Du hast nichts dabei, und das Lager ist leer.</p>}
    </>
  )
}

/** Geheime Orte und versteckte Truhen eines Gebiets, nach dem, was dieser Spielstand weiß. */
function wissen(n, welten) {
  const kap = mitRueckkehr(kapitelNummer(n))
  const w = welten[n]
  const orte = new Set(w?.orte ?? [])
  const erledigt = new Set(w?.erledigt ?? [])
  const geheim = kap.ORTE.filter((o) => o.geheim)
  const truhen = kap.PUNKTE.filter((p) => p.truhe && p.versteckt)
  return {
    geheim: [geheim.filter((o) => orte.has(o.id)).length, geheim.length],
    truhen: truhen.filter((p) => !erledigt.has(p.id)).length,
  }
}

function Karten({ spiel, tu, onReise }) {
  const stand = spiel.abbild()
  const ausguck = ausbauStufe(spiel.stand, 'ausguck') > 0
  const gebiete = KAPITEL_LISTE.filter((k) => k.KAPITEL.nummer <= Math.min(stand.frei, LETZTES))
  return (
    <>
      <p>
        Lorians Karten von Avaron, mit Notizen am Rand. Wer eine Gebietskarte eine Stunde lang studiert, findet dort die geheimen Orte auf der Karte (M) wieder.
        {ausguck ? ' Vom Ausguck aus hast du die Wege nachgezeichnet: Studierte Karten zeigen auch, wo noch versteckte Truhen liegen.' : ' Mit einem Ausguck verrieten sie auch versteckte Truhen.'}
      </p>
      <ul className="liste">
        {gebiete.map((k) => {
          const n = k.KAPITEL.nummer
          const g = gebietStand(k, stand)
          const v = wissen(n, stand.welten)
          const studiert = spiel.stand.studiert.includes(n)
          return (
            <li key={n}>
              <span>
                {n}. {k.KAPITEL.titel}
                <small>
                  {g.prozent} % erkundet · Orte {g.orte[0]} von {g.orte[1]} · geheime Orte {v.geheim[0]} von {v.geheim[1]}
                  {studiert && ausguck && ` · ${v.truhen ? `${v.truhen} versteckte ${v.truhen === 1 ? 'Truhe' : 'Truhen'} noch zu öffnen` : 'alle versteckten Truhen geöffnet'}`}
                </small>
              </span>
              <button type="button" disabled={studiert} onClick={tu(() => spiel.studiere(n))}>{studiert ? 'Studiert' : 'Studieren'}</button>
              <button type="button" onClick={() => onReise(n)}>Hinreisen</button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Mission({ spiel, tu, onReise }) {
  const stand = spiel.abbild()
  const n = Math.min(stand.frei ?? 1, LETZTES)
  const kap = kapitelNummer(n)
  const g = gebietStand(kap, stand)
  const offen = g.aufgaben.filter((a) => !a.freiwillig && !a.fertig)
  const aktiv = spiel.stand.vorbereitung
  return (
    <>
      <section className="mission">
        <h3>Kapitel {n}: {kap.KAPITEL.titel}</h3>
        <p>{kap.KAPITEL.einleitung}</p>
        {g.besucht && offen.length > 0 && (
          <ul className="ziele">
            {offen.slice(0, 6).map((a) => <li key={a.id}>{a.text}{a.ziel > 1 && ` (${a.stand}/${a.ziel})`}</li>)}
          </ul>
        )}
        {g.besucht && !offen.length && <p className="leise">Hier ist alles erledigt, was die Geschichte verlangt.</p>}
      </section>
      <h3>Vorbereitung</h3>
      <p className="leise">Eine Vorbereitung wirkt, bis du ins Versteck zurückkehrst. Was fehlt, nimmt Lorian aus dem Lager.</p>
      <ul className="liste">
        {VORBEREITUNGEN.map((v) => (
          <li key={v.id} className={aktiv === v.id ? 'aktiv' : ''}>
            <span>{v.name}<small>{v.text}</small></span>
            <button type="button" disabled={aktiv === v.id || !spiel.bezahlbar(v.kosten)} onClick={tu(() => spiel.bereiteVor(v.id))}>
              {aktiv === v.id ? 'Vorbereitet' : kostenText(spiel, v.kosten)}
            </button>
          </li>
        ))}
      </ul>
      <nav>
        <button type="button" onClick={() => onReise(n)}>Zur Mission aufbrechen</button>
      </nav>
    </>
  )
}

function Ausbau({ spiel, tu }) {
  const liste = spiel.ausbauListe()
  return (
    <>
      <p>Was du baust, steht beim nächsten Blick vor der Tür. Material nimmt Lorian aus dem Gepäck und, wenn es nicht reicht, aus dem Lager. Manche Helfer aus Nebenquests schenken eine Stufe.</p>
      <ul className="liste ausbau">
        {liste.map((a) => {
          const jetzt = a.stufe ? a.stufen[a.stufe - 1].text : a.grund
          return (
            <li key={a.id}>
              <span>
                {a.name} <em>{a.stufe ? `Stufe ${a.stufe} von ${a.stufen.length}` : 'Nicht gebaut'}{a.geschenkt && ', Stufe 1 geschenkt'}</em>
                <small>{jetzt}</small>
                {a.naechste && <small className="naechste">Als Nächstes: {a.naechste.text}</small>}
              </span>
              <button type="button" disabled={!a.moeglich} onClick={tu(() => spiel.baueAus(a.id))}>
                {a.naechste ? kostenText(spiel, a.naechste.kosten) : 'Fertig ausgebaut'}
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
