// Konten: Registrieren, Einloggen, Online-Status und die Mitgliederliste für den Sysadmin.
// Ohne Datenbank: alles liegt in server/daten/konten.json. Passwörter nur als scrypt-Hash.

import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { istSysadmin, pruefeEmail, pruefeName, pruefePasswort } from '../src/konto/regeln.js'
import { mailKonfig, sendeMail } from './mail.js'

const DATEI = join(dirname(fileURLToPath(import.meta.url)), 'daten', 'konten.json')
const ONLINE_SEKUNDEN = 75 // so lange nach dem letzten Lebenszeichen gilt man als online
const SITZUNG_TAGE = 30
const FEHLVERSUCHE = 10 // je IP in zehn Minuten
const LINK_MINUTEN = 60 // so lange gilt der Link zum Zurücksetzen
const LINKS_JE_IP = 5 // Links anfordern, je IP in zehn Minuten

let daten = lade()
const versuche = new Map() // ip -> { zahl, bis }
const anfragen = new Map() // ip -> { zahl, bis }, für Passwort vergessen

function lade() {
  try {
    return JSON.parse(readFileSync(DATEI, 'utf8'))
  } catch {
    return { mitglieder: [], sitzungen: {} }
  }
}

function sichere() {
  if (!existsSync(dirname(DATEI))) mkdirSync(dirname(DATEI), { recursive: true })
  writeFileSync(DATEI + '.neu', JSON.stringify(daten, null, 2))
  renameSync(DATEI + '.neu', DATEI)
}

const hash = (passwort, salz) => scryptSync(passwort, salz, 64).toString('hex')

function passwortStimmt(m, passwort) {
  const a = Buffer.from(hash(passwort, m.salz), 'hex')
  const b = Buffer.from(m.hash, 'hex')
  return a.length === b.length && timingSafeEqual(a, b)
}

function ipVon(req) {
  const weiter = req.headers['x-forwarded-for']
  const ip = (typeof weiter === 'string' && weiter.split(',')[0].trim()) || req.socket.remoteAddress || ''
  if (ip === '::1') return '127.0.0.1 (dieser Rechner)'
  return ip.replace(/^::ffff:/, '')
}

