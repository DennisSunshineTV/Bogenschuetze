import { ERSTE_PFEILE } from '../charakter/bogen.js'

const SCHLUESSEL = 'bogenschuetze-stand-1'
/** Vorräte aus Punkt 11 (Inventar und Handwerk). Zu Beginn hat Lorian nur Jagddolch, Einfachen Langbogen und 20 Holzpfeile, also keine Vorräte. */
const VORRAT_START = { federn: 0, seil: 0, gift: 0, fallen: 0, aepfel: 0, brot: 0, fleisch: 0, fischbraten: 0, braten: 0 }
const VORRAT_NEU = Object.keys(VORRAT_START)
const PLAETZE = 'bogenschuetze-platz-'
export const LETZTES = 10
/** So viele Plätze zum Sichern von Hand. */
export const PLATZ_ZAHL = 5
/** Alle Schlüssel im Browser, die zum Spielstand gehören: die gehen mit dem Konto auf den Server. */
export const STAND_SCHLUESSEL = [SCHLUESSEL, ...Array.from({ length: PLATZ_ZAHL }, (_, i) => PLAETZE + (i + 1))]

let beobachter = null
/** fn wird nach jedem Sichern und Löschen aufgerufen (Abgleich mit dem Server). */
export const beobachteSpielstand = (fn) => (beobachter = fn)
/** Was Lorian durch alle Gebiete mitnimmt. Alles andere gehört zu einem einzelnen Gebiet. */
const PROFIL = ['pfeile', 'kraeuter', 'schwert', 'holz', 'steine', 'felle', 'fische', 'muenzen', 'ausruestung', 'grosserKoecher', 'wahl', 'ep', 'talente', 'verbessert', 'gesamtzeit', 'bogen', 'klinge', 'bolzen', 'pfeilart', 'traenke', 'nebeltraenke', 'erz', 'bonuspunkte', 'rabatt', 'titel', 'titelAktiv', 'versteck', 'ausbau', 'lager', 'vorbereitung', 'unterwegs', 'studiert', 'ausgeruhtBis', 'ernte', 'versteckBekannt', 'zaehler', 'angelegt', 'pausenzeit', 'fachordnung', ...VORRAT_NEU, ...Object.keys(ERSTE_PFEILE)]
/** Was sich jedes Gebiet merkt. */
const GEBIET = ['erledigt', 'gezeigt', 'orte', 'x', 'y', 'z', 'blick', 'spielzeit', 'entdeckt', 'fertig', 'stunde', 'quests', 'verfolgt', 'tierZurueck']

const nimm = (von, felder) => Object.fromEntries(felder.filter((k) => von[k] !== undefined).map((k) => [k, von[k]]))
const lies = (schluessel) => {
  try {
    return JSON.parse(localStorage.getItem(schluessel))
  } catch {
    return null
  }
}
const schreibe = (schluessel, wert) => {
  try {
    localStorage.setItem(schluessel, JSON.stringify(wert))
    beobachter?.()
    return true
  } catch {
    return false
  }
}

/** Übernimmt den laufenden Stand ins aktuelle Gebiet. Ältere Spielstände kennen nur ein Kapitel: alles davor gilt als freigeschaltet. */
export function ergaenze(s) {
  if (!s) return null
  const kapitel = s.kapitel ?? 1
  const welten = { ...s.welten }
  // Früher hatte jeder den Jagdbogen von Anfang an. Wer ihn gerade benutzt, behält ihn.
  if (s.bogen === 'jagdbogen' && !(s.ausruestung ?? []).includes('jagdbogen')) s = { ...s, ausruestung: [...(s.ausruestung ?? []), 'jagdbogen'] }
  if (s.erledigt) welten[kapitel] = nimm(s, GEBIET)
  return { ...s, kapitel, welten, frei: Math.min(LETZTES + 1, Math.max(s.frei ?? 1, kapitel)) }
}

/** Spielstand im Browser. Ohne Speicherrecht läuft das Spiel einfach ohne Sichern weiter. */
export const ladeStand = () => {
  const s = ergaenze(lies(SCHLUESSEL))
  // Vor Kapitel 10 zeigte ein fertiges Spiel auf ein Kapitel, das es noch nicht gab.
  return s && s.kapitel > LETZTES ? reiseStand(s, LETZTES) : s
}
/** Der automatisch gespeicherte Stand; jedes Speichern merkt sich Datum und Uhrzeit. */
export const sichereStand = (stand) => schreibe(SCHLUESSEL, { ...ergaenze(stand), gesichert: Date.now() })

/** Angezeigte Spielzeit in Sekunden: gespielt plus Zeit im Pausenmenü. Ältere Spielstände kennen nur die Zeit des einzelnen Kapitels. */
export const spielzeitVon = (stand) => Math.max(stand?.gesamtzeit || 0, stand?.spielzeit || 0) + (stand?.pausenzeit || 0)

/** Von Hand gesicherte Spielstände auf PLATZ_ZAHL Plätzen. */
export const ladePlaetze = () => STAND_SCHLUESSEL.slice(1).map((_, i) => i + 1).map((n) => ergaenze(lies(PLAETZE + n)))
export const sicherePlatz = (n, stand) => schreibe(PLAETZE + n, { ...ergaenze(stand), gesichert: Date.now() })
export const loeschePlatz = (n) => {
  try {
    localStorage.removeItem(PLAETZE + n)
    beobachter?.()
    return true
  } catch {
    return false
  }
}

