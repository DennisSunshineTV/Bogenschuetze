import { useEffect, useState } from 'react'
import { NAME_MAX, PASSWORT_MIN, pruefeEmail, pruefeName, pruefePasswort } from '../konto/regeln.js'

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
      <span className="angemeldet">
        {ich.name}
        {ich.sysadmin && <em>Sysadmin</em>}
      </span>
      {ich.sysadmin && <button type="button" onClick={() => onFenster('mitglieder')}>Mitglieder</button>}
      <button type="button" onClick={() => ausloggen().catch(() => {})}>Abmelden</button>
    </div>
  )
}

/** art: registrieren oder einloggen */
export function KontoFormular({ art, konto, onFertig, onWechsel }) {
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
  }, [mitglieder])

  const online = liste?.filter((m) => m.online).length ?? 0
  return (
    <main className="schleier">
      <div className="fenster mitgliederfenster" role="dialog" aria-label="Mitglieder">
        <h2>Mitglieder</h2>
        {liste && <p className="zusammenfassung">{liste.length} registriert, {online} online</p>}
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        {liste && (
          <div className="tabellenrahmen">
            <table>
              <thead>
                <tr>
                  <th>Benutzername</th>
                  <th>Email-Adresse</th>
                  <th>IP-Adresse</th>
                  <th>Browser</th>
                  <th>Betriebssystem</th>
                  <th>Online</th>
                </tr>
              </thead>
              <tbody>
                {liste.map((m) => (
                  <tr key={m.name}>
                    <td>
                      {m.name}
                      {m.sysadmin && <em>Sysadmin</em>}
                    </td>
                    <td>{m.email}</td>
                    <td>{m.ip}</td>
                    <td>{m.browser}</td>
                    <td>{m.system}</td>
                    <td className={m.online ? 'online' : 'offline'}>{m.online ? 'ja' : 'nein'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <nav>
          <button type="button" className="haupt" onClick={onZurueck} autoFocus>Zurück</button>
        </nav>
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
          <p className="hinweis" role="status">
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