function browserVon(ua = '') {
  const v = (muster) => ua.match(muster)?.[1]?.split('.')[0]
  if (/Edg\//.test(ua)) return `Edge ${v(/Edg\/([\d.]+)/)}`
  if (/OPR\//.test(ua)) return `Opera ${v(/OPR\/([\d.]+)/)}`
  if (/SamsungBrowser\//.test(ua)) return `Samsung Internet ${v(/SamsungBrowser\/([\d.]+)/)}`
  if (/Firefox\//.test(ua)) return `Firefox ${v(/Firefox\/([\d.]+)/)}`
  if (/Chrome\//.test(ua)) return `Chrome ${v(/Chrome\/([\d.]+)/)}`
  if (/Safari\//.test(ua)) return `Safari ${v(/Version\/([\d.]+)/) ?? ''}`.trim()
  return 'Unbekannt'
}

function systemVon(ua = '') {
  if (/Windows NT 10/.test(ua)) return 'Windows 10/11'
  if (/Windows/.test(ua)) return 'Windows'
  if (/Android/.test(ua)) return `Android ${ua.match(/Android ([\d.]+)/)?.[1] ?? ''}`.trim()
  if (/iPhone|iPad|iPod/.test(ua)) return `iOS ${ua.match(/OS (\d+)_/)?.[1] ?? ''}`.trim()
  if (/CrOS/.test(ua)) return 'ChromeOS'
  if (/Mac OS X/.test(ua)) return 'macOS'
  if (/Linux/.test(ua)) return 'Linux'
  return 'Unbekannt'
}

function cookie(req, name) {
  const teil = (req.headers.cookie ?? '').split(';').map((s) => s.trim()).find((s) => s.startsWith(name + '='))
  return teil ? decodeURIComponent(teil.slice(name.length + 1)) : null
}

function setzeSitzung(req, res, token, tage) {
  const sicher = req.headers['x-forwarded-proto'] === 'https' || req.socket.encrypted ? '; Secure' : ''
  res.setHeader('Set-Cookie', `sitzung=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${tage * 86400}${sicher}`)
}

function mitgliedVon(req) {
  const token = cookie(req, 'sitzung')
  const s = token && daten.sitzungen[token]
  if (!s || s.bis < Date.now()) return null
  return daten.mitglieder.find((m) => m.id === s.id) ?? null
}

/** Merkt sich IP, Browser, System und Zeit des letzten Lebenszeichens. */
function lebenszeichen(req, m) {
  m.ip = ipVon(req)
  m.browser = browserVon(req.headers['user-agent'])
  m.system = systemVon(req.headers['user-agent'])
  m.zuletzt = Date.now()
  geaendert = true
}

const oeffentlich = (m) => ({ name: m.name, sysadmin: istSysadmin(m.name) })

function neueSitzung(req, res, m) {
  const token = randomBytes(32).toString('hex')
  daten.sitzungen[token] = { id: m.id, bis: Date.now() + SITZUNG_TAGE * 86400e3 }
  for (const [t, s] of Object.entries(daten.sitzungen)) if (s.bis < Date.now()) delete daten.sitzungen[t]
  setzeSitzung(req, res, token, SITZUNG_TAGE)
}

function gesperrt(ip) {
  const v = versuche.get(ip)
  return v && v.bis > Date.now() && v.zahl >= FEHLVERSUCHE
}

function fehlversuch(ip) {
  const v = versuche.get(ip)
  if (!v || v.bis < Date.now()) versuche.set(ip, { zahl: 1, bis: Date.now() + 10 * 60e3 })
  else v.zahl++
}

const sha = (text) => createHash('sha256').update(text).digest('hex')

/** Die Adresse der Seite für den Link. Mit Postfach fest aus mail.json, damit niemand über den Host-Kopf fremde Links unterschiebt. */
function seitenAdresse(req) {
  const k = mailKonfig()
  if (k) return k.adresse.replace(/\/+$/, '')
  return `${req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http'}://${req.headers.host}`
}

function leseKoerper(req) {
  return new Promise((gut, schlecht) => {
    let text = ''
    req.on('data', (stueck) => {
      text += stueck
      if (text.length > 10_000) {
        schlecht(new Error('zu gross'))
        req.destroy()
      }
    })
    req.on('end', () => {
      try {
        gut(text ? JSON.parse(text) : {})
      } catch (e) {
        schlecht(e)
      }
    })
    req.on('error', schlecht)
  })
}

function antworte(res, status, inhalt) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(inhalt))
}

const WEGE = {
  'POST /api/registrieren': async (req, res) => {
    const { name, email, passwort } = await leseKoerper(req)
    const fehler = pruefeName(name) ?? pruefeEmail(email) ?? pruefePasswort(passwort)
    if (fehler) return antworte(res, 400, { fehler })
    if (daten.mitglieder.some((m) => m.name.toLowerCase() === name.toLowerCase())) return antworte(res, 409, { fehler: 'Dieser Benutzername ist schon vergeben.' })
    if (daten.mitglieder.some((m) => m.email.toLowerCase() === email.toLowerCase())) return antworte(res, 409, { fehler: 'Mit dieser Email-Adresse gibt es schon ein Konto.' })
    const salz = randomBytes(16).toString('hex')
    const m = { id: randomBytes(8).toString('hex'), name, email, salz, hash: hash(passwort, salz), seit: Date.now() }
    lebenszeichen(req, m)
    daten.mitglieder.push(m)
    neueSitzung(req, res, m)
    sichere()
    antworte(res, 200, { ich: oeffentlich(m) })
  },

  /** name: Benutzername oder Email-Adresse */
  'POST /api/einloggen': async (req, res) => {
    const ip = ipVon(req)
    if (gesperrt(ip)) return antworte(res, 429, { fehler: 'Zu viele Fehlversuche. Bitte in zehn Minuten noch einmal.' })
    const { name = '', passwort = '' } = await leseKoerper(req)
    const klein = String(name).toLowerCase()
    const m = daten.mitglieder.find((x) => x.name.toLowerCase() === klein || x.email.toLowerCase() === klein)
    if (!m || !passwortStimmt(m, String(passwort))) {
      fehlversuch(ip)
      return antworte(res, 401, { fehler: 'Benutzername oder Passwort stimmt nicht.' })
    }
    lebenszeichen(req, m)
    neueSitzung(req, res, m)
    sichere()
    antworte(res, 200, { ich: oeffentlich(m) })
  },

  'POST /api/ausloggen': async (req, res) => {
    const token = cookie(req, 'sitzung')
    if (token && daten.sitzungen[token]) {
      const m = mitgliedVon(req)
      if (m) m.zuletzt = 0
      delete daten.sitzungen[token]
      sichere()
    }
    setzeSitzung(req, res, '', 0)
    antworte(res, 200, { ich: null })
  },

  /** Wer bin ich? Dient zugleich als Lebenszeichen, der Browser fragt alle 30 Sekunden. */
  'GET /api/ich': async (req, res) => {
    const m = mitgliedVon(req)
    if (m) lebenszeichen(req, m)
    antworte(res, 200, { ich: m ? oeffentlich(m) : null })
  },

  /** Seite geschlossen: sofort offline, nicht erst nach Ablauf der Frist. */
  'POST /api/abwesend': async (req, res) => {
    const m = mitgliedVon(req)
    if (m) m.zuletzt = 0
    antworte(res, 200, {})
  },

  /** Schickt einen Link zum Zurücksetzen. Die Antwort ist immer gleich, damit niemand ausprobieren kann, welche Adressen registriert sind. */
  'POST /api/passwort-vergessen': async (req, res) => {
    const ip = ipVon(req)
    const v = anfragen.get(ip)
    if (v && v.bis > Date.now() && v.zahl >= LINKS_JE_IP) return antworte(res, 429, { fehler: 'Zu viele Anfragen. Bitte in zehn Minuten noch einmal.' })
    if (!v || v.bis < Date.now()) anfragen.set(ip, { zahl: 1, bis: Date.now() + 10 * 60e3 })
    else v.zahl++
    const { email = '' } = await leseKoerper(req)
    if (pruefeEmail(String(email))) return antworte(res, 400, { fehler: 'Bitte eine gültige Email-Adresse eingeben.' })
    const m = daten.mitglieder.find((x) => x.email.toLowerCase() === String(email).toLowerCase())
    if (m) {
      const token = randomBytes(32).toString('hex')
      m.zuruecksetzen = { hash: sha(token), bis: Date.now() + LINK_MINUTEN * 60e3 }
      sichere()
      const link = `${seitenAdresse(req)}/?zuruecksetzen=${token}`
      sendeMail({
        an: m.email,
        betreff: 'Bogenschütze: Passwort neu setzen',
        text: `Hallo ${m.name},\n\nüber diesen Link kannst du ein neues Passwort setzen:\n\n${link}\n\nDer Link gilt ${LINK_MINUTEN} Minuten und nur einmal.\nHast du das nicht angefordert, kannst du diese Mail einfach ignorieren. Dein Passwort bleibt dann, wie es ist.\n`,
      }).catch((f) => console.error('Mail nicht verschickt:', f.message))
    }
    antworte(res, 200, { ok: true })
  },

  /** Neues Passwort mit dem Link aus der Mail. Danach sind alle alten Sitzungen beendet und man ist eingeloggt. */
  'POST /api/passwort-neu': async (req, res) => {
    const { token = '', passwort } = await leseKoerper(req)
    const fehler = pruefePasswort(passwort)
    if (fehler) return antworte(res, 400, { fehler })
    const h = sha(String(token))
    const m = daten.mitglieder.find((x) => x.zuruecksetzen?.hash === h && x.zuruecksetzen.bis > Date.now())
    if (!m) return antworte(res, 400, { fehler: 'Der Link ist abgelaufen oder wurde schon benutzt. Bitte einen neuen anfordern.' })
    m.salz = randomBytes(16).toString('hex')
    m.hash = hash(passwort, m.salz)
    delete m.zuruecksetzen
    for (const [t, s] of Object.entries(daten.sitzungen)) if (s.id === m.id) delete daten.sitzungen[t]
    lebenszeichen(req, m)
    neueSitzung(req, res, m)
    sichere()
    antworte(res, 200, { ich: oeffentlich(m) })
  },

  'GET /api/mitglieder': async (req, res) => {
    const m = mitgliedVon(req)
    if (!m) return antworte(res, 401, { fehler: 'Bitte zuerst einloggen.' })
    if (!istSysadmin(m.name)) return antworte(res, 403, { fehler: 'Nur der Sysadmin darf die Mitglieder sehen.' })
    lebenszeichen(req, m)
    const jetzt = Date.now()
    antworte(res, 200, {
      mitglieder: daten.mitglieder.map((x) => ({
        name: x.name,
        email: x.email,
        ip: x.ip,
        browser: x.browser,
        system: x.system,
        seit: x.seit,
        sysadmin: istSysadmin(x.name),
        online: jetzt - (x.zuletzt ?? 0) < ONLINE_SEKUNDEN * 1000,
      })),
    })
  },
}

// Lebenszeichen nicht bei jeder Anfrage auf die Platte schreiben, sondern höchstens jede halbe Minute.
let geaendert = false
setInterval(() => geaendert && (sichere(), (geaendert = false)), 30_000).unref()

/** Als Middleware für Vite (dev und preview) und für den eigenen Server in server/index.js. */
export async function kontoMiddleware(req, res, weiter) {
  const pfad = (req.url ?? '').split('?')[0]
  const weg = WEGE[`${req.method} ${pfad}`]
  if (!weg) return pfad.startsWith('/api/') ? antworte(res, 404, { fehler: 'Unbekannt' }) : weiter?.()
  try {
    await weg(req, res)
  } catch {
    antworte(res, 400, { fehler: 'Die Anfrage konnte nicht gelesen werden.' })
  }
}