/** Löscht den automatisch gespeicherten Stand. */
export const loescheAuto = () => {
  try {
    localStorage.removeItem(SCHLUESSEL)
    beobachter?.()
    return true
  } catch {
    return false
  }
}

/** Spielstand für den Beginn eines Kapitels. Ausrüstung und Können bleiben erhalten. */
export function kapitelStart(kapitel, vorher = {}) {
  return {
    kapitel,
    pfeile: Math.max(20, vorher.pfeile ?? 0),
    ...Object.fromEntries(Object.entries(ERSTE_PFEILE).map(([k, n]) => [k, vorher[k] ?? n])),
    pfeilart: vorher.pfeilart ?? 'pfeile',
    bogen: vorher.bogen,
    klinge: vorher.klinge,
    bolzen: vorher.bolzen ?? 0,
    kraeuter: Math.max(kapitel > 1 ? 1 : 0, vorher.kraeuter ?? 0),
    // Das Schwert bekommt Lorian in Kapitel 1.
    schwert: vorher.schwert ?? kapitel > 1,
    holz: vorher.holz ?? 0,
    steine: vorher.steine ?? 0,
    felle: vorher.felle ?? 0,
    fische: vorher.fische ?? 0,
    ...Object.fromEntries(VORRAT_NEU.map((k) => [k, vorher[k] ?? VORRAT_START[k]])),
    // Gewählte Rüstung, Umhang und Stiefel. Ohne Wahl trägt Lorian das stärkste Stück.
    angelegt: vorher.angelegt ?? {},
    // Belohnungen aus Nebenquests: Tränke, seltenes Erz, Fähigkeitspunkte, Rabatt in Prozent, Titel und Ausbauten des Verstecks
    traenke: vorher.traenke ?? 0,
    nebeltraenke: vorher.nebeltraenke ?? 0,
    erz: vorher.erz ?? 0,
    bonuspunkte: vorher.bonuspunkte ?? 0,
    rabatt: vorher.rabatt ?? 0,
    titel: vorher.titel ?? [],
    titelAktiv: vorher.titelAktiv ?? null,
    versteck: vorher.versteck ?? [],
    // Lorians Versteck: Ausbauten { id: Stufe }, Lager { Sorte: Anzahl }, Vorbereitung für die nächste Mission,
    // studierte Karten (Kapitelnummern), Ende der Erholung und letzte Ernte (beides Gesamtspielzeit)
    ausbau: vorher.ausbau ?? {},
    lager: vorher.lager ?? {},
    vorbereitung: vorher.vorbereitung ?? null,
    unterwegs: vorher.unterwegs ?? false,
    studiert: vorher.studiert ?? [],
    ausgeruhtBis: vorher.ausgeruhtBis ?? 0,
    ernte: vorher.ernte,
    versteckBekannt: vorher.versteckBekannt ?? false,
    // Geld und Ausrüstung gibt es ab Kapitel 3.
    muenzen: Math.max(kapitel > 2 ? 25 : 0, vorher.muenzen ?? 0),
    ausruestung: vorher.ausruestung ?? [],
    grosserKoecher: vorher.grosserKoecher ?? false,
    // Entscheidungen in Dialogen: { Punkt: Wert }. Spätere Kapitel können darauf eingehen.
    wahl: vorher.wahl ?? {},
    // Erfahrung. Wer mit einem alten Spielstand weitermacht, bekommt die der übersprungenen Kapitel.
    // Etwa fünf Stufen je Kapitel: Kapitel 2 beginnt auf Stufe 6, Kapitel 10 auf Stufe 46.
    ep: vorher.ep ?? (kapitel > 1 ? 50 * (kapitel - 1) * (5 * kapitel + 25) : 0),
    talente: vorher.talente ?? {},
    // Zähler der Herausforderungen
    zaehler: vorher.zaehler ?? {},
    verbessert: vorher.verbessert ?? {},
    gesamtzeit: vorher.gesamtzeit ?? 0,
    // Zeit im Pausenmenü: zählt zur angezeigten Spielzeit, aber nicht für Ernte, Ausgeruht oder die Rückkehr der Tiere
    pausenzeit: vorher.pausenzeit ?? 0,
    welten: vorher.welten ?? {},
    frei: Math.max(vorher.frei ?? 1, kapitel),
  }
}

/** Der Spielstand nach einer Reise in ein anderes Gebiet. Dort geht es weiter, wo Lorian zuletzt war. */
export function reiseStand(stand, kapitel) {
  const s = ergaenze(stand)
  return { ...kapitelStart(kapitel, { ...nimm(s, PROFIL), welten: s.welten, frei: s.frei }), ...s.welten[kapitel] }
}

/** Beginnt ein Gebiet von vorn, ohne den Rest anzutasten. */
export function neuStand(stand, kapitel) {
  const s = ergaenze(stand)
  const welten = { ...s.welten }
  delete welten[kapitel]
  return reiseStand({ ...s, erledigt: undefined, welten }, kapitel)
}
