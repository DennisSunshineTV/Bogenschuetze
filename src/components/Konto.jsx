import { useEffect, useState } from 'react'
import { MAX_STUFE, stufeVon } from '../charakter/koennen.js'
import { KAPITEL_LISTE } from '../kapitel/index.js'
import { MUENZEN_MAX, NAME_MAX, PASSWORT_MIN, RAENGE, STAND_HAUPT, pruefeEmail, pruefeName, pruefePasswort } from '../konto/regeln.js'
import { STATUS, questStand } from '../quests/plan.js'
import { SCHADEN_GRUPPEN, SCHADEN_MAX } from '../spiel/schadenswerte.js'
import { gebietStand } from '../spiel/aufgaben.js'
import { STAND_SCHLUESSEL, ergaenze, spielzeitVon } from '../spiel/spielstand.js'

/** Oben rechts auf dem Titelbild: Einloggen und Registrieren, eingeloggt der Name, Abmelden und für den Sysadmin die Mitglieder. */
export function KontoLeiste({ konto, onFenster }) {
  const { ich, ausloggen } = konto
  if (!ich) {
    return (
      <div className="kontoleiste">
        <button type="button" onClick={() => onFenster('einloggen')}>Einloggen</button>
        <button type="button" className="haupt" onClick={() => onFenster('registrieren')}>Registrieren</button>
      </div>
    )
  }
  return (
    <div className="kontoleiste">
      {ich.admin && (
        <button type="button" className="adminmenue" onClick={() => onFenster('mitglieder')}>
          Admin-Menu
        </button>
      )}
      {/* Sysadmin und Admins: rotes Kästchen mit ihrem Rang */}
      <span className={`angemeldet ${ich.admin ? 'sysadmin' : ''}`}>
        {ich.name}
        {ich.admin && <em>{RAENGE[ich.rang]}</em>}
      </span>
      <button type="button" onClick={() => ausloggen().catch(() => {})}>Abmelden</button>
    </div>
  )
}

/** art: registrieren oder einloggen */
export function KontoFormular({ art, konto, grund, onFertig, onWechsel }) {
  const neu = art === 'registrieren'
  const [felder, setFelder] = useState({ name: '', email: '', passwort: '' })
  const [fehler, setFehler] = useState(null)
  const [schickt, setSchickt] = useState(false)
  const setze = (k) => (e) => setFelder({ ...felder, [k]: e.target.value })

  const absenden = async (e) => {
    e.preventDefault()
    const vorab = neu ? pruefeName(felder.name) ?? pruefeEmail(felder.email) ?? pruefePasswort(felder.passwort) : null
    if (vorab) return setFehler(vorab)
    setSchickt(true)
    setFehler(null)
    try {
      await (neu ? konto.registrieren(felder) : konto.einloggen({ name: felder.name, passwort: felder.passwort }))
      onFertig()
    } catch (f) {
      setFehler(f.message)
      setSchickt(false)
    }
  }

  return (
    <main className="schleier">
      <form className="fenster schmal kontoformular" onSubmit={absenden} noValidate aria-label={neu ? 'Registrieren' : 'Einloggen'}>
        <h2>{neu ? 'Registrieren' : 'Einloggen'}</h2>
        {grund && <p className="kontohinweis">{grund}</p>}
        <label>
          {neu ? 'Benutzername' : 'Benutzername oder Email-Adresse'}
          <input value={felder.name} onChange={setze('name')} autoComplete="username" maxLength={neu ? NAME_MAX : 254} autoFocus required />
          {neu && <small>3 bis {NAME_MAX} Zeichen: Buchstaben, gern mit Zahlen, aber nicht nur Zahlen.</small>}
        </label>
        {neu && (
          <label>
            Email-Adresse
            <input type="email" value={felder.email} onChange={setze('email')} autoComplete="email" maxLength={254} required />
            <small>Erlaubt sind Länderendungen Europas (z. B. .de, .at, .ch) sowie .com und .net.</small>
          </label>
        )}
        <label>
          Passwort
          <input type="password" value={felder.passwort} onChange={setze('passwort')} autoComplete={neu ? 'new-password' : 'current-password'} required />
          {neu && <small>Mindestens {PASSWORT_MIN} Zeichen.</small>}
        </label>
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <nav>
          <button type="submit" className="haupt" disabled={schickt}>{neu ? 'Registrieren' : 'Einloggen'}</button>
          <button type="button" onClick={onFertig}>Zurück</button>
          <span className="wechsel">
            <button type="button" onClick={() => onWechsel(neu ? 'einloggen' : 'registrieren')}>
              {neu ? 'Schon ein Konto? Einloggen' : 'Noch kein Konto? Registrieren'}
            </button>
            {!neu && <button type="button" onClick={() => onWechsel('vergessen')}>Passwort vergessen?</button>}
          </span>
        </nav>
      </form>
    </main>
  )
}

