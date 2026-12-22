import { useState } from 'react'
import { AUSRUESTUNG, fachVon } from '../charakter/ausruestung.js'
import { WERKBANK } from '../charakter/handwerk.js'
import { VERBESSERUNGEN } from '../charakter/koennen.js'

const MATERIAL = { holz: 'Holz', steine: 'Feuersteine', felle: 'Felle', erz: 'Sternenerz' }
const kosten = (spiel, aus) => Object.entries(aus).map(([k, n]) => spiel.menge(k, n)).join(', ')

/** Laden: links die Waren, rechts was Lorian verkaufen kann. */
export default function Handel({ spiel }) {
  const [, neu] = useState(0)
  const { punkt, laden } = spiel.handel
  const { stand } = spiel
  if (laden.werkbank) return <Werkbank spiel={spiel} />
  const verkauf = Object.entries(laden.ankauf).filter(([art]) => stand[art] > 0)
  // Gebrauchte Ausrüstung, die dieser Laden zurückkauft
  const stuecke = stand.ausruestung.filter((id) => laden.nimmt?.includes(fachVon(id)))
  return (
    <div className="schleier">
      <h2>{punkt.wer}</h2>
      <p>
        Du hast <b className="muenzen">{stand.muenzen}</b> {stand.muenzen === 1 ? 'Münze' : 'Münzen'}.
        {laden.versteck
          ? ' Hier verbesserst du Bogen, Klinge und Rüstung selbst, so gut wie beim Schmied. Mit der Schmiedeecke wird es billiger.'
          : stand.rabatt > 0 && ` Dein Ruf bringt dir ${stand.rabatt} % Rabatt.`}
      </p>
      <div className={laden.versteck ? 'handel allein' : 'handel'}>
        {!laden.versteck && <section>
          <h3>Kaufen</h3>
          <ul>
            {laden.waren.map((w) => {
              const hat = w.stueck && stand.ausruestung.includes(w.stueck)
              const { name, text } = w.stueck ? AUSRUESTUNG[w.stueck] : w
              return (
                <li key={w.id}>
                  <span>
                    {name}
                    {text && <small>{text}</small>}
                  </span>
                  <button type="button" disabled={hat || stand.muenzen < spiel.preis(w)} aria-label={`${name} kaufen für ${spiel.preis(w)} Münzen`} onClick={() => spiel.kaufe(w)}>
                    {hat ? 'Gekauft' : `${spiel.preis(w)} Münzen`}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>}
        {laden.schmiede && (
          <section>
            <h3>Verbessern</h3>
            <ul>
              {VERBESSERUNGEN.map((v) => {
                const { rang, preis, fertig, moeglich } = spiel.verbesserung(v)
                return (
                  <li key={v.id}>
                    <span>
                      {v.name} {rang > 0 && `+${rang}`}
                      <small>{v.text}</small>
                    </span>
                    <button type="button" disabled={!moeglich} onClick={() => spiel.verbessere(v.id)} aria-label={`${v.name} verbessern`}>
                      {fertig ? 'Voll ausgebaut' : `${preis.muenzen} Münzen, ${preis.material} ${MATERIAL[preis.art]}`}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
        {!laden.versteck && <section>
          <h3>Verkaufen</h3>
          {verkauf.length === 0 && stuecke.length === 0 && <p>Du hast nichts dabei, was hier gesucht wird.</p>}
          <ul>
            {verkauf.map(([art, preis]) => (
              <li key={art}>
                <span>{spiel.menge(art)}</span>
                <button type="button" aria-label={`1 verkaufen für ${preis} Münzen: ${spiel.menge(art)}`} onClick={() => spiel.verkaufe(art)}>
                  1 für {preis} Münzen
                </button>
              </li>
            ))}
            {stuecke.map((id) => {
              const preis = spiel.rueckkaufPreis(id)
              const angelegt = spiel.istAngelegt(id)
              return (
                <li key={id}>
                  <span>
                    {AUSRUESTUNG[id].name}
                    <small>{angelegt ? 'Angelegt, erst etwas anderes anlegen (I)' : preis ? 'Gebraucht' : 'Das kauft hier niemand'}</small>
                  </span>
                  <button type="button" disabled={!preis} aria-label={`${AUSRUESTUNG[id].name} verkaufen${preis ? ` für ${preis} Münzen` : ''}`} onClick={() => { spiel.verkaufeStueck(id); neu((n) => n + 1) }}>
                    {preis ? `${preis} Münzen` : angelegt ? 'Angelegt' : 'Unverkäuflich'}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>}
      </div>
      <button type="button" className="haupt" onClick={() => spiel.schliesseLaden()} autoFocus>{laden.versteck ? 'Zurück' : 'Laden verlassen'}</button>
    </div>
  )
}

/** Handwerk am Lagerfeuer: Pfeile, Seile und Fallen, Kochen, Tränke und eigene Verbesserungen. */
function Werkbank({ spiel }) {
  const { stand } = spiel
  const rezepte = spiel.rezepte()
  const vorrat = ['holz', 'federn', 'steine', 'felle', 'seil', 'gift', 'kraeuter', 'fische', 'fleisch', 'pfeile'].filter((k) => stand[k] > 0).map((k) => spiel.menge(k))
  return (
    <div className="schleier">
      <h2>{spiel.handel.punkt.wer}</h2>
      <p>{vorrat.length ? `Du hast ${vorrat.join(', ')}.` : 'Du hast kein Material dabei. Holz, Federn, Feuersteine, Felle und Kräuter findest du unterwegs oder bei Händlern.'}</p>
      <div className="handel werkbank">
        {WERKBANK.filter((g) => !spiel.handel.laden.gruppen || spiel.handel.laden.gruppen.includes(g.id)).map((g) => {
          const liste = rezepte.filter((r) => r.gruppe === g.id)
          if (g.id === 'trank' && !liste.length) {
            return (
              <section key={g.id}>
                <h3>{g.name}</h3>
                <p className="leise">Mit der Fähigkeit „Tränke herstellen“ (Überlebenskünstler) braust du hier Heil- und Nebeltränke.</p>
              </section>
            )
          }
          return (
            <section key={g.id}>
              <h3>{g.name}</h3>
              <ul>
                {liste.map((r) => (
                  <li key={r.id}>
                    <span>
                      {r.name}
                      <small>{r.text}</small>
                    </span>
                    <button type="button" disabled={!r.moeglich || r.voll} aria-label={`${r.name} herstellen für ${kosten(spiel, r.aus)}`} onClick={() => spiel.fertige(r)}>
                      {r.fertig ? 'Hergestellt' : r.voll ? (r.trank ? 'Vorrat voll' : 'Voll') : kosten(spiel, r.aus)}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <button type="button" className="haupt" onClick={() => spiel.schliesseLaden()} autoFocus>Weiterspielen</button>
    </div>
  )
}
