import { ERSTE_PFEILE } from '../charakter/bogen.js'

const SCHLUESSEL = 'bogenschuetze-stand-1'
/** Vorräte aus Punkt 11 (Inventar und Handwerk) mit dem, was Lorian anfangs dabeihat. */
const VORRAT_START = { federn: 10, seil: 1, gift: 1, fallen: 1, aepfel: 2, brot: 1, fleisch: 0, fischbraten: 0, braten: 0 }
const VORRAT_NEU = Object.keys(VORRAT_START)
const PLAETZE = 'bogenschuetze-platz-'
export const LETZTES = 10
/** Was Lorian durch alle Gebiete mitnimmt. Alles andere gehört zu einem einzelnen Gebiet. */
const PROFIL = ['pfeile', 'kraeuter', 'schwert', 'holz', 'steine', 'felle', 'fische', 'muenzen', 'ausruestung', 'grosserKoecher', 'wahl', 'ep', 'talente', 'verbessert', 'gesamtzeit', 'bogen', 'klinge', 'bolzen', 'pfeilart', 'traenke', 'nebeltraenke', 'erz', 'bonuspunkte', 'rabatt', 'titel', 'titelAktiv', 'versteck', 'ausbau', 'lager', 'vorbereitung', 'unterwegs', 'studiert', 'ausgeruhtBis', 'ernte', 'versteckBekannt', 'zaehler', 'angelegt', ...VORRAT_NEU, ...Object.keys(ERSTE_PFEILE)]
/** Was sich jedes Gebiet merkt. */
const GEBIET = ['erledigt', 'gezeigt', 'orte', 'x', 'y', 'z', 'blick', 'spielzeit', 'entdeckt', 'fertig', 'stunde', 'quests', 'verfolgt']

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
  if (s.erledigt) welten[kapitel] = nimm(s, GEBIET)
  return { ...s, kapitel, welten, frei: Math.min(LETZTES + 1, Math.max(s.frei ?? 1, kapitel)) }
}

/** Spielstand im Browser. Ohne Speicherrecht läuft das Spiel einfach ohne Sichern weiter. */
export const ladeStand = () => {
  const s = ergaenze(lies(SCHLUESSEL))
  // Vor Kapitel 10 zeigte ein fertiges Spiel auf ein Kapitel, das es noch nicht gab.
  return s && s.kapitel > LETZTES ? reiseStand(s, LETZTES) : s
}
export const sichereStand = (stand) => schreibe(SCHLUESSEL, ergaenze(stand))

/** Von Hand gesicherte Spielstände auf drei Plätzen. */
export const ladePlaetze = () => [1, 2, 3].map((n) => ergaenze(lies(PLAETZE + n)))
export const sicherePlatz = (n, stand) => schreibe(PLAETZE + n, { ...ergaenze(stand), gesichert: Date.now() })
export const loeschePlatz = (n) => {
  try {
    localStorage.removeItem(PLAETZE + n)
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
    ep: vorher.ep ?? (kapitel - 1) * 600,
    talente: vorher.talente ?? {},
    // Zähler der Herausforderungen
    zaehler: vorher.zaehler ?? {},
    verbessert: vorher.verbessert ?? {},
    gesamtzeit: vorher.gesamtzeit ?? 0,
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