/** Nur für den Sysadmin: alle Mitglieder, alle zehn Sekunden frisch. */
export function Mitglieder({ konto, onZurueck }) {
  const [liste, setListe] = useState(null)
  const [fehler, setFehler] = useState(null)
  const [bearbeite, setBearbeite] = useState(null) // Name des Kontos, das gerade bearbeitet wird
  const [zeiten, setZeiten] = useState(null) // Name des Kontos, dessen Spielzeiten gerade offen sind
  const [schaden, setSchaden] = useState(false) // Fenster „Schaden der Gegner und Tiere“ offen
  const { mitglieder } = konto

  useEffect(() => {
    let aus = false
    const hole = () =>
      mitglieder()
        .then((l) => !aus && (setListe(l), setFehler(null)))
        .catch((f) => !aus && setFehler(f.message))
    hole()
    const uhr = setInterval(hole, 10_000)
    return () => {
      aus = true
      clearInterval(uhr)
    }
  }, [mitglieder, bearbeite])

  if (schaden) return <SchadenEinstellen konto={konto} onZurueck={() => setSchaden(false)} />
  if (zeiten) return <Spielzeiten name={zeiten} konto={konto} onZurueck={() => setZeiten(null)} />
  if (bearbeite) return <KontoBearbeiten name={bearbeite} konto={konto} onZurueck={() => setBearbeite(null)} />
  const online = liste?.filter((m) => m.online).length ?? 0
  return (
    <main className="schleier">
      <div className="fenster mitgliederfenster" role="dialog" aria-label="Admin-Menu: Mitglieder">
        <h2>
          <small>Admin-Menu</small>
          Mitglieder
        </h2>
        {liste && <p className="zusammenfassung">{liste.length} registriert, {online} online</p>}
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        {liste && (
          <div className="tabellenrahmen">
            <table>
              <thead>
                <tr>
                  <th>Benutzername</th>
                  <th>Rang</th>
                  <th>Email-Adresse</th>
                  <th>IP-Adresse</th>
                  <th>Browser</th>
                  <th>Betriebssystem</th>
                  <th>Online</th>
                  <th><span className="versteckt">Aktion</span></th>
                </tr>
              </thead>
              <tbody>
                {liste.map((m) => (
                  <tr key={m.name}>
                    <td>
                      {m.name}
                      {m.gesperrt && <em className="gesperrt">gesperrt</em>}
                    </td>
                    <td>
                      <em className={`rang ${m.rang}`}>{RAENGE[m.rang] ?? RAENGE.mitglied}</em>
                    </td>
                    <td>{m.email}</td>
                    <td>
                      {m.ip}
                      {m.ipGesperrt && <em className="gesperrt">gesperrt</em>}
                    </td>
                    <td>{m.browser}</td>
                    <td>{m.system}</td>
                    <td className={m.online ? 'online' : 'offline'}>{m.online ? 'ja' : 'nein'}</td>
                    <td>
                      {/* Das Konto des Sysadmin bearbeitet nur er selbst */}
                      {(!m.sysadmin || konto.ich?.sysadmin) && (
                        <div className="aktionen">
                          <button type="button" className="bearbeiten" onClick={() => setBearbeite(m.name)}>Bearbeiten</button>
                          <button type="button" className="bearbeiten" onClick={() => setZeiten(m.name)}>Spielzeit</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <nav>
          <button type="button" className="haupt" onClick={onZurueck} autoFocus>Zurück</button>
          <button type="button" className="bearbeiten" onClick={() => setSchaden(true)}>Schaden der Gegner und Tiere</button>
        </nav>
      </div>
    </main>
  )
}

const zahl = (text) => Number(String(text).replace(',', '.'))
const zeigeZahl = (wert) => String(Math.round(wert * 10) / 10).replace('.', ',')

/** Admin-Menu: Schaden je Gegner-, Boss- und Tierart. Gilt nach dem Speichern für alle Spieler (spätestens nach 30 Sekunden). */
function SchadenEinstellen({ konto, onZurueck }) {
  const anfang = () => Object.fromEntries(SCHADEN_GRUPPEN.flatMap((g) => g.arten).map((e) => [e.art, zeigeZahl(e.werte.schaden)]))
  const [felder, setFelder] = useState(anfang)
  const [prozent, setProzent] = useState({}) // Gruppe -> Text im Prozentfeld
  const [fehler, setFehler] = useState(null)
  const [meldung, setMeldung] = useState(null)
  const [schickt, setSchickt] = useState(false)

  const setze = (art, text) => {
    setFelder((f) => ({ ...f, [art]: text }))
    setMeldung(null)
  }
  const gruppeAuf = (g) => {
    const p = zahl(prozent[g.titel] ?? '')
    if (!Number.isFinite(p) || p < 0) return setFehler('Bitte eine Prozentzahl ab 0 eingeben.')
    setFehler(null)
    setMeldung(null)
    setFelder((f) => ({ ...f, ...Object.fromEntries(g.arten.map((e) => [e.art, zeigeZahl(Math.min(SCHADEN_MAX, (e.standard * p) / 100))])) }))
  }
  const standard = () => {
    setFelder(Object.fromEntries(SCHADEN_GRUPPEN.flatMap((g) => g.arten).map((e) => [e.art, zeigeZahl(e.standard)])))
    setMeldung(null)
  }

  const speichern = async (e) => {
    e.preventDefault()
    const abweichungen = {}
    for (const g of SCHADEN_GRUPPEN) {
      for (const a of g.arten) {
        const wert = zahl(felder[a.art])
        if (felder[a.art] === '' || !Number.isFinite(wert) || wert < 0 || wert > SCHADEN_MAX) return setFehler(`${a.name}: bitte eine Zahl von 0 bis ${SCHADEN_MAX} eingeben.`)
        if (Math.round(wert * 10) / 10 !== a.standard) abweichungen[a.art] = Math.round(wert * 10) / 10
      }
    }
    setSchickt(true)
    setFehler(null)
    try {
      await konto.adminSchaden(abweichungen)
      setFelder(anfang())
      setMeldung('Gespeichert. Gilt sofort hier und bei allen anderen Spielern spätestens nach 30 Sekunden.')
    } catch (f) {
      setFehler(f.message)
    }
    setSchickt(false)
  }

  return (
    <main className="schleier">
      <div className="fenster mitgliederfenster kontobearbeiten schadenfenster" role="dialog" aria-label="Admin-Menu: Schaden der Gegner und Tiere">
        <h2>
          <small>Admin-Menu</small>
          Schaden der Gegner und Tiere
        </h2>
        <p className="zusammenfassung">Grundschaden je Treffer gegen Lorian. Gilt nach dem Speichern für alle Spieler.</p>
        <form className="kontoformular" onSubmit={speichern} noValidate>
          <div className="schadengruppen">
            {SCHADEN_GRUPPEN.map((g) => (
              <section key={g.titel}>
                <h3>{g.titel}</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Art</th>
                      <th>Standard</th>
                      <th>Schaden</th>
                      <th>%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.arten.map((a) => {
                      const wert = zahl(felder[a.art])
                      const anteil = Number.isFinite(wert) && felder[a.art] !== '' && a.standard ? Math.round((wert / a.standard) * 100) : null
                      return (
                        <tr key={a.art} className={anteil !== null && anteil !== 100 ? 'geaendert' : ''}>
                          <td>{a.name}</td>
                          <td>{zeigeZahl(a.standard)}</td>
                          <td>
                            <input inputMode="decimal" value={felder[a.art]} onChange={(e) => setze(a.art, e.target.value)} aria-label={`Schaden ${a.name}`} />
                          </td>
                          <td>{anteil === null ? '–' : `${anteil} %`}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                <div className="gruppeprozent">
                  <input inputMode="decimal" placeholder="z. B. 80" value={prozent[g.titel] ?? ''} onChange={(e) => setProzent((p) => ({ ...p, [g.titel]: e.target.value }))} aria-label={`Prozent für alle ${g.titel}`} />
                  <button type="button" className="bearbeiten" onClick={() => gruppeAuf(g)}>% vom Standard für alle {g.titel}</button>
                </div>
              </section>
            ))}
          </div>
          {fehler && <p className="fehler" role="alert">{fehler}</p>}
          {meldung && <p className="erfolg" role="status">{meldung}</p>}
          <nav>
            <button type="submit" className="haupt" disabled={schickt}>Speichern</button>
            <button type="button" onClick={standard} disabled={schickt}>Alles auf Standard</button>
            <button type="button" onClick={onZurueck}>Zurück</button>
          </nav>
        </form>
      </div>
    </main>
  )
}

/** Email-Adresse eingeben, der Server schickt einen Link zum Zurücksetzen. */
export function PasswortVergessen({ konto, onZurueck }) {
  const [email, setEmail] = useState('')
  const [fehler, setFehler] = useState(null)
  const [stand, setStand] = useState('eingabe') // eingabe | schickt | fertig

  const absenden = async (e) => {
    e.preventDefault()
    const vorab = pruefeEmail(email)
    if (vorab) return setFehler(vorab)
    setStand('schickt')
    setFehler(null)
    try {
      await konto.vergessen(email)
      setStand('fertig')
    } catch (f) {
      setFehler(f.message)
      setStand('eingabe')
    }
  }

  return (
    <main className="schleier">
      <form className="fenster schmal kontoformular" onSubmit={absenden} noValidate aria-label="Passwort vergessen">
        <h2>Passwort vergessen</h2>
        {stand === 'fertig' ? (
          <p className="kontohinweis" role="status">
            Wenn es zu <b>{email}</b> ein Konto gibt, ist jetzt eine Email mit einem Link unterwegs. Der Link gilt eine Stunde. Schau auch im Spam-Ordner nach.
          </p>
        ) : (
          <label>
            Email-Adresse deines Kontos
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} autoFocus required />
            <small>Wir schicken dir einen Link, mit dem du ein neues Passwort setzen kannst.</small>
          </label>
        )}
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <nav>
          {stand !== 'fertig' && <button type="submit" className="haupt" disabled={stand === 'schickt'}>Link schicken</button>}
          <button type="button" className={stand === 'fertig' ? 'haupt' : ''} onClick={onZurueck} autoFocus={stand === 'fertig'}>Zurück zum Einloggen</button>
        </nav>
      </form>
    </main>
  )
}

/** Aus dem Link in der Mail: neues Passwort zweimal eingeben. */
export function NeuesPasswort({ token, konto, onFertig }) {
  const [felder, setFelder] = useState({ passwort: '', nochmal: '' })
  const [fehler, setFehler] = useState(null)
  const [schickt, setSchickt] = useState(false)
  const setze = (k) => (e) => setFelder({ ...felder, [k]: e.target.value })

  const absenden = async (e) => {
    e.preventDefault()
    const vorab = pruefePasswort(felder.passwort) ?? (felder.passwort !== felder.nochmal ? 'Die beiden Passwörter sind nicht gleich.' : null)
    if (vorab) return setFehler(vorab)
    setSchickt(true)
    setFehler(null)
    try {
      await konto.neuesPasswort({ token, passwort: felder.passwort })
      onFertig()
    } catch (f) {
      setFehler(f.message)
      setSchickt(false)
    }
  }

  return (
    <main className="schleier">
      <form className="fenster schmal kontoformular" onSubmit={absenden} noValidate aria-label="Neues Passwort">
        <h2>Neues Passwort</h2>
        <label>
          Neues Passwort
          <input type="password" value={felder.passwort} onChange={setze('passwort')} autoComplete="new-password" autoFocus required />
          <small>Mindestens {PASSWORT_MIN} Zeichen.</small>
        </label>
        <label>
          Neues Passwort wiederholen
          <input type="password" value={felder.nochmal} onChange={setze('nochmal')} autoComplete="new-password" required />
        </label>
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <nav>
          <button type="submit" className="haupt" disabled={schickt}>Passwort speichern</button>
          <button type="button" onClick={onFertig}>Abbrechen</button>
        </nav>
      </form>
    </main>
  )
}

/** Sekunden als „3 Std. 12 Min.“ */
const TAG_ZEIT = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' })

/** Admin-Menu: die fünf Speicherplätze eines Kontos mit ihrer Spielzeit, dazu der laufende Stand. */
function Spielzeiten({ name, konto, onZurueck }) {
  const { adminKonto } = konto
  const [info, setInfo] = useState(null)
  const [fehler, setFehler] = useState(null)

  useEffect(() => {
    let aus = false
    const hole = () =>
      adminKonto(name)
        .then((d) => !aus && (setInfo(d), setFehler(null)))
        .catch((f) => !aus && setFehler(f.message))
    hole()
    const uhr = setInterval(hole, 10_000)
    return () => {
      aus = true
      clearInterval(uhr)
    }
  }, [adminKonto, name])

  const ort = (p) => (p.kapitel === 0 ? 'Lorians Versteck' : `Kapitel ${p.kapitel}: ${KAPITEL_LISTE.find((k) => k.KAPITEL.nummer === p.kapitel)?.KAPITEL.titel ?? ''}`)
  const laufend = info?.daten?.[STAND_HAUPT] ? ergaenze(info.daten[STAND_HAUPT]) : null
  const plaetze = STAND_SCHLUESSEL.slice(1).map((k) => (info?.daten?.[k] ? ergaenze(info.daten[k]) : null))

  return (
    <main className="schleier">
      <div className="fenster mitgliederfenster spielzeiten" role="dialog" aria-label={`Admin-Menu: Spielzeit von ${name}`}>
        <h2>
          <small>Admin-Menu</small>
          Spielzeit von {name}
        </h2>
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        {!info && !fehler && <p className="zusammenfassung">Wird geladen …</p>}
        {info && (
          <>
            <p className="zusammenfassung">
              Laufendes Spiel: {laufend ? <><strong>{dauer(spielzeitVon(laufend))}</strong> ({ort(laufend)}, Stufe {stufeVon(laufend.ep ?? 0)})</> : 'noch keins'}
            </p>
            <div className="tabellenrahmen">
            <table>
              <thead>
                <tr>
                  <th>Platz</th>
                  <th>Ort</th>
                  <th>Spielzeit</th>
                  <th>Gespeichert am</th>
                  <th>Stufe</th>
                </tr>
              </thead>
              <tbody>
                {plaetze.map((p, i) => (
                  <tr key={i} className={p ? '' : 'leer'}>
                    <td>{i + 1}</td>
                    <td>{p ? ort(p) : 'Leerer Platz'}</td>
                    <td>{p ? <strong>{dauer(spielzeitVon(p))}</strong> : '–'}</td>
                    <td>{p?.gesichert ? `${TAG_ZEIT.format(p.gesichert)} Uhr` : '–'}</td>
                    <td>{p ? <strong>{stufeVon(p.ep ?? 0)}</strong> : '–'}{p && <small> / {MAX_STUFE}</small>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
        <nav>
          <button type="button" className="haupt" onClick={onZurueck} autoFocus>Zurück</button>
        </nav>
      </div>
    </main>
  )
}

function dauer(sekunden = 0) {
  const min = Math.floor(sekunden / 60)
  const std = Math.floor(min / 60)
  if (!std) return `${min} Min.`
  return `${std.toLocaleString('de-DE')} Std. ${min % 60} Min.`
}

/**
 * Was ein Spieler in jedem besuchten Kapitel gerade macht, erledigt hat und noch vor sich hat.
 * dran: aktive Quests mit ihrem aktuellen Schritt, dazu die nächsten offenen Hauptaufgaben. Nicht entdeckte Quests bleiben weg.
 */
function questUebersicht(stand) {
  const welten = stand?.welten ?? {}
  return KAPITEL_LISTE.map((kap) => {
    const { KAPITEL, QUESTS = [] } = kap
    const w = welten[KAPITEL.nummer]
    if (!w) return null
    const liste = questStand(QUESTS, w.quests, new Set(w.erledigt ?? []))
    // Hauptaufgaben des Kapitels (ohne die Quests, die stehen unten); nur was die Geschichte schon verraten hat
    const aufgaben = gebietStand(kap, stand).aufgaben.filter((x) => !x.quest)
    const aktiv = liste.filter((x) => x.s === 'aktiv').map((x) => ({ ...x, verfolgt: w.verfolgt === x.q.id, schrittText: x.q.schritte[x.schritt]?.text }))
    return {
      KAPITEL,
      aktuell: KAPITEL.nummer === stand.kapitel,
      dran: { aktiv, aufgaben: aufgaben.filter((x) => !x.fertig && x.sichtbar) },
      fertig: { quests: liste.filter((x) => x.s === 'fertig'), aufgaben: aufgaben.filter((x) => x.fertig) },
      offen: liste.filter((x) => x.s === 'offen' || x.s === 'fehl'),
    }
  }).filter(Boolean)
}

/** Eine Quest in der Liste: Haupt-Marke, Name, bei aktiven der aktuelle Schritt mit Fortschritt. */
function QuestZeile({ x, mitSchritt }) {
  return (
    <li>
      {x.q.haupt && <em>Haupt</em>}
      {x.verfolgt && <em className="verfolgt">Verfolgt</em>}
      {x.q.name}
      {x.s === 'fehl' && <small> ({STATUS.fehl.name})</small>}
      {mitSchritt && x.schrittText && (
        <small className="schritt">
          Schritt {x.schritt + 1}/{x.q.schritte.length}: {x.schrittText}
          {x.ziel > 1 && ` (${x.stand}/${x.ziel})`}
        </small>
      )}
    </li>
  )
}

/** Eine Hauptaufgabe des Kapitels mit Fortschritt wie 2/4. */
function AufgabenZeile({ a }) {
  return (
    <li>
      <em className="aufgabe">Aufgabe</em>
      {a.text}
      {a.ziel > 1 && <small> ({a.stand}/{a.ziel})</small>}
    </li>
  )
}

/** Sysadmin: Name und Email-Adresse ändern, Spielstand ansehen, Münzen setzen. */
function KontoBearbeiten({ name: anfangsName, konto, onZurueck }) {
  const { adminKonto, adminAendern } = konto
  const [name, setName] = useState(anfangsName) // folgt einer Umbenennung
  const [info, setInfo] = useState(null)
  const [felder, setFelder] = useState(null)
  const [meldung, setMeldung] = useState(null) // { art: gut | fehler, text }
  const [schickt, setSchickt] = useState(false)

  // Erst laden, dann alle zehn Sekunden frisch holen: Spielstand, Quests und Online-Status.
  // Die Eingabefelder bleiben dabei, wie sie sind, damit nichts überschrieben wird, was gerade getippt wird.
  useEffect(() => {
    let aus = false
    let erstes = true
    const hole = () =>
      adminKonto(name)
        .then((d) => {
          if (aus) return
          setInfo(d)
          if (erstes) setFelder({ name: d.name, email: d.email, rang: d.rang, passwort: '', muenzen: String(d.daten?.[STAND_HAUPT]?.muenzen ?? 0) })
          erstes = false
        })
        .catch((f) => !aus && erstes && setMeldung({ art: 'fehler', text: f.message }))
    hole()
    const uhr = setInterval(hole, 10_000)
    return () => {
      aus = true
      clearInterval(uhr)
    }
  }, [adminKonto, name])

  const stand = info?.daten?.[STAND_HAUPT] ? ergaenze(info.daten[STAND_HAUPT]) : null
  const kapitel = stand && KAPITEL_LISTE.find((k) => k.KAPITEL.nummer === stand.kapitel)?.KAPITEL
  const uebersicht = stand ? questUebersicht(stand) : []
  const setze = (k) => (e) => setFelder({ ...felder, [k]: e.target.value })
  // Sysadmin bleibt Sysadmin, und den eigenen Rang ändert niemand (sonst sperrt man sich aus)
  const rangWaehlbar = info && !info.sysadmin && info.name !== konto.ich?.name

  // Sperren wirken sofort, ohne „Speichern“. Der Sysadmin und das eigene Konto lassen sich nicht sperren.
  const sperrbar = info && !info.sysadmin && info.name !== konto.ich?.name
  const sperre = async (feld, an, frage) => {
    if (an && !window.confirm(frage)) return
    setSchickt(true)
    try {
      await adminAendern({ name: info.name, [feld]: an })
      setInfo(await adminKonto(info.name))
      const was = feld === 'sperren' ? `Das Konto ${info.name}` : `Die IP-Adresse ${info.ip}`
      setMeldung({ art: 'gut', text: `${was} ist ${an ? 'gesperrt' : 'wieder frei'}.` })
    } catch (f) {
      setMeldung({ art: 'fehler', text: f.message })
    }
    setSchickt(false)
  }

  const speichern = async (e) => {
    e.preventDefault()
    const aenderung = { name: info.name }
    if (felder.name !== info.name) aenderung.neuName = felder.name
    if (felder.email !== info.email) aenderung.neuEmail = felder.email
    if (felder.passwort) aenderung.neuPasswort = felder.passwort
    if (felder.rang !== info.rang) aenderung.neuRang = felder.rang
    if (stand && Number(felder.muenzen) !== (stand.muenzen ?? 0)) aenderung.muenzen = Number(felder.muenzen)
    if (Object.keys(aenderung).length === 1) return setMeldung({ art: 'fehler', text: 'Es gibt nichts zu speichern.' })
    const vorab =
      (aenderung.neuName !== undefined && pruefeName(aenderung.neuName)) ||
      (aenderung.neuEmail !== undefined && pruefeEmail(aenderung.neuEmail)) ||
      (aenderung.neuPasswort !== undefined && pruefePasswort(aenderung.neuPasswort)) ||
      (aenderung.muenzen !== undefined && !(Number.isInteger(aenderung.muenzen) && aenderung.muenzen >= 0 && aenderung.muenzen <= MUENZEN_MAX) && `Münzen: eine ganze Zahl von 0 bis ${MUENZEN_MAX.toLocaleString('de-DE')}.`)
    if (vorab) return setMeldung({ art: 'fehler', text: vorab })
    setSchickt(true)
    try {
      const ergebnis = await adminAendern(aenderung)
      const neu = await adminKonto(aenderung.neuName ?? info.name)
      setInfo(neu)
      setName(neu.name)
      setFelder({ name: neu.name, email: neu.email, rang: neu.rang, passwort: '', muenzen: String(neu.daten?.[STAND_HAUPT]?.muenzen ?? 0) })
      setMeldung({ art: 'gut', text: ergebnis.passwortNeu ? `Gespeichert. Das neue Passwort wurde manuell gesetzt, das Konto ist auf allen ${info.name === konto.ich?.name ? 'anderen ' : ''}Geräten abgemeldet.` : 'Gespeichert.' })
    } catch (f) {
      setMeldung({ art: 'fehler', text: f.message })
    }
    setSchickt(false)
  }

  return (
    <main className="schleier">
      <div className="fenster mitgliederfenster kontobearbeiten" role="dialog" aria-label={`Admin-Menu: ${name} bearbeiten`}>
        <h2>
          <small>Admin-Menu</small>
          {info?.name ?? name} bearbeiten
        </h2>
        {!info && !meldung && <p className="zusammenfassung">Wird geladen …</p>}
        {info && felder && (
          <form className="kontoformular" onSubmit={speichern} noValidate>
            {info.online && stand && (
              <p className="kontohinweis achtung">
                {info.name} ist gerade online. Das laufende Spiel speichert weiter und kann eine geänderte Münzzahl wieder überschreiben. Am sichersten änderst du sie, wenn das Konto offline ist.
              </p>
            )}
            <div className="zweispaltig">
              <label>
                Benutzername
                <input value={felder.name} onChange={setze('name')} maxLength={NAME_MAX} disabled={info.sysadmin} />
                {info.sysadmin && <small>Der Name des Sysadmin-Kontos bleibt fest.</small>}
              </label>
              <label>
                Email-Adresse
                <input type="email" value={felder.email} onChange={setze('email')} maxLength={254} />
              </label>
              <label>
                Rang
                {rangWaehlbar ? (
                  <select value={felder.rang} onChange={setze('rang')}>
                    <option value="mitglied">{RAENGE.mitglied}</option>
                    <option value="admin">{RAENGE.admin}</option>
                  </select>
                ) : (
                  <input value={RAENGE[info.rang]} disabled />
                )}
                <small>{info.sysadmin ? 'Der Sysadmin bleibt Sysadmin.' : rangWaehlbar ? 'Admins haben alle Rechte im Admin-Menu, nur das Sysadmin-Konto nicht.' : 'Den eigenen Rang kann man nicht ändern.'}</small>
              </label>
              <label>
                Neues Passwort
                <input type="password" value={felder.passwort} onChange={setze('passwort')} autoComplete="new-password" placeholder="leer lassen = bleibt" />
                <small>Mindestens {PASSWORT_MIN} Zeichen. Danach ist das Konto überall abgemeldet.</small>
              </label>
            </div>

            {sperrbar && (
              <section className="sperren">
                <h3>Sperren</h3>
                <div>
                  <p>
                    Benutzername <strong>{info.name}</strong>
                    <em className={info.gesperrt ? 'zu' : 'frei'}>{info.gesperrt ? 'gesperrt' : 'frei'}</em>
                  </p>
                  <button
                    type="button"
                    className={info.gesperrt ? '' : 'gefahr'}
                    disabled={schickt}
                    onClick={() => sperre('sperren', !info.gesperrt, `${info.name} sperren? Das Konto wird sofort abgemeldet und kann sich nicht mehr einloggen.`)}
                  >
                    {info.gesperrt ? 'Benutzername entsperren' : 'Benutzername sperren'}
                  </button>
                </div>
                <div>
                  <p>
                    IP-Adresse <strong>{info.ip || 'unbekannt'}</strong>
                    {info.ip && <em className={info.ipGesperrt ? 'zu' : 'frei'}>{info.ipGesperrt ? 'gesperrt' : 'frei'}</em>}
                  </p>
                  <button
                    type="button"
                    className={info.ipGesperrt ? '' : 'gefahr'}
                    disabled={schickt || !info.ip}
                    onClick={() => sperre('ipSperren', !info.ipGesperrt, `IP-Adresse ${info.ip} sperren? Von dort kann sich niemand mehr registrieren, einloggen oder spielen.`)}
                  >
                    {info.ipGesperrt ? 'IP-Adresse entsperren' : 'IP-Adresse sperren'}
                  </button>
                </div>
                <small>Wirkt sofort, ohne Speichern.</small>
              </section>
            )}

            <section className="spielstandinfo">
              <h3>Spielstand</h3>
              {!stand ? (
                <p className="zusammenfassung">Noch kein Spielstand auf dem Server.</p>
              ) : (
                <>
                  <dl>
                    <div>
                      <dt>Kapitel</dt>
                      <dd>{stand.kapitel === 0 ? 'Lorians Versteck' : `${stand.kapitel}${kapitel ? `: ${kapitel.titel}` : ''}`}</dd>
                    </div>
                    <div>
                      <dt>Spielzeit</dt>
                      <dd>{dauer(spielzeitVon(stand))}</dd>
                    </div>
                    <div>
                      <dt>Münzen</dt>
                      <dd>
                        <input type="number" min="0" max={MUENZEN_MAX} step="1" value={felder.muenzen} onChange={setze('muenzen')} aria-label="Münzen" />
                      </dd>
                    </div>
                  </dl>
                  {uebersicht.find((k) => k.aktuell) && (() => {
                    const k = uebersicht.find((x) => x.aktuell)
                    const nichts = !k.dran.aktiv.length && !k.dran.aufgaben.length
                    return (
                      <div className="geradedran">
                        <h4>Gerade dran in Kapitel {k.KAPITEL.nummer}</h4>
                        {nichts ? (
                          <p>Keine offenen Aufgaben oder aktiven Quests.</p>
                        ) : (
                          <ul>
                            {k.dran.aktiv.map((x) => <QuestZeile key={x.q.id} x={x} mitSchritt />)}
                            {k.dran.aufgaben.map((a) => <AufgabenZeile key={a.id} a={a} />)}
                          </ul>
                        )}
                      </div>
                    )
                  })()}
                  <div className="questliste">
                    {uebersicht.map(({ KAPITEL, aktuell, dran, fertig, offen }) => {
                      const zahl = { dran: dran.aktiv.length + dran.aufgaben.length, fertig: fertig.quests.length + fertig.aufgaben.length }
                      return (
                        <details key={KAPITEL.nummer} open={aktuell}>
                          <summary>
                            Kapitel {KAPITEL.nummer}: {KAPITEL.titel}
                            {aktuell && <em className="hier">aktuell</em>}
                            <span>
                              {zahl.dran} dran, {zahl.fertig} abgeschlossen, {offen.length} offen
                            </span>
                          </summary>
                          <div className="questspalten drei">
                            <div>
                              <h4>Gerade dran</h4>
                              {zahl.dran ? (
                                <ul>
                                  {dran.aktiv.map((x) => <QuestZeile key={x.q.id} x={x} mitSchritt />)}
                                  {dran.aufgaben.map((a) => <AufgabenZeile key={a.id} a={a} />)}
                                </ul>
                              ) : (
                                <p>Nichts</p>
                              )}
                            </div>
                            <div>
                              <h4>Abgeschlossen</h4>
                              {zahl.fertig ? (
                                <ul>
                                  {fertig.quests.map((x) => <QuestZeile key={x.q.id} x={x} />)}
                                  {fertig.aufgaben.map((a) => <AufgabenZeile key={a.id} a={a} />)}
                                </ul>
                              ) : (
                                <p>Keine</p>
                              )}
                            </div>
                            <div>
                              <h4>Noch offen</h4>
                              {offen.length ? <ul>{offen.map((x) => <QuestZeile key={x.q.id} x={x} />)}</ul> : <p>Keine</p>}
                            </div>
                          </div>
                        </details>
                      )
                    })}
                  </div>
                </>
              )}
            </section>

            {meldung && <p className={meldung.art === 'gut' ? 'erfolg' : 'fehler'} role={meldung.art === 'gut' ? 'status' : 'alert'}>{meldung.text}</p>}
            <nav>
              <button type="submit" className="haupt" disabled={schickt}>Speichern</button>
              <button type="button" onClick={onZurueck}>Zurück zur Liste</button>
            </nav>
          </form>
        )}
        {!info && meldung && (
          <>
            <p className="fehler" role="alert">{meldung.text}</p>
            <nav>
              <button type="button" onClick={onZurueck}>Zurück zur Liste</button>
            </nav>
          </>
        )}
      </div>
    </main>
  )
}
