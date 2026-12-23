// Regeln für Konten. Gelten im Browser (Hinweise beim Tippen) und auf dem Server (verbindlich).

/** Dieser Benutzername ist Sysadmin und darf die Mitglieder sehen. */
export const SYSADMIN = 'DennisSunshineTV'

/** Erlaubte Endungen der Email-Adresse: Länder Europas, dazu .com und .net. */
export const ENDUNGEN = [
  'al', 'ad', 'am', 'az', 'be', 'ba', 'bg', 'dk', 'de', 'ee', 'fi', 'fr', 'ge', 'gr',
  'uk', // auch .co.uk
  'ie', 'is', 'it', 'kz', 'hr', 'lv', 'li', 'lt', 'lu', 'mt', 'md', 'mc', 'me', 'nl', 'mk', 'no', 'at', 'pl', 'pt', 'ro',
  'ru', 'рф', 'xn--p1ai', // .рф, auch in der ASCII-Schreibweise
  'sm', 'se', 'ch', 'rs', 'sk', 'si', 'es', 'cz',
  'tr', // auch .com.tr
  'ua', 'hu', 'va', 'by', 'cy',
  'com', 'net',
]

export const NAME_MIN = 3
export const NAME_MAX = 16
export const PASSWORT_MIN = 8

/** Gibt einen Fehlertext zurück oder null, wenn alles passt. */
export function pruefeName(name) {
  if (typeof name !== 'string' || name.length < NAME_MIN || name.length > NAME_MAX) return `Der Benutzername braucht ${NAME_MIN} bis ${NAME_MAX} Zeichen.`
  if (!/^[A-Za-z0-9]+$/.test(name)) return 'Im Benutzernamen sind nur Buchstaben (ohne Umlaute) und Zahlen erlaubt.'
  if (!/[A-Za-z]/.test(name)) return 'Der Benutzername braucht mindestens einen Buchstaben, nur Zahlen sind nicht erlaubt.'
  return null
}

export function pruefeEmail(email) {
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email)) return 'Bitte eine gültige Email-Adresse eingeben.'
  const endung = email.slice(email.lastIndexOf('.') + 1).toLowerCase()
  if (!ENDUNGEN.includes(endung)) return `Die Endung .${endung} ist nicht erlaubt. Erlaubt sind Länderendungen Europas sowie .com und .net.`
  return null
}

export function pruefePasswort(passwort) {
  if (typeof passwort !== 'string' || passwort.length < PASSWORT_MIN) return `Das Passwort braucht mindestens ${PASSWORT_MIN} Zeichen.`
  if (passwort.length > 200) return 'Das Passwort ist zu lang.'
  return null
}

export const istSysadmin = (name) => name === SYSADMIN

/** Ränge: der Sysadmin (fest), Admins (vom Sysadmin oder einem Admin ernannt), alle anderen sind Mitglieder. */
export const RAENGE = { sysadmin: 'Sysadmin', admin: 'Admin', mitglied: 'Mitglied' }
/** Rang eines gespeicherten Mitglieds { name, rang }. */
export const rangVon = (m) => (istSysadmin(m.name) ? 'sysadmin' : m.rang === 'admin' ? 'admin' : 'mitglied')
/** Darf das Admin-Menu öffnen und Konten bearbeiten. */
export const hatAdminRechte = (m) => rangVon(m) !== 'mitglied'

/** Größte Münzzahl, die der Sysadmin eintragen darf. */
export const MUENZEN_MAX = 10_000_000
/** Schlüssel des laufenden Spielstands (wie in src/spiel/spielstand.js). */
export const STAND_HAUPT = 'bogenschuetze-stand-1'
