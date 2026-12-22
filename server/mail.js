// Emails verschicken über SMTP, ohne Zusatzpaket. Zugangsdaten stehen in server/mail.json
// (Vorlage: server/mail.beispiel.json). Fehlt die Datei, steht die Mail nur im Terminal: zum Testen.

import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import net from 'node:net'
import tls from 'node:tls'

const DATEI = new URL('./mail.json', import.meta.url)

/** { host, port, benutzer, passwort, absender, adresse } oder null */
export function mailKonfig() {
  try {
    const k = JSON.parse(readFileSync(DATEI, 'utf8'))
    return k.host && k.benutzer && k.passwort && k.absender && k.adresse ? { port: 465, ...k } : null
  } catch {
    return null
  }
}

/** Liest SMTP-Antworten; eine Antwort endet mit einer Zeile "123 text". */
class Leitung {
  constructor(sock) {
    this.verbinde(sock)
  }

  verbinde(sock) {
    this.sock = sock
    this.puffer = ''
    this.wartende = []
    sock.setTimeout(20_000, () => sock.destroy(new Error('Zeitüberschreitung beim Mailserver')))
    sock.on('data', (d) => {
      this.puffer += d
      this.pruefe()
    })
    sock.on('error', (f) => this.wartende.splice(0).forEach((w) => w.schlecht(f)))
  }

  pruefe() {
    while (this.wartende.length) {
      const zeilen = this.puffer.split('\r\n')
      const ende = zeilen.findIndex((z, i) => i < zeilen.length - 1 && /^\d{3}(?: |$)/.test(z))
      if (ende < 0) return
      this.puffer = zeilen.slice(ende + 1).join('\r\n')
      const text = zeilen.slice(0, ende + 1).join('\n')
      this.wartende.shift().gut({ code: Number(text.slice(text.lastIndexOf('\n') + 1).slice(0, 3)), text })
    }
  }

  /** Schickt eine Zeile (oder nichts) und erwartet eine Antwort der Klasse 2xx oder 3xx. */
  async befehl(zeile, klasse = 2) {
    if (zeile != null) this.sock.write(zeile + '\r\n')
    const a = await new Promise((gut, schlecht) => {
      this.wartende.push({ gut, schlecht })
      this.pruefe()
    })
    if (Math.floor(a.code / 100) !== klasse) throw new Error(`Mailserver: ${a.text}`)
    return a
  }
}

const verbunden = (sock, ereignis) => new Promise((gut, schlecht) => sock.once(ereignis, gut).once('error', schlecht))
const b64 = (text) => Buffer.from(text, 'utf8').toString('base64')
const zeilen76 = (text) => text.match(/.{1,76}/g).join('\r\n')

/** an: geprüfte Email-Adresse, betreff und text: einfacher Text. */
export async function sendeMail({ an, betreff, text }) {
  const k = mailKonfig()
  if (!k) {
    console.log(`\n[Mail an ${an}] ${betreff}\n${text}\n(Kein Postfach eingerichtet: server/mail.json fehlt, die Mail wurde nur hier angezeigt.)\n`)
    return
  }
  const sicher = Number(k.port) === 465
  const roh = sicher ? tls.connect({ host: k.host, port: k.port, servername: k.host }) : net.connect({ host: k.host, port: k.port })
  await verbunden(roh, sicher ? 'secureConnect' : 'connect')
  const l = new Leitung(roh)
  try {
    await l.befehl(null)
    await l.befehl('EHLO bogenschuetze')
    if (!sicher) {
      // Port 587: erst unverschlüsselt, dann mit STARTTLS auf TLS umschalten
      await l.befehl('STARTTLS')
      roh.removeAllListeners('data')
      const geschuetzt = tls.connect({ socket: roh, servername: k.host })
      await verbunden(geschuetzt, 'secureConnect')
      l.verbinde(geschuetzt)
      await l.befehl('EHLO bogenschuetze')
    }
    await l.befehl('AUTH LOGIN', 3)
    await l.befehl(b64(k.benutzer), 3)
    await l.befehl(b64(k.passwort))
    await l.befehl(`MAIL FROM:<${k.absender}>`)
    await l.befehl(`RCPT TO:<${an}>`)
    await l.befehl('DATA', 3)
    const domain = k.absender.split('@')[1]
    const kopf = [
      `From: =?UTF-8?B?${b64('Bogenschütze')}?= <${k.absender}>`,
      `To: <${an}>`,
      `Subject: =?UTF-8?B?${b64(betreff)}?=`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${randomBytes(12).toString('hex')}@${domain}>`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=utf-8',
      'Content-Transfer-Encoding: base64',
    ]
    // Base64 enthält keine Punkte am Zeilenanfang, also ist kein Punkt-Verdoppeln nötig.
    await l.befehl(`${kopf.join('\r\n')}\r\n\r\n${zeilen76(b64(text))}\r\n.`)
    await l.befehl('QUIT').catch(() => {})
  } finally {
    l.sock.end()
  }
}
